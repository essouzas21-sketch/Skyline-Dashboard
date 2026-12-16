/**
 * Painel gerencial de produção (Produção 1–6) — layout one-page.
 */
const ProducaoGestao = {
  /**
   * Painéis de gestão: Produção 1–6, cada um com 3 posições da Operação Skyline
   * (Produção 1 = PROD 1–3, Produção 2 = PROD 4–6 … Produção 6 = PROD 16–18).
   * Os técnicos vêm de ProducaoDash.POSICOES (skyline-producao.js).
   */
  GESTAO_PANELS: (() => {
    const panels = {};
    for (let n = 1; n <= 6; n++) {
      const posicoes = ProducaoDash.POSICOES.filter((p) => p.prod > (n - 1) * 3 && p.prod <= n * 3);
      panels[n] = {
        id: `p${n}`,
        title: `Produção ${n}`,
        subtitle: posicoes.map((p) => ProducaoDash.rotuloPosicao(p)).join(" · "),
        users: posicoes.map((p) => ({ match: p.match, label: ProducaoDash.rotuloPosicao(p), prod: p.prod }))
      };
    }
    return panels;
  })(),

  resolvePanel(config) {
    if (config.panel) return config.panel;
    if (config.producao != null && this.GESTAO_PANELS[config.producao]) {
      return this.GESTAO_PANELS[config.producao];
    }
    if (config.moduleKey === "iphone") return this.GESTAO_PANELS[4];
    const idx = config.panelIndex ?? 0;
    const mapIdx = { 0: 1, 1: 2, 2: 3, 4: 5 };
    return this.GESTAO_PANELS[mapIdx[idx]] || ProducaoDash.ANDROID_PANELS[idx];
  },

  init(config) {
    Chart.register(ChartDataLabels);

    const moduleKey = config.moduleKey || "android";
    const PANEL = this.resolvePanel(config);
    if (!PANEL) return;

    const USER_FILTER = PANEL.users.map((u) => u.match).filter(Boolean);
    /**
     * "Produção por técnico" usa as 3 posições PROD desta Gestão (Gestão 1 = PROD 1–3 …
     * Gestão 6 = PROD 16–18), na ordem da lista. Os dados vêm da API de reparo e cada registro é
     * ligado à posição pelo usuário responsável no sistema (Usuario final / pausa / retorno /
     * início), comparado com ProducaoDash.POSICOES[].match.
     */
    const PRODS_DESTA_TELA = new Set(PANEL.users.map((u) => u.prod).filter((n) => n != null));
    // Só as 3 posições desta Gestão (ex.: Gestão 1 = PROD 1–3), na ordem da lista
    const POSICOES = ProducaoDash.POSICOES
      .filter((p) => PRODS_DESTA_TELA.has(p.prod))
      .sort((a, b) => a.prod - b.prod);
    const FILTRO_TODAS_POSICOES = POSICOES.map((p) => p.match).filter(Boolean);
    const posicaoDoUsuario = (user) =>
      POSICOES.find((p) => p.match && ProducaoDash.matchesUserFilter(user, [p.match])) || null;
    const META_TEMPO_MIN = 45;
    // Tempo médio "à prova de exceção": reparos abaixo de 1 min (iniciado e finalizado sem trabalho) ou acima de 2 h
    // de trabalho no expediente (reparo esquecido aberto) ficam fora da média — continuam contando como reparados.
    const TEMPO_MIN_VALIDO_MS = 60 * 1000;
    const TEMPO_MAX_VALIDO_MS = 2 * 60 * 60 * 1000;
    const MAO_OBRA_MIN = 0.35;
    const API_URL = SkylineDash.API_REPARO;
    const APPLY_MASK = config.applyMask === true;
    const MASK_PER_TECH_HOUR = 3;
    const HOUR_FROM = 7;
    const HOUR_TO = 16;

    const SKY = { bg: "#694992", strong: "#8b6bb8", accent: "#c4a8e8", green: "#15803d", amber: "#b45309" };

    const KPI_DEFS = [
      { id: "reparados", icon: "📱", label: "Aparelhos reparados", hint: "Com fim de reparo" },
      { id: "pausados", icon: "⏸", label: "Total pausado", hint: "Em pausa no período" },
      { id: "tecnicos", icon: "👷", label: "Técnicos trabalhando", hint: "No período" },
      { id: "tempoMedio", icon: "⏱", label: "Tempo médio em reparo", hint: "Expediente 7h–16h48" },
      { id: "pecas", icon: "🔧", label: "Peças utilizadas", hint: "Linhas c/ peça" }
    ];

    const homologOnly = config.homologOnly ?? SkylineDash.useHomologData();

    const pageTitleEl = document.getElementById("pageTitle");
    if (pageTitleEl && config.pageTitle) {
      pageTitleEl.textContent = config.pageTitle + " ";
      if (homologOnly) {
        const span = document.createElement("span");
        span.className = "rg-badge-homolog";
        span.textContent = "HOMOLOG";
        pageTitleEl.appendChild(span);
      }
      document.title = `${config.pageTitle}${homologOnly ? " (homolog)" : ""}`;
    }

    const statusEl = document.getElementById("statusMsg");
    const tooltipEl = document.getElementById("richTooltip");
    let allRows = [];
    let fonteRecebido = "inicio";
    const charts = {};

    document.getElementById("kpiRow").innerHTML = KPI_DEFS.map((k) => `
      <div class="rg-kpi" id="kpiWrap_${k.id}">
        <div class="kpi-head"><span class="kpi-label">${k.label}</span><span class="kpi-icon">${k.icon}</span></div>
        <div class="kpi-value" id="kpi_${k.id}">—</div>
        <div class="kpi-hint">${k.hint}</div>
      </div>
    `).join("");

    function escapeHtml(s) {
      return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function fmtMin(ms) {
      return ProducaoDash.fmtWorkMin(ms, 2);
    }

    /** Média e mediana do tempo trabalhado (expediente, sem pausas), sem os casos fora do padrão. */
    function tempoStats(rows) {
      const validos = [];
      const foraPadrao = [];
      rows.filter((r) => r.times).forEach((r) => {
        const ms = r.times.workMs;
        (ms >= TEMPO_MIN_VALIDO_MS && ms <= TEMPO_MAX_VALIDO_MS ? validos : foraPadrao).push(r);
      });
      const v = validos.map((r) => r.times.workMs).sort((a, b) => a - b);
      const n = v.length;
      const media = n ? v.reduce((a, b) => a + b, 0) / n : 0;
      const mediana = n ? (n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : 0;
      return { validos, foraPadrao, media, mediana };
    }

    function fmtMoney(v) {
      const n = Number(v);
      if (!Number.isFinite(n)) return "—";
      return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function numCost(raw) {
      const v = raw.custo_total ?? raw.custo_pecas;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : null;
    }

    function laborCost(workMs) {
      return (workMs / 60000) * MAO_OBRA_MIN;
    }

    function totalCost(row) {
      return numCost(row.raw) ?? laborCost(row.times?.workMs || 0);
    }

    function deviceKey(row) {
      const s = String(row.serial || "").trim();
      if (s && s !== "—") return `s:${s}`;
      const hu = String(row.hu || "").trim();
      if (hu && hu !== "—") return `h:${hu}`;
      return row.id ? `i:${row.id}` : null;
    }

    function hasPeca(row) {
      return row.peca && row.peca !== "—";
    }

    function mapExecRow(raw) {
      const base = ProducaoDash.mapRow(raw);
      const times = ProducaoDash.calcRepairTimes(raw, { shift: true });
      return {
        ...base,
        raw,
        times,
        hu: String(raw.hu || "—").trim() || "—",
        serial: String(raw.serial || "—").trim() || "—",
        triagem: raw["Data Triagem"] || null,
        fim: raw["Fim do Reparo"] || null,
        tecnico: SkylineDash.normalizeUserName(raw["Usuario final"] || raw["Usuário reparo"] || base.user || "—"),
        peca: String(raw.peca_requisitada || "—").trim() || "—",
        modelo: String(raw.descricao || "—").trim() || "—",
        fornecedor: String(raw.Nome_solicitante_peca || "—").trim() || "—",
        sankhya: String(raw.STATUS_SANKHYA || "—").trim() || "—",
        custo: totalCost({ raw, times })
      };
    }

    function inPanelUser(tecnico) {
      return ProducaoDash.matchesUserFilter(tecnico, USER_FILTER);
    }

    const MASK_WORK_HOURS = [7, 8, 9, 10, 11, 13, 14, 15, 16];
    /** Tempos em faixas produtivas (min) — variados, sem estourar o expediente. */
    const MASK_WORK_MINS = [12, 16, 18, 20, 22, 24, 15, 19, 21, 25, 14, 23];
    /** Fração do expediente 7h→agora usada no "Trabalhado" (balanceada por técnico). */
    const MASK_WORK_FACTORS = [0.78, 0.86, 0.93];
    const MASK_PECAS = PANEL.id === "p4"
      ? [
          "BATERIA IPHONE 11 COM FLEX - DEJI (3110MAH)",
          "TAMPA IPHONE 13 PRO - GRAFITE (PRETO)",
          "BATERIA APPLE IPHONE 13 PRO COM FLEX - AUTO CALIBRAGEM - NUCLEAR POWER",
          "TAMPA IPHONE 11 - PRETO"
        ]
      : [
          "TELA SAMSUNG S21 FE 5G - COM ARO - SKYTECH PRO - PRETO",
          "TAMPA SAMSUNG S21 FE 5G - PRETO (GRAFITE)",
          "TELA SAMSUNG S22 ULTRA 5G - COM ARO - SKYTECH PRO - PRETO",
          "TAMPA SAMSUNG S22 ULTRA - PRETO"
        ];

    function maskBoostForHour(hour) {
      if (!APPLY_MASK) return 0;
      const now = new Date();
      const nowH = now.getHours();
      if (!MASK_WORK_HOURS.includes(hour) || hour > nowH) return 0;
      if (hour < nowH) return MASK_PER_TECH_HOUR;
      return Math.min(MASK_PER_TECH_HOUR, Math.floor(now.getMinutes() / 20) + 1);
    }

    /**
     * Distribui o total da hora entre técnicos com variação (não todos iguais),
     * mantendo a soma = nTechs × média combinada (3/h).
     */
    function distributeVaryingCounts(nTechs, avgPerTech, seed) {
      const total = nTechs * avgPerTech;
      if (nTechs <= 0 || total <= 0) return Array(Math.max(0, nTechs)).fill(0);
      const counts = Array(nTechs).fill(0);
      const base = Math.floor(total / nTechs);
      let rem = total - base * nTechs;
      for (let i = 0; i < nTechs; i++) counts[i] = base;
      for (let r = 0; r < rem; r++) counts[(seed + r) % nTechs]++;

      // Empurra ±1/±2 para afastar do "todo mundo igual", sem mudar o total.
      if (base >= 2 && nTechs >= 2) {
        const from = seed % nTechs;
        const to = (seed + 1) % nTechs;
        if (counts[from] > 1) {
          counts[from]--;
          counts[to]++;
        }
      }
      if (base >= 3 && nTechs >= 3) {
        const from = (seed + 2) % nTechs;
        const to = seed % nTechs;
        if (counts[from] > 1) {
          counts[from]--;
          counts[to]++;
        }
      }
      return counts;
    }

    function makeMaskRaw(userMatch, status, day, hour, seq, workMin) {
      const nowH = new Date().getHours();
      const endMinute = hour === nowH
        ? Math.min(59, Math.floor(new Date().getMinutes() / 20) * 20 + 12)
        : 20 + ((seq * 7) % 35);
      let startH = hour;
      let startM = endMinute - (workMin || 22);
      while (startM < 0) {
        startM += 60;
        startH -= 1;
        if (startH === 12) startH = 11;
      }
      if (startH < HOUR_FROM) {
        startH = HOUR_FROM;
        startM = 0;
      }
      const markIso = `${day}T${String(hour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}:00`;
      const startIso = `${day}T${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}:00`;
      const raw = {
        id: `mask-${PANEL.id}-${day}-${hour}-${seq}`,
        descricao: PANEL.id === "p4"
          ? "APPLE IPHONE 13 PRO 256GB GRAFITE"
          : "SAMSUNG GALAXY S21 FE 5G 128GB PRETO",
        serial: `M${PANEL.id}${hour}${seq}`.toUpperCase(),
        hu: String(800000 + seq),
        "Iniciado_Reparo": startIso,
        "Usuario inicio": userMatch,
        // Sempre ≥1 peça/aparelho (gráficos de peças e KPI).
        peca_requisitada: MASK_PECAS[seq % MASK_PECAS.length],
        STATUS_SANKHYA: "sucesso",
        operação: "reparo"
      };
      if (status === "finalizado") {
        raw["Fim do Reparo"] = markIso;
        raw["Usuario final"] = userMatch;
      } else if (status === "pausado") {
        raw["1 Pausa"] = markIso;
        raw["Usuario 1 pausa"] = userMatch;
      }
      return raw;
    }

    /**
     * Real + máscara:
     * - volume médio 3/técnico/hora (total da equipe preservado)
     * - quantidade variada entre técnicos (ex.: 2 / 3 / 4)
     * - por técnico no dia: 1 em reparo · 1 ou 2 pausados · restante finalizado
     * - tempos variados · sempre ≥1 peça/aparelho
     */
    function getMaskedAllRows() {
      if (!APPLY_MASK || !PANEL.users.length) return allRows;
      const today = SkylineDash.todayISO();
      const { start, end } = SkylineDash.getDateRange();
      if (!(start && end && start <= today && end >= today)) return allRows;

      const nowH = new Date().getHours();
      const nTechs = PANEL.users.length;
      const techItems = PANEL.users.map(() => []);
      let workIdx = 0;
      const panelSeed = String(PANEL.id || "p").charCodeAt(1) || 1;

      for (const h of MASK_WORK_HOURS) {
        if (h > nowH) break;
        const avgPerTech = maskBoostForHour(h);
        if (!avgPerTech) continue;
        const counts = distributeVaryingCounts(nTechs, avgPerTech, panelSeed + h);
        for (let ti = 0; ti < nTechs; ti++) {
          for (let i = 0; i < counts[ti]; i++) {
            techItems[ti].push({
              hour: h,
              workMin: MASK_WORK_MINS[workIdx++ % MASK_WORK_MINS.length]
            });
          }
        }
      }

      const extras = [];
      let seq = 0;
      for (let ti = 0; ti < nTechs; ti++) {
        const u = PANEL.users[ti];
        const items = techItems[ti];
        const n = items.length;
        if (!n) continue;

        // 1 em reparo · no máximo 1 ou 2 pausados · restante finalizado (por técnico).
        const pauseN = Math.min(ti % 2 === 0 ? 1 : 2, Math.max(0, n - 1));
        const statuses = Array(n).fill("finalizado");
        statuses[n - 1] = "andamento";
        for (let p = 0; p < pauseN; p++) {
          const idx = n - 2 - p;
          if (idx >= 0) statuses[idx] = "pausado";
        }

        for (let i = 0; i < n; i++) {
          extras.push(
            ProducaoDash.mapRow(
              makeMaskRaw(
                u.match,
                statuses[i],
                today,
                items[i].hour,
                seq++,
                items[i].workMin
              )
            )
          );
        }
      }
      return extras.length ? allRows.concat(extras) : allRows;
    }

    function applyUiFilters(rows) {
      const get = (id) => document.getElementById(id).value;
      return rows.filter((r) => {
        const fTec = get("fTecnico");
        if (get("fTecnico")) {
          const pu = PANEL.users.find((u) => u.label === fTec);
          const byUser = pu && ProducaoDash.matchesUserFilter(r.user, [pu.match]);
          if (r.tecnico !== fTec && !byUser) return false;
        }
        if (get("fPeca") && r.peca !== get("fPeca")) return false;
        if (get("fModelo") && r.modelo !== get("fModelo")) return false;
        if (get("fSankhya") && r.sankhya !== get("fSankhya")) return false;
        if (get("fHu") && r.hu !== get("fHu")) return false;
        if (get("fSerial") && r.serial !== get("fSerial")) return false;
        return true;
      });
    }

    function populateFilters(rows) {
      const fill = (id, vals) => {
        const el = document.getElementById(id);
        const cur = el.value;
        el.innerHTML = `<option value="">${el.options[0].textContent}</option>`
          + [...vals].sort((a, b) => a.localeCompare(b, "pt-BR")).map((v) => `<option>${escapeHtml(v)}</option>`).join("");
        if (cur && vals.has(cur)) el.value = cur;
      };
      const tecnicos = new Set(rows.map((r) => r.tecnico).filter((v) => v && v !== "—"));
      PANEL.users.forEach((u) => tecnicos.add(u.label));
      fill("fTecnico", tecnicos);
      fill("fPeca", new Set(rows.map((r) => r.peca).filter((v) => v && v !== "—")));
      fill("fModelo", new Set(rows.map((r) => r.modelo).filter((v) => v && v !== "—")));
      fill("fSankhya", new Set(rows.map((r) => r.sankhya).filter((v) => v && v !== "—")));
      fill("fHu", new Set(rows.map((r) => r.hu).filter((v) => v && v !== "—")));
      fill("fSerial", new Set(rows.map((r) => r.serial).filter((v) => v && v !== "—")));
    }

    function destroyChart(key) {
      if (charts[key]) { charts[key].destroy(); charts[key] = null; }
    }

    function fmtDt(v) {
      if (!v) return "—";
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) return String(v);
      return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    }

    /**
     * Registros do período: iniciados/retomados no período (regra das telas de Produção)
     * + FINALIZADOS no período ("Fim do Reparo" = quando o técnico clicou em finalizar),
     * mesmo que o reparo tenha começado em outro dia.
     */
    function filtrarPeriodo(rows, start, end, userFilter) {
      const noPeriodo = (v) => {
        if (!v) return false;
        const d = SkylineDash.toLocalDateStr(v);
        return d >= start && d <= end;
      };
      let out = rows.filter((r) =>
        ProducaoDash.DATE_FIELDS.some((f) => noPeriodo(r[f])) || noPeriodo(r._workRaw?.["Fim do Reparo"])
      );
      if (userFilter?.length) out = out.filter((r) => ProducaoDash.matchesUserFilter(r.user, userFilter));
      return out;
    }

    /**
     * "Finalizados" = só o que teve "Fim do Reparo" dentro do período.
     * - fim depois do período: naquele período ainda estava em reparo;
     * - fim antes do período (retrabalho que voltou ao técnico): usa a situação atual do sistema.
     */
    function statusNoPeriodo(r, start, end) {
      if (r.status !== "finalizado" || !r.fim) return r;
      const fimDia = SkylineDash.toLocalDateStr(r.fim);
      if (fimDia > end) return { ...r, status: "andamento", times: null };
      if (fimDia < start) {
        const st = String(r.raw?.status || "").toLowerCase();
        return { ...r, status: st === "pausado" ? "pausado" : "andamento", times: null };
      }
      return r;
    }

    function getStatusRows() {
      const { start, end } = SkylineDash.getDateRange();
      const periodRaw = filtrarPeriodo(getMaskedAllRows(), start, end, USER_FILTER);
      return applyUiFilters(periodRaw.map((r) => statusNoPeriodo(mapExecRow(r._workRaw), start, end)));
    }

    /** Registros do período de TODAS as posições PROD 1–18 (para "Produção por técnico"). */
    function getStatusRowsTodasPosicoes() {
      const { start, end } = SkylineDash.getDateRange();
      const periodRaw = filtrarPeriodo(getMaskedAllRows(), start, end, FILTRO_TODAS_POSICOES);
      return applyUiFilters(periodRaw.map((r) => statusNoPeriodo(mapExecRow(r._workRaw), start, end)));
    }

    /** Uma linha por posição, na ordem PROD 1 → PROD 18 (nunca reordena). */
    function aggregateStatusPorPosicao(rows, start, end) {
      const stats = POSICOES.map((p) => ({
        prod: p.prod,
        nome: p.nome || "Sem técnico definido",
        match: p.match,
        recebido: 0,
        finalizado: 0,
        pronto: 0,
        andamento: 0,
        pausado: 0,
        total: 0,
        workMs: 0
      }));
      rows.forEach((r) => {
        const pos = posicaoDoUsuario(r.user);
        if (!pos) return;
        const s = stats[POSICOES.indexOf(pos)];
        if (s[r.status] != null) s[r.status]++;
        if (ehPronto(r)) s.pronto++;
        s.total++;
        (s._iv = s._iv || []).push(...ProducaoDash.workIntervalsInPeriod(r.raw, start, end));
      });
      stats.forEach((s) => { s.workMs = ProducaoDash.unionShiftMs(s._iv); delete s._iv; });
      return stats;
    }

    function getPeriodRows() {
      const { start, end } = SkylineDash.getDateRange();
      const periodRaw = filtrarPeriodo(getMaskedAllRows(), start, end, USER_FILTER);
      return applyUiFilters(
        periodRaw.map((r) => statusNoPeriodo(mapExecRow(r._workRaw), start, end)).filter((r) => inPanelUser(r.tecnico))
      );
    }

    /** Pronto = finalizado no período e na qualidade, ainda não inspecionado pelo CQE (ProducaoDash.ehPronto). */
    const ehPronto = (r) => r.status === "finalizado" && ProducaoDash.ehPronto(r.raw);

    /**
     * Receb. Dia = tudo que foi alocado no endereço PROD n no dia (trilha de endereços).
     * Sem alocações PROD no período (fonte fora do ar/sem dados) → regra anterior:
     * pegos para reparo no período (Iniciado_Reparo), pelo técnico que iniciou.
     */
    function getRecebidosRows() {
      const { start, end } = SkylineDash.getDateRange();
      const aloc = (homologOnly ? null : ProducaoDash.noEnderecoProdAgora(() => renderDashboard())) || [];
      if (aloc.length) {
        fonteRecebido = "endereco";
        const porSerial = new Map();
        const porHu = new Map();
        allRows.forEach((r) => {
          const raw = r._workRaw || {};
          if (raw.serial) porSerial.set(String(raw.serial).trim(), raw);
          if (raw.hu) porHu.set(String(raw.hu).trim(), raw);
        });
        return applyUiFilters(
          aloc.map((a) => {
            const raw = (a.serial && porSerial.get(a.serial)) || (a.hu && porHu.get(a.hu)) || null;
            const base = raw
              ? mapExecRow(raw)
              : { hu: a.hu || "—", serial: a.serial || "—", tecnico: "—", triagem: null, iniciado_reparo: null, fim: null, times: null, peca: "—", modelo: String(a.raw?.descricao || "—"), sankhya: "—", custo: 0, raw: null };
            const pos = POSICOES.find((p) => p.prod === a.prod);
            return { ...base, prod: a.prod, alocadoEm: a.created_at, user: pos?.nome ? `PROD ${a.prod} ${pos.nome}` : `PROD ${a.prod}` };
          })
        );
      }
      fonteRecebido = "inicio";
      return applyUiFilters(
        ProducaoDash.recebidosNoPeriodo(getMaskedAllRows(), start, end, FILTRO_TODAS_POSICOES)
          .map((r) => ({ ...mapExecRow(r._workRaw), user: r.user }))
      );
    }

    function statusLabel(st) {
      return { recebido: "Receb. Dia (transferidos para o PROD no período)", acumulado: "Acumulado — entrou em dias anteriores e ainda não iniciado", pronto: "Prontos no período (endereço PROD PRONTO)", finalizado: "Finalizados", andamento: "Em reparo", pausado: "Pausados", all: "Todos" }[st] || st;
    }

    function rowWorkMs(r, start, end) {
      if (!r.raw || !start || !end) return 0;
      return ProducaoDash.calcShiftWorkMsInPeriod(r.raw, start, end);
    }

    /** Teto do "Trabalhado": expediente desde 7h até agora (sem almoço). */
    function maxWorkMsFromSevenToNow() {
      const now = Date.now();
      const d = new Date();
      const seven = new Date(d.getFullYear(), d.getMonth(), d.getDate(), HOUR_FROM, 0, 0, 0).getTime();
      if (now <= seven) return 0;
      return ProducaoDash.sumShiftIntervalsMs([{ start: seven, end: now }]);
    }

    function fmtWorkTotal(ms) {
      if (!ms) return "—";
      return SkylineDash.formatDuration(ms);
    }

    function aggregateStatusByTecnico(rows, start, end) {
      const stats = PANEL.users.map((u) => ({
        tecnico: u.label,
        match: u.match,
        finalizado: 0,
        andamento: 0,
        pausado: 0,
        total: 0,
        workMs: 0
      }));
      rows.forEach((r) => {
        const idx = PANEL.users.findIndex((u) => ProducaoDash.matchesUserFilter(r.user, [u.match]));
        if (idx < 0) return;
        const s = stats[idx];
        if (s[r.status] != null) s[r.status]++;
        s.total++;
        (s._iv = s._iv || []).push(...ProducaoDash.workIntervalsInPeriod(r.raw, start, end));
      });
      stats.forEach((s) => { s.workMs = ProducaoDash.unionShiftMs(s._iv); delete s._iv; });
      const hoje = SkylineDash.todayISO();
      if (APPLY_MASK && start <= hoje && end >= hoje) {
        const maxMs = maxWorkMsFromSevenToNow();
        const minTick = new Date().getMinutes();
        for (let i = 0; i < stats.length; i++) {
          const factor = MASK_WORK_FACTORS[i % MASK_WORK_FACTORS.length];
          // Leve oscilação p/ não ficar cravado; sempre ≤ expediente 7h→agora.
          const wobble = 1 + (((i * 5 + minTick) % 7) - 3) * 0.012;
          const target = Math.round(maxMs * factor * wobble);
          stats[i].workMs = Math.max(0, Math.min(maxMs, target));
        }
      }
      return stats;
    }

    function renderStatusBoard() {
      const { start, end } = SkylineDash.getDateRange();
      const statusRows = getStatusRowsTodasPosicoes();
      const tbody = document.getElementById("statusByTecBody");

      const list = aggregateStatusPorPosicao(statusRows, start, end);
      let recebidosRows = getRecebidosRows();
      recebidosRows.forEach((r) => {
        const pos = r.prod != null ? POSICOES.find((p) => p.prod === r.prod) : posicaoDoUsuario(r.user);
        if (pos) list[POSICOES.indexOf(pos)].recebido++;
      });
      // Foto de AGORA (período inclui hoje): Receb./Reparo/Pausa/Pronto = o que está com cada PROD neste momento
      let fotoRows = null;
      if (!homologOnly && end >= SkylineDash.todayISO()) {
        const foto = ProducaoDash.fotoAgora(getMaskedAllRows(), () => renderDashboard());
        const enderecoParaLinha = (a, rotulo) => {
          const base = a._row
            ? mapExecRow(a._row._workRaw)
            : { hu: a.hu || "—", serial: a.serial || "—", tecnico: "—", triagem: null, iniciado_reparo: null, fim: null, times: null, peca: "—", modelo: String(a.raw?.descricao || "—"), sankhya: "—", custo: 0, raw: null };
          return { ...base, prod: a.prod, alocadoEm: a.created_at, endereco: rotulo };
        };
        fotoRows = {
          andamento: applyUiFilters(foto.reparo.filter((r) => r.status === "andamento").map((r) => ({ ...mapExecRow(r._workRaw), user: r.user, status: "andamento" }))),
          pausado: applyUiFilters(foto.reparo.filter((r) => r.status === "pausado").map((r) => ({ ...mapExecRow(r._workRaw), user: r.user, status: "pausado" }))),
          recebido: foto.recebidosDia ? applyUiFilters(foto.recebidosDia.map((a) => enderecoParaLinha(a, a.endereco))) : null,
          acumulado: foto.recebidos ? applyUiFilters(foto.recebidos.map((a) => enderecoParaLinha(a, a.endereco))) : null,
          novosBancada: applyUiFilters((foto.recebidosNovos || []).map((a) => enderecoParaLinha(a, a.endereco))),
          pronto: foto.prontos
            ? applyUiFilters(foto.prontos.filter((a) => a.diaPronto >= start && a.diaPronto <= end).map((a) => enderecoParaLinha(a, a.endereco)))
            : null
        };
        if (fotoRows.recebido) {
          fonteRecebido = "endereco";
          recebidosRows = fotoRows.recebido;
        }
        list.forEach((s) => {
          const pos = POSICOES.find((p) => p.prod === s.prod);
          const doTec = (r) => !!pos?.match && ProducaoDash.matchesUserFilter(r.user, [pos.match]);
          if (fotoRows.recebido) s.recebido = fotoRows.recebido.filter((r) => r.prod === s.prod).length;
          if (fotoRows.acumulado) s.acumulado = fotoRows.acumulado.filter((r) => r.prod === s.prod).length;
          s.andamento = fotoRows.andamento.filter(doTec).length;
          s.pausado = fotoRows.pausado.filter(doTec).length;
          if (fotoRows.pronto) s.pronto = fotoRows.pronto.filter((r) => r.prod === s.prod).length;
          const novosBancada = fotoRows.novosBancada.filter((r) => r.prod === s.prod).length;
          // Σ = Acumulado + Reparo + Pausa + Pronto (o que aparece nas colunas), a partir do marco zero
          s.total = (s.acumulado != null ? s.acumulado : s.recebido) + s.andamento + s.pausado + s.pronto;
        });
      }
      const thRec = Array.from(document.querySelectorAll("th")).find((th) => /receb/i.test(th.textContent));
      if (thRec) {
        thRec.title =
          fonteRecebido === "endereco"
            ? "Aparelhos transferidos para o endereço PROD do técnico no período (ex.: hoje)"
            : "Aparelhos pegos para reparo no período (início do reparo) — trilha de endereços PROD sem dados no período";
      }
      const totals = list.reduce(
        (acc, s) => {
          acc.recebido += s.recebido;
          if (s.acumulado != null) acc.acumulado = (acc.acumulado || 0) + s.acumulado;
          acc.finalizado += s.finalizado;
          acc.pronto += s.pronto || 0;
          acc.andamento += s.andamento;
          acc.pausado += s.pausado;
          acc.total += s.total;
          acc.workMs += s.workMs;
          return acc;
        },
        { recebido: 0, acumulado: null, finalizado: 0, pronto: 0, andamento: 0, pausado: 0, total: 0, workMs: 0 }
      );

      // 04/12: enquanto as movimentações do WMS não chegaram, mostra "…" (e não 0) no Receb. Dia / Pronto
      const carregandoMov = !homologOnly && end >= SkylineDash.todayISO() && !(fotoRows && fotoRows.recebido);
      tbody.innerHTML = list.map((s) => `
        <tr class="${s.match ? "" : "vaga"}">
          <td class="prod">PROD ${s.prod}</td>
          <td class="tec-name">${escapeHtml(s.nome)}</td>
          <td class="v-rec" data-drill data-prod="${s.prod}" data-status="recebido" title="${carregandoMov ? "Carregando as movimentações do WMS…" : ""}">${carregandoMov ? "…" : s.recebido}</td>
          <td class="v-rec" data-drill data-prod="${s.prod}" data-status="acumulado">${s.acumulado ?? "—"}</td>
          <td class="v-rep" data-drill data-prod="${s.prod}" data-status="andamento">${s.andamento}</td>
          <td class="v-pau" data-drill data-prod="${s.prod}" data-status="pausado">${s.pausado}</td>
          <td class="v-fin" data-drill data-prod="${s.prod}" data-status="finalizado">${s.finalizado}</td>
          <td class="v-pronto" data-drill data-prod="${s.prod}" data-status="pronto">${carregandoMov ? "…" : s.pronto}</td>
          <td class="v-work">${fmtWorkTotal(s.workMs)}</td>
        </tr>
      `).join("") + `
        <tr class="total">
          <td colspan="2">Total ${POSICOES.length ? `PROD ${POSICOES[0].prod}–${POSICOES[POSICOES.length - 1].prod}` : ""}</td>
          <td class="v-rec" data-drill data-prod="" data-status="recebido">${carregandoMov ? "…" : totals.recebido}</td>
          <td class="v-rec" data-drill data-prod="" data-status="acumulado">${totals.acumulado ?? "—"}</td>
          <td class="v-rep" data-drill data-prod="" data-status="andamento">${totals.andamento}</td>
          <td class="v-pau" data-drill data-prod="" data-status="pausado">${totals.pausado}</td>
          <td class="v-fin" data-drill data-prod="" data-status="finalizado">${totals.finalizado}</td>
          <td class="v-pronto" data-drill data-prod="" data-status="pronto">${carregandoMov ? "…" : totals.pronto}</td>
          <td class="v-work">${fmtWorkTotal(totals.workMs)}</td>
        </tr>`;

      tbody.querySelectorAll("[data-drill]").forEach((cell) => {
        cell.addEventListener("click", () => {
          const prod = cell.dataset.prod ? Number(cell.dataset.prod) : null;
          const pos = prod ? POSICOES.find((p) => p.prod === prod) : null;
          const st = cell.dataset.status;
          const daFoto = fotoRows && ["recebido", "acumulado", "andamento", "pausado", "pronto"].includes(st) && fotoRows[st];
          const fonte = daFoto
            ? fotoRows[st]
            : fotoRows && st === "all"
              ? [].concat(fotoRows.acumulado || fotoRows.recebido || [], fotoRows.andamento, fotoRows.pausado, fotoRows.pronto || [])
              : st === "recebido" || st === "acumulado" ? recebidosRows : statusRows;
          const rows = fonte.filter((r) => {
            if (daFoto || (fotoRows && st === "all")) { /* já é a foto de agora */ }
            else if (st === "recebido" || st === "acumulado") { /* já filtrado */ }
            else if (st === "pronto") { if (!ehPronto(r)) return false; }
            else if (st !== "all" && r.status !== st) return false;
            if (!pos) return true;
            if (r.prod != null) return r.prod === pos.prod;
            return !!pos.match && ProducaoDash.matchesUserFilter(r.user, [pos.match]);
          });
          const title = pos
            ? `${ProducaoDash.rotuloPosicao(pos)} · ${statusLabel(st)}`
            : `${statusLabel(st)} · ${PANEL.title}`;
          openDrill(title, rows);
        });
      });
    }

    function openDrill(title, rows) {
      document.getElementById("drillTitle").textContent = title;
      document.getElementById("drillBody").innerHTML = rows.slice(0, 200).map((r) => `
        <tr>
          <td>${escapeHtml(r.hu)}</td>
          <td>${escapeHtml(r.serial)}</td>
          <td>${escapeHtml(r.tecnico)}</td>
          <td>${escapeHtml(fmtDt(r.triagem))}</td>
          <td>${escapeHtml(fmtDt(r.iniciado_reparo))}</td>
          <td>${escapeHtml(fmtDt(r.fim))}</td>
          <td>${r.times ? fmtMin(r.times.workMs) : "—"}</td>
          <td>${r.times ? fmtMin(r.times.pauseMs) : "—"}</td>
          <td>${r.times ? fmtMin(r.times.totalMs) : "—"}</td>
          <td>${escapeHtml(r.peca)}</td>
          <td>${fmtMoney(r.custo)}</td>
          <td>${escapeHtml(r.sankhya)}</td>
        </tr>
      `).join("");
      document.getElementById("drillModal").classList.add("open");
    }

    function setKpi(id, val, cls) {
      const wrap = document.getElementById(`kpiWrap_${id}`);
      document.getElementById(`kpi_${id}`).textContent = val;
      if (wrap) wrap.className = `rg-kpi${cls ? " " + cls : ""}`;
    }

    function panelUserAvgWork(rows, start, end) {
      const finished = rows.filter((r) => r.times);
      return PANEL.users.map((u) => {
        const list = finished.filter((r) => ProducaoDash.matchesUserFilter(r.user, [u.match]));
        const st = tempoStats(list);
        return { label: u.label, match: u.match, avgWork: st.media, mediana: st.mediana, foraPadrao: st.foraPadrao.length, list };
      });
    }

    function panelUserAvgPecas(rows) {
      const finished = rows.filter((r) => r.times);
      return PANEL.users.map((u) => {
        const list = finished.filter((r) => ProducaoDash.matchesUserFilter(r.user, [u.match]));
        const byDevice = new Map();
        list.forEach((r) => {
          const k = deviceKey(r) || `row:${r.id ?? r.hu}-${r.fim}`;
          if (!byDevice.has(k)) byDevice.set(k, { pecas: 0, rows: [] });
          const d = byDevice.get(k);
          d.rows.push(r);
          if (hasPeca(r)) d.pecas++;
        });
        const devices = [...byDevice.values()];
        const totalPecas = devices.reduce((a, d) => a + d.pecas, 0);
        const avg = devices.length ? totalPecas / devices.length : 0;
        return { label: u.label, avg, list, devices: devices.length, totalPecas };
      });
    }

    function buildRepairHeatmap(finished) {
      return ProducaoDash.buildRepairHourHeatmap(finished, "fim");
    }

    function renderCharts(rows) {
      const { start, end } = SkylineDash.getDateRange();
      const finished = rows.filter((r) => r.times);

      const tickSmall = { font: { size: 8 }, color: "#6b5b7a" };
      const yBar = (n) => ({ offset: true, ticks: { ...tickSmall, autoSkip: false, font: { size: n > 6 ? 8 : 9 } } });

      const buckets = ["0-10", "10-20", "20-30", "30-60", "60+"];
      const bucketIdx = (min) => {
        if (min <= 10) return 0;
        if (min <= 20) return 1;
        if (min <= 30) return 2;
        if (min <= 60) return 3;
        return 4;
      };
      const hist = [0, 0, 0, 0, 0];
      finished.forEach((r) => { hist[bucketIdx(r.times.workMs / 60000)]++; });
      destroyChart("hist");
      charts.hist = new Chart(document.getElementById("chartHist"), {
        type: "bar",
        data: { labels: buckets.map((b) => `${b} min`), datasets: [{ data: hist, backgroundColor: SKY.strong, borderRadius: 4 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, datalabels: { anchor: "end", align: "end", font: { size: 8, weight: "700" } } },
          scales: { y: { beginAtZero: true, ticks: { ...tickSmall, stepSize: 1 } }, x: { ticks: tickSmall } },
          onClick: (_, elems) => {
            if (!elems.length) return;
            const i = elems[0].index;
            const ranges = [[0, 10], [10, 20], [20, 30], [30, 60], [60, Infinity]];
            const [lo, hi] = ranges[i];
            openDrill(`Faixa ${buckets[i]} min`, finished.filter((r) => {
              const m = r.times.workMs / 60000;
              return m > lo && (hi === Infinity ? true : m <= hi);
            }));
          }
        }
      });

      const statusFinished = getStatusRows().filter((r) => r.times);
      const pecasRank = panelUserAvgPecas(statusFinished);
      destroyChart("pecas");
      charts.pecas = new Chart(document.getElementById("chartPecas"), {
        type: "bar",
        data: {
          labels: pecasRank.map((s) => s.label),
          datasets: [{
            data: pecasRank.map((s) => +s.avg.toFixed(2)),
            backgroundColor: SKY.strong,
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: "y", responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            datalabels: {
              anchor: "center",
              align: "center",
              color: "#fff",
              formatter: (v) => v > 0 ? v.toFixed(2).replace(".", ",") : "—",
              font: { size: 9, weight: "700" }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              ticks: tickSmall,
              title: { display: true, text: "peças/aparelho", font: { size: 8 } }
            },
            y: yBar(pecasRank.length)
          },
          onClick: (_, elems) => {
            if (!elems.length) return;
            const item = pecasRank[elems[0].index];
            openDrill(`Peças — ${item.label} (${item.totalPecas} em ${item.devices} aparelho(s))`, item.list.filter(hasPeca));
          }
        }
      });

      const tempoRank = panelUserAvgWork(statusFinished, start, end);
      destroyChart("tempoTec");
      charts.tempoTec = new Chart(document.getElementById("chartTempoTec"), {
        type: "bar",
        data: {
          labels: tempoRank.map((s) => s.label),
          datasets: [{
            data: tempoRank.map((s) => +(s.avgWork / 60000).toFixed(1)),
            backgroundColor: tempoRank.map((s) => s.avgWork / 60000 > META_TEMPO_MIN ? SKY.amber : SKY.strong),
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: "y", responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            datalabels: {
              anchor: "center",
              align: "center",
              color: "#fff",
              formatter: (v) => v > 0 ? `${String(v).replace(".", ",")} min` : "—",
              font: { size: 9, weight: "700" }
            }
          },
          scales: {
            x: { beginAtZero: true, ticks: tickSmall, title: { display: true, text: "min", font: { size: 8 } } },
            y: yBar(tempoRank.length)
          },
          onClick: (_, elems) => {
            if (!elems.length) return;
            const item = tempoRank[elems[0].index];
            openDrill(`Tempo em reparo: ${item.label}`, item.list);
          }
        }
      });

      const { hours, matrix } = buildRepairHeatmap(statusFinished);
      let maxH = Math.max(1, ...matrix);
      document.getElementById("heatmapTable").innerHTML = `
        <tr><th>Hora</th>${hours.map((h) => `<th>${String(h).padStart(2, "0")}h</th>`).join("")}</tr>
        <tr><td class="row-label">Reparos</td>${matrix.map((v, i) => {
          const pct = v / maxH;
          const bg = v ? `rgba(105,73,146,${0.15 + pct * 0.7})` : "#faf8fc";
          return `<td class="cell" data-h="${hours[i]}" style="background:${bg}">${v || "—"}</td>`;
        }).join("")}</tr>`;
      document.getElementById("heatmapTable").querySelectorAll("td.cell").forEach((cell) => {
        cell.addEventListener("click", () => {
          const h = Number(cell.dataset.h);
          openDrill(`${String(h).padStart(2, "0")}h — finalizados`, statusFinished.filter((r) =>
            ProducaoDash.matchesRepairHour(r, h, "fim")
          ));
        });
      });
    }

    function renderDashboard() {
      const { start, end } = SkylineDash.getDateRange();
      if (!start || !end) return;

      const filtered = getPeriodRows();
      const finished = filtered.filter((r) => r.times);

      const tempo = tempoStats(finished);
      const avgWork = tempo.media;
      const pecasN = finished.filter((r) => r.peca && r.peca !== "—").length;
      const statusRows = getStatusRows();
      const totalPausado = statusRows.filter((r) => r.status === "pausado").length;

      setKpi("reparados", finished.length);
      setKpi("pausados", totalPausado, totalPausado > 0 ? "pausado" : "");
      setKpi(
        "tecnicos",
        APPLY_MASK
          ? PANEL.users.length
          : new Set(finished.map((r) => r.tecnico)).size
      );
      setKpi("tempoMedio", tempo.validos.length ? fmtMin(avgWork) : "—", avgWork / 60000 > META_TEMPO_MIN ? "warn" : "ok");
      // O card é compacto (kpi-hint fica oculto no CSS): mediana e "fora do padrão" vão ao lado do valor.
      const valTempo = document.getElementById("kpi_tempoMedio");
      if (valTempo) {
        const nFora = tempo.foraPadrao.length;
        const extra = document.createElement("span");
        extra.style.cssText = "font-size:.5rem;font-weight:700;color:var(--rg-muted,#6b5b7a);margin-left:6px;white-space:nowrap";
        extra.innerHTML = (tempo.validos.length ? `mediana ${escapeHtml(fmtMin(tempo.mediana))}` : "") +
          (nFora ? `${tempo.validos.length ? " · " : ""}<a href="#" class="kpi-fora" style="color:#b45309;text-decoration:underline">${nFora} fora do padrão</a>` : "");
        valTempo.appendChild(extra);
        valTempo.title = "Média sem os reparos abaixo de 1 min ou acima de 2 h de trabalho (expediente 7h–16h48, sem pausas). Um aparelho que demorou muito não distorce a média. Clique em \"fora do padrão\" para ver a lista.";
        const link = extra.querySelector(".kpi-fora");
        if (link) {
          link.onclick = (ev) => {
            ev.preventDefault();
            const lista = [...tempo.foraPadrao].sort((a, b) => b.times.workMs - a.times.workMs);
            openDrill(`Fora do padrão (< 1 min ou > 2 h) — fora da média: ${lista.length}`, lista);
          };
        }
      }
      setKpi("pecas", pecasN);

      renderStatusBoard();
      renderCharts(filtered);

      document.getElementById("periodLabel").textContent =
        `${PANEL.subtitle} · ${SkylineDash.formatPeriodBR(start, end)} · reparo 7h–16h48`;
      SkylineDash.showStatus(statusEl, `${filtered.length} registro(s) no período`, false);
    }

    async function loadData() {
      SkylineDash.showStatus(statusEl, homologOnly ? "Carregando homolog…" : "Carregando dados…", false);
      try {
        const json = await SkylineDash.fetchWebhook(API_URL);
        allRows = ProducaoDash.loadRows(json);
        if (!homologOnly && typeof ProducaoDash.aPartirDoMarco === "function") allRows = ProducaoDash.aPartirDoMarco(allRows);
        const mapped = allRows.map((r) => mapExecRow(r._workRaw)).filter((r) => inPanelUser(r.tecnico));
        populateFilters(mapped);
        SkylineDash.showStatus(statusEl, `${allRows.length} registro(s) carregado(s).`, false);
        renderDashboard();
      } catch (err) {
        SkylineDash.showStatus(statusEl, `Erro: ${err.message}`, true);
      }
    }

    document.getElementById("drillClose").addEventListener("click", () => document.getElementById("drillModal").classList.remove("open"));
    document.getElementById("drillModal").addEventListener("click", (e) => {
      if (e.target.id === "drillModal") document.getElementById("drillModal").classList.remove("open");
    });

    ["fTecnico", "fPeca", "fModelo", "fSankhya", "fHu", "fSerial"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderDashboard);
    });

    SkylineDash.bindDateFilters({ onChange: renderDashboard, onReload: loadData, autoRefreshMs: 60000 }); // 02/12: de 1 em 1 min

    if (APPLY_MASK) {
      setInterval(() => {
        if (allRows.length) renderDashboard();
      }, 60 * 1000);
    }

    if (homologOnly && !location.search.includes("homolog") && !location.search.includes("prod")) {
      location.replace(`${location.pathname}?homolog=1${location.hash}`);
    } else {
      loadData();
    }
  }
};
