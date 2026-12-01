/**
 * Coletor central do WMS (roda no GitHub Actions, workflow coletor-wms.yml).
 *
 * Por que existe: o WMS limita a chave dos dashboards a 2 consultas por minuto (e 1 por vez)
 * nas APIs api-rastreio-imei e api-movimentacao-enderecos. Com várias TVs abertas, cada uma
 * chamando o WMS, ninguém conseguia carregar. Agora SÓ este coletor consulta essas APIs,
 * respeitando o limite, e publica os dados em /dados/ no próprio site. As telas leem /dados/
 * (o skyline-dash.js intercepta as chamadas e responde com estes arquivos).
 *
 * Uso: node scripts/coletor-wms.mjs <pasta-dos-dados>
 * Env: WMS_API_KEY (segredo do GitHub), TEMPO_MAX_S (padrão 270), MAX_CHAMADAS (padrão 9)
 *
 * Arquivos gerados (todos em <pasta>):
 *   meta.json            versão de cada arquivo, cursor do rastreio, situação da coleta
 *   cqe.json             aparelhos com status AGUARDANDO_CQE (sem eventos) — consultado a cada rodada
 *   leve.json            todos os aparelhos SEM eventos (status, estoque, pedido…)
 *   parte-NNN.json       todos os aparelhos COM eventos, 500 por arquivo (ordem por OS)
 *   indice.json          imei/os → número da parte
 *   mov/AAAA-MM-DD.json  movimentações de endereço do dia (api real; dias antigos podem ser
 *                        reconstruídos dos eventos do rastreio: "sintetico": true)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const API = process.env.WMS_API_BASE || "https://skywms-api-265182881354.southamerica-east1.run.app/functions/v1";
const KEY = process.env.WMS_API_KEY;
const PASTA = process.argv[2] || "dados";
const TEMPO_MAX_MS = (Number(process.env.TEMPO_MAX_S) || 270) * 1000;
const MAX_CHAMADAS = Number(process.env.MAX_CHAMADAS) || 9;
const INTERVALO_MS = Number(process.env.INTERVALO_MS) || 31000; // 2 consultas por minuto
const PAGINA = 500; // limite máximo da api-rastreio-imei
const PARTE = 500;
const MOV_DIAS = 45; // janela de movimentações publicada
const MOV_REAIS_PRIORIDADE = 8; // últimos dias que precisam ser da API real (Expedição usa 7)
const TZ = "America/Sao_Paulo";

const inicio = Date.now();
let chamadas = 0;
let ultimaChamada = 0;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

if (!KEY) {
  console.error("WMS_API_KEY ausente (cadastre o segredo no GitHub: Settings → Secrets and variables → Actions).");
  process.exit(1);
}

// ───────── utilidades ─────────
const ler = (f, padrao) => {
  try { return JSON.parse(fs.readFileSync(path.join(PASTA, f), "utf8")); } catch (_) { return padrao; }
};
const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
const gravados = {};
function gravar(f, obj) {
  const txt = JSON.stringify(obj);
  const p = path.join(PASTA, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt);
  gravados[f] = hash(txt);
  return gravados[f];
}
function diaLocal(d) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
  return p; // AAAA-MM-DD
}
function somaDias(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const tempoSobra = () => TEMPO_MAX_MS - (Date.now() - inicio);
const podeChamar = () => chamadas < MAX_CHAMADAS && tempoSobra() > INTERVALO_MS + 20000;
const ultimoEstoque = (x) => (x.eventos || []).reduce((m, e) => (e && e.etapa === "ESTOQUE" && e.data > m ? e.data : m), "");
const chave = (x) => String(x.os || "").trim().toUpperCase() || `IMEI:${String(x.imei || "").trim()}`;

/** GET no WMS respeitando 2/min e 1 por vez. Devolve o JSON ou lança erro. */
async function wms(rota, params) {
  const url = `${API}/${rota}?${new URLSearchParams(params)}`;
  for (let tent = 1; tent <= 4; tent++) {
    const espera = ultimaChamada + INTERVALO_MS - Date.now();
    if (espera > 0) await new Promise((r) => setTimeout(r, espera));
    if (tempoSobra() < 15000) throw new Error("sem tempo na rodada");
    ultimaChamada = Date.now();
    chamadas++;
    let res, txt;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 90000);
      res = await fetch(url, { headers: { "x-api-key": KEY }, signal: ctrl.signal });
      txt = await res.text();
      clearTimeout(timer);
    } catch (err) {
      log(`  ${rota} falhou (${err.message}), tentativa ${tent}`);
      continue;
    }
    if (res.ok) {
      log(`  ${rota} ${JSON.stringify(params)} → ${res.status} (${(txt.length / 1024).toFixed(0)} KB)`);
      return JSON.parse(txt);
    }
    log(`  ${rota} → HTTP ${res.status} ${txt.slice(0, 140)}`);
    if (res.status === 401) throw new Error("chave recusada pelo WMS (401)");
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
  }
  throw new Error(`${rota}: sem resposta depois de 4 tentativas`);
}

