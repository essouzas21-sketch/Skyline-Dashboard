/**
 * CHAVE GERAL DA API DO WMS (skywms-api).
 * SKYLINE_WMS_DESLIGADO = true  → só as telas da lista SKYLINE_WMS_LIBERADOS chamam a API do WMS.
 * SKYLINE_WMS_DESLIGADO = false → todas as telas chamam (religado geral).
 * SKYLINE_WMS_LIBERADOS = início do nome do arquivo de cada tela liberada (ex.: "producao-" = todas as produções).
 * Religar 1 dash por vez: acrescente o nome na lista e faça Commit + Push.
 */
window.SKYLINE_WMS_DESLIGADO = true;
window.SKYLINE_WMS_LIBERADOS = ["producao-", "recebimento", "cqe", "consolidado", "triagem", "gestao-produto", "rastreio-imei", "nr-timeline", "imprimir-recebimento", "tecnico-aparelhos", "expedicao", "rastreio-pecas"];
/**
 * COLETOR CENTRAL (27/11): o WMS limita a chave a 2 consultas/min (e 1 por vez) nas APIs
 * api-rastreio-imei e api-movimentacao-enderecos. Só o robô do GitHub (scripts/coletor-wms.mjs)
 * consulta essas duas APIs e publica tudo em /dados/ no site. Aqui as chamadas das telas para
 * essas APIs são respondidas com os arquivos de /dados/ (mesmo formato da API) — nenhuma TV
 * gasta consulta do WMS. relatorio-reparo e consulta-recebimentos continuam direto no WMS.
 * SKYLINE_COLETOR = false → volta a chamar o WMS direto.
 */
