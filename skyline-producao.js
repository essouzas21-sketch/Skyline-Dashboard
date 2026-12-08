/**
 * Dashboard de produção (Android / iPhone).
 */
const ProducaoDash = {
  /**
   * Posições da Operação Skyline (PROD 1–18) → técnico.
   * match = início do nome no sistema (sem acento); use "|" para grafias alternativas.
   * Para trocar alguém de posição, altere só esta lista.
   */
  /**
   * Equipe por posição PROD. A partir de TROCA_EQUIPE_EM vale POSICOES_NOVAS
   * (Ronny na PROD1, Allef na PROD3, André na PROD11, Moisés na PROD14); antes disso, a equipe antiga.
   * "desde" = só conta registros desse técnico a partir dessa data (contas novas).
   */
  TROCA_EQUIPE_EM: "2026-10-30",
  get POSICOES() {
    // Nomes novos já valem; Ronny e Allef só contam registros a partir de "desde" (30/10)
    return this.POSICOES_NOVAS;
  },
  POSICOES_ATE_29_10: [
    { prod: 1, nome: "Victor", match: "victor guilherme|victor.guilherme" }, // só "victor" pegava também o "Joao Victor" (PROD10)
    { prod: 2, nome: "Noemi", match: "noemi" },
    { prod: 3, nome: "André", match: "andre" },
    { prod: 4, nome: "Fernanda", match: "fernanda" },
    { prod: 5, nome: "Fran", match: "fran dias" },
    { prod: 6, nome: "Jorge", match: "jorge" },
    { prod: 7, nome: "Karol", match: "karol" },
    { prod: 8, nome: "Fellipe Couto", match: "fellipe couto|fellipe.couto|felipe couto" },
    { prod: 9, nome: "Diego", match: "diego" },
    { prod: 10, nome: "João", match: "joao" },
    { prod: 11, nome: "Moisés", match: "moises" },
    { prod: 12, nome: "Claudia", match: "claudia" },
    { prod: 13, nome: null, match: null },
    { prod: 14, nome: "Rafael", match: "rafael pereira|rafael.pereira" },
    { prod: 15, nome: "Vinícius", match: "vinicius rodrigues|vinicius.rodrigues" },
    { prod: 16, nome: "Almir", match: "almir" },
    { prod: 17, nome: "Thaís Mazoline", match: "thais mazoline|thais.mazoline|tais mazoline" },
    { prod: 18, nome: "Kauan", match: "kaua" }
  ],
  POSICOES_NOVAS: [
    // 02/12: nova distribuição das bancadas — TODAS as PROD zeradas às 09:45 de 02/12 (o pessoal refaz tudo)
    // 03/12 10:15: PROD1 zerada de novo — Pronto só com estes aparelhos + o que for registrado daqui para frente
    { prod: 1, nome: "Gustavo", match: "gustavo mendes|gustavo.mendes", zeradoEm: "2026-12-03T10:15:00-03:00", desdeAcumulado: "2026-12-03",
      manterProntos: ["353907445863458", "356544399021648", "359572903432933", "355317515090503", "354408831757650"] }, // gustavo.mendes@gruposkytech.com.br
    { prod: 2, nome: "Noemi", match: "noemi", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 3, nome: null, match: null, zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 4, nome: "Fernanda", match: "fernanda", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 5, nome: "Fran", match: "fran dias", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 6, nome: "Alan", match: "alan farias|alan.farias|alan", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // alan.farias@gruposkytech.com.br
    { prod: 7, nome: "Karol", match: "karol", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 8, nome: "Diego", match: "diego", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" },
    { prod: 9, nome: "João Pedro", match: "joao pedro|joao.pedro", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // joao.pedro@gruposkytech.com.br
    { prod: 10, nome: "Erick", match: "erick rodrigo|erick.rodrigo|erik rodrigo", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // erick.rodrigo@gruposkytech.com.br
    { prod: 11, nome: "Douglas", match: "douglas domingos|douglas.domingos", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // douglas.domingos@gruposkytech.com.br
    { prod: 12, nome: "Moisés", match: "moises souza|moises.souza|jorge", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // 07/12: Moisés assumiu a bancada do Jorge (sem zerar — mantém o que já estava)
    { prod: 13, nome: "André", match: "andre guilherme|andre.guilherme", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02", acumuladoSoReparo: true },
    { prod: 14, nome: "Allef", match: "allef|allef.moises", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02", acumuladoSoReparo: true }, // allef.moises@gruposkytech.com.br
    { prod: 15, nome: "João Vitor", match: "joao vitor|joao.vitor|joao victor|joao.victor", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02", acumuladoSoReparo: true },
    { prod: 16, nome: "Thaís Mazoline", match: "thais mazoline|thais.mazoline|tais mazoline", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02",
      ignorarReparo: ["OS007399"] }, // 04/12 16:20: OS007399 aberta no WMS desde 09:06 — não conta no Reparo
    { prod: 17, nome: "Nicolas", match: "nicolas baldiviezo|nicolas.baldiviezo", zeradoEm: "2026-12-02T09:45:00-03:00", desdeAcumulado: "2026-12-02" }, // nicolas.baldiviezo@gruposkytech.com.br
    // 04/12 08:45: PROD18 zerada (tudo recomeça a contar a partir daqui)
    { prod: 18, nome: "Dalisson", match: "dalisson|dalison", zeradoEm: "2026-12-04T08:45:00-03:00", desdeAcumulado: "2026-12-04",
      // 03/12 16:40: conferido na bancada — nada em reparo/pausa (WMS ainda marca estes como em execução/pausado)
      ignorarReparo: ["OS011237", "OS011783", "OS013146", "OS013881"] }
  ],

  /** "PROD 7 — Karol" (ou "PROD 13 — Sem técnico definido"). */
  rotuloPosicao(p) {
    return `PROD ${p.prod} — ${p.nome || "Sem técnico definido"}`;
  },

  /**
   * Telas de TV (producao-diversas-1…5 e producao-iphone): mesmas equipes das telas de
   * Gestão — Produção 1 = PROD 1–3 … Produção 6 = PROD 16–18. Tudo vem de POSICOES.
   */
  _grupoPosicoes(n) {
    const posicoes = this.POSICOES.filter((p) => p.prod > (n - 1) * 3 && p.prod <= n * 3);
    return {
      id: `p${n}`,
      title: `Produção ${n}`,
      subtitle: posicoes.map((p) => this.rotuloPosicao(p)).join(" · "),
      users: posicoes.map((p) => ({ match: p.match, label: this.rotuloPosicao(p), prod: p.prod }))
    };
  },

  get ANDROID_PANELS() {
    return [1, 2, 3, 4, 5].map((n) => this._grupoPosicoes(n));
  },

  get IPHONE_PANEL() {
    return this._grupoPosicoes(6);
  },

  /** Filtro de técnicos por módulo (só os designados em POSICOES). */
  get USER_FILTERS() {
    const matches = (grupos) => grupos.flatMap((n) => this._grupoPosicoes(n).users.map((u) => u.match)).filter(Boolean);
    return { android: matches([1, 2, 3, 4, 5]), iphone: matches([6]) };
  },

  DATE_FIELDS: ["iniciado_reparo", "retorno_1", "retorno_2", "retorno_3"],

  isFilled(v) {
    return v != null && String(v).trim() !== "" && String(v).toLowerCase() !== "null";
  },

  parseDt(v) {
    if (!this.isFilled(v)) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  },

  maxFilledPause(raw) {
    for (let n = 3; n >= 1; n--) {
      if (this.isFilled(raw[`${n} Pausa`])) return n;
    }
    return 0;
  },

  maxFilledRetorno(raw) {
    for (let n = 3; n >= 1; n--) {
      if (this.isFilled(raw[`${n} Retorno`])) return n;
    }
    return 0;
  },

  classify(raw) {
    if (this.isFilled(raw["Fim do Reparo"])) {
      return { status: "finalizado", user: raw["Usuario final"] || "—" };
    }
    const mp = this.maxFilledPause(raw);
    if (mp && !this.isFilled(raw[`${mp} Retorno`])) {
      return { status: "pausado", user: raw[`Usuario ${mp} pausa`] || "—" };
    }
    const mr = this.maxFilledRetorno(raw);
    if (mr) {
      return { status: "andamento", user: raw[`Usuario ${mr} retorno`] || "—" };
    }
    return { status: "andamento", user: raw["Usuario inicio"] || "—" };
  },

  pushWorkInterval(intervals, start, end) {
    if (!start || !end) return;
    const a = start.getTime();
    const b = end.getTime();
    if (b > a) intervals.push({ start: a, end: b });
  },

  /**
   * Intervalos de trabalho do aparelho. O relatório de reparo só guarda 3 pausas/retornos e junta
   * reparos refeitos (ex.: voltou do CQE) num registro só — aí parece que o aparelho ficou "em reparo"
   * dias seguidos (2 aparelhos assim davam 16 h num dia). Quando um intervalo atravessa dias, busca no
   * WMS (api-rastreio-imei) os eventos reais do reparo (início, pausa, retomada, fim) e usa esses.
   */
  getWorkIntervals(raw, nowMs = Date.now()) {
    if (!raw) return [];
    const os = String(raw.hu || "").trim();
    const c = os ? this._ivWmsGet(os) : null;
    if (c && c.sig === this._ivSig(raw)) {
      return c.iv
        .map((x) => ({ start: x.start, end: Math.min(x.end == null ? Date.now() : x.end, nowMs) }))
        .filter((x) => x.end > x.start);
    }
    const iv = this._getWorkIntervalsRelatorio(raw, nowMs);
    if (os && this._ivSuspeito(iv)) this._ivAgendar(raw);
    return iv;
  },

  _ivWms: null,
  _ivFila: [],
  _ivNaFila: new Set(),
  _ivRodando: false,
  _ivPausaAte: 0,
  IV_CACHE_KEY: "skyline_prod_intervalos_wms_v1",
  IV_CACHE_MS: 6 * 3600 * 1000,
  _ivSig(raw) {
    return [raw["Iniciado_Reparo"], raw["Fim do Reparo"], raw["3 Retorno"], raw.status].map((v) => String(v ?? "")).join("|");
  },
  _ivCarregar() {
    if (this._ivWms) return;
    try { this._ivWms = JSON.parse(localStorage.getItem(this.IV_CACHE_KEY) || "{}") || {}; } catch (_) { this._ivWms = {}; }
  },
  _ivWmsGet(os) {
    this._ivCarregar();
    const c = this._ivWms[os];
    return c && Date.now() - (c.em || 0) < this.IV_CACHE_MS ? c : null;
  },
  _ivSalvar() {
    try {
      const ent = Object.entries(this._ivWms || {}).filter(([, c]) => Date.now() - (c.em || 0) < this.IV_CACHE_MS);
      this._ivWms = Object.fromEntries(ent.slice(-400));
      localStorage.setItem(this.IV_CACHE_KEY, JSON.stringify(this._ivWms));
    } catch (_) { /* sem espaço */ }
  },
  /** Intervalo que atravessa dias e que pesa nos últimos 2 dias (o que aparece na TV). */
  _ivSuspeito(iv) {
    const limite = Date.now() - 2 * 86400000;
    return iv.some((x) => x.end > limite && this.localDayStartMs(x.start) !== this.localDayStartMs(x.end - 1));
  },
  _ivAgendar(raw) {
    const os = String(raw.hu || "").trim();
    if (!os || this._ivNaFila.has(os)) return;
    this._ivNaFila.add(os);
    this._ivFila.push(raw);
    if (!this._ivRodando) setTimeout(() => this._ivProcessar(), 1500);
  },
  /** Quem iniciou/retomou o reparo por último (técnico que está com o aparelho agora). */
  _ultimoTecnicoDosEventos(ap) {
    const evs = (ap?.eventos || [])
      .filter((e) => e && e.data && String(e.etapa || "").toUpperCase() === "REPARO" && ["INICIO", "RETOMADA"].includes(String(e.evento || "").toUpperCase()) && e.usuario)
      .sort((a, b) => String(a.data).localeCompare(String(b.data)));
    return evs.length ? String(evs[evs.length - 1].usuario) : null;
  },
  /** Aparelho "em reparo": confirma no WMS quem está com ele (o relatório guarda o 1º ciclo do reparo). */
  tecnicoAtual(raw) {
    const os = String(raw?.hu || "").trim();
    if (!os) return null;
    const c = this._ivWmsGet(os);
    if (c && c.sig === this._ivSig(raw)) return c.ultUser || null;
    this._ivAgendar(raw);
    return null;
  },

  /** Monta os intervalos a partir dos eventos REPARO do WMS (INICIO/RETOMADA → PAUSA/FINALIZACAO). */
  _ivDosEventos(ap, raw) {
    const evs = (ap?.eventos || [])
      .filter((e) => e && e.data && String(e.etapa || "").toUpperCase() === "REPARO")
      .sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const iv = [];
    let aberto = null;
    evs.forEach((e) => {
      const ev = String(e.evento || "").toUpperCase();
      const t = new Date(e.data).getTime();
      if (!Number.isFinite(t)) return;
      if (ev === "INICIO" || ev === "RETOMADA") {
        if (aberto == null) aberto = t;
      } else if (ev === "PAUSA" || ev === "FINALIZACAO") {
        if (aberto != null && t > aberto) iv.push({ start: aberto, end: t });
        aberto = null;
      }
    });
    const st = String(raw.status || "").toLowerCase();
    if (aberto != null && st === "em_execucao") iv.push({ start: aberto, end: null }); // ainda em reparo agora
    return iv;
  },
  async _ivProcessar() {
    if (this._ivRodando) return;
    this._ivRodando = true;
    let mudou = 0;
    try {
      const key = await this._movApiKey();
      if (!key) return;
      let n = 0;
      while (this._ivFila.length && n < 15) {
        if (Date.now() < this._ivPausaAte) break;
        const raw = this._ivFila.shift();
        const os = String(raw.hu || "").trim();
        const s = String(raw.serial || "").trim();
        const qs = /^\d{14,16}$/.test(s) ? { imei: s } : { os };
        n++;
        try {
          const res = await fetch(`${this.API_RASTREIO}?${new URLSearchParams({ ...qs, limite: "5" })}`, { cache: "no-store", headers: { "x-api-key": key } });
          if (res.status === 429) {
            this._ivPausaAte = Date.now() + 90000;
            this._ivFila.unshift(raw);
            break;
          }
          if (res.ok) {
            const j = await res.json();
            const itens = Array.isArray(j?.itens) ? j.itens : [];
            const ap = itens.find((x) => String(x.os) === os) || itens.find((x) => String(x.imei) === s) || null;
            if (ap) {
              this._ivCarregar();
              this._ivWms[os] = { em: Date.now(), sig: this._ivSig(raw), iv: this._ivDosEventos(ap, raw), ultUser: this._ultimoTecnicoDosEventos(ap) };
              mudou++;
            }
          }
        } catch (_) { /* tenta na próxima atualização */ }
        this._ivNaFila.delete(os);
        await new Promise((r) => setTimeout(r, 3000));
      }
    } finally {
      this._ivRodando = false;
      if (mudou) {
        this._ivSalvar();
        try { this._ultimoOnReady?.(); } catch (_) { /* tela fechada */ }
      }
      if (this._ivFila.length) setTimeout(() => this._ivProcessar(), Math.max(5000, this._ivPausaAte - Date.now()));
    }
  },

  /**
   * Conferência física (POSICOES[].pausaFisica): a Pausa da PROD mostra exatamente os IMEIs
   * conferidos na bancada, mesmo que o endereço/status no WMS esteja diferente. Os outros pausados
   * do técnico saem da Pausa, e os conferidos não contam de novo em Acumulado/Pronto.
   */
  _aplicarPausaFisica(allRows, reparo, outrasListas) {
    this.POSICOES.forEach((pos) => {
      if (!pos?.match || !Array.isArray(pos.pausaFisica) || !pos.pausaFisica.length) return;
      const lista = new Set(pos.pausaFisica.map((s) => String(s).trim()));
      const serialDe = (r) => String(r?._workRaw?.serial ?? r?.serial ?? "").trim();
      const doTec = (r) => this.matchesUserFilter(r.user, [pos.match]);
      // tira da Pausa do técnico o que não está na conferência
      for (let i = reparo.length - 1; i >= 0; i--) {
        const r = reparo[i];
        if (r.status === "pausado" && doTec(r) && !lista.has(serialDe(r))) reparo.splice(i, 1);
      }
      // coloca na Pausa os conferidos (qualquer status no WMS)
      lista.forEach((s) => {
        const idx = reparo.findIndex((r) => serialDe(r) === s);
        if (idx >= 0) {
          reparo[idx] = { ...reparo[idx], status: "pausado", user: doTec(reparo[idx]) ? reparo[idx].user : pos.nome, conferenciaFisica: true };
          return;
        }
        const row = allRows.find((r) => serialDe(r) === s);
        if (row) reparo.push({ ...row, status: "pausado", user: pos.nome, conferenciaFisica: true });
      });
      // não conta de novo em Acumulado / Receb. / Pronto
      (outrasListas || []).forEach((l) => {
        if (!Array.isArray(l)) return;
        for (let i = l.length - 1; i >= 0; i--) if (lista.has(String(l[i]?.serial ?? "").trim())) l.splice(i, 1);
      });
    });
  },

  /**
   * PRONTO pelo WMS: a lista de aparelhos com status AGUARDANDO_CQE (api-rastreio-imei, 1 chamada leve)
   * diz o que está pronto e ONDE está (estoque.endereco). Tira do Pronto o que já saiu "pelo sistema"
   * (foi para o Cofre por transferência, saiu do estoque, voltou do CQE p/ retrabalho...) e coloca o
   * que está pronto na bancada mas não apareceu nas movimentações de endereço.
   */
  CQE_CACHE_KEY: "skyline_prod_aguardando_cqe_v1",
  CQE_CACHE_MS: 300000, // 02/12: volta a ~5 min (limite do WMS)
  _CQE_CACHE_ANTIGO_MS: 300000, // 01/12: WMS limitado a 2 consultas/min — lista do CQE a cada ~5 min
  _cqe: null,
  _cqeBuscando: false,
  aguardandoCqeAgora(onReady) {
    if (!this._cqe) {
      try {
        const c = JSON.parse(localStorage.getItem(this.CQE_CACHE_KEY) || "null");
        if (c && Array.isArray(c.itens)) this._cqe = c;
      } catch (_) { /* sem cache */ }
    }
    const fresco = this._cqe && Date.now() - this._cqe.at < this.CQE_CACHE_MS;
    if (!fresco && !this._cqeBuscando) {
      this._cqeBuscando = true;
      (async () => {
        try {
          const key = await this._movApiKey();
          if (!key) return;
          const itens = [];
          for (let off = 0, i = 0; i < 6; i++) {
            const qs = new URLSearchParams({ status: "AGUARDANDO_CQE", eventos: "false", limite: "500", offset: String(off) });
            const res = await fetch(`${this.API_RASTREIO}?${qs}`, { cache: "no-store", headers: { "x-api-key": key } });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const j = await res.json();
            const lote = Array.isArray(j?.itens) ? j.itens : [];
            lote.forEach((x) => itens.push({ imei: x.imei ? String(x.imei).trim() : null, os: x.os ? String(x.os).trim() : null, end: x.estoque?.endereco ? String(x.estoque.endereco).trim() : null, em: x.estoque?.entrada_em || null }));
            if (lote.length < 500 || !j.proximo_offset) break;
            off = j.proximo_offset;
          }
          this._cqe = { at: Date.now(), itens };
          try { localStorage.setItem(this.CQE_CACHE_KEY, JSON.stringify(this._cqe)); } catch (_) { /* sem espaço */ }
          if (typeof onReady === "function") onReady();
        } catch (err) {
          console.warn("[Produção] lista AGUARDANDO_CQE indisponível:", err?.message || err);
        } finally {
          this._cqeBuscando = false;
        }
      })();
    }
    // até 30 min de idade ainda serve (a API pode estar com limite); mais velho que isso não usa
    return this._cqe && Date.now() - this._cqe.at < 4 * 3600000 ? this._cqe : null; // limite do WMS: vale o último dado bom (até 4 h)
  },

  _confirmarProntosWms(onReady, prontos, outrasListas, porSerial, hojeISO) {
    const cq = this.aguardandoCqeAgora(onReady);
    if (!cq) return; // sem a lista do WMS: mantém a regra das movimentações
    const prodDe = (end) => this.prodDoEndereco(end) ?? this.prodProntoDoEndereco(end);
    const porChave = new Map();
    cq.itens.forEach((x) => {
      const n = prodDe(x.end);
      if (x.imei) porChave.set(`i:${x.imei}`, { ...x, n });
      if (x.os) porChave.set(`o:${x.os}`, { ...x, n });
    });
    const achar = (a) => {
      const s = String(a?.serial ?? "").trim();
      const os = String(a?.hu ?? a?._row?._workRaw?.hu ?? "").trim();
      return (s && porChave.get(`i:${s}`)) || (os && porChave.get(`o:${os}`)) || null;
    };
    // 1) tira do Pronto o que o WMS não tem como "aguardando CQE" nesta PROD
    for (let i = prontos.length - 1; i >= 0; i--) {
      const x = achar(prontos[i]);
      if (!x || x.n !== prontos[i].prod) prontos.splice(i, 1);
    }
    // 2) coloca o que o WMS diz que está pronto na bancada (PROD n / PROD n PRONTO) e faltou
    const ja = new Set();
    prontos.forEach((a) => {
      const s = String(a?.serial ?? "").trim();
      const os = String(a?.hu ?? a?._row?._workRaw?.hu ?? "").trim();
      if (s) ja.add(`i:${s}`);
      if (os) ja.add(`o:${os}`);
    });
    const novos = new Set();
    const movPorSerial = new Map();
    (this.ultimoEnderecoPorAparelho() || []).forEach((m) => { if (m.serial) movPorSerial.set(String(m.serial).trim(), m.created_at); if (m.hu) movPorSerial.set(String(m.hu).trim(), m.created_at); });
    // PROD zerada (zeradoEm, ex.: PROD6/PROD9 em 16/11): só entra pronto que foi bipado na bancada depois do zero
    const antesDoZero = (n, data) => {
      const pos = this.POSICOES.find((q) => q.prod === n);
      if (!pos || !pos.zeradoEm) return false;
      const t = data ? new Date(data).getTime() : NaN;
      return !Number.isFinite(t) || t < new Date(pos.zeradoEm).getTime();
    };
    cq.itens.forEach((x) => {
      const n = prodDe(x.end);
      if (n == null) return;
      const posM = this.POSICOES.find((q) => q.prod === n);
      const mantidoCqe = !!(posM && posM.manterProntos && x.imei && posM.manterProntos.includes(String(x.imei).trim()));
      if (!mantidoCqe && antesDoZero(n, (x.imei && movPorSerial.get(x.imei)) || x.em)) return;
      if ((x.imei && ja.has(`i:${x.imei}`)) || (x.os && ja.has(`o:${x.os}`))) return;
      const row = (x.imei && porSerial.get(x.imei)) || null;
      // hora da última transferência (o entrada_em do WMS fica com a 1ª entrada no estoque)
      const ultMov = (x.imei && movPorSerial.get(x.imei)) || (x.os && movPorSerial.get(x.os)) || null;
      prontos.push({ serial: x.imei, hu: x.os, endereco: x.end, created_at: ultMov || x.em, prod: n, _row: row, user: `PROD ${n}`, diaPronto: hojeISO, raw: { status_wms: "AGUARDANDO_CQE" } });
      if (x.imei) novos.add(x.imei);
    });
    // não conta o mesmo aparelho também no Acumulado / Receb. novos
    (outrasListas || []).forEach((l) => {
      if (!Array.isArray(l)) return;
      for (let i = l.length - 1; i >= 0; i--) {
        const x = achar(l[i]);
        if (x && x.n != null) l.splice(i, 1);
      }
    });
  },

  _getWorkIntervalsRelatorio(raw, nowMs = Date.now()) {
    const inicio = this.parseDt(raw["Iniciado_Reparo"]);
    if (!inicio) return [];

    const fim = this.parseDt(raw["Fim do Reparo"]);
    const mp = this.maxFilledPause(raw);
    const intervals = [];

    if (fim && mp === 0) {
      this.pushWorkInterval(intervals, inicio, fim);
      return intervals;
    }

    if (fim && mp > 0) {
      for (let i = 1; i <= mp; i++) {
        const pause = this.parseDt(raw[`${i} Pausa`]);
        const start = i === 1 ? inicio : this.parseDt(raw[`${i - 1} Retorno`]);
        this.pushWorkInterval(intervals, start, pause);
      }
      this.pushWorkInterval(intervals, this.parseDt(raw[`${mp} Retorno`]), fim);
      return intervals;
    }

    if (mp > 0 && !this.isFilled(raw[`${mp} Retorno`])) {
      for (let i = 1; i <= mp; i++) {
        const pause = this.parseDt(raw[`${i} Pausa`]);
        const start = i === 1 ? inicio : this.parseDt(raw[`${i - 1} Retorno`]);
        this.pushWorkInterval(intervals, start, pause);
      }
      return intervals;
    }

    const mr = this.maxFilledRetorno(raw);
    if (mr > 0) {
      for (let i = 1; i <= mr; i++) {
        const pause = this.parseDt(raw[`${i} Pausa`]);
        const start = i === 1 ? inicio : this.parseDt(raw[`${i - 1} Retorno`]);
        this.pushWorkInterval(intervals, start, pause);

        const ret = this.parseDt(raw[`${i} Retorno`]);
        const nextPause = this.parseDt(raw[`${i + 1} Pausa`]);
        const end = nextPause || new Date(nowMs);
        this.pushWorkInterval(intervals, ret, end);
      }
      return intervals;
    }

    this.pushWorkInterval(intervals, inicio, new Date(nowMs));
    return intervals;
  },

  periodBoundsMs(start, end) {
    return {
      start: new Date(`${start}T00:00:00`).getTime(),
      end: new Date(`${end}T23:59:59.999`).getTime()
    };
  },

  sumWorkIntervalsMs(intervals, periodStart = null, periodEnd = null) {
    let bounds = null;
    if (periodStart && periodEnd) {
      bounds = this.periodBoundsMs(periodStart, periodEnd);
    }
    return intervals.reduce((total, { start, end }) => {
      let a = start;
      let b = end;
      if (bounds) {
        a = Math.max(a, bounds.start);
        b = Math.min(b, bounds.end);
      }
      return total + Math.max(0, b - a);
    }, 0);
  },

  /** Expediente produção Android: 07:00–16:48, almoço 12:00–13:00. */
  SHIFT_REPAIR: {
    dayStart: { h: 7, m: 0 },
    dayEnd: { h: 16, m: 48 },
    lunchStart: { h: 12, m: 0 },
    lunchEnd: { h: 13, m: 0 }
  },

  /** Colunas do heatmap gerencial (horário local, sem almoço). */
  REPAIR_HEATMAP_HOURS: [7, 8, 9, 10, 11, 13, 14, 15, 16],

  /** Reparos finalizados por hora local (Fim do Reparo). */
  buildRepairHourHeatmap(rows, dateField = "fim") {
    const hours = this.REPAIR_HEATMAP_HOURS;
    const byHour = SkylineDash.aggregateHourBuckets(rows, dateField, hours[0], hours[hours.length - 1], {
      useLocal: true,
      skipHours: [12]
    });
    const countMap = new Map(byHour.map(([label, count]) => [parseInt(label, 10), count]));
    return {
      hours,
      matrix: hours.map((h) => countMap.get(h) || 0)
    };
  },

  matchesRepairHour(row, hour, dateField = "fim") {
    const raw = row?.[dateField];
    if (!raw) return false;
    return SkylineDash.hourBucketFromIso(raw, true) === hour;
  },

  overlapMs(aStart, aEnd, bStart, bEnd) {
    const start = Math.max(aStart, bStart);
    const end = Math.min(aEnd, bEnd);
    return Math.max(0, end - start);
  },

  localDayStartMs(ts) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  },

  localTimeOnDayMs(dayStartMs, h, m) {
    return dayStartMs + (h * 60 + m) * 60 * 1000;
  },

  getDayShiftWindows(dayStartMs, cfg = this.SHIFT_REPAIR) {
    const t = (h, m) => this.localTimeOnDayMs(dayStartMs, h, m);
    return [
      { start: t(cfg.dayStart.h, cfg.dayStart.m), end: t(cfg.lunchStart.h, cfg.lunchStart.m) },
      { start: t(cfg.lunchEnd.h, cfg.lunchEnd.m), end: t(cfg.dayEnd.h, cfg.dayEnd.m) }
    ];
  },

  /** Soma intervalos apenas dentro do expediente (manhã + tarde, sem almoço). */
  sumShiftIntervalsMs(intervals, cfg = this.SHIFT_REPAIR) {
    if (!intervals?.length) return 0;
    let total = 0;
    for (const { start, end } of intervals) {
      if (!start || !end || end <= start) continue;
      let dayStart = this.localDayStartMs(start);
      const lastDay = this.localDayStartMs(end);
      while (dayStart <= lastDay) {
        for (const w of this.getDayShiftWindows(dayStart, cfg)) {
          total += this.overlapMs(start, end, w.start, w.end);
        }
        dayStart += 86400000;
      }
    }
    return total;
  },

  /** Intervalos de reparo do aparelho recortados ao período (e até agora). */
  workIntervalsInPeriod(raw, periodStart, periodEnd, nowMs = Date.now()) {
    if (!raw || !periodStart || !periodEnd) return [];
    const bounds = this.periodBoundsMs(periodStart, periodEnd);
    const capEnd = Math.min(nowMs, bounds.end);
    const out = [];
    for (const { start, end } of this.getWorkIntervals(raw, capEnd)) {
      const a = Math.max(start, bounds.start);
      const b = Math.min(end, bounds.end);
      if (b > a) out.push({ start: a, end: b });
    }
    return out;
  },

  /**
   * "Trabalhado" do técnico: junta os intervalos de TODOS os aparelhos dele e conta o tempo
   * uma vez só. Dois aparelhos abertos ao mesmo tempo não somam em dobro (antes 2 aparelhos
   * "em reparo" o dia inteiro davam 16 h num expediente de 8 h).
   */
  unionShiftMs(intervals, cfg = this.SHIFT_REPAIR) {
    const iv = (intervals || []).filter((x) => x && x.end > x.start).sort((a, b) => a.start - b.start);
    const merged = [];
    for (const x of iv) {
      const last = merged[merged.length - 1];
      if (last && x.start <= last.end) last.end = Math.max(last.end, x.end);
      else merged.push({ start: x.start, end: x.end });
    }
    return this.sumShiftIntervalsMs(merged, cfg);
  },

  /** Tempo em reparo no expediente, recortado ao período (evita aparelho aberto somar dias futuros). */
  calcShiftWorkMsInPeriod(raw, periodStart, periodEnd, nowMs = Date.now()) {
    if (!periodStart || !periodEnd) return 0;
    const bounds = this.periodBoundsMs(periodStart, periodEnd);
    const capEnd = Math.min(nowMs, bounds.end);
    const intervals = this.getWorkIntervals(raw, capEnd);
    let total = 0;
    for (const { start, end } of intervals) {
      const a = Math.max(start, bounds.start);
      const b = Math.min(end, bounds.end);
      if (b > a) total += this.sumShiftIntervalsMs([{ start: a, end: b }]);
    }
    return total;
  },

  calcWorkMs(raw, nowMs = Date.now(), periodStart = null, periodEnd = null) {
    const intervals = this.getWorkIntervals(raw, nowMs);
    return this.sumWorkIntervalsMs(intervals, periodStart, periodEnd);
  },

  /**
   * Tempo em reparo (Início → Fim, descontando pausas explícitas).
   * Com { shift: true }, conta só dentro do expediente 07:00–16:48 (exc. almoço 12–13h).
   */
  calcRepairTimes(raw, options = {}) {
    const inicio = this.parseDt(raw["Iniciado_Reparo"]);
    const fim = this.parseDt(raw["Fim do Reparo"]);
    if (!inicio || !fim) return null;

    const pauseIntervals = [];
    let pauseCount = 0;
    for (let i = 1; i <= 3; i++) {
      const p = this.parseDt(raw[`${i} Pausa`]);
      const r = this.parseDt(raw[`${i} Retorno`]);
      if (p && r) {
        const d = r.getTime() - p.getTime();
        if (d > 0) {
          pauseIntervals.push({ start: p.getTime(), end: r.getTime() });
          pauseCount++;
        }
      }
    }

    const workIntervals = this.getWorkIntervals(raw, fim.getTime());
    const cfg = options.shiftCfg || this.SHIFT_REPAIR;

    if (options.shift) {
      const workMs = this.sumShiftIntervalsMs(workIntervals, cfg);
      const pauseMs = this.sumShiftIntervalsMs(pauseIntervals, cfg);
      return { totalMs: workMs + pauseMs, pauseMs, workMs, pauseCount, shift: true };
    }

    const totalMs = Math.max(0, fim.getTime() - inicio.getTime());
    const pauseMs = pauseIntervals.reduce((acc, iv) => acc + (iv.end - iv.start), 0);
    return {
      totalMs,
      pauseMs,
      workMs: Math.max(0, totalMs - pauseMs),
      pauseCount
    };
  },

  fmtWorkMin(ms, digits = 2) {
    if (ms == null || Number.isNaN(ms)) return "—";
    return `${(ms / 60000).toFixed(digits).replace(".", ",")} min`;
  },

  mapRow(raw) {
    const { status, user } = this.classify(raw);
    return {
      id: raw.id ?? null,
      iniciado_reparo: raw["Iniciado_Reparo"] || null,
      retorno_1: raw["1 Retorno"] || null,
      retorno_2: raw["2 Retorno"] || null,
      retorno_3: raw["3 Retorno"] || null,
      descricao: raw.descricao || "—",
      serial: raw.serial || "—",
      status,
      user: SkylineDash.normalizeUserName(user || "—"),
      _workRaw: raw
    };
  },

  /**
   * Telas de Produção: só reparos com alguma ação (início, pausa, retorno ou fim) a partir do MARCO_ZERO.
   * Antes disso tudo aparece zerado (Fin., tempo trabalhado, KPIs e gráficos). CQE/Consolidado não usam.
   */
  aPartirDoMarco(rows) {
    const desde = this.MARCO_ZERO;
    if (!desde) return rows;
    const campos = ["Iniciado_Reparo", "1 Pausa", "1 Retorno", "2 Pausa", "2 Retorno", "3 Pausa", "3 Retorno", "Fim do Reparo"];
    const comDesde = this.POSICOES.filter((pos) => pos.desde && pos.match);
    const comZero = this.POSICOES.filter((pos) => pos.zeradoEm && pos.match);
    return (rows || []).filter((r) => {
      const pos = comDesde.find((q) => this.matchesUserFilter(r.user, [q.match]));
      const inicio = pos && pos.desde > desde ? pos.desde : desde;
      // técnico com bancada zerada num horário (zeradoEm): só reparos com ação depois disso
      const zer = comZero.find((q) => this.matchesUserFilter(r.user, [q.match]));
      if (zer) {
        const z = new Date(zer.zeradoEm).getTime();
        return campos.some((c) => { const d = this.parseDt(r?._workRaw?.[c]); return !!d && d.getTime() >= z; });
      }
      return campos.some((c) => {
        const d = this.parseDt(r?._workRaw?.[c]);
        return !!d && SkylineDash.toLocalDateStr(d.toISOString()) >= inicio;
      });
    });
  },

  loadRows(json) {
    const rawList = SkylineDash.normalizeRows(json);
    this._ultimoRawReparo = rawList;
    const mapped = rawList
      .map((raw) => this.mapRow(raw))
      .filter((r) => this.DATE_FIELDS.some((f) => r[f]));
    return SkylineDash.distinctById(mapped, "id");
  },

  /**
   * O técnico bate com algum item do filtro? Compara pelo INÍCIO de cada palavra do nome
   * (ex.: "andre" bate com "André Guilherme", mas não com "Karoline Alexandre").
   * Um item pode ter alternativas separadas por "|" (ex.: "thais|tais").
   */
  matchesUserFilter(user, userFilter) {
    if (!userFilter || !userFilter.length) return true;
    const fold = (s) => String(s ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
    const norm = ` ${fold(user)}`;
    const tokens = userFilter
      .filter(Boolean)
      .flatMap((u) => String(u).split("|"))
      .map((t) => fold(t))
      .filter(Boolean);
    if (!tokens.length) return false;
    return tokens.some((t) => norm.includes(` ${t}`));
  },

  /** Consolidado: iPhone = descrição contém "Apple"; restante = Android.
   *  Só técnicos das Produções 1–6 (mesmas equipes das telas de gestão). */
  isAppleIphoneDescricao(descricao) {
    const fold = String(descricao || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return fold.includes("apple");
  },

  gestaoEquipeMatches() {
    if (typeof ProducaoGestao === "undefined" || !ProducaoGestao.GESTAO_PANELS) {
      return [];
    }
    return Object.values(ProducaoGestao.GESTAO_PANELS).flatMap((p) =>
      (p.users || []).map((u) => u.match).filter(Boolean)
    );
  },

  filterRowsByProduto(allRows, start, end, linha) {
    let filtered = SkylineDash.filterByAnyDateField(allRows, start, end, this.DATE_FIELDS);
    const team = this.gestaoEquipeMatches();
    if (team.length) {
      filtered = filtered.filter((row) => this.matchesUserFilter(row.user, team));
    }
    if (linha === "iphone") {
      filtered = filtered.filter((row) => this.isAppleIphoneDescricao(row.descricao));
    } else if (linha === "android") {
      filtered = filtered.filter((row) => !this.isAppleIphoneDescricao(row.descricao));
    }
    return filtered;
  },

  filterRows(allRows, start, end, moduleKey, userFilterOverride = undefined) {
    const userFilter =
      userFilterOverride !== undefined
        ? userFilterOverride
        : this.USER_FILTERS[moduleKey] || null;
    let filtered = SkylineDash.filterByAnyDateField(allRows, start, end, this.DATE_FIELDS);
    if (userFilter?.length) {
      filtered = filtered.filter((row) => this.matchesUserFilter(row.user, userFilter));
    }
    return filtered;
  },

  aggregatePanelUsers(filtered, panelUsers, start, end, recebidos = [], prontos = null) {
    const rows = panelUsers.map((u) => ({
      user: u.label,
      recebido: 0,
      finalizado: 0,
      pronto: 0,
      andamento: 0,
      pausado: 0,
      total: 0,
      workMs: 0,
      _iv: []
    }));

    filtered.forEach((row) => {
      const idx = panelUsers.findIndex((u) => this.matchesUserFilter(row.user, [u.match]));
      if (idx < 0) return;
      const target = rows[idx];
      target[row.status]++;
      if (!prontos && row.status === "finalizado" && this.ehPronto(row._workRaw)) target.pronto++;
      target.total++;
      target._iv.push(...this.workIntervalsInPeriod(row._workRaw, start, end));
    });
    rows.forEach((r) => { r.workMs = this.unionShiftMs(r._iv); delete r._iv; });
    recebidos.forEach((row) => {
      // Alocação por endereço (PROD n) conta pela posição; início de reparo conta pelo técnico
      const idx =
        row.prod != null
          ? panelUsers.findIndex((u) => u.prod === row.prod)
          : panelUsers.findIndex((u) => this.matchesUserFilter(row.user, [u.match]));
      if (idx >= 0) rows[idx].recebido++;
    });
    (prontos || []).forEach((row) => {
      const idx = panelUsers.findIndex((u) => this.matchesUserFilter(row.user, [u.match]));
      if (idx >= 0) rows[idx].pronto++;
    });

    return rows;
  },

  /**
   * Mesma regra das telas de Gestão (Produção 1–6):
   * entra quem foi iniciado/retomado no período OU finalizado no período ("Fim do Reparo");
   * "Finalizados" = só o que teve fim dentro do período.
   */
  filterRowsPeriodo(allRows, start, end, userFilter) {
    const noPeriodo = (v) => {
      if (!v) return false;
      const d = SkylineDash.toLocalDateStr(v);
      return d >= start && d <= end;
    };
    let out = allRows.filter((r) =>
      this.DATE_FIELDS.some((f) => noPeriodo(r[f])) || noPeriodo(r._workRaw?.["Fim do Reparo"])
    );
    if (userFilter?.length) out = out.filter((r) => this.matchesUserFilter(r.user, userFilter));
    return out.map((r) => {
      const fim = r._workRaw?.["Fim do Reparo"];
      if (r.status !== "finalizado" || !fim) return r;
      const fimDia = SkylineDash.toLocalDateStr(fim);
      if (fimDia > end) return { ...r, status: "andamento" };
      if (fimDia < start) {
        const st = String(r._workRaw?.status || "").toLowerCase();
        return { ...r, status: st === "pausado" ? "pausado" : "andamento" };
      }
      return r;
    });
  },

  /**
   * PRONTO = reparo finalizado que foi para a qualidade (caixa "PRONTO" do técnico) e ainda
   * não passou pelo CQE depois dessa finalização. Sai da conta quando o CQE inspeciona.
   */
  /**
   * RECEBIDOS = aparelhos que saíram do processo anterior (triagem / gestão de peças) e foram
   * pegos pelo técnico para reparo no período: data "Iniciado_Reparo", técnico "Usuario inicio".
   */
  recebidosNoPeriodo(allRows, start, end, userFilter) {
    let out = allRows.filter((r) => {
      const ini = r._workRaw?.["Iniciado_Reparo"];
      if (!ini) return false;
      const d = SkylineDash.toLocalDateStr(ini);
      return d >= start && d <= end;
    }).map((r) => ({ ...r, user: SkylineDash.normalizeUserName(r._workRaw["Usuario inicio"] || r.user || "—") }));
    if (userFilter?.length) out = out.filter((r) => this.matchesUserFilter(r.user, userFilter));
    return out;
  },

  /**
   * RECEB. DIA por ENDEREÇO: tudo que foi alocado no endereço "PROD1" … "PROD18" no dia.
   * Fonte: API de movimentações de endereço (Supabase api-movimentacao-enderecos, GET
   * ?de&ate&limite&offset, header x-api-key = window.SKYLINE_MOVIMENTACAO_API_KEY em
   * skyline-chaves.js). Só LEITURA (GET) — o POST dessa API grava movimentações.
   * Só o endereço exato conta — "PROD12 PRONTO" é a caixa de pronto, não recebimento.
   * Sem chave, erro ou nenhuma alocação PROD no período → regra anterior (Iniciado_Reparo).
   */
  API_MOV_ENDERECOS: "https://skywms-api-265182881354.southamerica-east1.run.app/functions/v1/api-movimentacao-enderecos",
  MOV_LIMITE: 5000,
  MOV_MAX_PAGINAS: 120,
  // 08/12: rodízio em ordem fixa — 1 produção por minuto (ciclo de MOV_SLOTS minutos)
  MOV_SLOTS: 6,
  _movMinhaVez() {
    // 08/12: ORDEM FIXA — 1 produção por minuto, uma de cada vez:
    // min 0 Produção 1 · min 1 Produção 2 · min 2 Produção 3 · min 3 Produção 4 · min 4 Produção 5 · min 5 Produção 6
    // (a tela de Gestão e a da TV da mesma produção usam o mesmo minuto = 2 consultas, o limite do WMS)
    const pag = (location.pathname.split("/").pop() || "").toLowerCase();
    const ordem = [
      ["producao-android1", "producao-diversas-1"],
      ["producao-android2", "producao-diversas-2"],
      ["producao-android3", "producao-diversas-3"],
      ["producao-iphone-gestao", "producao-diversas-4"],
      ["producao-android5", "producao-diversas-5"],
      ["producao-6-gestao", "producao-iphone.html"]
    ];
    let minha = ordem.findIndex((g) => g.some((p) => pag.startsWith(p)));
    if (minha < 0) {
      // outras telas (Bancadas, CQE, Consolidado): minuto sorteado e guardado
      let id = this._telaId;
      if (!id) {
        try { id = localStorage.getItem("skyline_tela_slot"); } catch (_) { id = null; }
        if (!id) {
          id = String(Math.floor(Math.random() * 1e9));
          try { localStorage.setItem("skyline_tela_slot", id); } catch (_) { /* sem storage */ }
        }
        this._telaId = id;
      }
      minha = Number(id) % this.MOV_SLOTS;
    }
    this._movSlot = minha;
    const min = Math.floor(Date.now() / 60000);
    if (min % this.MOV_SLOTS === minha) return true;
    // se no seu minuto o WMS recusou, tenta de novo no minuto seguinte (1 vez)
    return !!this._movRecusadoEm && min - this._movRecusadoEm === 1;
  },
  MOV_MAX_DIAS: 93,
  MOV_CACHE_MS: 55000, // 08/12: olha a cada minuto — quem decide se busca no WMS é o rodízio (_movMinhaVez); com 4 min a tela pulava o minuto dela
  _MOV_CACHE_ANTIGO_MS: 240000, // 01/12: WMS limitado a 2 consultas/min — movimentações a cada ~4 min (reparo continua de 2 em 2)
  _movCache: {},

  prodDoEndereco(endereco) {
    const m = /^\s*PROD\s*[-_ ]?\s*0*(\d{1,2})\s*$/i.exec(String(endereco ?? ""));
    if (!m) return null;
    const n = Number(m[1]);
    return this.POSICOES.some((p) => p.prod === n) ? n : null;
  },

  _campo(raw, nomes) {
    for (const n of nomes) {
      const v = raw?.[n];
      if (v != null && String(v).trim() !== "" && String(v).toLowerCase() !== "null") return v;
    }
    return null;
  },

  /** Linhas cruas da API → [{ prod, serial, hu, endereco, created_at, raw }] (só PROD n exato). */
  loadMovimentosEndereco(payload, todos = false) {
    const lista = Array.isArray(payload) ? payload : SkylineDash.normalizeRows(payload);
    return lista
      .map((raw) => {
        // API nova: { imei, os, data, tipo, origem:{endereco}, destino:{endereco} } → vale o DESTINO
        const destinoObj = raw?.destino && typeof raw.destino === "object" ? raw.destino : null;
        const endereco = destinoObj
          ? (destinoObj.endereco != null ? String(destinoObj.endereco) : "")
          : this._campo(raw, ["endereco", "Endereco", "endereço", "endereco_destino", "destino"]);
        const prod = this.prodDoEndereco(endereco);
        if (prod == null && !todos) return null;
        if (endereco == null) return null;
        const created_at = this._campo(raw, ["created_at", "data_hora", "data_movimentacao", "criado_em", "data", "Data"]);
        if (!created_at || Number.isNaN(new Date(created_at).getTime())) return null;
        const serial = this._campo(raw, ["imei", "IMEI", "serial", "Serial"]);
        const hu = this._campo(raw, ["os", "OS", "hu_id", "hu", "HU"]);
        return { prod, serial: serial != null ? String(serial).trim() : null, hu: hu != null ? String(hu).trim() : null, endereco: String(endereco).trim(), created_at, raw };
      })
      .filter(Boolean);
  },

  /**
   * Alocações em PROD n no período. Um aparelho conta 1 vez por PROD e por dia
   * (bipado duas vezes no mesmo endereço no mesmo dia não duplica).
   */
  alocacoesEnderecoNoPeriodo(movs, start, end, prods = null) {
    const vistos = new Set();
    const out = [];
    (movs || []).forEach((m) => {
      if (prods && !prods.includes(m.prod)) return;
      const dia = SkylineDash.toLocalDateStr(m.created_at);
      if (dia < start || dia > end) return;
      const id = m.serial || m.hu;
      const chave = id ? `${m.prod}|${dia}|${id}` : null;
      if (chave) {
        if (vistos.has(chave)) return;
        vistos.add(chave);
      }
      out.push({ ...m, dia, user: `PROD ${m.prod}` });
    });
    return out;
  },

  async _movApiKey() {
    if (window.SKYLINE_MOVIMENTACAO_API_KEY) return window.SKYLINE_MOVIMENTACAO_API_KEY;
    try {
      await SkylineDash.getRecebimentoApiKey(); // carrega skyline-chaves.js se ainda não carregou
    } catch (_) { /* sem chaves */ }
    return window.SKYLINE_MOVIMENTACAO_API_KEY || null;
  },

  /** Busca (GET, paginado por limite/offset) as movimentações de start a end. null = indisponível. */
  /**
   * 04/12: relé das movimentações pelo Supabase do painel (tabelas skyline_movimentos + skyline_sync).
   * - A cada minuto, a 1ª TV que "pegar a vez" (skyline_sync.at com mais de 55 s) busca no WMS (1 consulta)
   *   e grava as movimentações; as demais só leem as linhas novas (inserido_em > última lida).
   * - Tabela não criada / sem acesso → _movSbOk = false e volta ao modo antigo (cada TV no WMS, a cada ~4 min).
   */
  _movSbOk: null,
  _movSbVisto: null, // maior inserido_em já lido
  _movSbMaxId: null, // maior id já gravado (a TV que busca no WMS só grava os novos)
  _movSbLimpo: 0,
  _sbCli: null,
  async _sb() {
    if (this._sbCli) return this._sbCli;
    for (let i = 0; i < 40 && !(window.supabase && window.supabase.createClient); i++) await new Promise((r) => setTimeout(r, 250));
    if (!(window.supabase && window.supabase.createClient)) throw new Error("Supabase não carregou");
    const c = typeof SkylineSupabase !== "undefined" ? SkylineSupabase : {
      url: "https://yyrqusptzsphpbooepan.supabase.co",
      anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5cnF1c3B0enNwaHBib29lcGFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1NDQ3NTIsImV4cCI6MjEwMzEyMDc1Mn0.zIV084Iy2YQe5WR6Dex1RbX_MjTMIQPY-p1l0xFHDW8"
    };
    this._sbCli = window.supabase.createClient(c.url, c.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
    return this._sbCli;
  },
  async _movBuscarWms(de, ate, key) {
    const itens = [];
    for (let pag = 0; pag < 6; pag++) {
      const qs = new URLSearchParams({ de, ate, limite: String(this.MOV_LIMITE), offset: String(pag * this.MOV_LIMITE) });
      const res = await fetch(`${this.API_MOV_ENDERECOS}?${qs}`, { cache: "no-store", headers: { "x-api-key": key } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const page = Array.isArray(json) ? json : SkylineDash.normalizeRows(json);
      itens.push(...page);
      if (page.length < this.MOV_LIMITE) break;
    }
    return itens;
  },
  async _movViaSupabase(de, ate, key) {
    const sb = await this._sb();
    const tabelaFalta = (e) => /does not exist|schema cache|PGRST205|42P01|permission denied/i.test(String(e?.message || e?.code || e));
    // 1) tenta pegar a vez de buscar no WMS (só 1 TV por minuto)
    const limite = new Date(Date.now() - 55000).toISOString();
    const agoraIso = new Date().toISOString();
    const claim = await sb.from("skyline_sync").update({ at: agoraIso }).eq("chave", "mov").lt("at", limite).select("chave");
    if (claim.error) { if (tabelaFalta(claim.error)) this._movSbOk = false; throw claim.error; }
    this._movSbOk = true;
    if (claim.data && claim.data.length) {
      try {
        const wms = await this._movBuscarWms(de, ate, key);
        const linhas = wms.filter((m) => m && m.id != null).map((m) => ({
          id: m.id,
          data: m.data || m.created_at || null,
          imei: m.imei != null ? String(m.imei) : null,
          os: m.os || null,
          usuario: m.usuario || null,
          tipo: m.tipo || null,
          origem: m.origem?.endereco ?? null,
          destino: m.destino?.endereco ?? null,
          destino_tipo: m.destino?.tipo ?? null
        }));
        // grava só as movimentações NOVAS (id maior que o último gravado) — poucas linhas por minuto
        if (this._movSbMaxId == null) {
          const mx = await sb.from("skyline_movimentos").select("id").order("id", { ascending: false }).limit(1);
          this._movSbMaxId = mx.data && mx.data[0] ? Number(mx.data[0].id) : 0;
        }
        const novasLinhas = linhas.filter((l) => Number(l.id) > this._movSbMaxId);
        for (let i = 0; i < novasLinhas.length; i += 1000) {
          const up = await sb.from("skyline_movimentos").upsert(novasLinhas.slice(i, i + 1000), { onConflict: "id", ignoreDuplicates: true });
          if (up.error) throw up.error;
        }
        novasLinhas.forEach((l) => { if (Number(l.id) > this._movSbMaxId) this._movSbMaxId = Number(l.id); });
        // limpeza automática (1x por hora): apaga movimentações com mais de 10 dias — a tabela fica pequena (plano grátis)
        if (!this._movSbLimpo || Date.now() - this._movSbLimpo > 3600000) {
          this._movSbLimpo = Date.now();
          sb.from("skyline_movimentos").delete().lt("data", new Date(Date.now() - 10 * 86400000).toISOString()).then(() => {}, () => {});
        }
      } catch (err) {
        // WMS recusou (limite): libera a vez para outra TV tentar logo
        await sb.from("skyline_sync").update({ at: limite }).eq("chave", "mov");
        console.warn("[Produção] relé: WMS indisponível agora:", err?.message || err);
      }
    }
    // 2) lê só o que entrou desde a última leitura (1ª vez: a janela de/ate inteira)
    let q = sb.from("skyline_movimentos").select("id,data,imei,os,usuario,tipo,origem,destino,destino_tipo,inserido_em").order("inserido_em", { ascending: true }).limit(10000);
    q = this._movSbVisto ? q.gt("inserido_em", this._movSbVisto) : q.gte("data", `${de}T00:00:00-03:00`);
    const { data, error } = await q;
    if (error) { if (tabelaFalta(error)) this._movSbOk = false; throw error; }
    // sem nada gravado ainda e ninguém sincronizou: deixa o modo antigo cuidar
    if (!this._movSbVisto && !(data || []).length) return null;
    (data || []).forEach((r) => { if (!this._movSbVisto || r.inserido_em > this._movSbVisto) this._movSbVisto = r.inserido_em; });
    return (data || []).map((r) => ({
      id: r.id, data: r.data, imei: r.imei, os: r.os, usuario: r.usuario, tipo: r.tipo,
      origem: { endereco: r.origem }, destino: { endereco: r.destino, tipo: r.destino_tipo }
    }));
  },

  async fetchMovimentosEndereco(start, end, todos = false) {
    if (SkylineDash.useHomologData && SkylineDash.useHomologData()) return null;
    const key = await this._movApiKey();
    if (!key || !start || !end) return null;
    let de = start;
    const maxIni = SkylineDash._isoAddDays ? SkylineDash._isoAddDays(end, -(this.MOV_MAX_DIAS - 1)) : start;
    if (de < maxIni) de = maxIni;
    // 01/12 (limite do WMS): não busca antes do Acumulado (menos páginas na 1ª carga da TV)
    // 04/12: todas as PROD foram zeradas a partir de 02/12 — a 1ª carga da TV só precisa de 2 dias antes do
    // zero mais antigo (antes baixava desde 14/11: muitas páginas e as TVs nunca terminavam por causa do limite do WMS)
    const desdes = this.POSICOES.map((p) => p.desdeAcumulado).filter(Boolean).sort();
    const baseAcum = desdes.length ? desdes[0] : this.ACUMULADO_DESDE;
    const piso = baseAcum && SkylineDash._isoAddDays ? SkylineDash._isoAddDays(baseAcum, -2) : null;
    if (piso && de < piso) de = piso;
    // Carga incremental (alivia a API do WMS): a 1ª busca traz a janela toda; as próximas
    // (por até 3 h) trazem só ontem+hoje e juntam pelo id da movimentação.
    // Ao abrir a TV, recupera do aparelho a última carga (assim só busca ontem+hoje: 1 chamada)
    if (!this._movRaw && SkylineDash._idbGetFetch) {
      try {
        const salvo = await SkylineDash._idbGetFetch("mov_raw|v1");
        const d = salvo && salvo.data;
        if (d && Array.isArray(d.itens) && Date.now() - (d.full || 0) < 30 * 86400 * 1000) {
          const porId = new Map();
          d.itens.forEach((m) => porId.set(m && m.id != null ? `id:${m.id}` : JSON.stringify(m), m));
          this._movRaw = { de: d.de, full: d.full, porId, ateDia: d.ateDia || null };
        }
      } catch (_) { /* sem cache */ }
    }
    const base = this._movRaw;
    // 04/12: a base guardada continua valendo enquanto for atualizada (cada carga incremental renova "full");
    // antes ela vencia em 5 dias e TODAS as TVs voltavam a baixar tudo ao mesmo tempo e travavam no limite do WMS
    // 04/12: só é incremental se a base guardada vai até no máximo 3 dias atrás (ateDia). Base velha ou sem
    // ateDia (ex.: TV com dados de 19/11) → carga nova, mas pequena (a partir do piso de 30/11)
    const limiteAte = SkylineDash._isoAddDays(end, -3);
    const incremental = !!(base && base.de <= de && base.ateDia && base.ateDia >= limiteAte && Date.now() - base.full < 30 * 86400 * 1000);
    // Sem nada guardado: espera alguns segundos aleatórios (as TVs não batem todas juntas na API)
    if (!incremental && !this._movJitterFeito) {
      this._movJitterFeito = true;
      await new Promise((r) => setTimeout(r, Math.random() * 8000));
    }
    // incremental: desde o último dia já buscado (TV que ficou desligada não perde dias), no mínimo ontem
    const ontemIso = SkylineDash._isoAddDays(end, -1);
    const deBusca = incremental ? ((base.ateDia && base.ateDia < ontemIso) ? base.ateDia : ontemIso) : de;
    // 04/12: movimentações COMPARTILHADAS pelo Supabase — 1 TV busca no WMS por minuto e grava;
    // as outras só leem o que é novo (sem gastar o limite de 2 consultas/min do WMS).
    if (incremental && this._movSbOk !== false) {
      try {
        const novos = await this._movViaSupabase(deBusca, end, key);
        if (Array.isArray(novos)) {
          const idDe = (m) => (m && m.id != null ? `id:${m.id}` : JSON.stringify(m));
          novos.forEach((m) => base.porId.set(idDe(m), m));
          base.ateDia = end;
          base.full = Date.now();
          const itensSb = [...base.porId.values()];
          if (SkylineDash._idbSetFetch) {
            SkylineDash._idbSetFetch("mov_raw|v1", { de: base.de, full: base.full, ateDia: base.ateDia, itens: itensSb }, Date.now()).catch(() => {});
          }
          return this.loadMovimentosEndereco(itensSb, todos);
        }
      } catch (err) {
        console.warn("[Produção] movimentações compartilhadas indisponíveis:", err?.message || err);
      }
    }
    // 08/12: RODÍZIO entre as telas. O WMS aceita só 2 consultas/min para TODAS as telas juntas; com ~18 TVs
    // tentando todo minuto ninguém passava (dados parados desde a véspera). Agora cada tela só consulta o WMS
    // no SEU minuto (1 a cada MOV_SLOTS min); nos outros minutos usa o que tem — e pega a carga mais nova que
    // outra aba deste computador já gravou (o cache do aparelho é compartilhado entre as abas).
    if (base && !this._movMinhaVez()) {
      try {
        const salvo = SkylineDash._idbGetFetch ? await SkylineDash._idbGetFetch("mov_raw|v1") : null;
        const d = salvo && salvo.data;
        if (d && Array.isArray(d.itens) && (d.full || 0) > (base.full || 0)) {
          const porId = new Map();
          d.itens.forEach((m) => porId.set(m && m.id != null ? `id:${m.id}` : JSON.stringify(m), m));
          this._movRaw = { de: d.de, full: d.full, porId, ateDia: d.ateDia || null };
        }
      } catch (_) { /* sem cache */ }
      return this.loadMovimentosEndereco([...this._movRaw.porId.values()], todos);
    }
    const linhas = [];
    try {
      for (let pag = 0; pag < this.MOV_MAX_PAGINAS; pag++) {
        const qs = new URLSearchParams({ de: deBusca, ate: end, limite: String(this.MOV_LIMITE), offset: String(pag * this.MOV_LIMITE) });
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 120000);
        let res;
        clearTimeout(timer);
        for (let tent = 1; tent <= 25; tent++) {
          const ctrlP = new AbortController();
          const timerP = setTimeout(() => ctrlP.abort(), 120000);
          try {
            res = await fetch(`${this.API_MOV_ENDERECOS}?${qs}`, {
              method: "GET",
              cache: "no-store",
              headers: { "x-api-key": key },
              signal: ctrlP.signal
            });
          } finally {
            clearTimeout(timerP);
          }
          // Limite do WMS (429): na 1ª página não insiste (usa o que já tem e tenta na próxima volta);
          // no meio da paginação espera a vez (1/min) para não perder as páginas já baixadas.
          if (res.status === 429) {
            // 08/12: com base guardada, não insiste (espera o próximo minuto dela no rodízio)
            if (pag === 0 && this._movRaw) {
              const agora = Math.floor(Date.now() / 60000);
              // só 1 nova tentativa (no minuto seguinte); se recusar de novo, espera a próxima volta
              this._movRecusadoEm = (agora % this.MOV_SLOTS === this._movSlot) ? agora : 0;
              break;
            }
            if (tent === 25) break;
            await new Promise((r) => setTimeout(r, 62000 + Math.random() * 8000));
            continue;
          }
          if (res.status < 500 || tent >= 4) break;
          await new Promise((r) => setTimeout(r, 12000 + Math.random() * 10000));
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const page = Array.isArray(json) ? json : SkylineDash.normalizeRows(json);
        linhas.push(...page);
        if (page.length < this.MOV_LIMITE) break;
      }
      const idDe = (m) => (m && m.id != null ? `id:${m.id}` : JSON.stringify(m));
      if (incremental) {
        linhas.forEach((m) => base.porId.set(idDe(m), m));
        base.ateDia = end;
        base.full = Date.now(); // 04/12: renova a validade da base
      } else {
        const porId = new Map();
        linhas.forEach((m) => porId.set(idDe(m), m));
        this._movRaw = { de, full: Date.now(), porId, ateDia: end };
      }
      const itens = [...this._movRaw.porId.values()];
      if (SkylineDash._idbSetFetch) {
        SkylineDash._idbSetFetch("mov_raw|v1", { de: this._movRaw.de, full: this._movRaw.full, ateDia: this._movRaw.ateDia, itens }, Date.now()).catch(() => {});
      }
      return this.loadMovimentosEndereco(itens, todos);
    } catch (err) {
      // Sem reserva pesada (não baixa o rastreio inteiro): usa o que já tem em memória
      console.warn("[Produção] movimentações de endereço indisponíveis:", err?.message || err);
      // 04/12: só reaproveita a base se ela já tem o dia de hoje (senão a tela mostra "…" e não números de outro dia)
      // 08/12: com o rodízio, mostra a última carga que tem (mesmo da véspera) em vez de "…"
      return this._movRaw ? this.loadMovimentosEndereco([...this._movRaw.porId.values()], todos) : null;
    }
  },

  /**
   * Reserva quando a api-movimentacao-enderecos está fora (503): api-rastreio-imei com eventos.
   * Para cada aparelho devolve 1 "movimentação" = endereço atual (estoque.endereco) com a data/hora
   * em que ele entrou nesse endereço (último evento de ESTOQUE para lá) — mesmo formato da API de
   * movimentações ({ imei, os, data, destino:{endereco} }).
   * Resultado compacto fica em localStorage por MOV_CACHE_MS e é compartilhado entre as telas de produção.
   */
  API_RASTREIO: "https://skywms-api-265182881354.southamerica-east1.run.app/functions/v1/api-rastreio-imei",
  RASTREIO_CACHE_KEY: "skyline_prod_endereco_atual_v3",
  _rastreioPromise: null,

  async _rastreioPagina(key, offset) {
    let ultimo = null;
    for (let t = 1; t <= 3; t++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 60000);
      try {
        const qs = new URLSearchParams({ limite: "500", offset: String(offset) });
        const res = await fetch(`${this.API_RASTREIO}?${qs}`, { cache: "no-store", headers: { "x-api-key": key }, signal: ctrl.signal });
        if (!res.ok) throw new Error(`api-rastreio-imei HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        ultimo = err && err.name === "AbortError" ? new Error("api-rastreio-imei sem resposta") : err;
        if (t < 3) await new Promise((r) => setTimeout(r, 1500 * t));
      } finally {
        clearTimeout(timer);
      }
    }
    throw ultimo;
  },

  async enderecoAtualViaRastreio(key) {
    try {
      const c = JSON.parse(localStorage.getItem(this.RASTREIO_CACHE_KEY) || "null");
      if (c && Array.isArray(c.linhas) && Date.now() - c.at < this.MOV_CACHE_MS) return c.linhas;
    } catch (_) { /* sem localStorage */ }
    if (this._rastreioPromise) return this._rastreioPromise;
    this._rastreioPromise = (async () => {
      const primeira = await this._rastreioPagina(key, 0);
      const total = Number(primeira.total) || (primeira.itens || []).length;
      const itens = [...(primeira.itens || [])];
      const offs = [];
      for (let o = 500; o < total; o += 500) offs.push(o);
      for (let i = 0; i < offs.length; i += 2) {
        const lote = await Promise.all(offs.slice(i, i + 2).map((o) => this._rastreioPagina(key, o)));
        lote.forEach((j) => itens.push(...(j.itens || [])));
      }
      const fim = (txt) => String(txt || "").split("/").pop().trim();
      const linhas = [];
      itens.forEach((x) => {
        const atual = String(x.estoque?.endereco || "").trim();
        if (!atual) return; // fora do estoque (vendido/expedido)
        const movs = (x.eventos || [])
          .filter((e) => e && e.etapa === "ESTOQUE" && e.detalhe?.destino && e.data)
          .sort((a, b) => String(a.data).localeCompare(String(b.data)));
        let quando = null;
        for (let i = movs.length - 1; i >= 0; i--) {
          if (fim(movs[i].detalhe.destino).toUpperCase() === atual.toUpperCase()) { quando = movs[i].data; break; }
        }
        // Entradas no endereço PROD n (transferências para a bancada), para o "Receb. Dia"
        const entradasProd = [];
        movs.forEach((e) => {
          const n = this.prodDoEndereco(fim(e.detalhe.destino));
          if (n != null) entradasProd.push({ prod: n, data: e.data });
        });
        linhas.push({ imei: x.imei, os: x.os, data: quando || x.estoque?.entrada_em || null, destino: { endereco: atual }, status_wms: x.status || null, entradasProd });
      });
      try {
        localStorage.setItem(this.RASTREIO_CACHE_KEY, JSON.stringify({ at: Date.now(), linhas }));
      } catch (_) { /* cota cheia: segue sem cache */ }
      return linhas;
    })();
    try {
      return await this._rastreioPromise;
    } finally {
      this._rastreioPromise = null;
    }
  },

  /**
   * Movimentações do período em cache (2 min). Devolve o que já tem (ou null) e, se precisar,
   * busca em segundo plano e chama onReady() quando chegar — a tela só re-renderiza.
   */
  movimentosEnderecoPeriodo(start, end, onReady, todos = false) {
    const k = `${start}|${end}|${todos ? "todos" : "prod"}`;
    const c = this._movCache[k];
    const fresco = c && Date.now() - c.at < (this._movSbOk ? 60000 : this.MOV_CACHE_MS); // 04/12: relé ok → 1 em 1 min
    // Abriu a tela e ainda não tem endereços: mostra na hora os que ficaram guardados na TV
    // (até 6 h) enquanto busca os novos no WMS — assim Acumulado/Pausa/Pronto não ficam "—".
    if (!(c && c.data) && !this._movIdbLido && SkylineDash._idbGetFetch) {
      this._movIdbLido = true;
      SkylineDash._idbGetFetch("mov_raw|v1").then((salvo) => {
        const d = salvo && salvo.data;
        if (!d || !Array.isArray(d.itens) || !d.ateDia || d.ateDia < SkylineDash._isoAddDays(SkylineDash.todayISO(), -1) || Date.now() - (d.full || 0) > 30 * 86400 * 1000) return; // 02/12: abre já com os últimos endereços guardados (a carga nova chega em seguida)
        const atual = this._movCache[k];
        if (atual && atual.data) return;
        this._movCache[k] = { at: atual?.at || 0, data: this.loadMovimentosEndereco(d.itens, todos), loading: !!atual?.loading };
        if (typeof onReady === "function") onReady();
      }).catch(() => {});
    }
    if (!fresco && !(c && c.loading)) {
      this._movCache[k] = { at: c?.at || 0, data: c?.data ?? null, loading: true };
      this.fetchMovimentosEndereco(start, end, todos).then((data) => {
        // 02/12: se o WMS recusou (limite), NÃO apaga os endereços que já estavam na tela;
        // e tenta de novo em ~20 s em vez de esperar o ciclo inteiro
        const antes = this._movCache[k]?.data ?? null;
        const ok = !!(data && data.length);
        this._movCache[k] = { at: ok ? Date.now() : Date.now() - this.MOV_CACHE_MS + 20000, data: ok ? data : antes, loading: false };
        if (typeof onReady === "function") onReady();
      }).catch(() => {
        const atual = this._movCache[k];
        this._movCache[k] = { at: Date.now() - this.MOV_CACHE_MS + 20000, data: atual?.data ?? null, loading: false };
      });
    }
    return this._movCache[k]?.data ?? null;
  },

  /**
   * PRONTO acumulado (pós-finalização): todo aparelho com reparo finalizado — em qualquer dia —
   * que está na caixa PRONTO do técnico esperando o CQE (ainda não inspecionado depois da
   * finalização). Não depende do período filtrado: é o que está parado no PRONTO agora.
   * Técnico = quem finalizou ("Usuario final").
   */
  prontosAcumulados(allRows, userFilter) {
    let out = allRows
      .filter((r) => {
        const raw = r._workRaw || {};
        return String(raw.status || "").toLowerCase() === "finalizado" && this.ehPronto(raw);
      })
      .map((r) => ({ ...r, user: SkylineDash.normalizeUserName(r._workRaw["Usuario final"] || r.user || "—") }));
    if (userFilter?.length) out = out.filter((r) => this.matchesUserFilter(r.user, userFilter));
    return out;
  },

  /**
   * RECEB. DIA acumulado: aparelhos que ESTÃO AGORA no endereço PROD n (último endereço
   * registrado do aparelho = "PROD1" … "PROD18"), não importa em que dia foram colocados lá.
   * Usa as movimentações dos últimos MOV_JANELA_DIAS dias. null = sem dados de endereço.
   */
  MOV_JANELA_DIAS: 93,

  /**
   * MARCO ZERO da produção: a foto (Receb. Dia, Acumulado, Reparo, Pausa, Pronto) só considera o que
   * aconteceu a partir desta data — aparelho transferido para a PROD, reparo iniciado/retomado/pausado.
   * Tudo de antes fica de fora (sistema "zerado"). Para mudar o início, altere só esta data (AAAA-MM-DD).
   */
  MARCO_ZERO: "2026-10-16",
  /** Pausa zerada em 13/11: só conta na coluna Pausa o aparelho com ação de reparo (pausa/retomada/início) a partir desta data. */
  PAUSA_DESDE: "2026-11-13",
  /**
   * PRONTO: só aparelho que a pessoa TRANSFERIU para "PROD n PRONTO" a partir de 16/11 (todas as PROD);
   * continua aparecendo até ser enviado para teste (sair do PROD n PRONTO).
   */
  PRONTO_DESDE: "2026-11-16T00:00:00-03:00",
  /** ACUMULADO: só conta o que entrou na bancada a partir de 16/11 (todas as PROD). */
  ACUMULADO_DESDE: "2026-11-16",
  /** PRODs fora da regra de Pronto/Acumulado acima: PROD8 (reparo avançado) mostra tudo que está na bancada, em todas as telas. */
  REGRA_PRONTO_ISENTAS: [8],
  prontoDesdeMs() {
    return new Date(this.PRONTO_DESDE).getTime();
  },
  noEnderecoProdAgora(onReady) {
    const hoje = SkylineDash.todayISO();
    const de = SkylineDash._isoAddDays(hoje, -(this.MOV_JANELA_DIAS - 1));
    const movs = this.movimentosEnderecoPeriodo(de, hoje, onReady, true);
    if (!movs?.length) return null;
    const ultimo = new Map();
    movs.forEach((m) => {
      const id = m.serial || m.hu;
      if (!id) return;
      const t = new Date(m.created_at).getTime();
      const atual = ultimo.get(id);
      if (!atual || t >= atual.t) ultimo.set(id, { t, m });
    });
    const out = [];
    ultimo.forEach(({ m }) => {
      if (m.prod != null) out.push({ ...m, dia: SkylineDash.toLocalDateStr(m.created_at), user: `PROD ${m.prod}` });
    });
    return out;
  },

  /** "PROD12 PRONTO" → 12 (caixa de prontos do técnico). */
  prodProntoDoEndereco(endereco) {
    const m = /^\s*PROD\s*[-_ ]?\s*0*(\d{1,2})\s*[-_ ]?\s*PRONTO\s*$/i.exec(String(endereco ?? ""));
    if (!m) return null;
    const n = Number(m[1]);
    return this.POSICOES.some((p) => p.prod === n) ? n : null;
  },

  /** Último endereço de cada aparelho (movimentações dos últimos MOV_JANELA_DIAS). null = sem dados. */
  ultimoEnderecoPorAparelho(onReady) {
    const hoje = SkylineDash.todayISO();
    const de = SkylineDash._isoAddDays(hoje, -(this.MOV_JANELA_DIAS - 1));
    const movs = this.movimentosEnderecoPeriodo(de, hoje, onReady, true);
    if (!movs?.length) return null;
    const ultimo = new Map();
    movs.forEach((m) => {
      const id = m.serial || m.hu;
      if (!id) return;
      const t = new Date(m.created_at).getTime();
      const atual = ultimo.get(id);
      if (!atual || t >= atual.t) ultimo.set(id, { t, m });
    });
    return [...ultimo.values()].map((x) => x.m);
  },

  /**
   * FOTO DA PRODUÇÃO (vale quando o período inclui hoje). Colunas:
   *  - Receb. Dia: aparelhos TRANSFERIDOS para o endereço PROD n no período, menos os que terminaram e já foram enviados para o CQE.
   *  - Acumulado:  o que está AGORA na bancada (endereço PROD n), o técnico ainda não iniciou e ENTROU EM DIAS
   *                ANTERIORES ao período (o que entrou hoje e não iniciou está no Receb. Dia — recebidosNovos).
   *  - Reparo:     em reparo AGORA (status em execução), pelo técnico.
   *  - Pausa:      todos os pausados que estão parados na bancada do técnico (PROD n / PROD n PRONTO), de qualquer dia.
   *  - Fin.:       finalizados no período (fora daqui: filterRowsPeriodo / Fim do Reparo).
   *  - Pronto:     TODOS os prontos que ainda não foram para o CQE — reparo finalizado e o aparelho ainda no
   *                PROD n ou PROD n PRONTO (de qualquer dia). Já passou no CQE (aprovado / aguardando NF) não entra.
   * recebidos = acumulado; recebidosDia = Receb. Dia. null = sem dados de endereço (a tela usa a regra antiga).
   */
  /**
   * 02/12: a tela só mostra os números quando TODAS as colunas têm dado — reparo (relatório) +
   * endereços (movimentações do WMS: Receb. Dia, Acumulado, Reparo, Pausa) + lista do CQE (Pronto).
   * Enquanto falta algo, cobre a tela (sem mensagem). Depois de pronta uma vez,
   * não bloqueia mais (as atualizações seguintes só trocam os números). Limite: 5 min — se o WMS não
   * responder, mostra o que tem com um aviso.
   */
  _portaoInicio: 0,
  _portaoLiberado: false,
  _portao(pronto, falta) {
    // 02/12: sem tela de bloqueio — a página aparece normal e os números entram assim que chegam
    this._portaoLiberado = true;
    try { const el = document.getElementById("skylinePortao"); if (el) el.remove(); } catch (_) { /* sem DOM */ }
    return;
    if (typeof document === "undefined" || this._portaoLiberado) return;
    if (!this._portaoInicio) this._portaoInicio = Date.now();
    let el = document.getElementById("skylinePortao");
    const estourou = Date.now() - this._portaoInicio > 5 * 60000;
    if (pronto || estourou) {
      this._portaoLiberado = true;
      if (el) el.remove();
      return;
    }
    if (!el) {
      // 02/12: sem mensagem — só esconde os números até todas as colunas chegarem
      el = document.createElement("div");
      el.id = "skylinePortao";
      let fundo = "#fff";
      try { fundo = getComputedStyle(document.body).backgroundColor || fundo; if (fundo === "rgba(0, 0, 0, 0)" || fundo === "transparent") fundo = "#fff"; } catch (_) { /* sem estilo */ }
      el.style.cssText = `position:fixed;inset:0;z-index:9999;background:${fundo}`;
      document.body.appendChild(el);
    }
  },

  fotoAgora(allRows, onReady) {
    const foto = this._fotoAgoraInterna(allRows, onReady);
    const faltas = [];
    if (!foto || foto.recebidos == null) faltas.push("endereços das bancadas (Receb. Dia, Acumulado, Reparo, Pausa)");
    if (!this._cqe) faltas.push("lista do CQE (Pronto)");
    this._portao(!faltas.length, faltas.join(" e "));
    if (!this._portaoLiberado && typeof onReady === "function") {
      clearTimeout(this._portaoTimer);
      this._portaoTimer = setTimeout(() => { try { onReady(); } catch (_) { /* tela fechada */ } }, 5000); // reavalia
    }
    return foto;
  },

  _fotoAgoraInterna(allRows, onReady) {
    if (typeof onReady === "function") this._ultimoOnReady = onReady; // redesenha quando os intervalos do WMS chegam
    const st = (r) => String(r?._workRaw?.status || "").toLowerCase();
    let reparo = allRows
      .filter((r) => st(r) === "em_execucao" || st(r) === "pausado")
      .map((r) => ({
        ...r,
        status: st(r) === "em_execucao" ? "andamento" : "pausado",
        user: SkylineDash.normalizeUserName(r._workRaw["Usuário reparo"] || r.user || "—")
      }));
    const ult = this.ultimoEnderecoPorAparelho(onReady);
    if (!ult) {
      this._aplicarPausaFisica(allRows, reparo, []);
      return { reparo, recebidos: null, recebidosDia: null, prontos: null, outraOperacao: [] };
    }
    const porSerial = new Map();
    allRows.forEach((r) => {
      const s = String(r._workRaw?.serial ?? "").trim();
      if (s) porSerial.set(s, r);
    });
    const enderecoPorSerial = new Map();
    ult.forEach((m) => { if (m.serial) enderecoPorSerial.set(String(m.serial).trim(), m.endereco); });
    const periodo = (typeof SkylineDash.getDateRange === "function" && SkylineDash.getDateRange()) || {};
    const ini = periodo.start || SkylineDash.todayISO();
    const fimP = periodo.end || SkylineDash.todayISO();
    const noPeriodo = (iso) => !!iso && iso >= ini && iso <= fimP;
    const DESDE = this.MARCO_ZERO || "0000-00-00";
    const desdeMarco = (data) => !!data && SkylineDash.toLocalDateStr(data) >= DESDE;
    // Acumulado "zerado" (ex.: PROD14 em 09/11): só conta no Acumulado o que entrou na bancada a partir dessa data
    const desdeDaProd = (n) => {
      const pos = n != null ? this.POSICOES.find((q) => q.prod === n) : null;
      const isenta = n != null && (this.REGRA_PRONTO_ISENTAS || []).includes(n);
      const base = !isenta && this.ACUMULADO_DESDE && this.ACUMULADO_DESDE > DESDE ? this.ACUMULADO_DESDE : DESDE;
      return pos && pos.desdeAcumulado && pos.desdeAcumulado > base ? pos.desdeAcumulado : base;
    };
    const desdeNaProd = (n, data) => !!data && SkylineDash.toLocalDateStr(data) >= desdeDaProd(n);
    // PROD "zerada" num horário (zeradoEm, ex.: PROD6/PROD9 em 16/11): só conta o que entrou na bancada depois disso
    const zeroDaProd = (n) => {
      const pos = n != null ? this.POSICOES.find((q) => q.prod === n) : null;
      const t = pos && pos.zeradoEm ? new Date(pos.zeradoEm).getTime() : NaN;
      return Number.isFinite(t) ? t : null;
    };
    // 03/12: aparelhos que ficam no Pronto mesmo com a PROD zerada (manterProntos)
    const mantido = (n, m) => {
      const pos = n != null ? this.POSICOES.find((q) => q.prod === n) : null;
      const lista = (pos && pos.manterProntos) || [];
      return !!lista.length && [m && m.serial, m && m.imei].some((v) => v != null && lista.includes(String(v).trim()));
    };
    const depoisDoZero = (n, data) => {
      const z = zeroDaProd(n);
      if (z == null) return true;
      const t = data ? new Date(data).getTime() : NaN;
      return Number.isFinite(t) && t >= z;
    };
    // última ação do reparo (início, retornos e pausas): precisa ser a partir do marco zero
    const acaoDesdeMarco = (raw) => ["Iniciado_Reparo", "1 Pausa", "1 Retorno", "2 Pausa", "2 Retorno", "3 Pausa", "3 Retorno"]
      .some((c) => { const d = this.parseDt(raw?.[c]); return !!d && desdeMarco(d.toISOString()); });
    reparo = reparo.filter((r) => acaoDesdeMarco(r._workRaw));
    // PAUSA zerada (PAUSA_DESDE): pausado antigo sai da coluna Pausa de todos
    const pausaDesde = this.PAUSA_DESDE || DESDE;
    const pausaRecente = (raw) => ["Iniciado_Reparo", "1 Pausa", "1 Retorno", "2 Pausa", "2 Retorno", "3 Pausa", "3 Retorno"]
      .some((c) => { const d = this.parseDt(raw?.[c]); return !!d && SkylineDash.toLocalDateStr(d.toISOString()) >= pausaDesde; });
    reparo = reparo.filter((r) => r.status !== "pausado" || pausaRecente(r._workRaw));

    /** Aparelhos fora da bancada do técnico (outra operação). */
    const outraOperacao = [];

    // EM REPARO: conta na PROD onde o aparelho está agora. O relatório guarda só o 1º técnico do reparo
    // (ex.: Fernanda iniciou em out/26 e o Moisés retomou em 12/11 na PROD14 → conta na PROD14).
    reparo = reparo.filter((r) => {
      if (r.status !== "andamento") return true;
      // quem iniciou/retomou por último no WMS (ex.: OS004421 — relatório diz Allef, quem iniciou hoje foi a Fernanda)
      const atual = this.tecnicoAtual(r._workRaw);
      if (atual) r.user = SkylineDash.normalizeUserName(atual);
      const serial = String(r._workRaw?.serial ?? "").trim();
      const end = serial ? enderecoPorSerial.get(serial) : null;
      const n = end ? (this.prodDoEndereco(end) ?? this.prodProntoDoEndereco(end)) : null;
      const pos = n != null ? this.POSICOES.find((p) => p.prod === n) : null;
      // está na bancada de uma PROD: conta nessa PROD; fora de bancada: fica com quem está reparando
      // (PROD zerada — ex.: PROD6/PROD9 em 16/11 — não herda o reparo de quem saiu da bancada)
      if (pos?.match && !pos.zeradoEm && !this.matchesUserFilter(r.user, [pos.match])) r.user = pos.nome || r.user;
      return true;
    });

    // PAUSA: só conta se o aparelho ainda está na bancada do técnico (PROD n / PROD n PRONTO).
    reparo = reparo.filter((r) => {
      if (r.status !== "pausado") return true; // em reparo agora: o técnico está com ele
      const serial = String(r._workRaw?.serial ?? "").trim();
      const end = serial ? enderecoPorSerial.get(serial) : null;
      if (!end) return true; // sem endereço conhecido: mantém
      const n = this.prodDoEndereco(end) ?? this.prodProntoDoEndereco(end);
      const pos = n != null ? this.POSICOES.find((p) => p.prod === n) : null;
      if (pos?.match && this.matchesUserFilter(r.user, [pos.match])) return true;
      outraOperacao.push({ ...r, endereco: end, motivo: `Pausado e já está em ${end}` });
      return false;
    });

    const hojeISO = SkylineDash.todayISO();
    const FINALIZADO_WMS = ["AGUARDANDO_CQE"]; // pronto e ainda não foi para o CQE
    const recebidos = [];
    const recebidosDia = [];
    const recebidosNovos = [];
    const prontos = [];
    ult.forEach((m) => {
      const row = (m.serial && porSerial.get(m.serial)) || null;
      const status = st(row);
      const wms = String(m.raw?.status_wms || "").toUpperCase();

      // RECEB. DIA: transferências para PROD n no período (1 por aparelho e PROD), esteja onde estiver agora
      const entradas = Array.isArray(m.raw?.entradasProd)
        ? m.raw.entradasProd
        : (m.prod != null ? [{ prod: m.prod, data: m.created_at }] : []);
      // 1 por aparelho e PROD (última entrada do dia). Sai do Receb. Dia quando o reparo terminou E o aparelho
      // já foi enviado para o CQE (não está mais na PROD n / PROD n PRONTO).
      const ultEntrada = new Map();
      entradas.forEach((e) => {
        if (!desdeMarco(e.data) || !noPeriodo(SkylineDash.toLocalDateStr(e.data))) return;
        if (!depoisDoZero(e.prod, e.data)) return;
        ultEntrada.set(e.prod, e);
      });
      const fimReparo = status === "finalizado" ? this.parseDt(row?._workRaw?.["Fim do Reparo"]) : null;
      const prodAtual = this.prodDoEndereco(m.endereco) ?? this.prodProntoDoEndereco(m.endereco);
      ultEntrada.forEach((e) => {
        const terminou = (fimReparo && fimReparo.getTime() >= new Date(e.data).getTime()) || ["AGUARDANDO_CQE", "APROVACAO_PENDENTE_NF", "FINALIZADA"].includes(wms);
        // 04/12: Receb. Dia = exatamente o que o WMS mostra como transferido para a PROD n no dia
        // (sem descontar o que já saiu da bancada)
        void terminou; void prodAtual;
        recebidosDia.push({ ...m, prod: e.prod, created_at: e.data, _row: row, user: `PROD ${e.prod}` });
      });

      const nProd = this.prodDoEndereco(m.endereco);
      const nPronto = nProd == null ? this.prodProntoDoEndereco(m.endereco) : null;
      const n = nProd ?? nPronto;
      if (n == null) return;
      // Marco zero: só o que entrou na bancada (PROD n) a partir da data de início
      const entrouDesdeMarco = desdeMarco(m.created_at) || entradas.some((e) => e.prod === n && desdeMarco(e.data));
      if (!entrouDesdeMarco) return;
      // PROD zerada: só aparelhos bipados para a bancada depois do horário do zero
      if (zeroDaProd(n) != null && !mantido(n, m) && !(depoisDoZero(n, m.created_at) || entradas.some((e) => e.prod === n && depoisDoZero(n, e.data)))) return;
      if (status === "em_execucao" || status === "pausado") return; // conta em Reparo/Pausa
      if (!row && wms === "REPARO_PAUSADO") return;
      // Já passou pelo CQE (aprovado / aguardando NF): não é mais "pronto aguardando CQE"
      if (wms === "FINALIZADA" || wms === "APROVACAO_PENDENTE_NF") return;
      if (!wms && String(row?._workRaw?.decisao || "").toLowerCase() === "aprovado") return;
      const retrabalho = wms === "EM_REPARO" || status === "aguardando_inicio";
      const finalizado = !retrabalho && (status === "finalizado" || FINALIZADO_WMS.includes(wms));
      if (finalizado || (nPronto != null && !retrabalho && !status && !wms)) {
        prontos.push({ ...m, prod: n, _row: row, user: `PROD ${n}`, diaPronto: hojeISO });
        return;
      }
      // Na bancada e ainda não iniciado (qualquer etapa) / reprovado aguardando retrabalho:
      // entrou no endereço no período (hoje) → já está no Receb. Dia; entrou em dias anteriores → ACUMULADO
      const item = { ...m, prod: n, _row: row, user: `PROD ${n}` };
      if (noPeriodo(SkylineDash.toLocalDateStr(m.created_at))) recebidosNovos.push(item);
      else if (desdeNaProd(n, m.created_at) || entradas.some((e) => e.prod === n && desdeNaProd(n, e.data))) recebidos.push(item);
    });
    // 04/12: RECEB. DIA direto das movimentações do WMS do dia — TODA transferência para "PROD n" no
    // período (1 por aparelho e PROD), igual ao relatório de movimentações do WMS. Não depende do
    // último endereço do aparelho (quem foi para a PROD e depois para o PRONTO continua contando).
    {
      const hojeMov = SkylineDash.todayISO();
      const deMov = SkylineDash._isoAddDays(hojeMov, -(this.MOV_JANELA_DIAS - 1));
      const todosMov = this.movimentosEnderecoPeriodo(deMov, hojeMov, onReady, true) || [];
      const porChave = new Map();
      todosMov
        .filter((m) => m && m.prod != null && m.created_at && noPeriodo(SkylineDash.toLocalDateStr(m.created_at)) && desdeMarco(m.created_at) && depoisDoZero(m.prod, m.created_at))
        .sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)))
        .forEach((m) => porChave.set(`${m.prod}|${m.serial || m.hu}`, m));
      recebidosDia.length = 0;
      porChave.forEach((m) => {
        const row = (m.serial && porSerial.get(m.serial)) || null;
        recebidosDia.push({ ...m, _row: row, user: `PROD ${m.prod}` });
      });
    }
    this._confirmarProntosWms(onReady, prontos, [recebidos, recebidosNovos], porSerial, hojeISO);
    this._aplicarPausaFisica(allRows, reparo, [recebidos, recebidosNovos, prontos]);
    // PRONTO: só conta o que foi TRANSFERIDO para a bancada/pronto a partir de PRONTO_DESDE (todas as PROD)
    // ou do prontoZeradoEm da PROD, se for mais tarde (ex.: PROD1 em 16/11 09:31)
    const prontoGeral = this.prontoDesdeMs();
    for (let i = prontos.length - 1; i >= 0; i--) {
      const a = prontos[i];
      if ((this.REGRA_PRONTO_ISENTAS || []).includes(a.prod)) continue; // regra normal (ex.: PROD8 na tela Bancadas)
      if (mantido(a.prod, a)) continue; // 03/12: mantidos no Pronto da PROD
      const pos = this.POSICOES.find((q) => q.prod === a.prod);
      const zPos = pos && pos.prontoZeradoEm ? new Date(pos.prontoZeradoEm).getTime() : NaN;
      const z = Math.max(Number.isFinite(prontoGeral) ? prontoGeral : -Infinity, Number.isFinite(zPos) ? zPos : -Infinity);
      if (!Number.isFinite(z)) continue;
      // só o que está no endereço "PROD n PRONTO" e foi transferido para lá a partir de PRONTO_DESDE
      const mov = a.created_at ? new Date(a.created_at).getTime() : NaN;
      const noPronto = this.prodProntoDoEndereco(a.endereco) === a.prod;
      if (!(noPronto && Number.isFinite(mov) && mov >= z)) prontos.splice(i, 1);
    }
    // 03/12: aparelho PAUSADO no nome de outro técnico (ex.: pausado pelo Jorge e levado para a PROD18)
    // não conta no Receb. Dia / Acumulado da bancada onde está — continua na Pausa de quem pausou
    const pausadoDeOutro = (a) => {
      const raw = a?._row?._workRaw;
      if (!raw || String(raw.status || "").toLowerCase() !== "pausado") return false;
      const pos = this.POSICOES.find((q) => q.prod === a.prod);
      const quem = raw["Usuário reparo"] || raw["Usuario inicio"] || "";
      return !!(pos && pos.match && quem && !this.matchesUserFilter(SkylineDash.normalizeUserName(quem), [pos.match]));
    };
    [recebidos, recebidosNovos].forEach((l) => { // 04/12: Receb. Dia não desconta nada (igual ao WMS)
      for (let i = l.length - 1; i >= 0; i--) if (pausadoDeOutro(l[i])) l.splice(i, 1);
    });
    // 04/12 (só PROD13/14/15 — Produção 5): Acumulado não conta aparelho que ainda está aguardando triagem
    // ou em gestão de peças (está na bancada, mas não está liberado para o técnico começar)
    const statusRel = new Map();
    (this._ultimoRawReparo || []).forEach((raw) => { const s = String(raw?.serial ?? "").trim(); if (s) statusRel.set(s, String(raw.status || "").toLowerCase()); });
    const naoLiberado = (a) => {
      const pos = this.POSICOES.find((q) => q.prod === a.prod);
      if (!pos || !pos.acumuladoSoReparo) return false;
      const st = String(a?._row?._workRaw?.status || statusRel.get(String(a?.serial ?? "").trim()) || "").toLowerCase();
      return st === "aguardando_triagem" || st === "em_triagem" || st === "em_gestao_pecas";
    };
    for (let i = recebidos.length - 1; i >= 0; i--) if (naoLiberado(recebidos[i])) recebidos.splice(i, 1);
    // 03/12: Pronto = só o que a pessoa FINALIZOU no dia (período da tela), não o acumulado de dias anteriores.
    // (prontosTodos fica com a lista completa — a tela Bancadas usa para mostrar o que está fisicamente na bancada)
    const prontosTodos = prontos.slice();
    const diaFim = (a) => {
      const fim = this.parseDt(a?._row?._workRaw?.["Fim do Reparo"]);
      if (fim) return SkylineDash.toLocalDateStr(fim.toISOString());
      return a?.created_at ? SkylineDash.toLocalDateStr(a.created_at) : null;
    };
    // 03/12: também conta o que for BIPADO para o "PROD n PRONTO" no dia (mesmo finalizado antes)
    const bipouProntoNoDia = (a) => this.prodProntoDoEndereco(a?.endereco) === a?.prod && !!a?.created_at && noPeriodo(SkylineDash.toLocalDateStr(a.created_at));
    for (let i = prontos.length - 1; i >= 0; i--) {
      if (!noPeriodo(diaFim(prontos[i])) && !bipouProntoNoDia(prontos[i])) prontos.splice(i, 1);
    }
    // 07/12: PAUSADO PARA PEDIR PEÇA sai da contagem (Pausa) — volta sozinho quando o técnico retomar o
    // reparo (status muda para em execução no WMS e passa a contar em Reparo).
    // Pausa "por peça" = a última pausa foi registrada pela Gestão de Peças (Helen/Alexandre/Rafael) ou
    // o pedido de peça (DATA_PEDIDO_SANKHYA / pedido do reparo) aconteceu a partir da última pausa.
    {
      const camposPausa = ["3 Pausa", "2 Pausa", "1 Pausa"];
      const ehGestaoPecas = (u) => /^(helen|alexandre|rafael)/i.test(String(u || "").trim());
      const pausadoPorPeca = (raw) => {
        if (!raw) return false;
        const campo = camposPausa.find((c) => raw[c]);
        if (!campo) return false;
        const tPausa = new Date(raw[campo]).getTime();
        const quem = raw[`Usuario ${campo.replace(" Pausa", "")} pausa`];
        if (ehGestaoPecas(quem)) return true;
        const tPedido = raw.DATA_PEDIDO_SANKHYA ? new Date(raw.DATA_PEDIDO_SANKHYA).getTime() : NaN;
        if (Number.isFinite(tPedido) && tPedido >= tPausa - 5 * 60000) return true;
        return raw.etapa_origem === "reparo" && !!raw.peca_requisitada && String(raw.status || "").toLowerCase() === "pausado";
      };
      reparo = reparo.filter((r) => !(r.status === "pausado" && pausadoPorPeca(r._workRaw)));
    }
    // 03/12: OS marcadas na PROD como "não está em reparo/pausa" (conferência física) saem de Reparo/Pausa
    const ignorar = new Set(this.POSICOES.flatMap((q) => q.ignorarReparo || []).map((x) => String(x).toUpperCase()));
    if (ignorar.size) reparo = reparo.filter((r) => !ignorar.has(String(r?._workRaw?.hu || r?.id || "").toUpperCase()));
    return { reparo, recebidos, recebidosNovos, recebidosDia, prontos, prontosTodos, outraOperacao };
  },

  ehPronto(raw) {
    if (!raw || !raw["Fim do Reparo"]) return false;
    const fim = new Date(raw["Fim do Reparo"]).getTime();
    const q = raw.Data_qualidade ? new Date(raw.Data_qualidade).getTime() : null;
    return q == null || Number.isNaN(q) || q < fim;
  },

  initAndroidPage(panelIndex) {
    // 0–4 = Produção 1–5; 5 = Produção 6 (tela producao-iphone.html)
    const panel = panelIndex === 5 ? this.IPHONE_PANEL : this.ANDROID_PANELS[panelIndex];
    if (!panel) return;

    const API_URL = SkylineDash.API_REPARO;
    const statusEl = document.getElementById("statusMsg");
    const userFilter = panel.users.map((u) => u.match);
    const panelProds = panel.users.map((u) => u.prod);
    let allRows = [];
    /** Receb. Dia: alocações no endereço PROD n; sem dados de endereço no período → início do reparo. */
    const recebidosDoPainel = (start, end) => {
      const naProd = this.noEnderecoProdAgora(() => renderDashboard());
      if (naProd?.length) {
        return { fonte: "endereco", rows: naProd.filter((r) => panelProds.includes(r.prod)) };
      }
      return { fonte: "inicio", rows: this.recebidosNoPeriodo(allRows, start, end, userFilter) };
    };

    const renderTable = (filtered, start, end, recebidos = []) => {
      const tbody = document.getElementById("tableBody");
      const empty = document.getElementById("tableEmpty");
      if (!tbody || !empty) return;

      if (!panel.users.length) {
        tbody.innerHTML = "";
        empty.hidden = false;
        empty.textContent = "Sem colaboradores definidos.";
        return;
      }

      const list = this.aggregatePanelUsers(filtered, panel.users, start, end, recebidos);
      list.forEach((u) => { u.acumulado = null; });
      const hoje = SkylineDash.todayISO();
      if (end >= hoje) {
        const foto = this.fotoAgora(allRows, () => renderDashboard());
        list.forEach((u, i) => {
          const pu = panel.users[i];
          const doTec = (r) => !!pu.match && this.matchesUserFilter(r.user, [pu.match]);
          if (foto.recebidosDia) u.recebido = foto.recebidosDia.filter((r) => r.prod === pu.prod).length;
          else u.carregandoMov = true; // 04/12: movimentações ainda não chegaram → "…" na tela
          if (foto.recebidos) u.acumulado = foto.recebidos.filter((r) => r.prod === pu.prod).length;
          const novosBancada = (foto.recebidosNovos || []).filter((r) => r.prod === pu.prod).length;
          u.andamento = foto.reparo.filter((r) => r.status === "andamento" && doTec(r)).length;
          u.pausado = foto.reparo.filter((r) => r.status === "pausado" && doTec(r)).length;
          if (foto.prontos) u.pronto = foto.prontos.filter((r) => r.prod === pu.prod).length;
          // Σ = soma das colunas da foto mostradas (Acumulado + Reparo + Pausa + Pronto), a partir do marco zero
          u.total = (u.acumulado != null ? u.acumulado : u.recebido) + u.andamento + u.pausado + u.pronto;
        });
        const soma = (k) => list.reduce((a, u) => a + u[k], 0);
        const setKpi = (id, v) => {
          const el = document.getElementById(id);
          if (el) el.textContent = v;
        };
        setKpi("kpiAndamento", soma("andamento"));
        setKpi("kpiPausado", soma("pausado"));
        setKpi("kpiTotal", soma("total"));
      }
      empty.hidden = true;
      tbody.innerHTML = list
        .map(
          (u) => `
        <tr>
          <td>${u.user}</td>
          <td style="color:#694992;font-weight:700">${u.carregandoMov ? "…" : u.recebido}</td>
          <td style="color:#694992;font-weight:700">${u.acumulado ?? "—"}</td>
          <td>${u.andamento}</td>
          <td>${u.pausado}</td>
          <td>${u.finalizado}</td>
          <td style="color:#0f766e;font-weight:700">${u.pronto}</td>
          <td style="font-weight:700">${u.total}</td>
          <td style="font-weight:700;color:var(--bg)">${SkylineDash.formatDuration(u.workMs)}</td>
        </tr>
      `
        )
        .join("");
    };

    const renderDashboard = () => {
      const { start, end } = SkylineDash.getDateRange();
      if (!start || !end) return;
      if (start > end) {
        SkylineDash.showStatus(statusEl, "A data inicial não pode ser maior que a data final.", true);
        return;
      }

      const filtered = this.filterRowsPeriodo(allRows, start, end, userFilter);
      const totals = this.computeTotals(filtered);

      document.getElementById("kpiFinalizado").textContent = totals.finalizado;
      document.getElementById("kpiAndamento").textContent = totals.andamento;
      document.getElementById("kpiPausado").textContent = totals.pausado;
      document.getElementById("kpiTotal").textContent = totals.total;
      document.getElementById("periodLabel").textContent =
        `Período: ${SkylineDash.formatPeriodBR(start, end)} · ${panel.subtitle} · tempo só no período filtrado`;

      const rec = recebidosDoPainel(start, end);
      renderTable(filtered, start, end, rec.rows);
      const thRec = Array.from(document.querySelectorAll("th")).find((th) => /receb/i.test(th.textContent));
      if (thRec) {
        thRec.title =
          rec.fonte === "endereco"
            ? "Aparelhos que estão no endereço PROD do técnico (acumulado, de qualquer dia)"
            : "Aparelhos pegos para reparo no dia (início do reparo) — trilha de endereços PROD sem dados no período";
      }

      SkylineDash.showStatus(
        statusEl,
        `Exibindo ${filtered.length} aparelho(s) no período · ${allRows.length} carregado(s).`,
        false
      );
    };

    const loadData = async () => {
      SkylineDash.showStatus(statusEl, "Carregando dados do endpoint…", false);
      try {
        const json = await SkylineDash.fetchWebhook(API_URL);
        allRows = this.aPartirDoMarco(this.loadRows(json));
        SkylineDash.showStatus(statusEl, `${allRows.length} único(s) carregado(s).`, false);
        renderDashboard();
      } catch (err) {
        SkylineDash.showStatus(statusEl, `Erro ao carregar: ${err.message}. Use http://localhost (CORS).`, true);
        ["kpiFinalizado", "kpiAndamento", "kpiPausado", "kpiTotal"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = "0";
        });
        const tbody = document.getElementById("tableBody");
        const empty = document.getElementById("tableEmpty");
        if (tbody) tbody.innerHTML = "";
        if (empty) empty.hidden = false;
      }
    };

    const { reload } = SkylineDash.bindDateFilters({ onChange: renderDashboard, onReload: loadData, autoRefreshMs: 60000 }); // 02/12: de 1 em 1 min
  },

  computeTotals(filtered) {
    const totals = { finalizado: 0, andamento: 0, pausado: 0, total: 0 };
    filtered.forEach((row) => {
      totals[row.status]++;
      totals.total++;
    });
    return totals;
  },

  init(moduleKey) {
    const API_URL = SkylineDash.API_REPARO;
    const statusEl = document.getElementById("statusMsg");
    let allRows = [];

    const renderDashboard = () => {
      const { start, end } = SkylineDash.getDateRange();
      if (!start || !end) return;
      if (start > end) {
        SkylineDash.showStatus(statusEl, "A data inicial não pode ser maior que a data final.", true);
        return;
      }

      const filtered = this.filterRows(allRows, start, end, moduleKey);
      const totals = this.computeTotals(filtered);
      const byUser = new Map();

      filtered.forEach((row) => {
        const key = row.user;
        if (!byUser.has(key)) {
          byUser.set(key, { user: key, finalizado: 0, andamento: 0, pausado: 0, total: 0, workMs: 0 });
        }
        const u = byUser.get(key);
        u[row.status]++;
        u.total++;
        u.workMs += this.calcWorkMs(row._workRaw, Date.now(), start, end);
      });

      document.getElementById("kpiFinalizado").textContent = totals.finalizado;
      document.getElementById("kpiAndamento").textContent = totals.andamento;
      document.getElementById("kpiPausado").textContent = totals.pausado;
      document.getElementById("kpiTotal").textContent = totals.total;
      document.getElementById("periodLabel").textContent =
        `Período: ${SkylineDash.formatPeriodBR(start, end)} · aparelhos no período · tempo só no período filtrado`;

      const tbody = document.getElementById("tableBody");
      const empty = document.getElementById("tableEmpty");
      const list = [...byUser.values()].sort((a, b) => b.total - a.total);

      if (!list.length) {
        tbody.innerHTML = "";
        empty.hidden = false;
      } else {
        empty.hidden = true;
        tbody.innerHTML = list.map((u) => `
          <tr>
            <td>${u.user}</td>
            <td>${u.finalizado}</td>
            <td>${u.andamento}</td>
            <td>${u.pausado}</td>
            <td style="font-weight:700">${u.total}</td>
            <td style="font-weight:700;color:var(--bg)">${SkylineDash.formatDuration(u.workMs)}</td>
          </tr>
        `).join("");
      }

      SkylineDash.showStatus(
        statusEl,
        `Exibindo ${filtered.length} aparelho(s) no período · ${allRows.length} carregado(s).`,
        false
      );
    };

    const loadData = async () => {
      SkylineDash.showStatus(statusEl, "Carregando dados do endpoint…", false);
      try {
        const json = await SkylineDash.fetchWebhook(API_URL);
        allRows = this.aPartirDoMarco(this.loadRows(json));
        SkylineDash.showStatus(statusEl, `${allRows.length} único(s) carregado(s).`, false);
        renderDashboard();
      } catch (err) {
        SkylineDash.showStatus(statusEl, `Erro ao carregar: ${err.message}. Use http://localhost (CORS).`, true);
        ["kpiFinalizado", "kpiAndamento", "kpiPausado", "kpiTotal"].forEach((id) => {
          document.getElementById(id).textContent = "0";
        });
        document.getElementById("tableBody").innerHTML = "";
        document.getElementById("tableEmpty").hidden = false;
      }
    };

    const { reload } = SkylineDash.bindDateFilters({ onChange: renderDashboard, onReload: loadData, autoRefreshMs: 60000 }); // 02/12: de 1 em 1 min
  }
};

/**
 * Telas de Produção / CQE / Consolidado: atualizam de 2 em 2 min.
 * Tira estas telas do rodízio de 30 s × 11 telas (≈5,5 min) e encurta o cache do relatório de reparo.
 */
(function atualizarDeDoisEmDoisMin() {
  if (typeof SkylineDash === "undefined") return;
  const pagina = (location.pathname.split("/").pop() || "").split("?")[0];
  if (Array.isArray(SkylineDash.REFRESH_CYCLE_PAGES)) {
    SkylineDash.REFRESH_CYCLE_PAGES = SkylineDash.REFRESH_CYCLE_PAGES.filter((p) => p !== pagina);
  }
  SkylineDash.FETCH_IDB_TTL_MS = Math.min(SkylineDash.FETCH_IDB_TTL_MS || 55000, 55000); // 02/12: relatório novo a cada 1 min
})();