// ───────── estado anterior ─────────
fs.mkdirSync(PASTA, { recursive: true });
const meta = ler("meta.json", {}) || {};
meta.mov = meta.mov || {}; // dia → { h, fonte, em }
const aparelhos = new Map(); // chave → item completo (com eventos)
for (let i = 0; i < (meta.partes || 0); i++) {
  const parte = ler(`parte-${String(i).padStart(3, "0")}.json`, null);
  (parte?.itens || []).forEach((x) => aparelhos.set(chave(x), x));
}
log(`estado anterior: ${aparelhos.size} aparelhos, cursor ${meta.cursor || 0}, completo=${!!meta.completo}`);

const hoje = diaLocal(Date.now());
const ontem = somaDias(hoje, -1);
const erros = [];
let mudouAparelhos = false;

// ───────── 1) movimentações de ontem e hoje (API real) ─────────
async function buscarMovDias(de, ate) {
  const linhas = [];
  for (let off = 0, i = 0; i < 6; i++) {
    const j = await wms("api-movimentacao-enderecos", { de, ate, limite: "5000", offset: String(off) });
    const itens = Array.isArray(j?.itens) ? j.itens : [];
    linhas.push(...itens);
    if (itens.length < 5000 || !j.proximo_offset) break;
    off = j.proximo_offset;
    if (!podeChamar()) throw new Error("movimentações incompletas (sem orçamento)");
  }
  const porDia = {};
  for (let d = de; d <= ate; d = somaDias(d, 1)) porDia[d] = [];
  linhas.forEach((m) => {
    const t = m?.data || m?.created_at;
    if (!t) return;
    const d = diaLocal(t);
    if (porDia[d]) porDia[d].push(m);
  });
  Object.entries(porDia).forEach(([d, itens]) => {
    itens.sort((a, b) => String(a.data || "").localeCompare(String(b.data || "")));
    meta.mov[d] = { h: gravar(`mov/${d}.json`, { dia: d, fonte: "api", itens }), fonte: "api", em: new Date().toISOString() };
  });
  return linhas;
}

/** Endereço do aparelho no estado acompanha as movimentações de hoje (sem esperar o rastreio). */
function aplicarMovNoEstado(linhas) {
  const porImei = new Map();
  const porOs = new Map();
  aparelhos.forEach((x) => {
    if (x.imei) porImei.set(String(x.imei), x);
    if (x.os) porOs.set(String(x.os).toUpperCase(), x);
  });
  const ord = [...linhas].sort((a, b) => String(a.data || "").localeCompare(String(b.data || "")));
  ord.forEach((m) => {
    const x = (m.imei && porImei.get(String(m.imei))) || (m.os && porOs.get(String(m.os).toUpperCase()));
    if (!x) return;
    const t = m.data;
    const ultimaVez = [x.__movEm || "", ultimoEstoque(x)].sort().pop();
    if (t && t < ultimaVez) return;
    const dest = m.destino || {};
    if (m.tipo === "SAIDA" || dest.tipo === "PEDIDO") x.estoque = null;
    else if (dest.endereco || dest.armazem) {
      x.estoque = { ...(x.estoque || {}), status: x.estoque?.status || "DISPONIVEL", armazem: dest.armazem || x.estoque?.armazem || null, endereco: dest.endereco || null };
    } else return;
    x.__movEm = t;
    mudouAparelhos = true;
  });
}

