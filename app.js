// Main interactive logic & state persistence
const STORAGE_KEY = "zhiguang_math_115_2_state_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  // Default: pre-mark original exam mistakes/partial questions as "review"
  const reviewIds = EXAM_QUESTIONS.filter(q => q.examStatus !== "ok").map(q => q.id);
  return {
    masteredIds: [],
    reviewIds
  };
}

let appState = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {}
  updateHeaderStats();
}

function updateHeaderStats() {
  document.getElementById("header-mastered").textContent = `${appState.masteredIds.length} / ${EXAM_QUESTIONS.length}`;
  document.getElementById("header-review").textContent = `${appState.reviewIds.length} 題`;
}

// Navigation tabs
function switchTab(tabId) {
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${tabId}`));
  if (tabId === "concepts") renderLab();
  if (tabId === "mistakes") renderMistakesTab();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// ================= TAB 1: OVERVIEW =================
function renderOverview() {
  const topicBox = document.getElementById("topic-breakdown");
  topicBox.innerHTML = "";
  for (const t of TOPICS) {
    const qs = EXAM_QUESTIONS.filter(q => q.topic === t.id);
    const okCount = qs.filter(q => q.examStatus === "ok").length;
    const partialCount = qs.filter(q => q.examStatus === "partial").length;
    const pct = Math.round(((okCount + partialCount * 0.5) / qs.length) * 100);
    const color = pct >= 70 ? "#0ca678" : pct >= 40 ? "#e67700" : "#e03131";
    const el = document.createElement("div");
    el.innerHTML = `
      <div class="topic-item-head">
        <span>${t.name}</span>
        <span>${okCount}/${qs.length} 題全對（${pct}%）</span>
      </div>
      <div class="topic-bar">
        <div class="topic-bar-fill" style="width:${pct}%; background:${color};"></div>
      </div>
    `;
    topicBox.appendChild(el);
  }

  const matrix = document.getElementById("overview-matrix");
  matrix.innerHTML = "";
  for (const q of EXAM_QUESTIONS) {
    const topicName = TOPICS.find(t => t.id === q.topic)?.name || "";
    const statusText = q.examStatus === "ok" ? "全對" : q.examStatus === "partial" ? "扣分" : "答錯";
    const tile = document.createElement("button");
    tile.className = `matrix-tile ${q.examStatus}`;
    tile.innerHTML = `
      <div class="matrix-top">
        <span>${q.type === "mc" ? "單選" : "計算"} #${q.num}</span>
        <span>${statusText}</span>
      </div>
      <div class="matrix-topic">${topicName}</div>
    `;
    tile.addEventListener("click", () => {
      currentStudyId = q.id;
      studyFilter = "all";
      studyTopic = "all";
      syncStudyFiltersUI();
      renderStudyList();
      renderStudyDetail();
      switchTab("study");
    });
    matrix.appendChild(tile);
  }
}

document.getElementById("btn-go-weakness").addEventListener("click", () => {
  studyFilter = "exam-wrong";
  studyTopic = "all";
  syncStudyFiltersUI();
  const filtered = getFilteredStudyQuestions();
  if (filtered.length) currentStudyId = filtered[0].id;
  renderStudyList();
  renderStudyDetail();
  switchTab("study");
});

document.getElementById("btn-go-lab").addEventListener("click", () => switchTab("concepts"));
document.getElementById("btn-go-generator").addEventListener("click", () => {
  switchTab("quiz");
  startQuiz("dynamic");
});

// ================= TAB 2: INTERACTIVE CONCEPT LAB =================
let currentLabMode = "line";
const labState = {
  line: { a: 2, b: -3, c: 6 },
  relation: { m1: 2, b1: 1, mode: "perp", b2: -2 },
  distance: { a: 4, b: 3, c: -12, px: -5, py: -6 }
};

document.querySelectorAll("[data-lab]").forEach(btn => {
  btn.addEventListener("click", () => {
    currentLabMode = btn.dataset.lab;
    document.querySelectorAll("[data-lab]").forEach(b => b.classList.toggle("active", b.dataset.lab === currentLabMode));
    renderLab();
  });
});

function renderLab() {
  const controls = document.getElementById("lab-controls");
  const readout = document.getElementById("lab-readout");
  const canvas = document.getElementById("lab-canvas");
  const hint = document.getElementById("lab-hint");
  controls.innerHTML = "";

  if (currentLabMode === "line") {
    hint.textContent = "對應原卷第 1、5 題與計算 7、8 題：觀察 a, b, c 如何影響截距、截距式與兩軸三角形面積。";
    const s = labState.line;
    controls.innerHTML = `
      ${sliderRow("lab-a", "x 係數 (a)", -6, 6, 1, s.a)}
      ${sliderRow("lab-b", "y 係數 (b)", -6, 6, 1, s.b)}
      ${sliderRow("lab-c", "常數項 (c)", -12, 12, 1, s.c)}
    `;
    ["lab-a", "lab-b", "lab-c"].forEach(id => {
      document.getElementById(id).addEventListener("input", e => {
        s[id.split("-")[1]] = Number(e.target.value);
        updateLineLabReadout();
      });
    });
    updateLineLabReadout();

    function updateLineLabReadout() {
      const a = s.a === 0 && s.b === 0 ? 1 : s.a;
      const b = s.b;
      const c = s.c;
      const xi = a !== 0 ? (-c / a) : null;
      const yi = b !== 0 ? (-c / b) : null;
      const slope = b !== 0 ? (-a / b).toFixed(2) : "不存在（鉛直線）";
      const area = (xi !== null && yi !== null) ? (0.5 * Math.abs(xi * yi)).toFixed(2) : "無法圍成三角形";
      readout.innerHTML = `
        <p><strong>直線方程式：</strong>${a}x + (${b})y + (${c}) = 0</p>
        <p><strong>斜率 m：</strong>${slope}</p>
        <p><strong>x 截距（令 y=0）：</strong>${xi !== null ? xi.toFixed(2) : "無"}</p>
        <p><strong>y 截距（令 x=0）：</strong>${yi !== null ? yi.toFixed(2) : "無"}</p>
        <p><strong>與兩軸圍成三角形面積：</strong>${area}</p>
      `;
      renderDiagram(canvas, { kind: "line", a, b, c, highlight: ["xint", "yint", "area"] });
    }
  } else if (currentLabMode === "relation") {
    hint.textContent = "對應原卷第 4、6、7、9 題與計算 1 題：平行線斜率相等；垂直線斜率乘積為 −1。";
    const s = labState.relation;
    controls.innerHTML = `
      <div class="control-row">
        <label>幾何關係模式</label>
        <div class="action-row">
          <button class="chip ${s.mode === "parallel" ? "active" : ""}" id="rel-par">平行（m₁ = m₂）</button>
          <button class="chip ${s.mode === "perp" ? "active" : ""}" id="rel-perp">垂直（m₁ · m₂ = −1）</button>
        </div>
      </div>
      ${sliderRow("rel-m1", "L₁ 斜率 m₁", -4, 4, 0.5, s.m1)}
      ${sliderRow("rel-b1", "L₁ y 截距", -5, 5, 1, s.b1)}
      ${sliderRow("rel-b2", "L₂ y 截距", -5, 5, 1, s.b2)}
    `;
    document.getElementById("rel-par").addEventListener("click", () => { s.mode = "parallel"; renderLab(); });
    document.getElementById("rel-perp").addEventListener("click", () => { s.mode = "perp"; renderLab(); });
    ["rel-m1", "rel-b1", "rel-b2"].forEach(id => {
      document.getElementById(id).addEventListener("input", e => {
        s[id.split("-")[1]] = Number(e.target.value);
        updateRelReadout();
      });
    });
    updateRelReadout();

    function updateRelReadout() {
      const m1 = s.m1 === 0 ? 0.5 : s.m1;
      const m2 = s.mode === "parallel" ? m1 : -1 / m1;
      readout.innerHTML = `
        <p><strong>L₁：</strong>y = ${m1}x + (${s.b1})　（斜率 m₁ = ${m1}）</p>
        <p><strong>L₂：</strong>y = ${m2.toFixed(2)}x + (${s.b2})　（斜率 m₂ = ${m2.toFixed(2)}）</p>
        <p><strong>驗證：</strong>${s.mode === "parallel" ? `m₁ = m₂ = ${m1}` : `m₁ · m₂ = (${m1}) × (${m2.toFixed(2)}) = −1`}</p>
      `;
      renderDiagram(canvas, {
        kind: s.mode === "parallel" ? "parallel" : "perp",
        l1: { a: m1, b: -1, c: s.b1 },
        l2: { a: m2, b: -1, c: s.b2 }
      });
    }
  } else if (currentLabMode === "distance") {
    hint.textContent = "對應原卷第 8 題與計算 6 題：紅色虛線即點 P 到直線 L 的最短垂直距離。";
    const s = labState.distance;
    controls.innerHTML = `
      ${sliderRow("dist-px", "點 P 的 x₀ 坐標", -7, 7, 1, s.px)}
      ${sliderRow("dist-py", "點 P 的 y₀ 坐標", -7, 7, 1, s.py)}
      ${sliderRow("dist-c", "直線 4x + 3y + c = 0 的 c", -15, 15, 1, s.c)}
    `;
    ["dist-px", "dist-py", "dist-c"].forEach(id => {
      document.getElementById(id).addEventListener("input", e => {
        s[id.split("-")[1]] = Number(e.target.value);
        updateDistReadout();
      });
    });
    updateDistReadout();

    function updateDistReadout() {
      const num = Math.abs(4 * s.px + 3 * s.py + s.c);
      const den = 5;
      readout.innerHTML = `
        <p><strong>直線 L：</strong>4x + 3y + (${s.c}) = 0</p>
        <p><strong>點 P：</strong>(${s.px}, ${s.py})</p>
        <p><strong>距離計算：</strong>d = ${frac(`|4(${s.px}) + 3(${s.py}) + (${s.c})|`, sqrt("4² + 3²"))} = ${frac(num, den)} = <strong>${(num / den).toFixed(2)}</strong></p>
      `;
      renderDiagram(canvas, { kind: "distance", a: 4, b: 3, c: s.c, p: { x: s.px, y: s.py, label: `P(${s.px},${s.py})` } });
    }
  }
}

function sliderRow(id, label, min, max, step, val) {
  return `
    <div class="control-row">
      <label for="${id}"><span>${label}</span><span>${val}</span></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"
        oninput="this.previousElementSibling.lastElementChild.textContent=this.value" />
    </div>
  `;
}

function renderFormulaCards() {
  const box = document.getElementById("formula-cards");
  box.innerHTML = FORMULAS.map(f => `
    <div class="formula-card">
      <h4>${f.title}</h4>
      <div class="formula-box">${f.formula}</div>
      <div class="trap-note">${f.trap}</div>
    </div>
  `).join("");
}

// ================= TAB 3: STEP-BY-STEP STUDY =================
let studyFilter = "all";
let studyTopic = "all";
let currentStudyId = EXAM_QUESTIONS[0].id;
let revealedHints = 0;
let showFullSolution = false;

function initStudyFilters() {
  const sel = document.getElementById("topic-select");
  for (const t of TOPICS) {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name;
    sel.appendChild(opt);
  }
  sel.addEventListener("change", e => {
    studyTopic = e.target.value;
    const list = getFilteredStudyQuestions();
    if (list.length && !list.some(q => q.id === currentStudyId)) currentStudyId = list[0].id;
    renderStudyList();
    renderStudyDetail();
  });

  document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      studyFilter = btn.dataset.filter;
      syncStudyFiltersUI();
      const list = getFilteredStudyQuestions();
      if (list.length && !list.some(q => q.id === currentStudyId)) currentStudyId = list[0].id;
      renderStudyList();
      renderStudyDetail();
    });
  });
}

function syncStudyFiltersUI() {
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b.dataset.filter === studyFilter));
  document.getElementById("topic-select").value = studyTopic;
}

function getFilteredStudyQuestions() {
  return EXAM_QUESTIONS.filter(q => {
    if (studyFilter === "mc" && q.type !== "mc") return false;
    if (studyFilter === "calc" && q.type !== "calc") return false;
    if (studyFilter === "exam-wrong" && q.examStatus === "ok") return false;
    if (studyTopic !== "all" && q.topic !== studyTopic) return false;
    return true;
  });
}

function renderStudyList() {
  const listEl = document.getElementById("study-list");
  const filtered = getFilteredStudyQuestions();
  if (!filtered.length) {
    listEl.innerHTML = `<p class="subtitle">沒有符合篩選條件的題目。</p>`;
    return;
  }
  listEl.innerHTML = "";
  for (const q of filtered) {
    const isMastered = appState.masteredIds.includes(q.id);
    const isReview = appState.reviewIds.includes(q.id);
    const statusBadge = isMastered
      ? `<span class="badge badge-ok">已熟練</span>`
      : isReview
        ? `<span class="badge badge-warn">待複習</span>`
        : "";
    const item = document.createElement("button");
    item.className = `study-item ${q.id === currentStudyId ? "active" : ""}`;
    item.innerHTML = `
      <div class="study-item-title">
        <span>${q.type === "mc" ? "單選" : "計算"} 第 ${q.num} 題</span>
        ${statusBadge}
      </div>
      <div class="study-item-sub">${TOPICS.find(t => t.id === q.topic)?.name}</div>
    `;
    item.addEventListener("click", () => {
      currentStudyId = q.id;
      revealedHints = 0;
      showFullSolution = false;
      renderStudyList();
      renderStudyDetail();
    });
    listEl.appendChild(item);
  }
}

function renderStudyDetail() {
  const detail = document.getElementById("study-detail");
  const q = EXAM_QUESTIONS.find(item => item.id === currentStudyId) || EXAM_QUESTIONS[0];
  const topicName = TOPICS.find(t => t.id === q.topic)?.name || "";
  const isMastered = appState.masteredIds.includes(q.id);
  const isReview = appState.reviewIds.includes(q.id);

  let optionsHtml = "";
  if (q.type === "mc") {
    optionsHtml = `<div class="mc-options">${q.options.map((opt, i) => `
      <div class="mc-opt ${showFullSolution && i === q.answerIndex ? "correct" : ""}">${opt}</div>
    `).join("")}</div>`;
  }

  let hintsHtml = "";
  if (revealedHints > 0) {
    hintsHtml = `
      <div class="hint-box">
        <strong>💡 循序提示</strong>
        ${q.hints.slice(0, revealedHints).map((h, idx) => `<div class="step-item">提示 ${idx + 1}：${h}</div>`).join("")}
      </div>
    `;
  }

  let solHtml = "";
  if (showFullSolution) {
    const ansLabel = q.type === "mc" ? q.options[q.answerIndex] : q.answerDisplay;
    solHtml = `
      <div class="solution-box">
        <strong>✅ 正確解答：${ansLabel}</strong>
        ${q.steps.map((s, idx) => `<div class="step-item">步驟 ${idx + 1}：${s}</div>`).join("")}
      </div>
      <div class="diagnosis-box">
        <strong>📝 原卷診斷提醒：</strong>${q.examNote}
      </div>
    `;
  }

  detail.innerHTML = `
    <div class="card-header">
      <div>
        <span class="badge badge-info">${q.part} 第 ${q.num} 題（${q.points} 分）</span>
        <span class="badge">${topicName}</span>
      </div>
      <div class="action-row">
        <button class="btn btn-sm ${isMastered ? "btn-accent" : "btn-outline"}" id="btn-mark-mastered">
          ${isMastered ? "✓ 已熟練" : "標記已熟練"}
        </button>
        <button class="btn btn-sm ${isReview ? "btn-warn" : "btn-outline"}" id="btn-mark-review">
          ${isReview ? "★ 已在複習本" : "加入複習本"}
        </button>
      </div>
    </div>

    <div class="q-stem">${q.stem}</div>
    ${optionsHtml}
    ${q.diagram ? `<div class="q-figure-box"><canvas id="study-canvas" width="460" height="320"></canvas></div>` : ""}

    <div class="action-row" style="margin-top:14px;">
      ${revealedHints < q.hints.length ? `<button class="btn btn-outline" id="btn-next-hint">💡 看提示（${revealedHints}/${q.hints.length}）</button>` : ""}
      <button class="btn btn-primary" id="btn-toggle-sol">${showFullSolution ? "隱藏詳解" : "顯示完整詳解與原卷診斷"}</button>
    </div>

    ${hintsHtml}
    ${solHtml}
  `;

  if (q.diagram) {
    renderDiagram(document.getElementById("study-canvas"), q.diagram);
  }

  document.getElementById("btn-mark-mastered").addEventListener("click", () => {
    toggleQuestionStatus(q.id, "mastered");
  });
  document.getElementById("btn-mark-review").addEventListener("click", () => {
    toggleQuestionStatus(q.id, "review");
  });
  const hintBtn = document.getElementById("btn-next-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      revealedHints++;
      renderStudyDetail();
    });
  }
  document.getElementById("btn-toggle-sol").addEventListener("click", () => {
    showFullSolution = !showFullSolution;
    renderStudyDetail();
  });
}

function toggleQuestionStatus(id, target) {
  if (target === "mastered") {
    if (appState.masteredIds.includes(id)) {
      appState.masteredIds = appState.masteredIds.filter(x => x !== id);
    } else {
      appState.masteredIds.push(id);
      appState.reviewIds = appState.reviewIds.filter(x => x !== id);
    }
  } else {
    if (appState.reviewIds.includes(id)) {
      appState.reviewIds = appState.reviewIds.filter(x => x !== id);
    } else {
      appState.reviewIds.push(id);
      appState.masteredIds = appState.masteredIds.filter(x => x !== id);
    }
  }
  saveState();
  renderStudyList();
  renderStudyDetail();
}

// ================= TAB 4: QUIZ & GENERATOR =================
let activeQuiz = null;

document.querySelectorAll("[data-quiz-mode]").forEach(card => {
  const mode = card.dataset.quizMode;
  const btn = card.querySelector("button");
  btn.addEventListener("click", () => startQuiz(mode));
});

document.getElementById("btn-quit-quiz").addEventListener("click", () => {
  document.getElementById("quiz-setup").classList.remove("hidden");
  document.getElementById("quiz-runner").classList.add("hidden");
  document.getElementById("quiz-summary").classList.add("hidden");
});

function startQuiz(mode, customList = null) {
  let questions = [];
  let label = "";
  if (customList) {
    questions = customList;
    label = "錯題複習本重測";
  } else if (mode === "exam-wrong") {
    questions = EXAM_QUESTIONS.filter(q => q.examStatus !== "ok");
    label = "原卷錯題重點特訓";
  } else if (mode === "full") {
    questions = [...EXAM_QUESTIONS];
    label = "全卷 20 題模擬測驗";
  } else if (mode === "dynamic") {
    const cnt = Number(document.getElementById("dynamic-count").value || 8);
    questions = generateDynamicQuiz(cnt);
    label = "AI 動態變式題特訓";
  }

  activeQuiz = {
    mode,
    label,
    questions,
    index: 0,
    results: []
  };

  document.getElementById("quiz-setup").classList.add("hidden");
  document.getElementById("quiz-summary").classList.add("hidden");
  document.getElementById("quiz-runner").classList.remove("hidden");
  document.getElementById("quiz-mode-label").textContent = label;
  renderQuizQuestion();
}

function normalizeMathStr(s) {
  return String(s || "")
    .trim()
    .replace(/\s+/g, "")
    .replace(/−|–|－/g, "-")
    .replace(/＋/g, "+")
    .replace(/＝/g, "=")
    .replace(/／/g, "/");
}

// Algebraic linear equation checker: accepts 2x+3y-12=0, 2x+3y=12, y=-2/3x+4, etc.
function parseLinearTerm(expr) {
  // Parse ax + by + c
  let s = normalizeMathStr(expr).replace(/([+-])/g, " $1").trim();
  let a = 0, b = 0, c = 0;
  for (const tok of s.split(/\s+/)) {
    if (!tok) continue;
    if (tok.endsWith("x")) {
      const coef = tok.slice(0, -1);
      a += parseCoeff(coef);
    } else if (tok.endsWith("y")) {
      const coef = tok.slice(0, -1);
      b += parseCoeff(coef);
    } else {
      c += parseNum(tok);
    }
  }
  return { a, b, c };
}

function parseCoeff(c) {
  if (c === "" || c === "+") return 1;
  if (c === "-") return -1;
  return parseNum(c);
}

function parseNum(str) {
  if (str.includes("/")) {
    const [n, d] = str.split("/");
    return Number(n) / Number(d);
  }
  return Number(str);
}

function checkLinearEquation(userStr, target) {
  const norm = normalizeMathStr(userStr);
  if (!norm.includes("=")) return false;
  const [lhs, rhs] = norm.split("=");
  const L = parseLinearTerm(lhs);
  const R = parseLinearTerm(rhs);
  const a = L.a - R.a, b = L.b - R.b, c = L.c - R.c;
  if ([a, b, c].some(v => Number.isNaN(v)) || (Math.abs(a) < 1e-6 && Math.abs(b) < 1e-6)) return false;
  // Compare cross products (a1*b2 == a2*b1, etc.)
  const eq1 = Math.abs(a * target.b - b * target.a) < 1e-5;
  const eq2 = Math.abs(a * target.c - c * target.a) < 1e-5;
  const eq3 = Math.abs(b * target.c - c * target.b) < 1e-5;
  return eq1 && eq2 && eq3;
}

function checkCalcAnswer(q, inputs) {
  if (q.answerType === "number") {
    const u = normalizeMathStr(inputs[0]).replace(/^[a-zA-Z]=/, "");
    const target = q.answerNumeric !== undefined ? q.answerNumeric : parseNum(q.answerValue);
    let val = NaN;
    if (u.includes("sqrt(")) {
      const m1 = u.match(/^(-?\d*)sqrt\((\d+)\)\/(\d+)$/);
      const m2 = u.match(/^(-?\d+)\/sqrt\((\d+)\)$/);
      if (m1) {
        const k = m1[1] === "" ? 1 : m1[1] === "-" ? -1 : Number(m1[1]);
        val = (k * Math.sqrt(Number(m1[2]))) / Number(m1[3]);
      } else if (m2) {
        val = Number(m2[1]) / Math.sqrt(Number(m2[2]));
      }
    } else {
      val = parseNum(u);
    }
    return !Number.isNaN(val) && Math.abs(val - target) < 1e-4;
  }
  if (q.answerType === "line") {
    return checkLinearEquation(inputs[0], q.answerLine);
  }
  if (q.answerType === "intercept") {
    return Number(normalizeMathStr(inputs[0])) === q.answerValue.a &&
           Number(normalizeMathStr(inputs[1])) === q.answerValue.b;
  }
  if (q.answerType === "triple") {
    return inputs.every((v, idx) => Math.abs(parseNum(normalizeMathStr(v)) - Number(q.answerValue[idx])) < 1e-4);
  }
  if (q.answerType === "system") {
    return inputs[0].includes(q.answerValue[0]) && inputs[1].includes(q.answerValue[1]);
  }
  return false;
}

function renderQuizQuestion() {
  const { questions, index } = activeQuiz;
  const q = questions[index];
  document.getElementById("quiz-progress-text").textContent = `第 ${index + 1} / ${questions.length} 題`;
  document.getElementById("quiz-progress-fill").style.width = `${((index + 1) / questions.length) * 100}%`;

  const area = document.getElementById("quiz-question-area");
  let inputHtml = "";

  if (q.type === "mc") {
    inputHtml = `
      <div class="mc-options">
        ${q.options.map((opt, i) => `<button class="quiz-choice-btn" data-choice="${i}">${opt}</button>`).join("")}
      </div>
    `;
  } else if (q.answerType === "intercept") {
    inputHtml = `
      <div class="calc-input-row">
        <label>x 截距 a = <input class="text-input" id="calc-in-0" placeholder="例如：-7" /></label>
        <label>y 截距 b = <input class="text-input" id="calc-in-1" placeholder="例如：3" /></label>
        <button class="btn btn-primary" id="btn-submit-calc">送出檢核</button>
      </div>
    `;
  } else if (q.answerType === "triple") {
    inputHtml = `
      <div class="calc-input-row">
        <label>(1) x 截距 <input class="text-input" style="min-width:110px" id="calc-in-0" /></label>
        <label>(2) y 截距 <input class="text-input" style="min-width:110px" id="calc-in-1" /></label>
        <label>(3) 面積 <input class="text-input" style="min-width:110px" id="calc-in-2" /></label>
        <button class="btn btn-primary" id="btn-submit-calc">送出檢核</button>
      </div>
    `;
  } else if (q.answerType === "system") {
    const opts = ["相容方程組", "相依方程組", "矛盾方程組"];
    inputHtml = `
      <div class="calc-input-row">
        <label>(1) <select class="select-input" id="calc-in-0">${opts.map(o => `<option value="${o}">${o}</option>`).join("")}</select></label>
        <label>(2) <select class="select-input" id="calc-in-1">${opts.map(o => `<option value="${o}">${o}</option>`).join("")}</select></label>
        <button class="btn btn-primary" id="btn-submit-calc">送出檢核</button>
      </div>
    `;
  } else {
    const placeholder = q.answerType === "line" ? "例如：2x+3y-12=0 或 2x+3y=12" : "輸入數值（分數用 /，根號可用 9sqrt(5)/5）";
    inputHtml = `
      <div class="calc-input-row">
        <input class="text-input" id="calc-in-0" placeholder="${placeholder}" />
        <button class="btn btn-primary" id="btn-submit-calc">送出檢核</button>
      </div>
    `;
  }

  area.innerHTML = `
    <div class="q-stem">${q.stem}</div>
    ${q.diagram ? `<div class="q-figure-box"><canvas id="quiz-canvas" width="440" height="300"></canvas></div>` : ""}
    ${inputHtml}
    <div id="quiz-feedback"></div>
  `;

  if (q.diagram) renderDiagram(document.getElementById("quiz-canvas"), q.diagram);

  if (q.type === "mc") {
    area.querySelectorAll("[data-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.choice);
        const correct = chosen === q.answerIndex;
        area.querySelectorAll("[data-choice]").forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answerIndex) b.classList.add("right");
          else if (idx === chosen && !correct) b.classList.add("wrong");
        });
        recordQuizResult(q, correct);
        showQuizFeedback(q, correct);
      });
    });
  } else {
    document.getElementById("btn-submit-calc").addEventListener("click", () => {
      const inputs = [];
      for (let i = 0; i < 3; i++) {
        const el = document.getElementById(`calc-in-${i}`);
        if (el) inputs.push(el.value);
      }
      const correct = checkCalcAnswer(q, inputs);
      document.getElementById("btn-submit-calc").disabled = true;
      recordQuizResult(q, correct);
      showQuizFeedback(q, correct);
    });
  }
}

function recordQuizResult(q, correct) {
  activeQuiz.results.push({ q, correct });
  // Only persist status for the 20 exam questions
  if (EXAM_QUESTIONS.some(eq => eq.id === q.id)) {
    if (correct) {
      if (!appState.masteredIds.includes(q.id)) appState.masteredIds.push(q.id);
      appState.reviewIds = appState.reviewIds.filter(id => id !== q.id);
    } else {
      if (!appState.reviewIds.includes(q.id)) appState.reviewIds.push(q.id);
      appState.masteredIds = appState.masteredIds.filter(id => id !== q.id);
    }
    saveState();
  }
}

function showQuizFeedback(q, correct) {
  const fb = document.getElementById("quiz-feedback");
  const isLast = activeQuiz.index >= activeQuiz.questions.length - 1;
  fb.innerHTML = `
    <div class="${correct ? "solution-box" : "diagnosis-box"}">
      <strong>${correct ? "🎉 答對了！" : `❌ 再留意一下！正解為：${q.type === "mc" ? q.options[q.answerIndex] : q.answerDisplay}`}</strong>
      ${q.steps.map((s, idx) => `<div class="step-item">步驟 ${idx + 1}：${s}</div>`).join("")}
    </div>
    <div class="action-row" style="margin-top:12px;">
      <button class="btn btn-primary" id="btn-quiz-next">${isLast ? "查看測驗結果總結" : "下一題 →"}</button>
    </div>
  `;
  document.getElementById("btn-quiz-next").addEventListener("click", () => {
    if (isLast) showQuizSummary();
    else {
      activeQuiz.index++;
      renderQuizQuestion();
    }
  });
}

function showQuizSummary() {
  document.getElementById("quiz-runner").classList.add("hidden");
  const sum = document.getElementById("quiz-summary");
  sum.classList.remove("hidden");

  const total = activeQuiz.results.length;
  const correctCnt = activeQuiz.results.filter(r => r.correct).length;
  const pct = Math.round((correctCnt / total) * 100);

  sum.innerHTML = `
    <div class="card-header">
      <h2>${activeQuiz.label}｜結算報告</h2>
      <span class="badge ${pct >= 80 ? "badge-ok" : "badge-warn"}">正確率 ${pct}%</span>
    </div>
    <p style="font-size:1.1rem;">本次共作答 <strong>${total}</strong> 題，答對 <strong>${correctCnt}</strong> 題。</p>
    <div class="topic-list" style="margin:14px 0;">
      ${activeQuiz.results.map((r, i) => `
        <div class="mc-opt ${r.correct ? "correct" : "student-wrong"}">
          <span>${r.correct ? "✅" : "❌"} 第 ${i + 1} 題（${TOPICS.find(t => t.id === r.q.topic)?.name}）</span>
        </div>
      `).join("")}
    </div>
    <div class="action-row">
      <button class="btn btn-primary" id="btn-retry-quiz">再測一次</button>
      <button class="btn btn-outline" id="btn-back-quiz">返回測驗大廳</button>
    </div>
  `;
  document.getElementById("btn-retry-quiz").addEventListener("click", () => startQuiz(activeQuiz.mode));
  document.getElementById("btn-back-quiz").addEventListener("click", () => {
    sum.classList.add("hidden");
    document.getElementById("quiz-setup").classList.remove("hidden");
  });
}

// ================= TAB 5: MISTAKES NOTEBOOK =================
function renderMistakesTab() {
  const box = document.getElementById("mistakes-container");
  const reviewQs = EXAM_QUESTIONS.filter(q => appState.reviewIds.includes(q.id));
  if (!reviewQs.length) {
    box.innerHTML = `<div class="solution-box">🎉 太棒了！目前錯題複習本已清空，所有考題都已掌握！</div>`;
    return;
  }
  box.innerHTML = reviewQs.map(q => `
    <div class="card" style="margin-bottom:12px; background:var(--surface-alt);">
      <div class="card-header" style="margin-bottom:8px;">
        <strong>${q.part} 第 ${q.num} 題｜${TOPICS.find(t => t.id === q.topic)?.name}</strong>
        <button class="btn btn-sm btn-outline" data-goto="${q.id}">前往逐題精講</button>
      </div>
      <div>${q.stem}</div>
      <p class="subtitle" style="margin-top:6px;">📌 提醒：${q.examNote}</p>
    </div>
  `).join("");

  box.querySelectorAll("[data-goto]").forEach(btn => {
    btn.addEventListener("click", () => {
      currentStudyId = btn.dataset.goto;
      studyFilter = "all";
      studyTopic = "all";
      syncStudyFiltersUI();
      renderStudyList();
      renderStudyDetail();
      switchTab("study");
    });
  });
}

document.getElementById("btn-practice-mistakes").addEventListener("click", () => {
  const reviewQs = EXAM_QUESTIONS.filter(q => appState.reviewIds.includes(q.id));
  if (!reviewQs.length) return;
  switchTab("quiz");
  startQuiz("custom", reviewQs);
});

document.getElementById("btn-reset-progress").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  appState = loadState();
  saveState();
  renderMistakesTab();
  renderStudyList();
  renderStudyDetail();
});

// Initialize on load
window.addEventListener("DOMContentLoaded", () => {
  updateHeaderStats();
  renderOverview();
  renderFormulaCards();
  initStudyFilters();
  renderStudyList();
  renderStudyDetail();
});
