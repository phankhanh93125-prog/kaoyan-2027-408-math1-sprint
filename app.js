(() => {
  'use strict';

  const DATA_SOURCES = [
    { file: './data/ds_os.json', label: 'ds_os.json' },
    { file: './data/coa_net.json', label: 'coa_net.json' },
    { file: './data/math_calculus.json', label: 'math_calculus.json' },
    { file: './data/math_linear.json', label: 'math_linear.json' },
    { file: './data/math_prob.json', label: 'math_prob.json' }
  ];

  const SUBJECT_ORDER = [
    '全部',
    '数据结构',
    '操作系统',
    '计组',
    '计网',
    '高数',
    '线代',
    '概率论'
  ];

  const STORAGE_KEYS = {
    progress: 'kaoyan2027_progress_v1',
    theme: 'kaoyan2027_theme_v1',
    prefs: 'kaoyan2027_prefs_v1',
    hiddenIds: 'hiddenIds',
    customCards: 'kaoyan2027_custom_flow_cards_v1'
  };

  const SAMPLE_FLOW_CARDS = [
    {
      id: 'flow-demo-gauss-cap',
      subject: '高数',
      category: '数学一',
      topic: '步步解锁示例 · 第二类曲面积分',
      title: '高斯公式补面法：抛物面通量三步推演',
      frequency: '高频大题',
      tags: ['高斯公式', '补面法', '步步解锁'],
      problem: '计算第二类曲面积分 $$I = \\iint_{\\Sigma} x\\,\\mathrm{d}y\\mathrm{d}z + y\\,\\mathrm{d}z\\mathrm{d}x + (z + x^2)\\,\\mathrm{d}x\\mathrm{d}y$$ 其中 $\\Sigma$ 为旋转抛物面 $z = 1 - x^2 - y^2\\ (z \\ge 0)$ 的**上侧**。',
      trigger: '看到**开放曲面**且被积表达式含三项 $\\mathrm{d}y\\mathrm{d}z, \\mathrm{d}z\\mathrm{d}x, \\mathrm{d}x\\mathrm{d}y$，优先补平面封闭后套用高斯公式。',
      steps: [
        {
          title: '补平面封闭并定外侧方向',
          action: '补底面圆盘 $\\Sigma_1: z = 0\\ (x^2 + y^2 \\le 1)$，方向取**下侧**，使 $\\Sigma + \\Sigma_1$ 构成闭区域 $\\Omega$ 的完整外侧边界。',
          rule: '高斯公式要求闭曲面**分片光滑**且整体取**外侧**（若取内侧须加负号）。',
          result: '可合法写出 $I + I_{\\Sigma_1} = \\iiint_{\\Omega} (P\'_x + Q\'_y + R\'_z)\\,\\mathrm{d}V$。'
        },
        {
          title: '计算散度与三重积分',
          action: '对 $P = x, Q = y, R = z + x^2$ 分别求偏导并相加，再利用柱坐标算体积。',
          rule: '$\\frac{\\partial P}{\\partial x} + \\frac{\\partial Q}{\\partial y} + \\frac{\\partial R}{\\partial z} = 1 + 1 + 1 = 3$。',
          result: '$I + I_{\\Sigma_1} = 3\\int_0^{2\\pi}\\mathrm{d}\\theta\\int_0^1 (1 - r^2)r\\,\\mathrm{d}r = \\frac{3\\pi}{2}$。'
        },
        {
          title: '扣除补面通量并移项收尾',
          action: '在 $\\Sigma_1$（$z = 0$ 下侧）上单独计算 $I_{\\Sigma_1}$，再由 $I = \\frac{3\\pi}{2} - I_{\\Sigma_1}$ 得出原积分。',
          rule: '$z = 0$ 平面上 $\\mathrm{d}y\\mathrm{d}z = \\mathrm{d}z\\mathrm{d}x = 0$，下侧投影定号取**负号**。',
          result: '$I_{\\Sigma_1} = -\\iint_{x^2+y^2\\le 1} x^2\\,\\mathrm{d}x\\mathrm{d}y = -\\frac{\\pi}{4}$，故 $I = \\frac{3\\pi}{2} - \\left(-\\frac{\\pi}{4}\\right) = \\frac{7\\pi}{4}$。'
        }
      ],
      pitfall: '1. 在补面 $z=0$ 上千万别想当然认为整项归零——$R = z + x^2$ 代入 $z=0$ 后还留着 $x^2$！\n2. 补面 $\\Sigma_1$ 取**下侧**自带负号，移项减 $I_{\\Sigma_1}$ 时负负得正，最容易算错成 $\\frac{5\\pi}{4}$。'
    }
  ];

  const STATUS_LABELS = {
    unmastered: '未掌握',
    stuck: '易卡壳',
    mastered: '已斩杀'
  };

  const state = {
    builtInRawCards: [],
    builtInCards: [],
    customRawCards: [],
    allCards: [],
    filteredCards: [],
    sourceStats: [],
    progress: {}, // { [cardId]: 'unmastered' | 'stuck' | 'mastered' }
    hiddenIds: [], // string[] stored in localStorage['hiddenIds']
    subjectFilter: '全部',
    statusFilter: 'all',
    searchQuery: '',
    isShuffled: false,
    currentIndex: 0,
    currentMode: 'flow', // 'flow' | 'scaffold' | 'trap'
    scaffoldStep: 0, // 0..3
    flowStep: 0, // 0..card.steps.length
    trapFlipped: false,
    selectedQuizOption: null,
    touchStartX: 0,
    touchStartY: 0,
    touchIgnore: false
  };

  const dom = {};

  function cacheDom() {
    const ids = [
      'meta-theme-color',
      'progress-text',
      'mini-progress-fill',
      'btn-open-import',
      'btn-drawer',
      'btn-theme',
      'subject-filters',
      'status-filters',
      'flow-count',
      'concrete-count',
      'hidden-count',
      'btn-shuffle',
      'card-stage',
      'empty-state',
      'empty-title',
      'empty-desc',
      'btn-reset-filters',
      'study-card',
      'card-subject',
      'card-freq',
      'card-counter',
      'card-topic',
      'card-title',
      'mode-switch',
      'mode-tab-flow',
      'mode-tab-scaffold',
      'mode-tab-trap',
      'concrete-section',
      'concrete-problem-wrap',
      'content-concrete-problem',
      'interactive-check-wrap',
      'content-quiz-question',
      'quiz-options',
      'quiz-explanation',
      'quiz-exp-verdict',
      'btn-quiz-retry',
      'content-quiz-explanation',
      'flow-panel',
      'flow-problem-wrap',
      'content-flow-problem',
      'flow-trigger-wrap',
      'content-flow-trigger',
      'flow-progress-text',
      'flow-progress-fill',
      'btn-flow-expand-all',
      'btn-flow-collapse-all',
      'flow-steps-list',
      'flow-pitfall-box',
      'content-flow-pitfall',
      'btn-flow-next',
      'scaffold-panel',
      'step-track',
      'scaffold-blocks',
      'scaffold-step-0',
      'scaffold-step-1',
      'scaffold-step-2',
      'scaffold-step-3',
      'content-step-0',
      'content-step-1',
      'content-step-2',
      'content-step-3',
      'scaffold-tap-hint',
      'trap-panel',
      'flip-stage',
      'trap-front',
      'trap-back',
      'content-trap-front',
      'content-trap-back',
      'content-trap-mnemonic',
      'card-tags',
      'btn-skip-card',
      'btn-skip-card-text',
      'thumb-dock',
      'btn-mark-unmastered',
      'btn-mark-stuck',
      'btn-mark-mastered',
      'btn-prev',
      'btn-primary-action',
      'btn-next',
      'drawer-backdrop',
      'drawer',
      'btn-close-drawer',
      'stat-total',
      'stat-unmastered',
      'stat-stuck',
      'stat-mastered',
      'drawer-search',
      'drawer-list',
      'source-status',
      'btn-reset-progress',
      'btn-restore-hidden',
      'import-modal-backdrop',
      'import-modal',
      'btn-close-import',
      'btn-fill-sample',
      'import-file-input',
      'btn-clear-textarea',
      'import-json-input',
      'import-feedback',
      'btn-confirm-import',
      'custom-cards-count',
      'btn-export-all',
      'btn-clear-custom',
      'toast'
    ];
    ids.forEach((id) => {
      dom[id] = document.getElementById(id);
    });
  }

  /* ========================================================================
     Storage & Theme
     ======================================================================== */
  function loadLocalState() {
    try {
      const savedProgress = localStorage.getItem(STORAGE_KEYS.progress);
      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);
        if (parsed && typeof parsed === 'object') state.progress = parsed;
      }
    } catch (_) {
      state.progress = {};
    }

    try {
      const savedHidden = localStorage.getItem(STORAGE_KEYS.hiddenIds);
      if (savedHidden) {
        const parsedHidden = JSON.parse(savedHidden);
        if (Array.isArray(parsedHidden)) {
          state.hiddenIds = Array.from(
            new Set(parsedHidden.filter((id) => typeof id === 'string' || typeof id === 'number').map(String))
          );
        }
      }
    } catch (_) {
      state.hiddenIds = [];
    }

    try {
      const savedCustom = localStorage.getItem(STORAGE_KEYS.customCards);
      if (savedCustom) {
        const parsedCustom = JSON.parse(savedCustom);
        if (Array.isArray(parsedCustom)) {
          state.customRawCards = parsedCustom.filter((item) => item && typeof item === 'object');
        }
      }
    } catch (_) {
      state.customRawCards = [];
    }

    try {
      const savedPrefs = localStorage.getItem(STORAGE_KEYS.prefs);
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        if (prefs.subjectFilter) state.subjectFilter = prefs.subjectFilter;
        if (['all', 'unmastered', 'stuck', 'mastered', 'flow', 'concrete', 'hidden'].includes(prefs.statusFilter)) {
          state.statusFilter = prefs.statusFilter;
        }
        if (['flow', 'scaffold', 'trap'].includes(prefs.currentMode)) {
          state.currentMode = prefs.currentMode;
        }
      }
    } catch (_) {
      // ignore corrupted prefs
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(state.progress));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function saveHiddenIds() {
    try {
      localStorage.setItem(STORAGE_KEYS.hiddenIds, JSON.stringify(state.hiddenIds));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function saveCustomCards() {
    try {
      localStorage.setItem(STORAGE_KEYS.customCards, JSON.stringify(state.customRawCards));
      return true;
    } catch (_) {
      return false;
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.prefs,
        JSON.stringify({
          subjectFilter: state.subjectFilter,
          statusFilter: state.statusFilter,
          currentMode: state.currentMode
        })
      );
    } catch (_) {
      // ignore
    }
  }

  function initTheme() {
    let theme = null;
    try {
      theme = localStorage.getItem(STORAGE_KEYS.theme);
    } catch (_) {
      theme = null;
    }
    if (!theme) {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    applyTheme(theme, false);
  }

  function applyTheme(theme, persist = true) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    if (dom['meta-theme-color']) {
      dom['meta-theme-color'].setAttribute(
        'content',
        resolved === 'dark' ? '#121619' : '#F5F2EB'
      );
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEYS.theme, resolved);
      } catch (_) {
        // ignore
      }
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    showToast(next === 'dark' ? '已切换至护眼深色模式' : '已切换至暖纸浅色模式');
  }

  /* ========================================================================
     Data Loading & Normalization
     ======================================================================== */
  async function loadAllDecks() {
    const results = await Promise.allSettled(
      DATA_SOURCES.map(async (src) => {
        const res = await fetch(src.file, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('JSON root is not an array');
        return { source: src.label, cards: data };
      })
    );

    const builtInRaw = [];
    const builtInNorm = [];
    const stats = [];

    results.forEach((result, idx) => {
      const label = DATA_SOURCES[idx].label;
      if (result.status === 'fulfilled') {
        const rawValid = result.value.cards.filter((item) => item && typeof item === 'object');
        const validCards = rawValid.map((item, cardIdx) => normalizeCard(item, label, cardIdx));
        builtInRaw.push(...rawValid);
        builtInNorm.push(...validCards);
        stats.push({ label, count: validCards.length, ok: true });
      } else {
        stats.push({ label, count: 0, ok: false });
      }
    });

    state.builtInRawCards = builtInRaw;
    state.builtInCards = builtInNorm;
    state.sourceStats = stats;

    rebuildAllCards();
    applyFilters(true);
  }

  function rebuildAllCards() {
    const customNorm = state.customRawCards
      .filter((item) => item && typeof item === 'object')
      .map((item, idx) => normalizeCard(item, 'local-import', idx));

    state.allCards = [...state.builtInCards, ...customNorm];

    // Validate stored subjectFilter still makes sense
    const knownSubjects = new Set(SUBJECT_ORDER);
    state.allCards.forEach((c) => knownSubjects.add(c.subject));
    if (!knownSubjects.has(state.subjectFilter)) {
      state.subjectFilter = '全部';
    }

    renderSourceStatus();
    updateCustomCardsMeta();
  }

  function inferCategory(subject, explicitCategory) {
    if (typeof explicitCategory === 'string' && explicitCategory.trim()) {
      return explicitCategory.trim();
    }
    const s = String(subject || '');
    if (/高数|高等数学|线代|线性代数|概率|数一|数学/.test(s)) {
      return '数学一';
    }
    return '408';
  }

  function joinStringOrArray(val, sep = '\n') {
    if (typeof val === 'string') return val.trim();
    if (Array.isArray(val)) {
      return val
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter(Boolean)
        .join(sep);
    }
    return '';
  }

  function normalizeCard(raw, sourceLabel, idx) {
    const id = String(raw.id || `${sourceLabel}-${idx + 1}`);
    const subject = raw.subject || '未分类';
    const hasScaffold = Boolean(
      raw.scaffold &&
      (raw.scaffold.trigger_features ||
        raw.scaffold.direction_and_fallback ||
        raw.scaffold.first_line_and_bounds ||
        raw.scaffold.stuck_steps_or_code)
    );
    const hasTrap = Boolean(
      raw.trap &&
      (raw.trap.wrong_intuition || raw.trap.accurate_conclusion || raw.trap.mnemonic)
    );
    const concreteProblem =
      typeof raw.concrete_problem === 'string' && raw.concrete_problem.trim()
        ? raw.concrete_problem.trim()
        : '';
    const rawCheck = raw.interactive_check;
    const interactiveCheck =
      rawCheck &&
      typeof rawCheck === 'object' &&
      Array.isArray(rawCheck.options) &&
      rawCheck.options.length > 0
        ? {
            question: String(rawCheck.question || '卡点破局一步：下一步该如何处理？'),
            options: rawCheck.options.map((opt) => String(opt)),
            answer_index: Number.isInteger(rawCheck.answer_index)
              ? rawCheck.answer_index
              : Number(rawCheck.answer_index) || 0,
            explanation: String(rawCheck.explanation || '')
          }
        : null;

    // Normalize optional step-by-step flow structure (steps[] + pitfall)
    const rawSteps = Array.isArray(raw.steps) ? raw.steps : [];
    const steps = rawSteps
      .filter((st) => st && typeof st === 'object')
      .map((st) => ({
        title: typeof st.title === 'string' ? st.title.trim() : '',
        action: joinStringOrArray(st.action),
        rule: joinStringOrArray(st.rule),
        result: joinStringOrArray(st.result)
      }))
      .filter((st) => st.action || st.rule || st.result);

    const pitfall = joinStringOrArray(raw.pitfall);
    const problem = joinStringOrArray(raw.problem || raw.question || raw.stem || '');
    const trigger = joinStringOrArray(
      raw.trigger || raw.trigger_features || raw.condition || raw.triggers || ''
    );

    return {
      id,
      subject,
      category: inferCategory(subject, raw.category),
      topic: raw.topic || (steps.length ? '步步解锁流程' : '核心专题'),
      title: raw.title || `卡片 ${id}`,
      difficulty: Number(raw.difficulty) || 3,
      frequency: raw.frequency || (sourceLabel === 'local-import' ? '自定义导入' : '高频考点'),
      tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
      defaultMode: raw.default_mode === 'trap' ? 'trap' : 'scaffold',
      isCustom: sourceLabel === 'local-import',
      concreteProblem,
      interactiveCheck,
      hasConcrete: Boolean(concreteProblem || interactiveCheck),
      problem,
      trigger,
      steps,
      pitfall,
      hasSteps: steps.length > 0,
      scaffold: hasScaffold
        ? {
            trigger_features: raw.scaffold.trigger_features || '',
            direction_and_fallback: raw.scaffold.direction_and_fallback || '',
            first_line_and_bounds: raw.scaffold.first_line_and_bounds || '',
            stuck_steps_or_code: raw.scaffold.stuck_steps_or_code || ''
          }
        : null,
      trap: hasTrap
        ? {
            wrong_intuition: raw.trap.wrong_intuition || '',
            accurate_conclusion: raw.trap.accurate_conclusion || '',
            mnemonic: raw.trap.mnemonic || ''
          }
        : null
    };
  }

  function getCardStatus(cardId) {
    const st = state.progress[cardId];
    return st === 'stuck' || st === 'mastered' ? st : 'unmastered';
  }

  function isCardHidden(cardId) {
    return state.hiddenIds.includes(cardId);
  }

  /* ========================================================================
     Rich Content Renderer (Code Highlight + KaTeX + Pitfall Marks + Markdown)
     ======================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightCodeFallback(code) {
    const escaped = escapeHtml(code);
    const tokenRegex =
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:semaphore|void|int|char|bool|float|double|long|short|struct|typedef|const|static|return|while|for|if|else|switch|case|break|continue|true|false|NULL|nullptr|wait|signal)\b|\b(?:P|V)\b(?=\s*\()|\b\d+(?:\.\d+)?\b)/g;

    return escaped.replace(tokenRegex, (match) => {
      if (match.startsWith('//') || match.startsWith('/*')) {
        return `<span class="hljs-comment">${match}</span>`;
      }
      if (match.startsWith('"') || match.startsWith("'")) {
        return `<span class="hljs-string">${match}</span>`;
      }
      if (/^\d/.test(match)) {
        return `<span class="hljs-number">${match}</span>`;
      }
      if (match === 'P' || match === 'V') {
        return `<span class="hljs-title">${match}</span>`;
      }
      if (/^(semaphore|int|char|bool|float|double|long|short|void|struct|typedef|NULL|nullptr|true|false)$/.test(match)) {
        return `<span class="hljs-type">${match}</span>`;
      }
      return `<span class="hljs-keyword">${match}</span>`;
    });
  }

  function highlightCode(code, lang) {
    const normalizedLang = (lang || 'c').toLowerCase().trim();
    if (window.hljs) {
      try {
        if (normalizedLang && window.hljs.getLanguage(normalizedLang)) {
          return window.hljs.highlight(code, { language: normalizedLang }).value;
        }
        return window.hljs.highlightAuto(code).value;
      } catch (_) {
        // fall through to built-in highlighter
      }
    }
    return highlightCodeFallback(code);
  }

  function renderMathExpr(expr, displayMode) {
    const trimmed = expr.trim();
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        const rendered = window.katex.renderToString(trimmed, {
          displayMode,
          throwOnError: false,
          strict: false
        });
        return displayMode ? `<div class="math-block">${rendered}</div>` : rendered;
      } catch (_) {
        // fallback below
      }
    }
    const safe = escapeHtml(trimmed);
    return displayMode
      ? `<div class="math-block"><code>$$${safe}$$</code></div>`
      : `<code class="inline-code">$${safe}$</code>`;
  }

  function formatInlineMarkdown(escapedText) {
    const inlineCodeTokens = [];
    const protectedText = escapedText.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = inlineCodeTokens.length;
      inlineCodeTokens.push(`<code class="inline-code">${code}</code>`);
      return `@@ICODE_${idx}@@`;
    });

    const formatted = protectedText
      .replace(/==([\s\S]+?)==/g, '<mark class="pitfall-mark">$1</mark>')
      .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');

    return formatted.replace(/@@ICODE_(\d+)@@/g, (_, i) => inlineCodeTokens[Number(i)] || '');
  }

  function renderRichContent(source) {
    if (!source) return '';
    let text = String(source).replace(/\r\n/g, '\n');

    const codeTokens = [];
    const mathTokens = [];

    // 1. Extract fenced code blocks first so math/markdown never mutates code
    text = text.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeTokens.length;
      const cleanCode = code.replace(/\n$/, '');
      const displayLang = (lang || 'C / 伪代码').toUpperCase();
      const highlighted = highlightCode(cleanCode, lang || 'c');
      const encodedRaw = encodeURIComponent(cleanCode);
      codeTokens.push(
        `<div class="code-wrap">` +
          `<div class="code-header">` +
            `<span class="code-lang">${escapeHtml(displayLang)}</span>` +
            `<button type="button" class="copy-code-btn" data-copy-code="${encodedRaw}">复制</button>` +
          `</div>` +
          `<pre><code class="hljs">${highlighted}</code></pre>` +
        `</div>`
      );
      return `\n\n@@CODE_TOKEN_${idx}@@\n\n`;
    });

    // 2. Extract display math $$...$$
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      const idx = mathTokens.length;
      mathTokens.push(renderMathExpr(expr, true));
      return `\n\n@@MATH_BLOCK_${idx}@@\n\n`;
    });

    // 3. Extract inline math $...$ (single line, non-empty, avoid \$)
    text = text.replace(/(^|[^\\])\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$/g, (_, prefix, expr) => {
      const idx = mathTokens.length;
      mathTokens.push(renderMathExpr(expr, false));
      return `${prefix}@@MATH_INLINE_${idx}@@`;
    });

    // 4. Parse blocks (paragraphs, ul, ol, code/math blocks)
    const lines = text.split('\n');
    const htmlBlocks = [];
    let listType = null;
    let listItems = [];
    let paraLines = [];

    const flushPara = () => {
      if (!paraLines.length) return;
      const joined = paraLines.map((l) => formatInlineMarkdown(escapeHtml(l))).join('<br>');
      htmlBlocks.push(`<p>${joined}</p>`);
      paraLines = [];
    };

    const flushList = () => {
      if (!listItems.length) return;
      const tag = listType === 'ol' ? 'ol' : 'ul';
      const inner = listItems
        .map((item) => `<li>${formatInlineMarkdown(escapeHtml(item))}</li>`)
        .join('');
      htmlBlocks.push(`<${tag}>${inner}</${tag}>`);
      listItems = [];
      listType = null;
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        flushPara();
        flushList();
        continue;
      }

      if (/^@@(?:CODE_TOKEN|MATH_BLOCK)_\d+@@$/.test(trimmed)) {
        flushPara();
        flushList();
        htmlBlocks.push(trimmed);
        continue;
      }

      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        flushPara();
        if (listType && listType !== 'ul') flushList();
        listType = 'ul';
        listItems.push(ulMatch[1]);
        continue;
      }

      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        flushPara();
        if (listType && listType !== 'ol') flushList();
        listType = 'ol';
        listItems.push(olMatch[1]);
        continue;
      }

      flushList();
      paraLines.push(rawLine);
    }
    flushPara();
    flushList();

    // 5. Restore protected math and code tokens
    let output = htmlBlocks.join('\n');
    output = output.replace(/@@MATH_(?:BLOCK|INLINE)_(\d+)@@/g, (_, i) => mathTokens[Number(i)] || '');
    output = output.replace(/@@CODE_TOKEN_(\d+)@@/g, (_, i) => codeTokens[Number(i)] || '');
    return output;
  }

  /* ========================================================================
     Filtering & Queue Management
     ======================================================================== */
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function applyFilters(resetIndex = true) {
    const query = state.searchQuery.trim().toLowerCase();

    let list = state.allCards.filter((card) => {
      const hidden = isCardHidden(card.id);
      if (state.statusFilter === 'hidden') {
        if (!hidden) return false;
      } else if (state.statusFilter === 'flow') {
        if (hidden || !card.hasSteps) return false;
      } else if (state.statusFilter === 'concrete') {
        if (hidden || !card.hasConcrete) return false;
      } else {
        if (hidden) return false;
        if (state.statusFilter !== 'all' && getCardStatus(card.id) !== state.statusFilter) {
          return false;
        }
      }
      if (state.subjectFilter !== '全部' && card.subject !== state.subjectFilter) {
        return false;
      }
      if (query) {
        const stepsText = card.hasSteps
          ? card.steps.map((s) => `${s.title} ${s.action} ${s.rule} ${s.result}`).join(' ')
          : '';
        const hay = [
          card.title,
          card.topic,
          card.subject,
          card.tags.join(' '),
          card.concreteProblem || '',
          card.problem || '',
          card.trigger || '',
          card.pitfall || '',
          stepsText,
          card.interactiveCheck ? card.interactiveCheck.question : '',
          card.scaffold ? card.scaffold.trigger_features : '',
          card.trap ? card.trap.wrong_intuition : ''
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (state.isShuffled) {
      list = shuffleArray(list);
    }

    state.filteredCards = list;

    if (resetIndex) {
      state.currentIndex = 0;
    } else if (state.currentIndex >= list.length) {
      state.currentIndex = Math.max(0, list.length - 1);
    }

    resetCardInteractionState();
    renderSubjectFilters();
    renderStatusFilters();
    renderGlobalProgress();
    renderCurrentCard();
    renderDrawerList();
    savePrefs();
  }

  function resetCardInteractionState(keepQuiz = false) {
    state.scaffoldStep = 0;
    state.flowStep = 0;
    state.trapFlipped = false;
    if (!keepQuiz) {
      state.selectedQuizOption = null;
    }
  }

  /* ========================================================================
     Rendering UI
     ======================================================================== */
  function renderGlobalProgress() {
    let total = 0;
    let mastered = 0;
    let stuck = 0;
    let unmastered = 0;
    let flowCount = 0;
    let concreteCount = 0;
    let hiddenCount = 0;

    state.allCards.forEach((card) => {
      if (isCardHidden(card.id)) {
        hiddenCount += 1;
        return;
      }
      total += 1;
      if (card.hasSteps) flowCount += 1;
      if (card.hasConcrete) concreteCount += 1;
      const st = getCardStatus(card.id);
      if (st === 'mastered') mastered += 1;
      else if (st === 'stuck') stuck += 1;
      else unmastered += 1;
    });

    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    dom['progress-text'].textContent = `已斩杀 ${mastered}/${total} · 易卡壳 ${stuck}`;
    dom['mini-progress-fill'].style.width = `${pct}%`;

    dom['stat-total'].textContent = String(total);
    dom['stat-unmastered'].textContent = String(unmastered);
    dom['stat-stuck'].textContent = String(stuck);
    dom['stat-mastered'].textContent = String(mastered);

    if (dom['flow-count']) {
      dom['flow-count'].textContent = String(flowCount);
    }
    if (dom['concrete-count']) {
      dom['concrete-count'].textContent = String(concreteCount);
    }
    if (dom['hidden-count']) {
      dom['hidden-count'].textContent = String(hiddenCount);
    }
    if (dom['btn-restore-hidden']) {
      dom['btn-restore-hidden'].hidden = hiddenCount === 0;
    }
  }

  function renderSubjectFilters() {
    const showOnlyHidden = state.statusFilter === 'hidden';
    const showOnlyFlow = state.statusFilter === 'flow';
    const showOnlyConcrete = state.statusFilter === 'concrete';
    const counts = {};
    let totalCount = 0;

    state.allCards.forEach((card) => {
      const hidden = isCardHidden(card.id);
      if (showOnlyHidden ? !hidden : hidden) return;
      if (showOnlyFlow && !card.hasSteps) return;
      if (showOnlyConcrete && !card.hasConcrete) return;
      totalCount += 1;
      counts[card.subject] = (counts[card.subject] || 0) + 1;
    });

    const subjects = [...SUBJECT_ORDER];
    Object.keys(counts).forEach((s) => {
      if (!subjects.includes(s)) subjects.push(s);
    });

    dom['subject-filters'].innerHTML = subjects
      .map((subj) => {
        const count = subj === '全部' ? totalCount : counts[subj] || 0;
        const active = state.subjectFilter === subj ? 'is-active' : '';
        const empty = count === 0 && subj !== '全部' ? 'is-empty' : '';
        return (
          `<button type="button" class="subject-chip ${active} ${empty}" data-subject="${escapeHtml(subj)}" role="tab" aria-selected="${state.subjectFilter === subj}">` +
            `<span>${escapeHtml(subj)}</span>` +
            `<span class="chip-count">${count}</span>` +
          `</button>`
        );
      })
      .join('');
  }

  function renderStatusFilters() {
    const btns = dom['status-filters'].querySelectorAll('.status-chip');
    btns.forEach((btn) => {
      const active = btn.dataset.status === state.statusFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    dom['btn-shuffle'].classList.toggle('is-active', state.isShuffled);
  }

  function renderSourceStatus() {
    const pills = state.sourceStats.map(
      (s) => `<span class="source-pill">${escapeHtml(s.label)}: ${s.count}</span>`
    );
    if (state.customRawCards.length > 0) {
      pills.push(`<span class="source-pill">本地导入: ${state.customRawCards.length}</span>`);
    }
    dom['source-status'].innerHTML = pills.join('');
  }

  function updateCustomCardsMeta() {
    const count = state.customRawCards.length;
    if (dom['custom-cards-count']) {
      dom['custom-cards-count'].textContent = `已导入 ${count} 张自定义卡片`;
    }
    if (dom['btn-clear-custom']) {
      dom['btn-clear-custom'].hidden = count === 0;
    }
  }

  function renderConcreteSection(card) {
    const section = dom['concrete-section'];
    if (!section) return;

    if (!card.hasConcrete) {
      section.hidden = true;
      return;
    }

    section.hidden = false;

    if (card.concreteProblem) {
      dom['concrete-problem-wrap'].hidden = false;
      dom['content-concrete-problem'].innerHTML = renderRichContent(card.concreteProblem);
    } else {
      dom['concrete-problem-wrap'].hidden = true;
      dom['content-concrete-problem'].innerHTML = '';
    }

    const check = card.interactiveCheck;
    if (check && check.options.length > 0) {
      dom['interactive-check-wrap'].hidden = false;
      dom['content-quiz-question'].innerHTML = renderRichContent(check.question);
      dom['quiz-options'].innerHTML = check.options
        .map((rawOpt, idx) => {
          const fallbackLetter = String.fromCharCode(65 + idx);
          const match = rawOpt.match(/^\s*([A-Za-z])\s*[.、:：]\s*([\s\S]*)$/);
          const key = match ? match[1].toUpperCase() : fallbackLetter;
          const body = match ? match[2] : rawOpt;
          return (
            `<button type="button" class="quiz-option-btn" data-opt-index="${idx}">` +
              `<span class="quiz-opt-key">${escapeHtml(key)}</span>` +
              `<span class="quiz-opt-content rich-content">${renderRichContent(body)}</span>` +
            `</button>`
          );
        })
        .join('');
      updateQuizFeedback(card, false);
    } else {
      dom['interactive-check-wrap'].hidden = true;
      dom['quiz-options'].innerHTML = '';
      dom['quiz-explanation'].hidden = true;
    }
  }

  function updateQuizFeedback(card, scrollIntoView) {
    const check = card && card.interactiveCheck;
    if (!check) return;

    const selected = state.selectedQuizOption;
    const answerIdx = check.answer_index;
    const buttons = dom['quiz-options'].querySelectorAll('.quiz-option-btn');

    if (selected === null) {
      buttons.forEach((btn) => {
        btn.classList.remove('is-answered', 'is-correct', 'is-wrong', 'is-dimmed');
      });
      dom['quiz-explanation'].hidden = true;
      dom['quiz-explanation'].classList.remove('is-right', 'is-wrong');
      return;
    }

    const isRight = selected === answerIdx;
    buttons.forEach((btn) => {
      const idx = Number(btn.dataset.optIndex);
      btn.classList.add('is-answered');
      btn.classList.toggle('is-correct', idx === answerIdx);
      btn.classList.toggle('is-wrong', !isRight && idx === selected);
      btn.classList.toggle('is-dimmed', idx !== answerIdx && idx !== selected);
    });

    const answerLetter = String.fromCharCode(65 + Math.max(0, answerIdx));
    dom['quiz-exp-verdict'].textContent = isRight
      ? `回答正确 · 精准破局（选 ${answerLetter}）`
      : `踩坑了 · 正确答案应为 ${answerLetter}`;
    dom['content-quiz-explanation'].innerHTML = renderRichContent(
      check.explanation || '请结合下方分步脚手架核对完整推导。'
    );
    dom['quiz-explanation'].classList.toggle('is-right', isRight);
    dom['quiz-explanation'].classList.toggle('is-wrong', !isRight);
    dom['quiz-explanation'].hidden = false;

    if (scrollIntoView) {
      requestAnimationFrame(() => {
        dom['quiz-explanation'].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  }

  function renderFlowPanel(card) {
    const showProblem = Boolean(card.problem && card.problem !== card.concreteProblem);
    if (showProblem) {
      dom['flow-problem-wrap'].hidden = false;
      dom['content-flow-problem'].innerHTML = renderRichContent(card.problem);
    } else {
      dom['flow-problem-wrap'].hidden = true;
      dom['content-flow-problem'].innerHTML = '';
    }

    const triggerText = card.trigger || (card.scaffold ? card.scaffold.trigger_features : '');
    if (triggerText) {
      dom['flow-trigger-wrap'].hidden = false;
      dom['content-flow-trigger'].innerHTML = renderRichContent(triggerText);
    } else {
      dom['flow-trigger-wrap'].hidden = true;
      dom['content-flow-trigger'].innerHTML = '';
    }

    updateFlowVisibility(card, false);
  }

  function buildFlowStepHtml(step, idx) {
    const rows = [];
    if (step.action) {
      rows.push(
        `<div class="flow-row">` +
          `<span class="flow-row-tag is-action">做什么</span>` +
          `<div class="flow-row-body rich-content">${renderRichContent(step.action)}</div>` +
        `</div>`
      );
    }
    if (step.rule) {
      rows.push(
        `<div class="flow-row">` +
          `<span class="flow-row-tag is-rule">用什么</span>` +
          `<div class="flow-row-body rich-content">${renderRichContent(step.rule)}</div>` +
        `</div>`
      );
    }
    if (step.result) {
      rows.push(
        `<div class="flow-row">` +
          `<span class="flow-row-tag is-result">得结果</span>` +
          `<div class="flow-row-body rich-content">${renderRichContent(step.result)}</div>` +
        `</div>`
      );
    }

    const titleHtml = step.title
      ? `<span class="flow-step-title">${escapeHtml(step.title)}</span>`
      : '';

    return (
      `<section class="flow-step-card" data-flow-step="${idx + 1}">` +
        `<div class="flow-step-head">` +
          `<span class="flow-step-num">第 ${idx + 1} 步</span>` +
          titleHtml +
        `</div>` +
        `<div class="flow-step-rows">${rows.join('')}</div>` +
      `</section>`
    );
  }

  function updateFlowVisibility(card, scrollToLatest) {
    if (!card || !card.hasSteps) return;
    const total = card.steps.length;
    const unlocked = Math.max(0, Math.min(state.flowStep, total));
    state.flowStep = unlocked;

    const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;
    dom['flow-progress-text'].textContent = `已解锁 ${unlocked} / ${total} 步`;
    dom['flow-progress-fill'].style.width = `${pct}%`;
    dom['btn-flow-expand-all'].disabled = unlocked >= total;
    dom['btn-flow-collapse-all'].disabled = unlocked === 0;

    if (unlocked === 0) {
      dom['flow-steps-list'].innerHTML =
        `<div class="flow-step-empty">已隐藏全部 ${total} 个推演步骤，先在脑中构思第 1 步，再点击「揭晓下一步」逐步验证。</div>`;
    } else {
      dom['flow-steps-list'].innerHTML = card.steps
        .slice(0, unlocked)
        .map((st, idx) => buildFlowStepHtml(st, idx))
        .join('');
    }

    const allUnlocked = unlocked >= total;
    if (allUnlocked && card.pitfall) {
      dom['flow-pitfall-box'].hidden = false;
      dom['content-flow-pitfall'].innerHTML = renderRichContent(card.pitfall);
    } else {
      dom['flow-pitfall-box'].hidden = true;
      dom['content-flow-pitfall'].innerHTML = '';
    }

    const revealBtn = dom['btn-flow-next'];
    revealBtn.classList.toggle('is-done', allUnlocked);
    if (!allUnlocked) {
      const nextStep = unlocked + 1;
      revealBtn.textContent =
        nextStep === total && card.pitfall
          ? `揭晓下一步（第 ${nextStep}/${total} 步 + 易错卡点）`
          : `揭晓下一步（第 ${nextStep} / ${total} 步）`;
    } else {
      revealBtn.textContent = '已全部解锁 · 点击收起重练';
    }

    if (scrollToLatest && unlocked > 0) {
      requestAnimationFrame(() => {
        const target =
          allUnlocked && card.pitfall
            ? dom['flow-pitfall-box']
            : dom['flow-steps-list'].lastElementChild;
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    updateBottomDock(card);
  }

  function revealNextFlowStep() {
    const card = state.filteredCards[state.currentIndex];
    if (!card || !card.hasSteps) return;
    if (state.flowStep < card.steps.length) {
      state.flowStep += 1;
      updateFlowVisibility(card, true);
    } else {
      collapseAllFlowSteps();
    }
  }

  function expandAllFlowSteps() {
    const card = state.filteredCards[state.currentIndex];
    if (!card || !card.hasSteps) return;
    state.flowStep = card.steps.length;
    updateFlowVisibility(card, true);
  }

  function collapseAllFlowSteps() {
    const card = state.filteredCards[state.currentIndex];
    if (!card || !card.hasSteps) return;
    state.flowStep = 0;
    updateFlowVisibility(card, false);
    dom['card-stage'].scrollTop = 0;
  }

  function getAvailableModes(card) {
    const modes = [];
    if (!card) return modes;
    if (card.hasSteps) modes.push('flow');
    if (card.scaffold) modes.push('scaffold');
    if (card.trap) modes.push('trap');
    return modes;
  }

  function renderCurrentCard() {
    const list = state.filteredCards;

    if (!list.length) {
      dom['study-card'].hidden = true;
      dom['empty-state'].hidden = false;

      if (state.allCards.length === 0) {
        dom['empty-title'].textContent = '题库数据为空或加载失败';
        dom['empty-desc'].textContent = '请检查 data/ 目录下的 JSON 文件是否已就绪。';
      } else if (state.statusFilter === 'hidden') {
        dom['empty-title'].textContent =
          state.subjectFilter === '全部'
            ? '暂无已跳过的卡片'
            : `“${state.subjectFilter}”下暂无已跳过的卡片`;
        dom['empty-desc'].textContent =
          '点击任意卡片底部的“这类题已不需要 / 彻底跳过”后，卡片会立即隐藏并归档到这里，可随时恢复。';
      } else if (state.statusFilter === 'flow') {
        dom['empty-title'].textContent =
          state.subjectFilter === '全部'
            ? '暂无「步步解锁」流程卡片'
            : `“${state.subjectFilter}”下暂无「步步解锁」流程卡片`;
        dom['empty-desc'].textContent =
          '点击顶部右上角「导入」按钮粘贴包含 steps 数组的 JSON，即可立即体验步步解锁推演。';
      } else if (state.statusFilter === 'concrete') {
        dom['empty-title'].textContent =
          state.subjectFilter === '全部'
            ? '暂无已含具体母题的卡片'
            : `“${state.subjectFilter}”下暂无已含具体母题的卡片`;
        dom['empty-desc'].textContent =
          '可先点击顶部“全部”科目查看已升级具体母题的卡片，其余科目将在后续批次陆续完成具体化改造。';
      } else {
        dom['empty-title'].textContent = `“${state.subjectFilter}”下暂无符合条件的卡片`;
        dom['empty-desc'].textContent =
          state.statusFilter === 'all'
            ? '该科目将在后续定时任务中持续扩充，可先切换其他科目或点击下方查看全部卡片。'
            : `当前状态下无匹配题目，可切换掌握状态筛选或重置筛选条件。`;
      }

      updateBottomDock(null);
      return;
    }

    dom['empty-state'].hidden = true;
    dom['study-card'].hidden = false;

    const card = list[state.currentIndex];
    const availableModes = getAvailableModes(card);
    // Ensure current mode is supported by current card
    if (!availableModes.includes(state.currentMode)) {
      state.currentMode = availableModes[0] || 'scaffold';
    }

    dom['card-subject'].textContent = `${card.category} · ${card.subject}`;
    dom['card-freq'].textContent = card.frequency;
    dom['card-counter'].textContent = `${state.currentIndex + 1} / ${list.length}`;
    dom['card-topic'].textContent = card.topic;
    dom['card-title'].textContent = card.title;

    // 3-tab independent mode switcher: 步步解锁 | 大题脚手架 | 细微坑点
    dom['mode-switch'].hidden = availableModes.length <= 1;
    [
      ['flow', dom['mode-tab-flow']],
      ['scaffold', dom['mode-tab-scaffold']],
      ['trap', dom['mode-tab-trap']]
    ].forEach(([mode, tab]) => {
      if (!tab) return;
      const supported = availableModes.includes(mode);
      const isActive = state.currentMode === mode;
      tab.hidden = !supported;
      tab.disabled = !supported;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    // Concrete mother problem & interactive check (if present on this card)
    renderConcreteSection(card);

    // Render tags
    dom['card-tags'].innerHTML = card.tags
      .map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`)
      .join('');

    // Render skip / restore button on the card
    const hidden = isCardHidden(card.id);
    if (dom['btn-skip-card'] && dom['btn-skip-card-text']) {
      dom['btn-skip-card'].classList.toggle('is-restore', hidden);
      dom['btn-skip-card-text'].textContent = hidden
        ? '恢复本题型（移出已跳过）'
        : '这类题已不需要 / 彻底跳过';
      dom['btn-skip-card'].setAttribute(
        'aria-label',
        hidden ? '恢复本题型到正常题库' : '这类题已不需要，彻底跳过并隐藏该卡片'
      );
      dom['btn-skip-card'].title = hidden
        ? '恢复该卡片至正常学习队列'
        : '这类题已不需要，点击彻底跳过并隐藏';
    }

    if (state.currentMode === 'flow' && card.hasSteps) {
      dom['flow-panel'].hidden = false;
      dom['scaffold-panel'].hidden = true;
      dom['trap-panel'].hidden = true;
      renderFlowPanel(card);
    } else if (state.currentMode === 'scaffold' && card.scaffold) {
      dom['flow-panel'].hidden = true;
      dom['scaffold-panel'].hidden = false;
      dom['trap-panel'].hidden = true;
      dom['content-step-0'].innerHTML = renderRichContent(card.scaffold.trigger_features);
      dom['content-step-1'].innerHTML = renderRichContent(card.scaffold.direction_and_fallback);
      dom['content-step-2'].innerHTML = renderRichContent(card.scaffold.first_line_and_bounds);
      dom['content-step-3'].innerHTML = renderRichContent(card.scaffold.stuck_steps_or_code);
      updateScaffoldVisibility(false);
    } else if (state.currentMode === 'trap' && card.trap) {
      dom['flow-panel'].hidden = true;
      dom['scaffold-panel'].hidden = true;
      dom['trap-panel'].hidden = false;
      dom['content-trap-front'].innerHTML = renderRichContent(card.trap.wrong_intuition);
      dom['content-trap-back'].innerHTML = renderRichContent(card.trap.accurate_conclusion);
      dom['content-trap-mnemonic'].innerHTML = renderRichContent(card.trap.mnemonic);
      updateTrapFlipUI();
    } else {
      dom['flow-panel'].hidden = true;
      dom['scaffold-panel'].hidden = true;
      dom['trap-panel'].hidden = true;
    }

    updateBottomDock(card);
    dom['card-stage'].scrollTop = 0;
  }

  function updateScaffoldVisibility(scrollToLatest) {
    const step = state.scaffoldStep;
    for (let i = 0; i <= 3; i += 1) {
      const el = dom[`scaffold-step-${i}`];
      const shouldShow = i <= step;
      el.hidden = !shouldShow;
    }

    const nodes = dom['step-track'].querySelectorAll('.step-node');
    const lines = dom['step-track'].querySelectorAll('.step-line');
    nodes.forEach((node) => {
      const idx = Number(node.dataset.step);
      node.classList.toggle('is-done', idx <= step);
    });
    lines.forEach((line, i) => {
      line.classList.toggle('is-done', i < step);
    });

    if (step < 3) {
      dom['scaffold-tap-hint'].hidden = false;
      const nextNames = ['', '破题方向与暴力保底', '规范起手第一行与边界', '卡壳变形步骤 / 核心代码'];
      dom['scaffold-tap-hint'].textContent = `轻点卡片或底部按钮展开第 ${step + 1} 步：${nextNames[step + 1]}`;
    } else {
      dom['scaffold-tap-hint'].hidden = false;
      dom['scaffold-tap-hint'].textContent = '已全部展开 · 轻点底部按钮收起重新自测，或右滑切下一题';
    }

    if (scrollToLatest && step > 0) {
      const target = dom[`scaffold-step-${step}`];
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    }

    const card = state.filteredCards[state.currentIndex] || null;
    updateBottomDock(card);
  }

  function updateTrapFlipUI() {
    dom['trap-front'].hidden = state.trapFlipped;
    dom['trap-back'].hidden = !state.trapFlipped;
    const card = state.filteredCards[state.currentIndex] || null;
    updateBottomDock(card);
  }

  function updateBottomDock(card) {
    const hasCard = Boolean(card);
    const total = state.filteredCards.length;

    dom['btn-prev'].disabled = !hasCard || total <= 1;
    dom['btn-next'].disabled = !hasCard || total <= 1;
    dom['btn-primary-action'].disabled = !hasCard;

    const currentStatus = hasCard ? getCardStatus(card.id) : null;
    ['unmastered', 'stuck', 'mastered'].forEach((mark) => {
      const btn = dom[`btn-mark-${mark}`];
      btn.disabled = !hasCard;
      btn.classList.toggle('is-selected', hasCard && currentStatus === mark);
    });

    const cta = dom['btn-primary-action'];
    cta.classList.remove('is-secondary');

    if (!hasCard) {
      cta.textContent = '暂无卡片';
      return;
    }

    if (state.currentMode === 'flow' && card.hasSteps) {
      const n = card.steps.length;
      if (state.flowStep < n) {
        cta.textContent = `揭晓第 ${state.flowStep + 1} / ${n} 步`;
      } else {
        cta.textContent = '收起重练 · 重新推演';
        cta.classList.add('is-secondary');
      }
    } else if (state.currentMode === 'scaffold') {
      const labels = [
        '展开第 1 步：破题与保底',
        '展开第 2 步：起手与边界',
        '展开第 3 步：卡壳 / 代码',
        '收起脚手架 · 重新自测'
      ];
      cta.textContent = labels[state.scaffoldStep] || labels[0];
      if (state.scaffoldStep === 3) {
        cta.classList.add('is-secondary');
      }
    } else {
      if (state.trapFlipped) {
        cta.textContent = '翻回正面陷阱题干';
        cta.classList.add('is-secondary');
      } else {
        cta.textContent = '翻转看准确结论与口诀';
      }
    }
  }

  function renderDrawerList() {
    const list = state.filteredCards;
    if (!list.length) {
      dom['drawer-list'].innerHTML =
        '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">当前筛选条件下无匹配卡片</div>';
      return;
    }

    dom['drawer-list'].innerHTML = list
      .map((card, idx) => {
        const st = getCardStatus(card.id);
        const hiddenTag = isCardHidden(card.id) ? '已跳过 · ' : '';
        const flowTag = card.hasSteps ? '步步解锁 · ' : '';
        const concreteTag = !card.hasSteps && card.hasConcrete ? '含母题 · ' : '';
        const currentClass = idx === state.currentIndex ? 'is-current' : '';
        return (
          `<button type="button" class="drawer-item ${currentClass}" data-jump-index="${idx}">` +
            `<span class="status-dot dot-${st} drawer-item-dot"></span>` +
            `<span class="drawer-item-body">` +
              `<div class="drawer-item-title">${idx + 1}. ${escapeHtml(card.title)}</div>` +
              `<div class="drawer-item-meta">${escapeHtml(card.subject)} · ${flowTag}${concreteTag}${hiddenTag}${escapeHtml(STATUS_LABELS[st])} · ${escapeHtml(card.frequency)}</div>` +
            `</span>` +
          `</button>`
        );
      })
      .join('');
  }

  /* ========================================================================
     User Actions
     ======================================================================== */
  function handlePrimaryAction() {
    const card = state.filteredCards[state.currentIndex];
    if (!card) return;

    if (state.currentMode === 'flow' && card.hasSteps) {
      revealNextFlowStep();
    } else if (state.currentMode === 'scaffold') {
      if (state.scaffoldStep < 3) {
        state.scaffoldStep += 1;
        updateScaffoldVisibility(true);
      } else {
        state.scaffoldStep = 0;
        updateScaffoldVisibility(false);
        dom['card-stage'].scrollTop = 0;
      }
    } else {
      state.trapFlipped = !state.trapFlipped;
      updateTrapFlipUI();
    }
  }

  function stepNavigate(delta) {
    const total = state.filteredCards.length;
    if (total <= 1) return;
    state.currentIndex = (state.currentIndex + delta + total) % total;
    resetCardInteractionState();
    renderCurrentCard();
    renderDrawerList();
  }

  function switchMode(mode) {
    const card = state.filteredCards[state.currentIndex];
    if (!card) return;
    if (mode === 'flow' && !card.hasSteps) return;
    if (mode === 'scaffold' && !card.scaffold) return;
    if (mode === 'trap' && !card.trap) return;
    if (state.currentMode === mode) return;

    state.currentMode = mode;
    resetCardInteractionState(true);
    savePrefs();
    renderCurrentCard();
  }

  function markMastery(status) {
    const card = state.filteredCards[state.currentIndex];
    if (!card) return;

    if (status === 'unmastered') {
      delete state.progress[card.id];
    } else {
      state.progress[card.id] = status;
    }

    saveProgress();
    renderGlobalProgress();
    updateBottomDock(card);
    renderDrawerList();
    showToast(`已标记为「${STATUS_LABELS[status]}」`);
  }

  function toggleSkipCard() {
    const card = state.filteredCards[state.currentIndex];
    if (!card) return;

    if (isCardHidden(card.id)) {
      state.hiddenIds = state.hiddenIds.filter((id) => id !== card.id);
      saveHiddenIds();
      applyFilters(false);
      showToast('已恢复该卡片到正常题库');
    } else {
      if (!state.hiddenIds.includes(card.id)) {
        state.hiddenIds.push(card.id);
      }
      saveHiddenIds();
      applyFilters(false);
      showToast('已彻底跳过（可在顶部“已跳过题型”恢复）');
    }
  }

  function restoreAllHiddenCards() {
    if (!state.hiddenIds.length) return;
    if (!window.confirm('确认恢复全部已跳过的卡片到正常题库吗？')) return;
    state.hiddenIds = [];
    saveHiddenIds();
    if (state.statusFilter === 'hidden') {
      state.statusFilter = 'all';
    }
    applyFilters(true);
    showToast('已恢复全部已跳过卡片');
  }

  function openDrawer() {
    closeImportModal();
    dom['drawer-backdrop'].hidden = false;
    dom['drawer'].classList.add('is-open');
    dom['drawer'].setAttribute('aria-hidden', 'false');
    renderDrawerList();
  }

  function closeDrawer() {
    dom['drawer-backdrop'].hidden = true;
    dom['drawer'].classList.remove('is-open');
    dom['drawer'].setAttribute('aria-hidden', 'true');
  }

  /* ========================================================================
     Import Flow Cards (JSON) & Full Backup Export
     ======================================================================== */
  function openImportModal() {
    closeDrawer();
    updateCustomCardsMeta();
    setImportFeedback('', null);
    dom['import-modal-backdrop'].hidden = false;
    dom['import-modal'].hidden = false;
  }

  function closeImportModal() {
    if (!dom['import-modal'] || dom['import-modal'].hidden) return;
    dom['import-modal-backdrop'].hidden = true;
    dom['import-modal'].hidden = true;
  }

  function setImportFeedback(msg, type) {
    const el = dom['import-feedback'];
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      el.classList.remove('is-error', 'is-success');
      return;
    }
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('is-error', type === 'error');
    el.classList.toggle('is-success', type === 'success');
  }

  function validateImportedFlowCards(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      return { ok: false, error: '请先粘贴 JSON 内容，或点击「填入示例模板」/「选择 .json 文件」。' };
    }

    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      return { ok: false, error: `JSON 语法解析失败：${err.message}` };
    }

    // Support pasting either a JSON array [...] or a single card object {...}
    // Also support re-importing a backup object that contains { customCards: [...] }
    let items;
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.customCards)) {
      items = parsed.customCards;
    } else if (parsed && typeof parsed === 'object') {
      items = [parsed];
    } else {
      return { ok: false, error: '根节点必须是 JSON 数组（[...]）或单张卡片对象（{...}）。' };
    }

    if (!items.length) {
      return { ok: false, error: 'JSON 数组为空，请至少包含 1 张流程卡片。' };
    }

    const builtInIdSet = new Set(state.builtInCards.map((c) => c.id));
    const validated = [];
    const nowStamp = Date.now();

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const label = `第 ${i + 1} 张卡片`;

      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        return { ok: false, error: `${label} 不是有效的 JSON 对象。` };
      }

      const hasTitleOrStem = Boolean(
        (typeof item.title === 'string' && item.title.trim()) ||
          (typeof item.problem === 'string' && item.problem.trim()) ||
          (typeof item.concrete_problem === 'string' && item.concrete_problem.trim()) ||
          (typeof item.question === 'string' && item.question.trim())
      );
      if (!hasTitleOrStem) {
        return { ok: false, error: `${label} 缺少标题（title）或题干（problem）。` };
      }

      if (!Array.isArray(item.steps) || item.steps.length === 0) {
        return { ok: false, error: `${label} 缺少非空的 steps 步骤数组。` };
      }

      for (let s = 0; s < item.steps.length; s += 1) {
        const st = item.steps[s];
        if (!st || typeof st !== 'object' || Array.isArray(st)) {
          return { ok: false, error: `${label} 的第 ${s + 1} 步不是有效对象。` };
        }
        const hasStepContent = Boolean(
          joinStringOrArray(st.action) ||
            joinStringOrArray(st.rule) ||
            joinStringOrArray(st.result)
        );
        if (!hasStepContent) {
          return {
            ok: false,
            error: `${label} 的第 ${s + 1} 步缺少有效内容（至少包含 action / rule / result 之一）。`
          };
        }
      }

      const copy = Object.assign({}, item);
      let resolvedId =
        typeof copy.id === 'string' && copy.id.trim()
          ? copy.id.trim()
          : `custom-flow-${nowStamp}-${i + 1}`;
      if (builtInIdSet.has(resolvedId)) {
        resolvedId = `${resolvedId}-custom-${nowStamp}`;
      }
      copy.id = resolvedId;
      validated.push(copy);
    }

    return { ok: true, cards: validated };
  }

  function handleConfirmImport() {
    const rawText = dom['import-json-input'] ? dom['import-json-input'].value : '';
    const check = validateImportedFlowCards(rawText);
    if (!check.ok) {
      setImportFeedback(check.error, 'error');
      return;
    }

    const existingMap = new Map();
    state.customRawCards.forEach((c, idx) => {
      if (c && c.id) existingMap.set(String(c.id), idx);
    });

    let added = 0;
    let updated = 0;
    const firstImportedId = check.cards[0].id;

    check.cards.forEach((cardObj) => {
      const key = String(cardObj.id);
      if (existingMap.has(key)) {
        state.customRawCards[existingMap.get(key)] = cardObj;
        updated += 1;
      } else {
        existingMap.set(key, state.customRawCards.length);
        state.customRawCards.push(cardObj);
        added += 1;
      }
    });

    const saved = saveCustomCards();
    if (!saved) {
      setImportFeedback('保存到 localStorage 失败，可能超出浏览器本地存储配额。', 'error');
      return;
    }

    rebuildAllCards();

    // Switch to 'flow' view on '全部' so the newly imported step-by-step card is immediately showcased
    state.subjectFilter = '全部';
    state.statusFilter = 'flow';
    state.currentMode = 'flow';
    state.searchQuery = '';
    if (dom['drawer-search']) dom['drawer-search'].value = '';
    state.isShuffled = false;

    applyFilters(true);

    // Jump directly to the first imported card
    const targetIdx = state.filteredCards.findIndex((c) => c.id === firstImportedId);
    if (targetIdx >= 0) {
      state.currentIndex = targetIdx;
      resetCardInteractionState();
      renderCurrentCard();
      renderDrawerList();
    }

    const summary = updated > 0
      ? `成功导入：新增 ${added} 张，更新 ${updated} 张流程卡片`
      : `成功追加导入 ${added} 张步步解锁流程卡片`;
    setImportFeedback(summary, 'success');
    showToast(summary);
    closeImportModal();
  }

  function handleExportAllData() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const backup = {
      schemaVersion: 2,
      exportedAt: now.toISOString(),
      summary: {
        builtInCardsCount: state.builtInRawCards.length,
        customCardsCount: state.customRawCards.length,
        progressCount: Object.keys(state.progress).length,
        hiddenIdsCount: state.hiddenIds.length
      },
      localState: {
        progress: state.progress,
        hiddenIds: state.hiddenIds,
        theme: document.documentElement.getAttribute('data-theme') || 'light',
        prefs: {
          subjectFilter: state.subjectFilter,
          statusFilter: state.statusFilter,
          currentMode: state.currentMode
        }
      },
      customCards: state.customRawCards,
      builtInCards: state.builtInRawCards
    };

    const jsonStr = JSON.stringify(backup, null, 2);
    const filename = `kaoyan2027-backup-${stamp}.json`;

    try {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast(
        `已导出全部备份（共 ${state.builtInRawCards.length + state.customRawCards.length} 题 + 进度与跳过记录）`
      );
    } catch (_) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonStr).then(
          () => showToast('浏览器限制下载，已将全部备份 JSON 复制到剪贴板'),
          () => showToast('导出失败，请检查浏览器权限')
        );
      } else {
        showToast('导出失败，请检查浏览器权限');
      }
    }
  }

  function handleClearCustomCards() {
    if (!state.customRawCards.length) return;
    if (!window.confirm(`确认清空全部 ${state.customRawCards.length} 张本地导入的自定义卡片吗？（不会影响内置题库、学习进度和已跳过记录）`)) {
      return;
    }
    state.customRawCards = [];
    saveCustomCards();
    rebuildAllCards();
    if (state.statusFilter === 'flow') {
      state.statusFilter = 'all';
    }
    applyFilters(true);
    setImportFeedback('已清空本地导入的自定义卡片，内置题库与学习进度完整保留。', 'success');
    showToast('已清空本地导入卡片');
  }

  let toastTimer = null;
  function showToast(msg) {
    dom['toast'].textContent = msg;
    dom['toast'].classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom['toast'].classList.remove('is-visible');
    }, 1800);
  }

  /* ========================================================================
     Events & Gestures
     ======================================================================== */
  function bindEvents() {
    dom['btn-theme'].addEventListener('click', toggleTheme);
    dom['btn-drawer'].addEventListener('click', openDrawer);
    dom['btn-close-drawer'].addEventListener('click', closeDrawer);
    dom['drawer-backdrop'].addEventListener('click', closeDrawer);

    // Import / Export Modal events
    if (dom['btn-open-import']) {
      dom['btn-open-import'].addEventListener('click', openImportModal);
    }
    if (dom['btn-close-import']) {
      dom['btn-close-import'].addEventListener('click', closeImportModal);
    }
    if (dom['import-modal-backdrop']) {
      dom['import-modal-backdrop'].addEventListener('click', closeImportModal);
    }
    if (dom['btn-fill-sample']) {
      dom['btn-fill-sample'].addEventListener('click', () => {
        dom['import-json-input'].value = JSON.stringify(SAMPLE_FLOW_CARDS, null, 2);
        setImportFeedback('已填入带 KaTeX 公式的示例流程卡片，可直接点击下方「校验并追加导入」体验步步解锁。', 'success');
      });
    }
    if (dom['btn-clear-textarea']) {
      dom['btn-clear-textarea'].addEventListener('click', () => {
        dom['import-json-input'].value = '';
        setImportFeedback('', null);
        dom['import-json-input'].focus();
      });
    }
    if (dom['import-file-input']) {
      dom['import-file-input'].addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          dom['import-json-input'].value = String(reader.result || '');
          setImportFeedback(`已读取文件「${file.name}」，请点击「校验并追加导入」。`, 'success');
        };
        reader.onerror = () => {
          setImportFeedback('读取所选文件失败，请重试或直接粘贴 JSON。', 'error');
        };
        reader.readAsText(file, 'utf-8');
        e.target.value = '';
      });
    }
    if (dom['btn-confirm-import']) {
      dom['btn-confirm-import'].addEventListener('click', handleConfirmImport);
    }
    if (dom['btn-export-all']) {
      dom['btn-export-all'].addEventListener('click', handleExportAllData);
    }
    if (dom['btn-clear-custom']) {
      dom['btn-clear-custom'].addEventListener('click', handleClearCustomCards);
    }

    // Flow step-by-step controls
    if (dom['btn-flow-next']) {
      dom['btn-flow-next'].addEventListener('click', revealNextFlowStep);
    }
    if (dom['btn-flow-expand-all']) {
      dom['btn-flow-expand-all'].addEventListener('click', expandAllFlowSteps);
    }
    if (dom['btn-flow-collapse-all']) {
      dom['btn-flow-collapse-all'].addEventListener('click', collapseAllFlowSteps);
    }

    dom['subject-filters'].addEventListener('click', (e) => {
      const btn = e.target.closest('.subject-chip');
      if (!btn) return;
      state.subjectFilter = btn.dataset.subject;
      applyFilters(true);
    });

    dom['status-filters'].addEventListener('click', (e) => {
      const btn = e.target.closest('.status-chip');
      if (!btn) return;
      state.statusFilter = btn.dataset.status;
      if (state.statusFilter === 'hidden' && state.subjectFilter !== '全部') {
        const hasHiddenInSubject = state.allCards.some(
          (c) => isCardHidden(c.id) && c.subject === state.subjectFilter
        );
        if (!hasHiddenInSubject) {
          state.subjectFilter = '全部';
        }
      } else if (state.statusFilter === 'flow') {
        state.currentMode = 'flow';
        if (state.subjectFilter !== '全部') {
          const hasFlowInSubject = state.allCards.some(
            (c) => !isCardHidden(c.id) && c.hasSteps && c.subject === state.subjectFilter
          );
          if (!hasFlowInSubject) {
            state.subjectFilter = '全部';
          }
        }
      } else if (state.statusFilter === 'concrete' && state.subjectFilter !== '全部') {
        const hasConcreteInSubject = state.allCards.some(
          (c) => !isCardHidden(c.id) && c.hasConcrete && c.subject === state.subjectFilter
        );
        if (!hasConcreteInSubject) {
          state.subjectFilter = '全部';
        }
      }
      applyFilters(true);
    });

    if (dom['quiz-options']) {
      dom['quiz-options'].addEventListener('click', (e) => {
        const btn = e.target.closest('.quiz-option-btn');
        if (!btn) return;
        e.stopPropagation();
        const card = state.filteredCards[state.currentIndex];
        if (!card || !card.interactiveCheck) return;
        const optIdx = Number(btn.dataset.optIndex);
        if (Number.isNaN(optIdx)) return;
        state.selectedQuizOption = optIdx;
        updateQuizFeedback(card, true);
      });
    }

    if (dom['btn-quiz-retry']) {
      dom['btn-quiz-retry'].addEventListener('click', (e) => {
        e.stopPropagation();
        const card = state.filteredCards[state.currentIndex];
        if (!card || !card.interactiveCheck) return;
        state.selectedQuizOption = null;
        updateQuizFeedback(card, false);
      });
    }

    dom['btn-shuffle'].addEventListener('click', () => {
      state.isShuffled = !state.isShuffled;
      applyFilters(true);
      showToast(state.isShuffled ? '已开启乱序抽背' : '已恢复专题顺序');
    });

    dom['btn-reset-filters'].addEventListener('click', () => {
      state.subjectFilter = '全部';
      state.statusFilter = 'all';
      state.searchQuery = '';
      dom['drawer-search'].value = '';
      applyFilters(true);
    });

    if (dom['mode-tab-flow']) {
      dom['mode-tab-flow'].addEventListener('click', () => switchMode('flow'));
    }
    dom['mode-tab-scaffold'].addEventListener('click', () => switchMode('scaffold'));
    dom['mode-tab-trap'].addEventListener('click', () => switchMode('trap'));

    dom['step-track'].addEventListener('click', (e) => {
      const node = e.target.closest('.step-node');
      if (!node) return;
      const targetStep = Number(node.dataset.step);
      state.scaffoldStep = targetStep;
      updateScaffoldVisibility(targetStep > 0);
    });

    // Tap inside scaffold area or tap hint to reveal next step
    dom['scaffold-blocks'].addEventListener('click', (e) => {
      if (e.target.closest('button, pre, code, a')) return;
      if (window.getSelection && window.getSelection().toString().length > 0) return;
      if (state.scaffoldStep < 3) {
        state.scaffoldStep += 1;
        updateScaffoldVisibility(true);
      }
    });

    dom['scaffold-tap-hint'].addEventListener('click', handlePrimaryAction);

    // Tap flip card
    dom['flip-stage'].addEventListener('click', (e) => {
      if (e.target.closest('button, pre, a')) return;
      if (window.getSelection && window.getSelection().toString().length > 0) return;
      state.trapFlipped = !state.trapFlipped;
      updateTrapFlipUI();
    });

    // Copy code button delegation
    dom['card-stage'].addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.copy-code-btn');
      if (!copyBtn) return;
      e.stopPropagation();
      const raw = decodeURIComponent(copyBtn.dataset.copyCode || '');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(raw).then(
          () => showToast('核心代码已复制'),
          () => showToast('复制失败，请长按选择')
        );
      } else {
        showToast('当前环境不支持一键复制');
      }
    });

    if (dom['btn-skip-card']) {
      dom['btn-skip-card'].addEventListener('click', toggleSkipCard);
    }

    // Bottom Dock controls
    dom['btn-primary-action'].addEventListener('click', handlePrimaryAction);
    dom['btn-prev'].addEventListener('click', () => stepNavigate(-1));
    dom['btn-next'].addEventListener('click', () => stepNavigate(1));

    ['unmastered', 'stuck', 'mastered'].forEach((mark) => {
      dom[`btn-mark-${mark}`].addEventListener('click', () => markMastery(mark));
    });

    // Drawer search & jump
    dom['drawer-search'].addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      applyFilters(true);
    });

    dom['drawer-list'].addEventListener('click', (e) => {
      const item = e.target.closest('.drawer-item');
      if (!item) return;
      const idx = Number(item.dataset.jumpIndex);
      if (!Number.isNaN(idx) && idx >= 0 && idx < state.filteredCards.length) {
        state.currentIndex = idx;
        resetCardInteractionState();
        renderCurrentCard();
        renderDrawerList();
        closeDrawer();
      }
    });

    dom['btn-reset-progress'].addEventListener('click', () => {
      if (!window.confirm('确认清空全部本地掌握状态记录吗？')) return;
      state.progress = {};
      saveProgress();
      applyFilters(false);
      showToast('已清空本地学习进度');
    });

    if (dom['btn-restore-hidden']) {
      dom['btn-restore-hidden'].addEventListener('click', restoreAllHiddenCards);
    }

    // Horizontal Swipe Gestures for One-Hand Navigation
    dom['card-stage'].addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        state.touchStartX = t.clientX;
        state.touchStartY = t.clientY;
        state.touchIgnore = Boolean(e.target.closest('pre, .math-block, .code-wrap'));
      },
      { passive: true }
    );

    dom['card-stage'].addEventListener(
      'touchend',
      (e) => {
        if (state.touchIgnore || !e.changedTouches.length) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - state.touchStartX;
        const dy = t.clientY - state.touchStartY;
        if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.45) {
          if (dx < 0) stepNavigate(1);
          else stepNavigate(-1);
        }
      },
      { passive: true }
    );

    // Keyboard shortcuts (Desktop convenience)
    document.addEventListener('keydown', (e) => {
      if (dom['import-modal'] && !dom['import-modal'].hidden) {
        if (e.key === 'Escape') closeImportModal();
        return;
      }
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (dom['drawer'].classList.contains('is-open')) {
        if (e.key === 'Escape') closeDrawer();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handlePrimaryAction();
      } else if (e.key === 'ArrowRight') {
        stepNavigate(1);
      } else if (e.key === 'ArrowLeft') {
        stepNavigate(-1);
      } else if (e.key === '1') {
        markMastery('unmastered');
      } else if (e.key === '2') {
        markMastery('stuck');
      } else if (e.key === '3') {
        markMastery('mastered');
      } else if (e.key === 'm' || e.key === 'M') {
        const card = state.filteredCards[state.currentIndex];
        if (card) {
          const modes = getAvailableModes(card);
          if (modes.length > 1) {
            const cur = modes.indexOf(state.currentMode);
            switchMode(modes[(cur + 1) % modes.length]);
          }
        }
      }
    });

    // Re-render once deferred CDN scripts (KaTeX / Highlight.js) finish loading
    window.addEventListener('load', () => {
      if (state.filteredCards.length) {
        renderCurrentCard();
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // ignore SW registration failure in restricted environments
        });
      });
    }
  }

  function init() {
    cacheDom();
    initTheme();
    loadLocalState();
    bindEvents();
    registerServiceWorker();
    loadAllDecks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