try {
  const linhas = await buscarMovDias(ontem, hoje);
  aplicarMovNoEstado(linhas);
} catch (err) {
  erros.push(`movimentações: ${err.message}`);
  log("ERRO movimentações:", err.message);
}

// ───────── 2) lista AGUARDANDO_CQE (Pronto das PROD) ─────────
if (podeChamar()) {
  try {
    const itens = [];
    for (let off = 0, i = 0; i < 4; i++) {
      const j = await wms("api-rastreio-imei", { status: "AGUARDANDO_CQE", eventos: "false", limite: String(PAGINA), offset: String(off) });
      const lote = Array.isArray(j?.itens) ? j.itens : [];
      itens.push(...lote);
      if (lote.length < PAGINA || !j.proximo_offset || !podeChamar()) break;
      off = j.proximo_offset;
    }
    meta.cqeH = gravar("cqe.json", { em: new Date().toISOString(), itens });
    meta.cqeEm = new Date().toISOString();
    // status/endereço desses aparelhos no estado também ficam em dia
    itens.forEach((y) => {
      const x = aparelhos.get(chave(y));
      if (x) { Object.assign(x, { ...y, eventos: x.eventos }); mudouAparelhos = true; }
    });
  } catch (err) {
    erros.push(`aguardando CQE: ${err.message}`);
    log("ERRO aguardando CQE:", err.message);
  }
}

// ───────── 3) movimentações reais dos dias anteriores que ainda faltam ─────────
// (os últimos 8 dias primeiro — a Expedição usa 7; dias mais antigos: 1 por rodada)
if (meta.completo) {
  let antigos = 0;
  for (let k = 2; k < MOV_DIAS; k++) {
    if (chamadas >= MAX_CHAMADAS - 3 || !podeChamar()) break; // guarda consultas para o rastreio
    const d = somaDias(hoje, -k);
    if (meta.mov[d]?.fonte === "api") continue;
    if (k >= MOV_REAIS_PRIORIDADE) { if (antigos >= 1) break; antigos++; }
    try { await buscarMovDias(d, d); } catch (err) { erros.push(`mov ${d}: ${err.message}`); break; }
  }
}

// ───────── 4) rastreio completo (com eventos), em rodízio ─────────
let cursor = Number(meta.cursor) || 0;
let total = Number(meta.total) || 0;
while (podeChamar()) {
  try {
    const j = await wms("api-rastreio-imei", { limite: String(PAGINA), offset: String(cursor) });
    const itens = Array.isArray(j?.itens) ? j.itens : [];
    total = Number(j?.total) || total;
    itens.forEach((x) => {
      const k = chave(x);
      const antes = aparelhos.get(k);
      // mantém o endereço de hoje se a movimentação é mais nova que o rastreio
      if (antes?.__movEm && String(antes.__movEm) > ultimoEstoque(x)) {
        x.estoque = antes.estoque; x.__movEm = antes.__movEm;
      }
      aparelhos.set(k, x);
    });
    mudouAparelhos = mudouAparelhos || itens.length > 0;
    cursor += itens.length;
    if (itens.length < PAGINA || (total && cursor >= total)) {
      cursor = 0;
      if (!meta.completo) log("rastreio completo pela primeira vez");
      meta.completo = true;
      meta.cicloEm = new Date().toISOString();
    }
  } catch (err) {
    erros.push(`rastreio: ${err.message}`);
    log("ERRO rastreio:", err.message);
    break;
  }
}
meta.cursor = cursor;
meta.total = total;