window.SKYLINE_COLETOR = true;
window.SkylineColetor = {
  BASE: (typeof location !== "undefined" ? location.origin : "") + "/dados/",
  VELHO_MS: 2 * 3600 * 1000, // dados com mais de 2 h: responde "indisponível" (a tela usa o que tem guardado)
  _meta: null,
  _metaEm: 0,
  _semColetorAte: 0,
  _metaP: null,
  _arq: {},
  _fetch: null,
  async meta() {
    if (this._meta && Date.now() - this._metaEm < 45000) return this._meta;
    if (this._metaP) return this._metaP;
    this._metaP = (async () => {
      const r = await this._fetch(`${this.BASE}meta.json?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) throw new Error(`coletor: meta.json HTTP ${r.status}`);
      const m = await r.json();
      this._meta = m;
      this._metaEm = Date.now();
      return m;
    })();
    try { return await this._metaP; } finally { this._metaP = null; }
  },
  arq(nome, h) {
    const k = `${nome}|${h}`;
    if (this._arq[k]) return this._arq[k];
    Object.keys(this._arq).forEach((x) => { if (x.startsWith(`${nome}|`)) delete this._arq[x]; });
    const p = (async () => {
      const r = await this._fetch(`${this.BASE}${nome}?v=${encodeURIComponent(h || "0")}`);
      if (!r.ok) throw new Error(`coletor: ${nome} HTTP ${r.status}`);
      return r.json();
    })();
    this._arq[k] = p;
    p.catch(() => { if (this._arq[k] === p) delete this._arq[k]; });
    return p;
  },
  _parteNome: (i) => `parte-${String(i).padStart(3, "0")}.json`,
  async _parte(m, i) {
    const j = await this.arq(this._parteNome(i), (m.parteH || [])[i]);
    return j.itens || [];
  },
  _limpo(x, eventos) {
    if (!x) return x;
    const { __movEm, eventos: ev, ...r } = x;
    return eventos ? { ...r, eventos: ev || [] } : r;
  },
  _pagina(lista, q, padrao) {
    const limite = Math.max(1, Number(q.get("limite")) || padrao);
    const offset = Math.max(0, Number(q.get("offset")) || 0);
    const itens = lista.slice(offset, offset + limite);
    const prox = offset + limite < lista.length ? offset + limite : null;
    return { itens, total: lista.length, limite, offset, proximo_offset: prox };
  },
  _dia(t) {
    try { return SkylineDash.toLocalDateStr(t); } catch (_) { return String(t || "").slice(0, 10); }
  },
  async movimentacoes(q, m) {
    const de = q.get("de") || m.hoje;
    const ate = q.get("ate") || m.hoje;
    const dias = Object.keys(m.mov || {}).filter((d) => d >= de && d <= ate).sort();
    const listas = await Promise.all(dias.map((d) => this.arq(`mov/${d}.json`, m.mov[d].h).then((j) => j.itens || []).catch(() => [])));
    const lista = [].concat(...listas);
    return { sucesso: true, ...this._pagina(lista, q, 5000), coletor: m.geradoEm };
  },
  async rastreio(q, m) {
    const eventos = q.get("eventos") !== "false";
    const imei = (q.get("imei") || "").trim();
    const os = (q.get("os") || "").trim().toUpperCase();
    if (imei || os) {
      const idx = await this.arq("indice.json", m.indiceH);
      const n = imei ? idx[`i:${imei}`] : idx[`o:${os}`];
      if (n == null) return { sucesso: true, itens: [], total: 0, proximo_offset: null, coletor: m.geradoEm };
      const x = (await this._parte(m, n)).find((y) => (imei ? String(y.imei) === imei : String(y.os).toUpperCase() === os));
      return { sucesso: true, itens: x ? [this._limpo(x, eventos)] : [], total: x ? 1 : 0, proximo_offset: null, coletor: m.geradoEm };
    }
    const status = (q.get("status") || "").trim();
    const de = q.get("de"), ate = q.get("ate");
    let lista;
    if (status === "AGUARDANDO_CQE" && m.cqeH && !eventos && !de && !ate) {
      lista = (await this.arq("cqe.json", m.cqeH)).itens || [];
    } else {
      lista = (await this.arq("leve.json", m.leveH)).itens || [];
      if (status) lista = lista.filter((x) => String(x.status || "") === status);
      if (de || ate) lista = lista.filter((x) => { const d = x.recebido_em ? this._dia(x.recebido_em) : ""; return d && (!de || d >= de) && (!ate || d <= ate); });
    }
    const pag = this._pagina(lista, q, 100);
    if (eventos && pag.itens.length) {
      const idx = await this.arq("indice.json", m.indiceH);
      const nums = new Set();
      pag.itens.forEach((x) => { const n = idx[`o:${String(x.os || "").toUpperCase()}`] ?? idx[`i:${x.imei}`]; if (n != null) nums.add(n); });
      const mapa = new Map();
      for (const n of nums) (await this._parte(m, n)).forEach((y) => mapa.set(`${y.os}|${y.imei}`, y));
      pag.itens = pag.itens.map((x) => this._limpo(mapa.get(`${x.os}|${x.imei}`) || x, true));
    } else {
      pag.itens = pag.itens.map((x) => this._limpo(x, false));
    }
    return { sucesso: true, ...pag, coletor: m.geradoEm };
  },
  /** Responde a chamada da tela com os dados do coletor. null = não é rota do coletor. */
  async responder(url) {
    const u = new URL(url, location.href);
    const rota = u.pathname.split("/").pop();
    if (rota !== "api-rastreio-imei" && rota !== "api-movimentacao-enderecos") return null;
    const resp = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
    if (this._semColetorAte > Date.now()) return null;
    let m;
    try {
      m = await this.meta();
    } catch (err) {
      // coletor ainda não publicado (sem /dados/meta.json): segue chamando o WMS direto
      if (/HTTP 404/.test(String(err?.message))) { this._semColetorAte = Date.now() + 5 * 60000; return null; }
      return resp({ sucesso: false, codigo: "COLETOR_INDISPONIVEL", mensagem: String(err?.message || err) }, 503);
    }
    try {
      if (!m.geradoEm || Date.now() - new Date(m.geradoEm).getTime() > this.VELHO_MS) {
        return resp({ sucesso: false, codigo: "COLETOR_DESATUALIZADO", mensagem: `Dados do coletor de ${m.geradoEm || "?"}` }, 503);
      }
      if (rota === "api-movimentacao-enderecos") return resp(await this.movimentacoes(u.searchParams, m));
      const q = u.searchParams;
      const consultaUnica = q.get("imei") || q.get("os") || (q.get("status") === "AGUARDANDO_CQE" && m.cqeH);
      if (!m.partes || (!m.completo && !consultaUnica)) return resp({ sucesso: false, codigo: "COLETOR_CARREGANDO", mensagem: "Coletor ainda montando o rastreio completo" }, 503);
      return resp(await this.rastreio(u.searchParams, m));
    } catch (err) {
      return resp({ sucesso: false, codigo: "COLETOR_INDISPONIVEL", mensagem: String(err?.message || err) }, 503);
    }
  }
};
/**
 * LIMITE DO WMS (01/12): 2 consultas/min por chave, divididas entre TODAS as telas abertas.
 * Cada navegador só tenta: movimentações/lista do CQE 1x por minuto e consultas de 1 aparelho
 * 1x a cada 3 min (vale para todas as abas do navegador). Fora disso responde "limite" na hora,
 * sem chamar o WMS — a tela continua com o último dado bom e tenta de novo na próxima volta.
 * Assim as TVs não brigam pelas consultas e cada uma consegue atualizar a cada poucos minutos.
 */
window.SkylineLimite = {
  INTERVALO_PRIORIDADE_MS: 60000,
  INTERVALO_APARELHO_MS: 180000,
  _ler(k) { try { return Number(localStorage.getItem(k)) || 0; } catch (_) { return this[`_m${k}`] || 0; } },
  _gravar(k, v) { try { localStorage.setItem(k, String(v)); } catch (_) { this[`_m${k}`] = v; } },
  async chamar(url, chamarWms) {
    const q = new URL(url, location.href).searchParams;
    const unico = q.get("imei") || q.get("os");
    const k = unico ? "skyline_wms_prox_aparelho" : "skyline_wms_prox";
    const agora = Date.now();
    if (agora < this._ler(k)) {
      return new Response(JSON.stringify({ sucesso: false, codigo: "LIMITE_LOCAL", mensagem: "Aguardando a vez de consultar o WMS (limite de 2/min)" }), { status: 429, headers: { "content-type": "application/json" } });
    }
    this._gravar(k, agora + (unico ? this.INTERVALO_APARELHO_MS : this.INTERVALO_PRIORIDADE_MS) + Math.random() * 15000);
    const r = await chamarWms();
    if (r.status === 429) {
      // WMS recusou (limite): as TVs das PROD esperam mais (2,5 a 5 min) para sobrar vez para
      // Triagem / Gestão de Peças, que precisam do rastreio para mostrar nomes e pedidos.
      const pag = (location.pathname.split("/").pop() || "").toLowerCase();
      const espera = pag.startsWith("producao-") ? 150000 + Math.random() * 150000 : 45000 + Math.random() * 30000;
      this._gravar(k, Date.now() + espera);
    }
    return r;
  }
};
(function bloquearWms() {
  if (window.__skylineWmsGuard) return;
  window.__skylineWmsGuard = true;
  const original = window.fetch.bind(window);
  window.SkylineColetor._fetch = original;
  window.fetch = function (input, init) {
    const u = String(typeof input === "string" ? input : (input && input.url) || "");
    const pagina = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const liberada = (window.SKYLINE_WMS_LIBERADOS || []).some((p) => pagina.startsWith(String(p).toLowerCase()));
    if (window.SKYLINE_WMS_DESLIGADO && !liberada && u.includes("skywms-api")) {
      return Promise.reject(new Error("API do WMS desligada nos dashboards"));
    }
    if (!u.includes("skywms-api")) return original(input, init);
    // Toda consulta ao WMS vai com a chave da API (x-api-key). Se a tela já mandou uma
    // (ex.: consulta-recebimentos com a chave do recebimento), mantém a dela.
    const chamarWms = () => (async () => {
      const headers = new Headers((init && init.headers) || (input && typeof input !== "string" && input.headers) || undefined);
      if (!headers.has("x-api-key")) {
        let key = window.SKYLINE_MOVIMENTACAO_API_KEY;
        if (!key && typeof SkylineDash !== "undefined" && SkylineDash.getRecebimentoApiKey) {
          try { await SkylineDash.getRecebimentoApiKey(); } catch (_) { /* sem chaves */ }
          key = window.SKYLINE_MOVIMENTACAO_API_KEY;
        }
        if (key) headers.set("x-api-key", key);
      }
      return original(input, { ...(init || {}), headers });
    })();
    // Rastreio e movimentações: responde com os dados do coletor central (não gasta consulta do WMS)
    const metodo = String((init && init.method) || (input && typeof input !== "string" && input.method) || "GET").toUpperCase();
    if (metodo === "GET" && /\/functions\/v1\/(api-rastreio-imei|api-movimentacao-enderecos)(\?|$)/.test(u)) {
      // 08/12: movimentações nas telas de PRODUÇÃO já seguem o rodízio fixo (1 produção por minuto) —
      // não passam pela fila local (ela segurava a vez por 1 a 5 min e a tela perdia o minuto dela)
      const pagAtual = (location.pathname.split("/").pop() || "").toLowerCase();
      const pagProd = pagAtual.startsWith("producao-");
      const ehMov = /\/functions\/v1\/api-movimentacao-enderecos(\?|$)/.test(u);
      // 08/12: nas telas de PRODUÇÃO o rastreio (confirmação de técnico / lista do CQE) fica com o que já está
      // guardado — as 2 consultas/min do WMS ficam todas para as movimentações (Receb. Dia / Acumulado)
      // 14/12: RODÍZIO GERAL (ciclo de 8 min) — a chave do WMS aceita só 2 consultas/min para TODAS as telas.
      // min 0–5 = Produção 1–6 (movimentações, controlado em skyline-producao.js) · min 6 = Triagem / Recebimento ·
      // min 7 = demais telas (Gestão de Produto, Rastreio de Peças/IMEI, CQE, Consolidado, Bancadas…).
      // Fora do seu minuto a tela usa o que já tem (resposta "aguardando a vez", sem gastar consulta do WMS).
      if (!pagProd || /^producao-(bancadas|diversas-marcas)/.test(pagAtual)) {
        const slotPag = /^(triagem|recebimento|imprimir-recebimento)/.test(pagAtual) ? 6 : 7;
        const minAgora = Math.floor(Date.now() / 60000);
        const vez = window.__skylineVezWms || (window.__skylineVezWms = { min: -1, n: 0 });
        if (vez.min !== minAgora) { vez.min = minAgora; vez.n = 0; }
        if (minAgora % 8 !== slotPag || vez.n >= 2) {
          return Promise.resolve(new Response(JSON.stringify({ sucesso: false, codigo: "LIMITE_LOCAL", mensagem: "Aguardando a vez desta tela no rodízio do WMS" }), { status: 429, headers: { "content-type": "application/json" } }));
        }
        vez.n++;
        return chamarWms();
      }
      if (pagProd && !ehMov) {
        return Promise.resolve(new Response(JSON.stringify({ sucesso: false, codigo: "LIMITE_LOCAL", mensagem: "Rastreio pausado nas telas de produção (limite do WMS)" }), { status: 429, headers: { "content-type": "application/json" } }));
      }
      const direto = () => (pagProd && ehMov ? chamarWms() : window.SkylineLimite.chamar(u, chamarWms));
      if (window.SKYLINE_COLETOR === false) return direto();
      return window.SkylineColetor.responder(u).then((r) => r || direto());
    }
    return chamarWms();
  };
})();

/**
 * Utilitários compartilhados dos dashboards Skyline (menu principal).
 */
const SkylineDash = {
  /** Reparo / triagem / gestão / CQE / produção (campos id, Iniciado_Reparo, decisao…) */
  API_REPARO: "https://skywms-api-265182881354.southamerica-east1.run.app/functions/v1/relatorio-reparo",
  /**
   * Recebimento — função Supabase consulta-recebimentos (GET ?de=AAAA-MM-DD&ate=AAAA-MM-DD&pagina=N).
   * Exige a chave no cabeçalho x-api-key; a chave fica em skyline-chaves.js (fora do Git).
   */
  API_RECEBIMENTO: "https://skywms-api-265182881354.southamerica-east1.run.app/functions/v1/consulta-recebimentos",
  /** Webhook antigo do n8n (parou de atualizar) — mantido só como referência. */
  API_RECEBIMENTO_LEGADO: "https://automacao.skylinemobile.com.br/webhook/f16be280-a545-440c-80f4-9481b1dd06f6",
  /** Quando a tela não informa o período, busca os últimos N dias. */
  RECEBIMENTO_DIAS_PADRAO: 120,
  /** Limite de segurança de páginas por consulta. */
  RECEBIMENTO_MAX_PAGINAS: 400,
  /** Movimentações de endereço (hu_id, endereco, serial, created_at) — trilha completa + último local */
  API_MOVIMENTACOES: "https://automacao.skylinemobile.com.br/webhook/480761e2-45b0-45d4-a849-82a991ebe7a9",
  /** Peças solicitadas (serial, descricoes, valor_total) */
  API_PECAS: "https://automacao.skylinemobile.com.br/webhook/873620b8-7633-4e79-99fe-39c8b504b9a4",
  /** Estoque / lista de preços (SKU, Saldo_Principal, Preco Tabela 1…) */
  API_LISTA_PRECOS: "https://automacao.skylinemobile.com.br/webhook/listaprecos",

  HOMOLOG_FIXTURES: {
    "webhook/fi": "data/homolog/reparo.json",
    "functions/v1/relatorio-reparo": "data/homolog/reparo.json",
    "functions/v1/consulta-recebimentos": "data/homolog/recebimento.json",
    "8d085005-6279-410a-882c-051ad2a189cf": "data/homolog/reparo.json",
    "8407c7c4-ba6d-49f9-b31f-d6d2ebddfeaf": "data/homolog/reparo.json",
    "f16be280-a545-440c-80f4-9481b1dd06f6": "data/homolog/recebimento.json",
    "661802e8-eef7-4ca5-981b-645706f5afda": "data/homolog/recebimento.json",
    "30e00080-9b5d-4db8-9d2a-e40d71b8cd5d": "data/homolog/reparo.json",
    "78441d8b-4c63-4299-be48-6017e086e474": "data/homolog/recebimento.json",
    "480761e2-45b0-45d4-a849-82a991ebe7a9": "data/homolog/movimentacoes.json",
    "873620b8-7633-4e79-99fe-39c8b504b9a4": "data/homolog/pecas.json"
  },

  /** Intervalo entre slots do ciclo global de refresh (1 dashboard por slot). */
  REFRESH_SLOT_MS: 30000,

  /** Ordem do ciclo — alinhada ao menu; cada página recarrega a cada N × 30s. */
  // Sem rodízio: cada tela atualiza no próprio intervalo (2 min) para as TVs não apagarem.
  REFRESH_CYCLE_PAGES: [],

  /** TTL padrão para APIs leves (recebimento). Reparo usa cache estendido. */
  FETCH_CACHE_TTL_MS: 60000,

  /** Cache persistente (IndexedDB) — evita baixar ~14 MB de reparo a cada refresh. */
  FETCH_IDB_TTL_MS: 110000,

  /** Bump força limpeza de IndexedDB/local nas TVs após troca de endpoint. */
  CACHE_VERSION: "70",

  /** Payload acima disso: JSON.parse roda em Web Worker. */
  JSON_WORKER_MIN_CHARS: 400000,

  /** Reparo pode levar >2 min em rede lenta ou com API sob carga. */
  DEFAULT_FETCH_TIMEOUT_MS: 300000,

  isProductionHost() {
    const host = location.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1") return false;
    // GitHub Pages + domínio customizado de produção
    if (host.endsWith(".github.io")) return true;
    if (host === "dashskyline.gruposkytech.com") return true;
    return false;
  },

  useHomologData() {
    const params = new URLSearchParams(location.search);
    if (params.get("prod") === "1") return false;
    if (params.get("homolog") === "1") return true;
    return !this.isProductionHost();
  },

  /** true quando a URL força API real (?prod=1), mesmo fora de host de produção. */
  forceProdQuery() {
    return new URLSearchParams(location.search).get("prod") === "1";
  },

  homologFixtureFor(url) {
    const u = String(url || "");
    if (!u) return null;
    for (const [id, path] of Object.entries(this.HOMOLOG_FIXTURES)) {
      if (u.includes(id)) return path;
    }
    return null;
  },

  _cacheReady: null,

  ensureCacheVersion() {
    if (this._cacheReady) return this._cacheReady;
    this._cacheReady = (async () => {
      try {
        const key = "skyline-cache-version";
        const prev = localStorage.getItem(key);
        if (prev === this.CACHE_VERSION) return;
        localStorage.setItem(key, this.CACHE_VERSION);
        this._fetchCache = {};
        this._fetchInflight = {};
        this._idbPromise = null;
        if (typeof indexedDB !== "undefined") {
          await new Promise((resolve) => {
            const req = indexedDB.deleteDatabase("skyline-dash-cache");
            req.onsuccess = () => resolve();
            req.onerror = () => resolve();
            req.onblocked = () => resolve();
          });
        }
        console.info("[SkylineDash] cache local limpo (v" + this.CACHE_VERSION + ")");
      } catch (_) {
        /* ignore */
      }
    })();
    return this._cacheReady;
  },

  async loadHomologManifest() {
    try {
      const res = await fetch(`data/homolog/manifest.json?_t=${Date.now()}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache", Pragma: "no-cache" }
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  initHomologBanner() {
    if (!this.useHomologData()) return;
    if (document.getElementById("homologBanner")) return;

    const banner = document.createElement("div");
    banner.id = "homologBanner";
    banner.className = "homolog-banner";
    banner.innerHTML =
      "<strong>Homologação</strong> — dados locais (sem API de produção). " +
      '<a href="?prod=1">Usar API real</a>';
    document.body.prepend(banner);

    this.loadHomologManifest().then((meta) => {
      if (!meta?.synced_at || !document.getElementById("homologBanner")) return;
      const when = new Date(meta.synced_at).toLocaleString("pt-BR");
      banner.innerHTML =
        `<strong>Homologação</strong> — fixture de ${when}. ` +
        '<a href="?prod=1">Usar API real</a>';
    });
  },

  withHomologQuery(href) {
    if (!this.useHomologData() || !href || href.startsWith("http") || href.startsWith("#")) return href;
    const [path, query = ""] = href.split("?");
    const params = new URLSearchParams(query);
    if (!params.has("homolog") && !params.has("prod")) params.set("homolog", "1");
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  },

  withProdQuery(href) {
    if (!this.forceProdQuery() || !href || href.startsWith("http") || href.startsWith("#")) return href;
    const [path, query = ""] = href.split("?");
    const params = new URLSearchParams(query);
    if (!params.has("homolog") && !params.has("prod")) params.set("prod", "1");
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  },

  bindHomologLinks(root = document) {
    if (!this.useHomologData()) return;
    root.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#") || href.includes("prod=1")) return;
      link.setAttribute("href", this.withHomologQuery(href));
    });
  },

  /** Mantém ?prod=1 ao navegar (ex.: menu com prod=1 → recebimento). */
  bindProdLinks(root = document) {
    if (!this.forceProdQuery()) return;
    root.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#") || href.includes("homolog=1")) return;
      link.setAttribute("href", this.withProdQuery(href));
    });
  },

  todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  toLocalDateStr(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  formatDateBR(iso) {
    if (!iso) return "—";
    const [y, m, d] = this.toLocalDateStr(iso).split("-");
    return `${d}/${m}/${y}`;
  },

  formatPeriodBR(start, end) {
    return `${start.split("-").reverse().join("/")} a ${end.split("-").reverse().join("/")}`;
  },

  normalizeRows(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    const keys = Object.keys(payload);
    // n8n às vezes devolve "data ", "data 1", etc.
    for (const key of keys) {
      const k = String(key).trim().toLowerCase();
      if (k === "data" || k.startsWith("data ")) {
        if (Array.isArray(payload[key])) return payload[key];
      }
    }
    for (const key of keys) {
      if (Array.isArray(payload[key])) return payload[key];
    }
    return [];
  },

  /** Etapas/operações consideradas na triagem e gestão de peças. */
  ETAPAS_OPERACAO: new Set(["reparo", "gestao_pecas"]),
  /** Triagem completa (espelha triagem.html): reparo + gestão peças + limpeza. */
  ETAPAS_TRIAGEM: new Set(["reparo", "gestao_pecas", "limpeza"]),

  resolveOperacao(raw) {
    if (!raw || typeof raw !== "object") return "";
    return String(
      raw.operação ?? raw.operacao ?? raw.etapa_origem ?? raw.ETAPA_ORIGEM ?? ""
    )
      .trim()
      .toLowerCase();
  },

  /** Recebimento: data individual da HU (data_recebimento). */
  resolveRecebimentoDate(raw) {
    if (!raw || typeof raw !== "object") return null;
    const ni = raw.ni;
    if (ni && typeof ni === "object") {
      const nested = ni.data_recebimento ?? ni.dataRecebimento ?? null;
      if (nested) return nested;
    }
    return raw.data_recebimento ?? raw.dataRecebimento ?? null;
  },

  resolveRecebimentoId(raw) {
    if (!raw || typeof raw !== "object") return null;
    return (
      raw.hu_id ??
      raw.nr_item_id ??
      raw.numero ??
      raw.id ??
      raw.hunit ??
      null
    );
  },

  /** Recebimento: dia ignorado nos KPIs e gráficos (YYYY-MM-DD). */
  RECEBIMENTO_DIA_EXCLUIDO: "2026-06-16",

  passesRecebimentoRaw(raw, grupoFiltro = "6151") {
    if (!raw || typeof raw !== "object") return false;
    const grupo = String(raw.grupo ?? raw.Grupo ?? raw.p?.grupo ?? "").trim();
    if (grupo !== String(grupoFiltro)) return false;
    const dataHu = this.resolveRecebimentoDate(raw);
    if (!dataHu) return false;
    if (this.toLocalDateStr(dataHu) === this.RECEBIMENTO_DIA_EXCLUIDO) return false;
    return true;
  },

  /** Gestão: DATA_PEDIDO_SANKHYA (legado) ou Iniciado_Reparo quando Sankhya saiu da API. */
  resolveGestaoDate(raw) {
    if (!raw || typeof raw !== "object") return null;
    return (
      raw.DATA_PEDIDO_SANKHYA ??
      raw.data_pedido_sankhya ??
      raw["Iniciado_Reparo"] ??
      raw.iniciado_reparo ??
      null
    );
  },

  /** Triagem: Data Triagem + operação; Sankhya opcional (triagem.html: requireSankhyaSucesso=false). */
  passesTriagemRaw(raw, etapas = this.ETAPAS_TRIAGEM, opts = {}) {
    if (!raw || typeof raw !== "object") return false;
    const dataTriagem = raw["Data Triagem"] || raw.data_triagem || null;
    if (!dataTriagem) return false;
    if (!etapas.has(this.resolveOperacao(raw))) return false;
    const requireSankhyaSucesso = opts.requireSankhyaSucesso === true;
    if (requireSankhyaSucesso) {
      const sankhya = raw.STATUS_SANKHYA ?? raw.status_sankhya ?? null;
      if (
        sankhya != null &&
        String(sankhya).trim() !== "" &&
        String(sankhya).trim().toLowerCase() !== "sucesso"
      ) {
        return false;
      }
    }
    return true;
  },

  /** Gestão: produto requisitado + data; nova API exige Usuario Solicitação Peça. */
  passesGestaoRaw(raw, etapas = this.ETAPAS_OPERACAO) {
    if (!raw || typeof raw !== "object") return false;
    const produtoId = raw.produto_requisitado_id ?? raw.produto_id_requisitado ?? null;
    if (produtoId == null || String(produtoId).trim() === "") return false;
    if (!this.resolveGestaoDate(raw)) return false;
    if (!etapas.has(this.resolveOperacao(raw))) return false;
    const hasLegacyPedido = !!(raw.DATA_PEDIDO_SANKHYA || raw.data_pedido_sankhya);
    if (!hasLegacyPedido && !raw["Usuario Solicitação Peça"]) return false;
    const sankhya = raw.STATUS_SANKHYA ?? raw.status_sankhya ?? null;
    if (
      sankhya != null &&
      String(sankhya).trim() !== "" &&
      String(sankhya).trim().toLowerCase() !== "sucesso"
    ) {
      return false;
    }
    return true;
  },

  /**
   * Pedido diário real: 1 linha por OS + produto + dia local.
   * Remove duplicatas do webhook Sankhya (mesmo pedido repetido N vezes).
   */
  dedupeGestaoRows(rows) {
    if (!Array.isArray(rows) || !rows.length) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row) continue;
      const os = row.id != null && String(row.id).trim() !== "" ? String(row.id).trim() : `row:${i}`;
      const produto = String(row.produto_requisitado_id || "").trim();
      const dia = this.toLocalDateStr(row.data_pedido_sankhya) || "";
      if (!produto || !dia) continue;
      const key = `${os}|${produto}|${dia}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(row);
    }
    return out;
  },

  /** Motivos de reprova que não entram nos KPIs/gráficos do CQE. */
  isCqeMotivoIgnorado(motivo) {
    const norm = this.normCqeMotivoText(motivo)
      .replace(/[.,;:!?\-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!norm) return false;
    if (norm === "teste") return true;
    // Motivo operacional: retorno ao técnico — não contabilizar no dash.
    if (norm === "retorno ao tecnico") return true;
    if (norm.includes("retorno ao tecnico")) return true;
    return false;
  },

  /** Alias legado — usa a lista completa de motivos ignorados. */
  isCqeMotivoTeste(motivo) {
    return this.isCqeMotivoIgnorado(motivo);
  },

  /**
   * Catálogo oficial de motivos de reprovação (CQE / CQE Gestão).
   * Homolog: normaliza motivo livre → Categoria · Item.
   */
  CQE_MOTIVOS_REPROVACAO: [
    { categoria: "Alimentação e Energia", item: "Liga/Desliga", keys: ["liga/desliga", "liga desliga", "nao liga", "não liga", "desliga", "power on", "power off"] },
    { categoria: "Alimentação e Energia", item: "Bateria", keys: ["bateria", "battery", "autonomia"] },
    { categoria: "Alimentação e Energia", item: "Carregamento", keys: ["carregamento", "carregador", "carga", "conector carga", "usb-c", "usb c"] },
    { categoria: "Tela", item: "Display", keys: ["display", "tela", "lcd", "oled", "mancha", "image burn", "imagem"] },
    { categoria: "Tela", item: "Touch", keys: ["touch", "toque", "touchscreen", "digitador"] },
    { categoria: "Biometria", item: "Face ID", keys: ["face id", "faceid", "reconhecimento facial", "true depth"] },
    { categoria: "Biometria", item: "Fingerprint", keys: ["fingerprint", "biometria", "digital", "sensor digital", "leitor digital"] },
    { categoria: "Câmeras", item: "Traseira", keys: ["camera traseira", "câmera traseira", "traseira", "camera back", "cam traseira"] },
    { categoria: "Câmeras", item: "Frontal", keys: ["camera frontal", "câmera frontal", "frontal", "selfie"] },
    { categoria: "Câmeras", item: "Lentes", keys: ["lente", "lentes", "vidro camera", "vidro câmera"] },
    { categoria: "Câmeras", item: "Molduras", keys: ["moldura", "molduras", "aro camera", "aro câmera"] },
    { categoria: "Áudio", item: "Speaker", keys: ["speaker", "alto falante", "alto-falante", "altofalante", "som externo"] },
    { categoria: "Áudio", item: "Auricular", keys: ["auricular", "earpiece", "fone interno"] },
    { categoria: "Áudio", item: "Microfone", keys: ["microfone", "mic ", "microfone"] },
    { categoria: "Vibração", item: "Vibracall", keys: ["vibracall", "vibracao", "vibração", "vibra", "taptic"] },
    { categoria: "Botões", item: "Power", keys: ["botao power", "botão power", "power", "botao liga", "botão liga"] },
    { categoria: "Botões", item: "Volume", keys: ["volume", "botao volume", "botão volume"] },
    { categoria: "Botões", item: "Home/Bixby", keys: ["home/bixby", "home", "bixby", "botao home", "botão home"] },
    { categoria: "Conectividade", item: "Rede Móvel", keys: ["rede movel", "rede móvel", "sinal", "chip", "4g", "5g", "gsm", "antenna", "antena"] },
    { categoria: "Conectividade", item: "Wi-Fi", keys: ["wi-fi", "wifi", "wlan"] },
    { categoria: "Conectividade", item: "Bluetooth", keys: ["bluetooth", "bt "] },
    { categoria: "Conectividade", item: "NFC", keys: ["nfc"] },
    { categoria: "Conectividade", item: "GPS", keys: ["gps", "localizacao", "localização"] },
    { categoria: "Gaveta de Chip", item: "Slot", keys: ["gaveta", "slot", "bandeja", "sim tray", "chip tray"] },
    { categoria: "Carcaça", item: "Estrutura", keys: ["carcaca", "carcaça", "estrutura", "chassi", "frame", "lateral"] },
    { categoria: "Tampa", item: "Acabamento", keys: ["tampa", "acabamento", "traseira estetica", "descasca", "pintura"] },
    { categoria: "Software", item: "Sistema", keys: ["software", "sistema", "ios", "android", "firmware", "bootloop", "travando"] },
    { categoria: "Sensores", item: "Hardware", keys: ["sensor", "sensores", "proximidade", "giroscopio", "giroscópio", "acelerometro", "acelerômetro", "hardware"] }
  ],

  normCqeMotivoText(motivo) {
    return String(motivo || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
  },

  /** Homolog: mapeia texto livre → catálogo. Produção: retorna null (sem match forçado). */
  matchCqeMotivoCatalog(motivo) {
    const text = this.normCqeMotivoText(motivo);
    if (!text || text === "sem motivo informado" || text === "teste") return null;
    let best = null;
    let bestScore = 0;
    for (const row of this.CQE_MOTIVOS_REPROVACAO) {
      for (const key of row.keys) {
        const k = this.normCqeMotivoText(key);
        if (!k) continue;
        if (text === k || text.includes(k)) {
          const score = k.length;
          if (score > bestScore) {
            bestScore = score;
            best = row;
          }
        }
      }
    }
    return best;
  },

  normalizeCqeMotivoReprovacao(motivo) {
    const raw = String(motivo || "").trim() || "Sem motivo informado";
    if (!this.useHomologData()) {
      return {
        raw,
        categoria: null,
        item: null,
        label: raw,
        matched: false
      };
    }
    const hit = this.matchCqeMotivoCatalog(raw);
    if (!hit) {
      return {
        raw,
        categoria: null,
        item: null,
        label: raw,
        matched: false
      };
    }
    return {
      raw,
      categoria: hit.categoria,
      item: hit.item,
      label: `${hit.categoria} · ${hit.item}`,
      matched: true
    };
  },

  /** Gráfico/funil de motivos CQE — label completo (catálogo em homolog; texto integral em produção). */
  cqeMotivoChartKey(motivo) {
    const label = this.normalizeCqeMotivoReprovacao(motivo).label;
    return String(label || motivo || "").trim() || "Sem motivo informado";
  },

  resolveCqeGravidade(motivo, categoria = null) {
    const cat = this.normCqeMotivoText(categoria || "");
    if (cat) {
      if (["alimentacao e energia", "tela", "software", "sensores"].includes(cat)) return "Alta";
      if (["cameras", "audio", "conectividade", "biometria"].includes(cat)) return "Média";
      if (["tampa", "carcaca", "gaveta de chip", "botoes", "vibracao"].includes(cat)) return "Baixa";
    }
    const m = this.normCqeMotivoText(motivo);
    if (/tela|display|nao liga|curto|sucat|placa|oxid|software|sistema/.test(m)) return "Alta";
    if (/botao|conector|camera|audio|microfone|carreg|wifi|bluetooth|nfc|gps/.test(m)) return "Média";
    if (/arranh|estet|limpeza|capa|adesiv|tampa|acabamento/.test(m)) return "Baixa";
    return "Média";
  },

  normCqeUserKey(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  },

  /** Inspetores de qualidade — reprovações contam como Usuario X nos gráficos de reparo. */
  CQE_USUARIOS_REPROV_X: new Set(["fran romao", "renata emely"]),

  CQE_USUARIOS_EXCLUIDOS_REPROV: new Set([
    "ewerton souza",
    "ewerton souza implantacao log smart",
    "helen",
    "bruno marcos",
    "josefa alves"
  ]),

  bucketCqeUsuarioReprov(nome) {
    const k = this.normCqeUserKey(nome);
    if (this.CQE_USUARIOS_REPROV_X.has(k)) return "Usuario X";
    return String(nome || "—").trim() || "—";
  },

  isCqeUsuarioReprovContavel(nome) {
    const k = this.normCqeUserKey(nome);
    if (!k || k === "—") return false;
    if (this.CQE_USUARIOS_EXCLUIDOS_REPROV.has(k)) return false;
    return true;
  },

  matchesCqeUsuarioReprovBucket(usuarioFinal, bucket) {
    if (bucket === "Usuario X") {
      return this.CQE_USUARIOS_REPROV_X.has(this.normCqeUserKey(usuarioFinal));
    }
    return String(usuarioFinal || "").trim() === bucket;
  },

  aggregateCqeTaxaReprovTecnico(rows) {
    const stats = new Map();
    rows.forEach((r) => {
      if (!this.isCqeUsuarioReprovContavel(r.usuario_final)) return;
      const nome = this.bucketCqeUsuarioReprov(r.usuario_final);
      if (!stats.has(nome)) stats.set(nome, { a: 0, r: 0 });
      const t = stats.get(nome);
      if (r.decisao === "aprovado") t.a++;
      else if (r.decisao === "reprovado") t.r++;
    });
    return [...stats.entries()]
      .map(([nome, t]) => {
        const total = t.a + t.r;
        const pct = total ? (t.r / total) * 100 : 0;
        return { nome, pct, reprov: t.r, total };
      })
      .filter((x) => x.total > 0)
      .sort((a, b) => b.pct - a.pct || b.reprov - a.reprov);
  },

  /** CQE: data da inspeção (campo Data_qualidade). Fallback para datas legadas. */
  resolveCqeQualidadeDate(raw, decisao = null) {
    if (!raw || typeof raw !== "object") return null;
    const qualidade =
      raw.Data_qualidade ??
      raw.data_qualidade ??
      raw.DATA_QUALIDADE ??
      null;
    if (qualidade) return qualidade;
    return this.resolveCqeDate(raw, decisao);
  },

  /** CQE: aprovado → DATA_PEDIDO_SANKHYA; reprovado → Fim do Reparo (data da inspeção). */
  resolveCqeDate(raw, decisao = null) {
    if (!raw || typeof raw !== "object") return null;
    const fim = raw["Fim do Reparo"] || null;
    const sankhya = raw.DATA_PEDIDO_SANKHYA || raw.data_pedido_sankhya || null;
    let dec = String(decisao || "").trim().toLowerCase();
    if (!dec && raw.decisao) {
      const v = String(raw.decisao).trim().toLowerCase();
      if (v.includes("reprov")) dec = "reprovado";
      else if (v.includes("aprov")) dec = "aprovado";
    }
    if (dec === "reprovado") return fim || sankhya || null;
    return sankhya || fim || null;
  },

  /** CQE: ignora reprova com motivo teste / retorno ao técnico; mesmo id no dia conta 1x por decisão. */
  processCqeRows(rows, dateField = "data_qualidade") {
    const seen = new Set();
    const result = [];

    rows.forEach((row) => {
      if (
        row.decisao === "reprovado" &&
        this.isCqeMotivoIgnorado(row.motivo_raw || row.motivo)
      ) {
        return;
      }

      const id = row.id != null && String(row.id).trim() !== "" ? String(row.id).trim() : null;
      if (id) {
        const day = this.toLocalDateStr(row[dateField]);
        const key = `${id}|${day}|${row.decisao}`;
        if (seen.has(key)) return;
        seen.add(key);
      }

      result.push(row);
    });

    return result;
  },

  /** Mantém um registro por ID (última ocorrência prevalece). */
  distinctById(rows, idField = "id") {
    const map = new Map();
    const noId = [];
    rows.forEach((row) => {
      const rawId = row?.[idField];
      if (rawId == null || String(rawId).trim() === "") {
        noId.push(row);
        return;
      }
      map.set(String(rawId).trim(), row);
    });
    return [...map.values(), ...noId];
  },

  filterByDateField(rows, start, end, field) {
    return rows.filter((r) => {
      const raw = r[field];
      if (!raw) return false;
      const local = this.toLocalDateStr(raw);
      return local >= start && local <= end;
    });
  },

  filterByAnyDateField(rows, start, end, fields) {
    return rows.filter((r) =>
      fields.some((field) => {
        const raw = r[field];
        if (!raw) return false;
        const local = this.toLocalDateStr(raw);
        return local >= start && local <= end;
      })
    );
  },

  aggregateCount(rows, keyFn) {
    const map = new Map();
    rows.forEach((r) => {
      const key = keyFn(r);
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  },

  /** Hora do timestamp. UTC legado (+1 no rótulo); useLocal=true usa hora real do navegador. */
  hourBucketFromIso(iso, useLocal = false) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const h = useLocal ? d.getHours() : d.getUTCHours();
    return useLocal ? h : h + 1;
  },

  /** Faixas horárias. Com useLocal: 08:00–08:59 → 08h. Sem useLocal (UTC legado): +1 no rótulo. */
  aggregateHourBuckets(rows, dateField, fromHour = 8, toHour = 17, options = {}) {
    const useLocal = !!options.useLocal;
    const skip = new Set(options.skipHours || []);
    const firstBucket = useLocal ? fromHour : fromHour + 1;
    const counts = new Map();
    for (let b = firstBucket; b <= toHour; b++) {
      if (!skip.has(b)) counts.set(b, 0);
    }

    rows.forEach((row) => {
      const raw = row[dateField];
      if (!raw) return;
      const bucket = this.hourBucketFromIso(raw, useLocal);
      if (bucket == null || skip.has(bucket)) return;
      if (bucket >= firstBucket && bucket <= toHour) {
        counts.set(bucket, (counts.get(bucket) || 0) + 1);
      }
    });

    return [...counts.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([hour, count]) => [`${String(hour).padStart(2, "0")}h`, count]);
  },

  getCurrentHourBucket(fromHour = 8, toHour = 17, useLocal = false) {
    const h = useLocal ? new Date().getHours() : new Date().getUTCHours();
    const bucket = useLocal ? h : h + 1;
    const firstBucket = useLocal ? fromHour : fromHour + 1;
    if (bucket < firstBucket) return firstBucket - 1;
    if (bucket > toHour) return toHour;
    return bucket;
  },

  /** Oculta linha/rótulo das horas futuras quando o período inclui hoje. */
  maskFutureHourLineValues(byHour, endDate, fromHour = 8, toHour = 17, options = {}) {
    if (endDate !== this.todayISO()) {
      return byHour.map(([, count]) => count);
    }
    const currentBucket = this.getCurrentHourBucket(fromHour, toHour, !!options.useLocal);
    return byHour.map(([label, count]) => {
      const hour = parseInt(label, 10);
      return hour > currentBucket ? null : count;
    });
  },

  normalizeBrandToken(word) {
    return String(word || "")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();
  },

  isGenericBrandPrefix(word) {
    const key = this.normalizeBrandToken(word);
    return key === "APARELHOS" || key === "APARELHO";
  },

  /** Primeira palavra útil da descrição; pula prefixos genéricos (APARELHOS). */
  resolveBrandWord(text) {
    if (!text || text === "—") return null;
    const words = String(text).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    let idx = 0;
    while (idx < words.length - 1 && this.isGenericBrandPrefix(words[idx])) idx++;
    return words[idx] || null;
  },

  extractFirstWord(text) {
    return this.resolveBrandWord(text) || "Outros";
  },

  normalizeBrandName(text) {
    const first = this.resolveBrandWord(text);
    if (!first) return "Outros";
    const key = String(first).toUpperCase();
    const aliases = { XIAMO: "XIAOMI" };
    return aliases[key] || key;
  },

  titleCaseWords(name) {
    if (!name || name === "—") return name ?? "—";
    return String(name)
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  },

  shortName(fullName) {
    if (!fullName || fullName === "—") return "—";
    return this.titleCaseWords(String(fullName).trim().split(/\s+/).slice(0, 2).join(" "));
  },

  USER_NAME_ALIASES: [
    { from: "ewerton souza implantação log smart", to: "Helen" },
    { from: "ewerton souza implantacao log smart", to: "Helen" },
    { from: "fran", to: "Fran Romão" },
    { from: "fran romao", to: "Fran Romão" },
    { from: "fran romão", to: "Fran Romão" },
    { from: "sheila", to: "Sheila Ferreira" },
    { from: "sheila ferreira", to: "Sheila Ferreira" },
    // Allef (PROD3): o login dele é "Allef Moises" — mostra só "Allef" para não confundir com o Moisés (PROD14)
    { from: "allef moises", to: "Allef" },
    { from: "allef moisés", to: "Allef" },
    { from: "allef.moises@gruposkytech.com.br", to: "Allef" },
    // 25/11: contas das bancadas — mostra o nome do técnico (PROD6 Alan, PROD9 Gustavo Mendes, PROD12 Douglas, PROD15 Erick)
    { from: "alan.farias@gruposkytech.com.br", to: "Alan" },
    { from: "nicolas.baldiviezo@gruposkytech.com.br", to: "Nicolas Baldiviezo" },
    { from: "joao.pedro@gruposkytech.com.br", to: "João Pedro" },
    { from: "gustavo.mendes@gruposkytech.com.br", to: "Gustavo Mendes" },
    { from: "douglas.domingos@gruposkytech.com.br", to: "Douglas Domingos" },
    { from: "erick.rodrigo@gruposkytech.com.br", to: "Erick Rodrigo" }
  ],

  normalizeUserName(name) {
    if (name == null || name === "—") return name ?? "—";
    const trimmed = String(name).trim();
    const norm = trimmed
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    for (const { from, to } of this.USER_NAME_ALIASES) {
      const fromNorm = from
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      if (norm === fromNorm) return to;
    }
    return this.titleCaseWords(trimmed);
  },

  showStatus(el, msg, isError) {
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || "";
    el.classList.toggle("error", !!isError);
  },

  _autoRefreshTimer: null,
  _autoRefreshBusy: false,
  _autoRefreshFn: null,
  _refreshCycleMeta: null,
  _fetchCache: {},
  _fetchInflight: {},
  _idbPromise: null,
  _jsonWorker: null,
  _lastFetchAt: 0,
  _initialLoadTimer: null,
  _slotCountdownTimer: null,
  _dayRolloverState: null,
  _dayWatchTimer: null,

  getRefreshCycleIndex() {
    const page = (location.pathname.split("/").pop() || "").split("?")[0];
    const idx = this.REFRESH_CYCLE_PAGES.indexOf(page);
    return idx >= 0 ? idx : -1;
  },

  getRefreshCycleMeta() {
    const index = this.getRefreshCycleIndex();
    if (index < 0) return null;
    const total = this.REFRESH_CYCLE_PAGES.length;
    return {
      index,
      total,
      slotMs: this.REFRESH_SLOT_MS,
      cycleMs: total * this.REFRESH_SLOT_MS
    };
  },

  msUntilNextRefreshSlot(index) {
    const slotMs = this.REFRESH_SLOT_MS;
    const cycleMs = this.REFRESH_CYCLE_PAGES.length * slotMs;
    const posInCycle = Date.now() % cycleMs;
    const slotStart = index * slotMs;
    const slotEnd = slotStart + slotMs;
    if (posInCycle >= slotStart && posInCycle < slotEnd) return 0;
    if (posInCycle < slotStart) return slotStart - posInCycle;
    return cycleMs - posInCycle + slotStart;
  },

  clearSlotCountdown() {
    if (this._slotCountdownTimer) {
      clearTimeout(this._slotCountdownTimer);
      this._slotCountdownTimer = null;
    }
  },

  showSlotCountdown(delayMs, meta) {
    this._ensureRefreshClock();
    const el = document.getElementById("lastRefresh");
    if (!el) return;
    const endAt = Date.now() + delayMs;
    const update = () => {
      const left = Math.max(0, endAt - Date.now());
      const sec = Math.ceil(left / 1000);
      el.textContent = `Aguardando slot ${meta.index + 1}/${meta.total} · ${sec}s`;
      if (left > 0) this._slotCountdownTimer = setTimeout(update, 1000);
    };
    this.clearSlotCountdown();
    update();
  },

  scheduleInitialLoad(reloadFn) {
    if (!reloadFn) return;
    const cycleMeta = this.getRefreshCycleMeta();
    if (cycleMeta) this._refreshCycleMeta = cycleMeta;
    reloadFn();
  },

  _fetchCacheKey(url) {
    return String(url).split("?")[0];
  },

  isReparoWebhook(url) {
    const u = String(url);
    return (
      u.includes("/webhook/fi") ||
      u.includes("/functions/v1/relatorio-reparo") ||
      u.includes("8d085005") ||
      u.includes("8407c7c4") ||
      u.includes("30e00080")
    );
  },

  isRecebimentoWebhook(url) {
    const u = String(url);
    return (
      u.includes("/functions/v1/consulta-recebimentos") ||
      u.includes("f16be280") || u.includes("661802e8") || u.includes("78441d8b")
    );
  },

  getFetchCacheTtl(url) {
    if (this.isReparoWebhook(url)) return this.FETCH_IDB_TTL_MS;
    if (this.isRecebimentoWebhook(url)) return this.FETCH_IDB_TTL_MS;
    return this.FETCH_CACHE_TTL_MS;
  },

  _getJsonWorker() {
    // Worker one-shot por parse (evita hang com vários fetchWebhook em paralelo)
    try {
      return new Worker("skyline-json-worker.js?v=3");
    } catch {
      return null;
    }
  },

  parseJsonAsync(text) {
    const payload = String(text ?? "");
    if (payload.length < this.JSON_WORKER_MIN_CHARS) {
      return Promise.resolve(JSON.parse(payload));
    }
    const worker = this._getJsonWorker();
    if (!worker) {
      return Promise.resolve(JSON.parse(payload));
    }
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (fn) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          worker.terminate();
        } catch {
          /* ignore */
        }
        fn();
      };
      const fallbackMain = () => {
        try {
          resolve(JSON.parse(payload));
        } catch (err) {
          reject(err);
        }
      };
      // Se o Worker travar/cache antigo sem id, não deixa a página eternamente em loading
      const timer = setTimeout(() => finish(fallbackMain), 20000);
      worker.onmessage = (event) => {
        const data = event.data;
        if (data && data.ok) finish(() => resolve(data.data));
        else finish(() => reject(new Error(data?.error || "Resposta inválida (não é JSON)")));
      };
      worker.onerror = () => finish(fallbackMain);
      try {
        worker.postMessage({ id: 1, text: payload });
      } catch {
        finish(fallbackMain);
      }
    });
  },

  /** Pré-carrega APIs em background (ex.: menu antes de abrir um dashboard). */
  warmCaches() {
    if (this.useHomologData()) return;
    [this.API_REPARO, this.API_RECEBIMENTO, this.API_MOVIMENTACOES, this.API_PECAS].forEach((url) => {
      const key = this._fetchCacheKey(url);
      this._readFetchCache(key, this.getFetchCacheTtl(url)).then((cached) => {
        if (cached || this._fetchInflight[key]) return;
        this.fetchWebhook(url).catch(() => {});
      });
    });
  },

  clearFetchCache() {
    this._fetchCache = {};
    this._clearIdbFetchCache();
  },

  _initIdb() {
    if (this._idbPromise) return this._idbPromise;
    if (typeof indexedDB === "undefined") {
      this._idbPromise = Promise.resolve(null);
      return this._idbPromise;
    }
    this._idbPromise = new Promise((resolve) => {
      const req = indexedDB.open("skyline-dash-cache", 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("fetch", { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return this._idbPromise;
  },

  async _idbGetFetch(key) {
    try {
      const db = await this._initIdb();
      if (!db) return null;
      return await new Promise((resolve) => {
        const tx = db.transaction("fetch", "readonly");
        const req = tx.objectStore("fetch").get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  },

  async _idbSetFetch(key, data, at) {
    try {
      const db = await this._initIdb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction("fetch", "readwrite");
        tx.objectStore("fetch").put({ key, data, at });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      /* quota / TV sem IDB */
    }
  },

  _clearIdbFetchCache() {
    this._initIdb().then((db) => {
      if (!db) return;
      try {
        db.transaction("fetch", "readwrite").objectStore("fetch").clear();
      } catch {
        /* ignore */
      }
    });
  },

  async _readFetchCache(key, ttlMs) {
    const now = Date.now();
    const mem = this._fetchCache[key];
    if (mem && now - mem.at < ttlMs) return mem;

    const idb = await this._idbGetFetch(key);
    if (idb && now - idb.at < this.FETCH_IDB_TTL_MS) {
      this._fetchCache[key] = { data: idb.data, at: idb.at };
      if (now - idb.at < ttlMs) return this._fetchCache[key];
    }
    return idb && now - idb.at < this.FETCH_IDB_TTL_MS ? idb : null;
  },

  _ensureRefreshClock() {
    if (document.getElementById("lastRefresh")) return;
    const el = document.createElement("span");
    el.id = "lastRefresh";
    el.className = "last-refresh";
    const anchor = document.querySelector(".dash-toolbar") || document.querySelector(".page");
    anchor?.appendChild(el);
  },

  markRefresh() {
    this._ensureRefreshClock();
    const el = document.getElementById("lastRefresh");
    if (!el) return;
    const now = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const meta = this._refreshCycleMeta || this.getRefreshCycleMeta();
    if (meta) {
      const everyMin = meta.cycleMs / 60000;
      el.textContent =
        `Atualizado às ${now} · ciclo 30s (${meta.index + 1}/${meta.total}) · recarga a cada ${everyMin} min`;
    } else {
      el.textContent = `Atualizado às ${now} · atualiza a cada ${Math.round((this._autoRefreshMs || 120000) / 60000)} min`;
    }
  },

  stopAutoRefresh() {
    if (this._autoRefreshTimer) {
      clearTimeout(this._autoRefreshTimer);
      this._autoRefreshTimer = null;
    }
  },

  checkDayRollover() {
    const state = this._dayRolloverState;
    if (!state) return false;

    const hoje = this.todayISO();
    if (hoje === state.lastDay) return false;

    state.lastDay = hoje;
    if (state.startEl) state.startEl.value = hoje;
    if (state.endEl) state.endEl.value = hoje;
    return true;
  },

  startDayWatch() {
    if (this._dayWatchTimer) clearInterval(this._dayWatchTimer);

    this._dayWatchTimer = setInterval(() => {
      if (!this.checkDayRollover()) return;
      const { reload, onChange } = this._dayRolloverState || {};
      if (reload) reload();
      else onChange?.();
    }, 60000);
  },

  startAutoRefresh(fn, intervalMs = 120000) {
    this.stopAutoRefresh();
    if (!fn || intervalMs <= 0) return;
    this._autoRefreshMs = intervalMs;

    this._ensureRefreshClock();
    const cycleMeta = this.getRefreshCycleMeta();
    this._refreshCycleMeta = cycleMeta;

    const run = async () => {
      // atualização anterior travada (rede da TV caiu no meio): não fica parado para sempre
      if (this._autoRefreshBusy && Date.now() - (this._autoRefreshBusyAt || 0) < 4 * 60000) return;
      this._autoRefreshBusy = true;
      this._autoRefreshBusyAt = Date.now();
      try {
        if (typeof SkylineVersion !== "undefined") await SkylineVersion.check();
        this.checkDayRollover();
        await Promise.resolve(fn());
        window.__skylineUltimaAtualizacaoOk = Date.now();
      } catch (err) {
        console.error("[SkylineDash] auto-refresh:", err);
      } finally {
        this._autoRefreshBusy = false;
      }
    };

    this._autoRefreshFn = run;

    const schedule = (delayMs) => {
      this._autoRefreshTimer = setTimeout(async () => {
        await run();
        schedule(cycleMeta ? cycleMeta.cycleMs : intervalMs);
      }, delayMs);
    };

    schedule(cycleMeta ? this.msUntilNextRefreshSlot(cycleMeta.index) : intervalMs);

    if (!this._visibilityBound) {
      this._visibilityBound = true;
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) return;
        if (typeof SkylineVersion !== "undefined") SkylineVersion.check();
        const dayChanged = this.checkDayRollover();
        const { reload, onChange } = this._dayRolloverState || {};
        if (dayChanged && reload) reload();
        else if (dayChanged && onChange) onChange();
        else if (this._autoRefreshFn) {
          const ttl = Math.max(this.FETCH_CACHE_TTL_MS, this.FETCH_IDB_TTL_MS);
          if (Date.now() - this._lastFetchAt < ttl) return;
          this._autoRefreshFn();
        }
      });
    }
  },

  bindDateFilters({ onChange, onToday, onReload, autoRefreshMs = 120000 }) {
    const startEl = document.getElementById("dateStart");
    const endEl = document.getElementById("dateEnd");
    const today = this.todayISO();
    if (startEl) startEl.value = today;
    if (endEl) endEl.value = today;

    const reload = onReload
      ? async () => {
          await Promise.resolve(onReload());
          this.markRefresh();
        }
      : null;

    this._dayRolloverState = { lastDay: today, startEl, endEl, onChange, reload };
    this.startDayWatch();

    document.getElementById("btnApply")?.addEventListener("click", onChange);
    document.getElementById("btnToday")?.addEventListener("click", () => {
      const hoje = this.todayISO();
      if (startEl) startEl.value = hoje;
      if (endEl) endEl.value = hoje;
      if (this._dayRolloverState) this._dayRolloverState.lastDay = hoje;
      onToday?.() ?? onChange();
    });
    document.getElementById("btnReload")?.addEventListener("click", () => {
      this.clearFetchCache();
      reload?.();
    });
    startEl?.addEventListener("change", onChange);
    endEl?.addEventListener("change", onChange);

    if (reload) {
      this.startAutoRefresh(reload, autoRefreshMs);
      this.scheduleInitialLoad(reload);
    }

    return { startEl, endEl, reload };
  },

  getDateRange() {
    const start = document.getElementById("dateStart")?.value;
    const end = document.getElementById("dateEnd")?.value;
    return { start, end };
  },

  /* ═════ Recebimento — API consulta-recebimentos (Supabase) ═════ */

  _chavesPromise: null,

  /** Carrega skyline-chaves.js (não versionado) uma vez e devolve a chave do recebimento. */
  async getRecebimentoApiKey() {
    if (typeof window !== "undefined" && window.SKYLINE_RECEBIMENTO_API_KEY) {
      return window.SKYLINE_RECEBIMENTO_API_KEY;
    }
    if (!this._chavesPromise) {
      this._chavesPromise = new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = `skyline-chaves.js?_t=${Date.now()}`;
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.appendChild(s);
      });
    }
    await this._chavesPromise;
    const key = typeof window !== "undefined" ? window.SKYLINE_RECEBIMENTO_API_KEY : null;
    if (!key) {
      throw new Error("Chave da API de recebimento não configurada (arquivo skyline-chaves.js).");
    }
    return key;
  },

  _isoAddDays(iso, delta) {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() + delta);
    return this.toLocalDateStr(d.toISOString());
  },

  /** Total de páginas informado pela API (se houver). */
  _recebimentoTotalPaginas(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
    const keys = ["total_paginas", "totalPaginas", "paginas", "total_pages", "totalPages", "last_page", "lastPage"];
    for (const k of keys) {
      const v = Number(payload[k] ?? payload.meta?.[k] ?? payload.paginacao?.[k]);
      if (Number.isFinite(v) && v > 0) return v;
    }
    return null;
  },

  /** A API indica que não há próxima página? (true/false/null = não informa) */
  _recebimentoTemProxima(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
    const src = { ...payload, ...(payload.meta || {}), ...(payload.paginacao || {}) };
    for (const k of ["tem_proxima", "temProxima", "has_more", "hasMore", "has_next", "hasNext"]) {
      if (typeof src[k] === "boolean") return src[k];
    }
    for (const k of ["proxima_pagina", "proximaPagina", "next_page", "nextPage", "next"]) {
      if (k in src) return src[k] != null && src[k] !== false && src[k] !== "";
    }
    return null;
  },

  /**
   * Normaliza nomes de campos da API nova para os que as telas já usam
   * (data_recebimento, grupo, hu_id, descricao, usuario_recebimento, prod_cprod).
   * Só preenche quando o campo esperado não veio.
   */
  adaptRecebimentoRow(raw) {
    if (!raw || typeof raw !== "object") return raw;
    const r = { ...raw };
    const first = (...keys) => {
      for (const k of keys) {
        const v = raw[k];
        if (v != null && String(v).trim() !== "") return v;
      }
      return undefined;
    };
    if (r.data_recebimento == null) {
      const v = first("data_entrada", "dataRecebimento", "DATA_RECEBIMENTO", "data_recebido", "recebido_em", "dt_recebimento", "data");
      if (v !== undefined) r.data_recebimento = v;
    }
    if (r.grupo == null && r.Grupo == null) {
      const v = first("GRUPO", "grupo_id", "id_grupo", "codigo_grupo", "cod_grupo");
      if (v !== undefined) r.grupo = v;
    }
    if (r.hu_id == null) {
      const v = first("hu", "HU", "huId", "hunit", "id_hu");
      if (v !== undefined) r.hu_id = v;
    }
    if (r.descricao == null) {
      const v = first("DESCRICAO", "descricao_produto", "produto", "Produto", "modelo");
      if (v !== undefined) r.descricao = v;
    }
    if (r.usuario_recebimento == null) {
      const v = first("usuario", "USUARIO", "usuarioRecebimento", "recebido_por", "operador");
      if (v !== undefined) r.usuario_recebimento = v;
    }
    if (r.prod_cprod == null) {
      const v = first("cprod", "codigo_produto", "sku", "SKU");
      if (v !== undefined) r.prod_cprod = v;
    }
    return r;
  },

  /**
   * A API consulta-recebimentos devolve NOTAS FISCAIS:
   *   { numero_nf, chave_nfe, status, data_entrada: "AAAA-MM-DD", fornecedor: {nome},
   *     itens: [{ sku, marca, quantidade }] }
   * Cada unidade de item vira 1 registro (1 aparelho recebido), no formato que as telas usam.
   * A API não informa horário, HU, grupo nem usuário do recebimento.
   */
  expandRecebimentoNF(nf) {
    const itens = Array.isArray(nf.itens) ? nf.itens : [];
    const data = nf.data_entrada || nf.data_recebimento || null;
    // Só data (sem hora): fixa 12:00 local para não "voltar" um dia no fuso de Brasília
    const dataLocal = data && /^\d{4}-\d{2}-\d{2}$/.test(String(data)) ? `${data}T12:00:00` : data;
    const fornecedor = String(nf.fornecedor?.nome || nf.fornecedor || "—").trim() || "—";
    const nfId = nf.chave_nfe || `${nf.numero_nf || "nf"}-${nf.serie || ""}`;
    const out = [];
    itens.forEach((item, idx) => {
      const qtd = Math.max(1, Math.round(Number(item.quantidade) || 1));
      const marca = String(item.marca || "").trim() || "SEM MARCA";
      for (let u = 0; u < qtd; u++) {
        out.push({
          hu_id: `${nfId}|${idx}|${u}`,
          data_recebimento: dataLocal,
          descricao: marca,
          marca,
          prod_cprod: item.sku || "—",
          usuario_recebimento: fornecedor,
          numero_nf: nf.numero_nf ?? null,
          chave_nfe: nf.chave_nfe ?? null,
          status_nf: nf.status ?? null,
          data_emissao: nf.data_emissao ?? null,
          _origem: "nf",
          _semHora: true
        });
      }
    });
    return out;
  },

  /** Algum registro traz o grupo? (se a API não enviar, o filtro 6151 não pode ser aplicado) */
  recebimentoTemGrupo(rows) {
    return (rows || []).some((r) => {
      const g = r && (r.grupo ?? r.Grupo ?? r.p?.grupo);
      return g != null && String(g).trim() !== "";
    });
  },

  async _fetchRecebimentoPagina(de, ate, pagina, key, timeoutMs, headerName) {
    const url = `${this.API_RECEBIMENTO}?de=${encodeURIComponent(de)}&ate=${encodeURIComponent(ate)}&pagina=${pagina}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        cache: "no-store",
        mode: "cors",
        signal: controller.signal,
        headers: { [headerName]: key }
      });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      const text = await res.text();
      try {
        return await this.parseJsonAsync(text);
      } catch {
        throw new Error("Resposta inválida da API de recebimento (não é JSON)");
      }
    } catch (err) {
      if (err.name === "AbortError") throw new Error(`Timeout na API de recebimento (${Math.round(timeoutMs / 1000)}s)`);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  },

  _recebimentoHeader: "x-api-key",

  /**
   * Busca todos os recebimentos entre de e ate (AAAA-MM-DD), percorrendo as páginas.
   * Devolve uma lista de registros já com os nomes de campos usados pelas telas.
   */
  async fetchRecebimentos(de, ate, opts = {}) {
    const hoje = this.todayISO();
    const fim = ate || hoje;
    const ini = de || this._isoAddDays(fim, -this.RECEBIMENTO_DIAS_PADRAO);
    const timeoutMs = opts.timeoutMs || this.DEFAULT_FETCH_TIMEOUT_MS;
    const key = `recebimentos|${ini}|${fim}`;
    // Período que inclui hoje muda a todo momento; períodos passados podem ficar mais tempo no cache
    const ttl = fim >= hoje ? this.FETCH_CACHE_TTL_MS : this.FETCH_IDB_TTL_MS;

    if (!opts.force) {
      const cached = await this._readFetchCache(key, ttl);
      if (cached && Date.now() - cached.at < ttl) return cached.data;
    }
    if (this._fetchInflight[key]) return this._fetchInflight[key];

    const run = async () => {
      const apiKey = await this.getRecebimentoApiKey();
      const getPage = async (pagina) => {
        try {
          return await this._fetchRecebimentoPagina(ini, fim, pagina, apiKey, timeoutMs, this._recebimentoHeader);
        } catch (err) {
          // A chave pode ser esperada em x-token; tenta uma vez com o outro cabeçalho
          const authOuRede = err.status === 401 || err.status === 403 || err instanceof TypeError;
          if (pagina === 1 && authOuRede) {
            const alt = this._recebimentoHeader === "x-api-key" ? "x-token" : "x-api-key";
            const out = await this._fetchRecebimentoPagina(ini, fim, pagina, apiKey, timeoutMs, alt);
            this._recebimentoHeader = alt;
            return out;
          }
          if (err.status === 401 || err.status === 403) {
            throw new Error(`API de recebimento recusou a chave (HTTP ${err.status}). Confira skyline-chaves.js.`);
          }
          throw err;
        }
      };

      const all = [];
      const first = await getPage(1);
      const firstRows = this.normalizeRows(first);
      all.push(...firstRows);
      const totalPaginas = this._recebimentoTotalPaginas(first);
      const pageSize = firstRows.length;
      const firstId = firstRows.length ? JSON.stringify(firstRows[0]) : null;

      let pagina = 1;
      let last = first;
      let lastRows = firstRows;
      while (pagina < this.RECEBIMENTO_MAX_PAGINAS) {
        if (totalPaginas != null) {
          if (pagina >= totalPaginas) break;
        } else {
          const temProxima = this._recebimentoTemProxima(last);
          if (temProxima === false) break;
          if (temProxima == null && (!lastRows.length || lastRows.length < pageSize)) break;
        }
        pagina += 1;
        last = await getPage(pagina);
        lastRows = this.normalizeRows(last);
        if (!lastRows.length) break;
        // API que ignora "pagina" devolve a mesma página: para para não duplicar
        if (firstId && JSON.stringify(lastRows[0]) === firstId) break;
        all.push(...lastRows);
      }

      // Formato NF (com itens): expande para 1 registro por aparelho
      const isNF = all.some((r) => r && Array.isArray(r.itens));
      const rows = isNF
        ? all.flatMap((nf) => this.expandRecebimentoNF(nf))
        : all.map((r) => this.adaptRecebimentoRow(r));
      rows._nfs = isNF ? all.length : null;
      rows._paginas = pagina;
      rows._periodo = { de: ini, ate: fim };
      return rows;
    };

    const promise = run()
      .then(async (data) => {
        const at = Date.now();
        this._fetchCache[key] = { data, at };
        this._lastFetchAt = at;
        await this._idbSetFetch(key, data, at);
        return data;
      })
      .catch(async (err) => {
        const stale = await this._readFetchCache(key, this.FETCH_IDB_TTL_MS);
        if (stale) {
          console.warn("[SkylineDash] recebimento: usando cache após falha:", err.message);
          return stale.data;
        }
        throw err;
      })
      .finally(() => {
        delete this._fetchInflight[key];
      });
    this._fetchInflight[key] = promise;
    return promise;
  },

  async fetchWebhook(url, timeoutMs = this.DEFAULT_FETCH_TIMEOUT_MS, options = {}) {
    await this.ensureCacheVersion();
    // Recebimento (Supabase): consulta paginada por período, com chave
    if (String(url).includes("/functions/v1/consulta-recebimentos") && !this.useHomologData()) {
      return this.fetchRecebimentos(options.de, options.ate, { force: !!options.force, timeoutMs });
    }
    const force = !!options.force;
    if (this.useHomologData()) {
      return this._fetchWebhookRaw(url, timeoutMs, true);
    }

    const key = this._fetchCacheKey(url);
    const ttlMs = this.getFetchCacheTtl(url);

    if (!force) {
      const cached = await this._readFetchCache(key, ttlMs);
      if (cached) return cached.data;
    }

    if (this._fetchInflight[key]) {
      return this._fetchInflight[key];
    }

    const promise = this._fetchWebhookRaw(url, timeoutMs, false)
      .then(async (data) => {
        const at = Date.now();
        this._fetchCache[key] = { data, at };
        this._lastFetchAt = at;
        await this._idbSetFetch(key, data, at);
        return data;
      })
      .catch(async (err) => {
        const stale = await this._readFetchCache(key, this.FETCH_IDB_TTL_MS);
        if (stale) {
          console.warn("[SkylineDash] usando cache após falha:", err.message);
          return stale.data;
        }
        throw err;
      })
      .finally(() => {
        delete this._fetchInflight[key];
      });

    this._fetchInflight[key] = promise;
    return promise;
  },

  async _fetchLiveWebhook(url, timeoutMs) {
    const sep = url.includes("?") ? "&" : "?";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${url}${sep}_t=${Date.now()}`, {
        cache: "no-store",
        mode: "cors",
        signal: controller.signal,
        headers: { "Cache-Control": "no-cache", Pragma: "no-cache" }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      try {
        return await this.parseJsonAsync(text);
      } catch {
        throw new Error("Resposta inválida (não é JSON)");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        throw new Error(`Timeout ao carregar dados (${Math.round(timeoutMs / 1000)}s)`);
      }
      if (String(err.message || err).includes("Failed to fetch")) {
        throw new Error("Falha de rede ou CORS — verifique conexão e atualize a página");
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  },

  async _fetchWebhookRaw(url, timeoutMs, homologOnly) {
    if (homologOnly || this.useHomologData()) {
      const fixture = this.homologFixtureFor(url);
      if (fixture) {
        try {
          const res = await fetch(`${fixture}?_t=${Date.now()}`, {
            cache: "no-store",
            headers: { "Cache-Control": "no-cache", Pragma: "no-cache" }
          });
          if (res.ok) {
            const text = await res.text();
            try {
              return await this.parseJsonAsync(text);
            } catch {
              throw new Error(`Fixture inválido (não é JSON): ${fixture}`);
            }
          }
          // Pages não publica data/homolog/*.json (gitignored) — cai na API real.
          console.warn(`[SkylineDash] fixture ${fixture} HTTP ${res.status}; usando API real`);
        } catch (err) {
          if (String(err.message || "").includes("Fixture inválido")) throw err;
          console.warn(`[SkylineDash] fixture ${fixture} falhou; usando API real`, err);
        }
      } else if (homologOnly) {
        // Sem fixture e sem fallback permitido explicitamente
        throw new Error("Sem fixture local para este endpoint.");
      }
      // Homolog com máscaras de UI + dados ao vivo quando fixture não existe
      return this._fetchLiveWebhook(url, timeoutMs);
    }

    return this._fetchLiveWebhook(url, timeoutMs);
  },

  formatDuration(ms) {
    if (!ms || ms < 0) return "0h 00m";
    const mins = Math.floor(ms / 60000);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${String(m).padStart(2, "0")}m`;
  },

  createBarChart(canvasId, chartRef, labels, values, color = "#694992") {
    const hasData = values.some((v) => v > 0);
    if (chartRef) chartRef.destroy();

    return new Chart(document.getElementById(canvasId), {
      type: "bar",
      data: {
        labels: labels.length ? labels : ["Nenhum registro"],
        datasets: [{
          label: "Quantidade",
          data: values.length ? values : [0],
          backgroundColor: labels.length ? color : "rgba(105, 73, 146, 0.25)",
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          datalabels: {
            display: (ctx) => hasData && Number(ctx.dataset.data[ctx.dataIndex]) > 0,
            anchor: "center",
            align: "center",
            color: "#ffffff",
            font: { weight: "700", size: 14 },
            formatter: (value) => value
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, precision: 0, color: "#6b5b7a" },
            grid: { color: "#e8e0f0" }
          },
          x: {
            ticks: { maxRotation: 45, minRotation: 0, font: { size: 11 }, color: "#2d1f42" },
            grid: { display: false }
          }
        }
      }
    });
  },

  createLineChart(canvasId, chartRef, labels, values, color = "#694992") {
    const hasData = values.some((v) => v != null && v > 0);
    if (chartRef) chartRef.destroy();

    return new Chart(document.getElementById(canvasId), {
      type: "line",
      data: {
        labels: labels.length ? labels : ["Nenhum registro"],
        datasets: [{
          label: "Quantidade",
          data: values.length ? values : [0],
          borderColor: color,
          backgroundColor: color,
          pointBackgroundColor: color,
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          pointRadius: (ctx) => (ctx.raw == null ? 0 : 5),
          pointHoverRadius: (ctx) => (ctx.raw == null ? 0 : 6),
          borderWidth: 2,
          tension: 0.25,
          spanGaps: false,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 24 } },
        plugins: {
          legend: { display: false },
          datalabels: {
            display: (ctx) => {
              const value = ctx.dataset.data[ctx.dataIndex];
              return hasData && value != null && Number(value) > 0;
            },
            anchor: "end",
            align: "top",
            offset: 4,
            color,
            font: { weight: "700", size: 12 },
            formatter: (value) => value
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, precision: 0, color: "#6b5b7a" },
            grid: { color: "#e8e0f0" }
          },
          x: {
            ticks: { maxRotation: 0, minRotation: 0, font: { size: 11 }, color: "#2d1f42" },
            grid: { display: false }
          }
        }
      }
    });
  },

  createPieChart(canvasId, chartRef, labels, values, colors) {
    const hasData = values.some((v) => v > 0);
    if (chartRef) chartRef.destroy();

    return new Chart(document.getElementById(canvasId), {
      type: "pie",
      data: {
        labels: labels.length ? labels : ["Nenhum registro"],
        datasets: [{
          data: values.length ? values : [1],
          backgroundColor: labels.length ? colors : ["#e8e0f0"]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#2d1f42", font: { size: 11 }, boxWidth: 14 }
          },
          datalabels: {
            display: (ctx) => hasData && Number(ctx.dataset.data[ctx.dataIndex]) > 0,
            color: "#ffffff",
            font: { weight: "700", size: 12 },
            formatter: (value, ctx) => {
              const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
              if (!sum) return "";
              const pct = Math.round((value / sum) * 100);
              return `${value} (${pct}%)`;
            }
          }
        }
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  SkylineDash.ensureCacheVersion();
  SkylineDash.initHomologBanner();
  SkylineDash.bindHomologLinks();
  SkylineDash.bindProdLinks();
  if (typeof SkylineVersion !== "undefined") SkylineVersion.start(SkylineDash.REFRESH_SLOT_MS);
  const page = (location.pathname.split("/").pop() || "").split("?")[0];
  if (page === "menu.html" || page === "" || page === "index.html") {
    SkylineDash.warmCaches();
  }
});

SkylineDash.ensureCacheVersion();

/**
 * TV sempre ligada: pede ao navegador para não apagar a tela (Wake Lock) em todas as telas.
 * Em navegador de TV sem Wake Lock (ou se ele recusar), toca um vídeo mudo de 1 px em loop,
 * que também impede a TV de apagar/entrar em descanso. Repete a cada 1 min e ao voltar para a aba.
 */
(function manterTvLigada() {
  if (typeof window === "undefined" || typeof document === "undefined" || window.__skylineTvAcesa) return;
  window.__skylineTvAcesa = true;
  let lock = null;
  let video = null;
  function tocarVideo() {
    try {
      if (!video) {
        video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.setAttribute("aria-hidden", "true");
        video.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1";
        video.innerHTML = '<source src="data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAH9EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggHn7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECfQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYhIaGVr5YlLD5yBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhDuaygDgibCBELqBEJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYhIaGVr5YlLD2fIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDIuMDAwMDAwMDAwAB9DtnXD54EAo6OBAACAEAIAnQEqEAAQAABHCIWFiJmEiAICAAwNYAD+/6tQgKOZgQPoALEBAAEQEAAYADA/9AwAAAD+/6tQgBxTu2uRu4+zgQC3iveBAfGCAZ/wgQM=" type="video/webm"><source src="data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMvbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAll0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHRbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABfG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAATxzdGJsAAAAvHN0c2QAAAAAAAAAAQAAAKxhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAMmF2Y0MBZAAK/+EAF2dkAAqs2V7ARAAAAwAEAAADAAg8SJZYAQAEaO+Py/34+AAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAALSAAAC0gAAAAYc3R0cwAAAAAAAAABAAAAAgAAQAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAAAgAAAAEAAAAcc3RzegAAAAAAAAAAAAAAAgAAAsYAAAAMAAAAFHN0Y28AAAAAAAAAAQAAA18AAABidWR0YQAAAFptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAC1pbHN0AAAAJal0b28AAAAdZGF0YQAAAAEAAAAATGF2ZjYwLjE2LjEwMAAAAAhmcmVlAAAC2m1kYXQAAAKsBgX//6jcRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY0IHIzMTA4IDMxZTE5ZjkgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDIzIC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MSByZWY9MSBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgzOjB4MTEzIG1lPWhleCBzdWJtZT0yIHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTAgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0wIDh4OGRjdD0xIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PTAgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0xIGtleWludD0yNTAga2V5aW50X21pbj0xIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9MTAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAEmWIhAAW/+x/wlV/0QKRHm1/8QAAAAhBmiEYgr/+8A==" type="video/mp4">';
        (document.body || document.documentElement).appendChild(video);
      }
      if (video.paused) {
        const p = video.play();
        if (p && p.catch) p.catch(() => { /* espera um toque/clique na tela */ });
      }
    } catch (_) { /* sem vídeo */ }
  }
  async function pedirWakeLock() {
    try {
      if ("wakeLock" in navigator && document.visibilityState === "visible" && !lock) {
        lock = await navigator.wakeLock.request("screen");
        lock.addEventListener("release", () => { lock = null; });
      }
    } catch (_) { lock = null; }
  }
  async function manter() {
    await pedirWakeLock();
    if (!lock) tocarVideo();
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") manter(); });
  ["click", "keydown", "touchstart", "pointerdown"].forEach((ev) => document.addEventListener(ev, manter, { passive: true }));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", manter);
  else manter();
  setInterval(manter, 60000);
})();

/**
 * ANTI-CONGELAMENTO das TVs (todas as telas com atualização automática):
 *  1) se a tela ficar mais de 15 min sem conseguir atualizar, recarrega;
 *  2) se a página ficou parada/congelada (relógio interno pulou mais de 3 min), recarrega;
 *  3) se a memória passar de 90% do limite do navegador, recarrega.
 *  Não recarrega sem internet, nem mais de 1 vez a cada 30 min (evita a TV "sair" da tela toda hora).
 * Só age em telas que têm atualização automática (startAutoRefresh) — páginas de consulta não recarregam sozinhas.
 */
(function antiCongelamento() {
  if (typeof window === "undefined" || window.__skylineAntiCongelamento) return;
  window.__skylineAntiCongelamento = true;
  const inicio = Date.now();
  window.__skylineUltimaAtualizacaoOk = window.__skylineUltimaAtualizacaoOk || inicio;
  let ultimoTick = Date.now();
  let recarregando = false;
  const ativo = () => !!(window.SkylineDash && SkylineDash._autoRefreshFn);
  function recarregar(motivo) {
    if (recarregando || !ativo()) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return; // sem internet: recarregar só pioraria
    try {
      const ult = Number(localStorage.getItem("skylineUltimoReloadMs") || 0);
      if (Date.now() - ult < 30 * 60000) return; // no máximo 1 recarga automática a cada 30 min
      localStorage.setItem("skylineUltimoReloadMs", String(Date.now()));
    } catch (_) { /* sem storage */ }
    if (/[?&]homolog=1/.test(location.search)) return;
    recarregando = true;
    try { console.warn("[SkylineDash] recarregando a tela:", motivo); } catch (_) { /* nada */ }
    try { sessionStorage.setItem("skylineUltimoReload", `${new Date().toISOString()} · ${motivo}`); } catch (_) { /* sem storage */ }
    setTimeout(() => location.reload(), 500);
  }
  setInterval(() => {
    const agora = Date.now();
    const pulo = agora - ultimoTick;
    ultimoTick = agora;
    if (!ativo()) return;
    if (pulo > 180000) return recarregar(`página ficou parada ${Math.round(pulo / 1000)} s`);
    if (agora - (window.__skylineUltimaAtualizacaoOk || inicio) > 15 * 60000) return recarregar("15 min sem conseguir atualizar");
    try {
      const m = performance && performance.memory;
      if (m && m.jsHeapSizeLimit && m.usedJSHeapSize / m.jsHeapSizeLimit > 0.9) recarregar("memória alta");
    } catch (_) { /* navegador sem performance.memory */ }
  }, 15000);
})();