// ───────── 5) publica partes, leve e índice ─────────
if (mudouAparelhos || !meta.partes) {
  const lista = [...aparelhos.values()].sort((a, b) => chave(a).localeCompare(chave(b)));
  const indice = {};
  const partesAntes = meta.partes || 0;
  const nPartes = Math.ceil(lista.length / PARTE);
  meta.parteH = [];
  for (let i = 0; i < nPartes; i++) {
    const itens = lista.slice(i * PARTE, (i + 1) * PARTE);
    itens.forEach((x) => {
      if (x.imei) indice[`i:${x.imei}`] = i;
      if (x.os) indice[`o:${String(x.os).toUpperCase()}`] = i;
    });
    meta.parteH.push(gravar(`parte-${String(i).padStart(3, "0")}.json`, { itens }));
  }
  for (let i = nPartes; i < partesAntes; i++) {
    try { fs.unlinkSync(path.join(PASTA, `parte-${String(i).padStart(3, "0")}.json`)); } catch (_) { /* já não tem */ }
  }
  meta.partes = nPartes;
  meta.indiceH = gravar("indice.json", indice);
  // leve = sem eventos (mesma ordem da lista completa)
  meta.leveH = gravar("leve.json", { itens: lista.map(({ eventos, __movEm, ...r }) => r) });
  meta.aparelhos = lista.length;
}

// ───────── 6) dias antigos sem API real: reconstrói dos eventos do rastreio ─────────
function movSintetico(dia) {
  const out = [];
  const pedidoPerto = (ev, t) => {
    const p = ev.filter((e) => e.etapa === "PEDIDO" && e.detalhe && Math.abs(new Date(e.data) - new Date(t)) < 6 * 3600000);
    return p.length ? p[p.length - 1].detalhe : null;
  };
  const end = (s) => {
    const partes = String(s || "").split("/").map((v) => v.trim()).filter(Boolean);
    return partes.length ? { armazem: partes.length > 1 ? partes[0] : null, endereco: partes[partes.length - 1] } : null;
  };
  aparelhos.forEach((x) => {
    const ev = (x.eventos || []).filter((e) => e && e.data);
    ev.forEach((e) => {
      if (e.etapa !== "ESTOQUE" || diaLocal(e.data) !== dia) return;
      const d = e.detalhe || {};
      let destino = end(d.destino);
      if (e.evento === "SAIDA") {
        const p = pedidoPerto(ev, e.data);
        destino = p ? { tipo: "PEDIDO", pedido: p.pedido || null, pedido_externo: p.pedido_externo || null, canal: p.canal || null, nf: p.nf ?? null, nunota: p.nunota ?? null, status_pedido: p.status_reserva || null } : { tipo: "SAIDA" };
      }
      out.push({
        id: `s${hash(`${x.imei}|${x.os}|${e.data}|${e.evento}`)}`,
        sintetico: true,
        data: e.data,
        tipo: e.evento,
        imei: x.imei || null,
        os: x.os || null,
        usuario: e.usuario || null,
        origem: end(d.origem),
        destino
      });
    });
  });
  out.sort((a, b) => String(a.data).localeCompare(String(b.data)));
  return out;
}
if (meta.completo && mudouAparelhos) {
  for (let k = 2; k < MOV_DIAS; k++) {
    const d = somaDias(hoje, -k);
    if (meta.mov[d]?.fonte === "api") continue;
    meta.mov[d] = { h: gravar(`mov/${d}.json`, { dia: d, fonte: "sintetico", itens: movSintetico(d) }), fonte: "sintetico", em: new Date().toISOString() };
  }
}
// limpa dias fora da janela
Object.keys(meta.mov).forEach((d) => {
  if (d < somaDias(hoje, -(MOV_DIAS + 1))) {
    try { fs.unlinkSync(path.join(PASTA, `mov/${d}.json`)); } catch (_) { /* já não tem */ }
    delete meta.mov[d];
  }
});

// ───────── 7) meta ─────────
meta.versao = Date.now();
meta.geradoEm = new Date().toISOString();
meta.hoje = hoje;
meta.chamadas = chamadas;
meta.erros = erros;
if (!erros.length) meta.ultimaOkEm = meta.geradoEm;
gravar("meta.json", meta);
log(`fim: ${chamadas} consultas, ${aparelhos.size} aparelhos, cursor ${cursor}/${total}, completo=${!!meta.completo}, erros: ${erros.length ? erros.join(" | ") : "nenhum"}`);
if (erros.some((e) => /401/.test(e))) process.exit(2);
