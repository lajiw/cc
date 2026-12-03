// Helper HTML formatters for crisp offline math rendering
function frac(num, den) {
  return `<span class="frac"><span>${num}</span><span>${den}</span></span>`;
}
function sqrt(inner) {
  return `<span class="sqrt">√<span class="sqrt-rad">${inner}</span></span>`;
}
function sysEq(line1, line2) {
  return `<span class="sys-eq"><span class="sys-brace">{</span><span class="sys-lines"><span>${line1}</span><span>${line2}</span></span></span>`;
}
function seg(name) {
  return `<span class="ol-seg">${name}</span>`;
}

const TOPICS = [
  { id: "intercept", name: "截距、截距式與面積" },
  { id: "slope", name: "斜率與三點共線" },
  { id: "line-eq", name: "直線方程式（點斜／斜截／中線）" },
  { id: "parallel-perp", name: "兩直線平行與垂直" },
  { id: "distance", name: "點到直線／平行線距離" },
  { id: "system", name: "二元一次聯立方程組判別" }
];

const FORMULAS = [
  {
    title: "1. 截距與截距式",
    formula: `設直線與 x 軸交於 (a, 0)、y 軸交於 (0, b)：<br>x 截距 = a，y 截距 = b<br>截距式：${frac("x", "a")} + ${frac("y", "b")} = 1（a, b ≠ 0）`,
    trap: "陷阱提醒：求 x 截距要「令 y = 0」，求 y 截距要「令 x = 0」，千萬別搞反，也別漏掉負號！（原卷單選1、計算8曾失分）"
  },
  {
    title: "2. 兩點斜率與三點共線",
    formula: `過 A(x₁, y₁)、B(x₂, y₂) 之斜率：<br>m = ${frac("y₂ − y₁", "x₂ − x₁")}（x₁ ≠ x₂）<br>三點共線（無法圍成三角形）⇔ m<sub>AB</sub> = m<sub>BC</sub>`,
    trap: "陷阱提醒：分子與分母的順序必須一致，且減負數時記得負負得正（例如 1 − (−2) = 3）。"
  },
  {
    title: "3. 直線方程式三大求法",
    formula: `① 點斜式：y − y₁ = m(x − x₁)<br>② 斜截式：y = mx + b（m 為斜率，b 為 y 截距）<br>③ 一般式 ax + by + c = 0 的斜率 m = −${frac("a", "b")}`,
    trap: "陷阱提醒：交叉相乘展開時，括號內每一項都要乘到，移項時正負號必須變號！（原卷單選2、計算10曾出錯）"
  },
  {
    title: "4. 兩直線平行與垂直",
    formula: `設 L₁, L₂ 斜率為 m₁, m₂：<br>① 平行（L₁ ∥ L₂）：m₁ = m₂（或設平行線 ax + by + k = 0）<br>② 垂直（L₁ ⊥ L₂）：m₁ · m₂ = −1（一般式：a₁a₂ + b₁b₂ = 0）`,
    trap: "陷阱提醒：垂直條件是「乘積為 −1」或「法向量內積為 0」，不是相等也不是乘積為 1！"
  },
  {
    title: "5. 距離公式（點到線 & 平行線）",
    formula: `① 點 P(x₀, y₀) 到 ax + by + c = 0：<br>d = ${frac("|ax₀ + by₀ + c|", sqrt("a² + b²"))}<br>② 平行線 ax + by + c₁ = 0 與 ax + by + c₂ = 0：<br>d = ${frac("|c₁ − c₂|", sqrt("a² + b²"))}`,
    trap: "陷阱提醒：使用平行線距離公式前，兩條直線的 x、y 係數必須先化為完全相同，而且常數項 c₁、c₂ 要同時在等號同側！"
  },
  {
    title: "6. 聯立方程組解的判別",
    formula: `對 ${sysEq("a₁x + b₁y + c₁ = 0", "a₂x + b₂y + c₂ = 0")}：<br>① ${frac("a₁", "a₂")} ≠ ${frac("b₁", "b₂")} ⇒ 相容（恰一解，兩線相交）<br>② ${frac("a₁", "a₂")} = ${frac("b₁", "b₂")} = ${frac("c₁", "c₂")} ⇒ 相依（無限多解，重合）<br>③ ${frac("a₁", "a₂")} = ${frac("b₁", "b₂")} ≠ ${frac("c₁", "c₂")} ⇒ 矛盾（無解，平行）`,
    trap: "陷阱提醒：比值比較時，兩條式子的常數項必須都在等號同一邊（同在左邊或同在右邊）！"
  }
];

const EXAM_QUESTIONS = [
  // 一、單選題 (1-10)
  {
    id: "mc-1",
    part: "一、單選題",
    num: 1,
    points: 4,
    type: "mc",
    topic: "intercept",
    examStatus: "wrong",
    examNote: "原卷選 (B) 2（誤算成 x 截距），正解為 (C) 5。",
    stem: "直線 5x + 2y = 10 在 y 軸上的截距（y 截距）為：",
    options: ["(A) −5", "(B) 2", "(C) 5", "(D) −2"],
    answerIndex: 2,
    hints: [
      "「y 截距」是直線與 y 軸交點的 y 坐標，y 軸上的點有什麼共同特徵？",
      "y 軸上所有點的 x 坐標都等於 0，將 x = 0 代入 5x + 2y = 10 試試看。"
    ],
    steps: [
      "求 y 截距時，令 x = 0 代入直線方程式。",
      "5(0) + 2y = 10 ⇒ 2y = 10 ⇒ y = 5。",
      "因此 y 截距為 5，故選 (C)。"
    ],
    diagram: { kind: "line", a: 5, b: 2, c: -10, highlight: ["yint"] }
  },
  {
    id: "mc-2",
    part: "一、單選題",
    num: 2,
    points: 4,
    type: "mc",
    topic: "line-eq",
    examStatus: "wrong",
    examNote: "原卷選 (D)，正解為 (A)。注意點斜式代入與移項正負號。",
    stem: "已知直線 L 通過 (1, −6)，且斜率為 −3，則 L 的方程式為何？",
    options: ["(A) 3x + y + 3 = 0", "(B) 6x − y − 3 = 0", "(C) 3x − y − 9 = 0", "(D) x − 6y + 3 = 0"],
    answerIndex: 0,
    hints: [
      "已知一點 (x₁, y₁) 與斜率 m，可直接套用點斜式：y − y₁ = m(x − x₁)。",
      "代入 (x₁, y₁) = (1, −6) 與 m = −3，注意 y − (−6) = y + 6。"
    ],
    steps: [
      "套用點斜式：y − (−6) = −3(x − 1)。",
      "化簡得：y + 6 = −3x + 3。",
      "將右側全部移項至左側：3x + y + 6 − 3 = 0 ⇒ 3x + y + 3 = 0，故選 (A)。"
    ],
    diagram: { kind: "line", a: 3, b: 1, c: 3, points: [{ x: 1, y: -6, label: "(1,-6)" }] }
  },
  {
    id: "mc-3",
    part: "一、單選題",
    num: 3,
    points: 4,
    type: "mc",
    topic: "slope",
    examStatus: "wrong",
    examNote: "原卷選 (B) 11，正解為 (A) −11（解方程式時正負號出錯）。",
    stem: "設直線 L 通過 A(5, a)、B(1 − a, 3) 兩點，且斜率為 2，則 a =",
    options: ["(A) −11", "(B) 11", "(C) −5", "(D) 5"],
    answerIndex: 0,
    hints: [
      "利用兩點斜率公式：m = (y₂ − y₁) / (x₂ − x₁)。",
      "列出 (3 − a) / ((1 − a) − 5) = 2，再交叉相乘求解 a。"
    ],
    steps: [
      `由斜率公式：m = ${frac("3 − a", "(1 − a) − 5")} = ${frac("3 − a", "−4 − a")} = 2。`,
      "兩邊同乘 (−4 − a)：3 − a = 2(−4 − a) = −8 − 2a。",
      "移項：2a − a = −8 − 3 ⇒ a = −11，故選 (A)。"
    ],
    diagram: { kind: "line", a: 2, b: -1, c: -21, points: [{ x: 5, y: -11, label: "A(5,-11)" }, { x: 12, y: 3, label: "B(12,3)" }] }
  },
  {
    id: "mc-4",
    part: "一、單選題",
    num: 4,
    points: 4,
    type: "mc",
    topic: "parallel-perp",
    examStatus: "wrong",
    examNote: "原卷選 (A) 4x+y+2=0，正解為 (D) 4x−y−2=0。平行線的 x、y 係數比例相同，正負號不能變！",
    stem: "試求過點 P(0, −2)，且與 4x − y + 1 = 0 平行的直線方程式為何？",
    options: ["(A) 4x + y + 2 = 0", "(B) x + 4y + 8 = 0", "(C) x − 4y − 8 = 0", "(D) 4x − y − 2 = 0"],
    answerIndex: 3,
    hints: [
      "與 ax + by + c = 0 平行的直線，可以直接設為 ax + by + k = 0。",
      "設直線為 4x − y + k = 0，將 P(0, −2) 代入求出 k。"
    ],
    steps: [
      "因與 4x − y + 1 = 0 平行，設所求直線為 4x − y + k = 0。",
      "代入點 P(0, −2)：4(0) − (−2) + k = 0 ⇒ 2 + k = 0 ⇒ k = −2。",
      "故直線方程式為 4x − y − 2 = 0，選 (D)。"
    ],
    diagram: { kind: "parallel", l1: { a: 4, b: -1, c: 1 }, l2: { a: 4, b: -1, c: -2 }, points: [{ x: 0, y: -2, label: "P(0,-2)" }] }
  },
  {
    id: "mc-5",
    part: "一、單選題",
    num: 5,
    points: 4,
    type: "mc",
    topic: "intercept",
    examStatus: "wrong",
    examNote: "原卷選 (B) y截距為3，正解為 (C)。從圖上明顯看出過 (0, −3)，y 截距是 −3 不是 3。",
    stem: "已知坐標平面上有一直線 L，如圖所示（通過 (3, 0) 與 (0, −3)），則下列敘述何者正確？",
    options: ["(A) x 截距為 −3", "(B) y 截距為 3", "(C) L 的斜率為 1", "(D) L 的方程式為 y = x + 3"],
    answerIndex: 2,
    hints: [
      "從圖中讀出兩個交點：(3, 0) 代表 x 截距為 3；(0, −3) 代表 y 截距為 −3。",
      "用兩點 (3, 0) 與 (0, −3) 算出斜率 m。"
    ],
    steps: [
      "由圖知直線過 (3, 0) 與 (0, −3)，故 x 截距為 3（A 錯），y 截距為 −3（B 錯）。",
      `斜率 m = ${frac("0 − (−3)", "3 − 0")} = ${frac("3", "3")} = 1（C 正確）。`,
      "由斜截式得方程式 y = x − 3（D 錯）。故選 (C)。"
    ],
    diagram: { kind: "line", a: 1, b: -1, c: -3, points: [{ x: 3, y: 0, label: "(3,0)" }, { x: 0, y: -3, label: "(0,-3)" }] }
  },
  {
    id: "mc-6",
    part: "一、單選題",
    num: 6,
    points: 4,
    type: "mc",
    topic: "parallel-perp",
    examStatus: "wrong",
    examNote: "原卷選 (B) −6，正解為 (A) 6。忘記一般式垂直公式 a₁a₂ + b₁b₂ = 0，或 m₁·m₂ = −1 負號搞反。",
    stem: "L₁：ax + 8y − b = 0 與 L₂：4x − 3y + 5 = 0 垂直，則 a =",
    options: ["(A) 6", "(B) −6", "(C) 3", "(D) −3"],
    answerIndex: 0,
    hints: [
      "兩直線垂直的條件：斜率乘積 m₁ · m₂ = −1，或一般式法向量內積 a₁a₂ + b₁b₂ = 0。",
      "套用 a₁a₂ + b₁b₂ = 0：a(4) + 8(−3) = 0。"
    ],
    steps: [
      `方法一（斜率法）：m₁ = −${frac("a", "8")}，m₂ = −${frac("4", "−3")} = ${frac("4", "3")}。`,
      `因兩線垂直，(−${frac("a", "8")}) · (${frac("4", "3")}) = −1 ⇒ −${frac("a", "6")} = −1 ⇒ a = 6。`,
      "方法二（速解）：4a + 8×(−3) = 0 ⇒ 4a = 24 ⇒ a = 6，故選 (A)。"
    ],
    diagram: { kind: "perp", l1: { a: 6, b: 8, c: -16 }, l2: { a: 4, b: -3, c: 5 } }
  },
  {
    id: "mc-7",
    part: "一、單選題",
    num: 7,
    points: 4,
    type: "mc",
    topic: "parallel-perp",
    examStatus: "wrong",
    examNote: "原卷選 (C) 3，正解為 (D) −1。",
    stem: "若 A(1, −2)、B(7, 1)、C(k, 2) 為 △ABC 的三頂點，且 ∠A = 90°，則 k 之值為何？",
    options: [`(A) ${frac("15", "2")}`, `(B) ${frac("13", "2")}`, "(C) 3", "(D) −1"],
    answerIndex: 3,
    hints: [
      "∠A = 90° 代表兩條鄰邊 AB 與 AC 互相垂直！",
      "分別算出斜率 m_AB 與 m_AC，令 m_AB · m_AC = −1 即可解出 k。"
    ],
    steps: [
      `∠A = 90° ⇔ ${seg("AB")} ⊥ ${seg("AC")}。`,
      `m<sub>AB</sub> = ${frac("1 − (−2)", "7 − 1")} = ${frac("3", "6")} = ${frac("1", "2")}；m<sub>AC</sub> = ${frac("2 − (−2)", "k − 1")} = ${frac("4", "k − 1")}。`,
      `由垂直條件：${frac("1", "2")} · ${frac("4", "k − 1")} = −1 ⇒ ${frac("2", "k − 1")} = −1 ⇒ k − 1 = −2 ⇒ k = −1，故選 (D)。`
    ],
    diagram: { kind: "triangle", pts: [{ x: 1, y: -2, label: "A(1,-2)" }, { x: 7, y: 1, label: "B(7,1)" }, { x: -1, y: 2, label: "C(-1,2)" }], rightAt: 0 }
  },
  {
    id: "mc-8",
    part: "一、單選題",
    num: 8,
    points: 4,
    type: "mc",
    topic: "distance",
    examStatus: "wrong",
    examNote: "原卷選 (C) 3，正解為 (B) 2。這題需兩步驟：先求直線 BC，再代點到直線距離公式。",
    stem: "已知直角坐標平面上有三點 A(3, 1)、B(5, −2)、C(−7, 3)，求點 A 到直線 BC 的距離。",
    options: ["(A) 1", "(B) 2", "(C) 3", "(D) 4"],
    answerIndex: 1,
    hints: [
      "先求通過 B(5, −2) 與 C(−7, 3) 的直線 BC 一般式（ax + by + c = 0）。",
      "再代入點 A(3, 1) 到直線 ax + by + c = 0 的距離公式 d = |ax₀ + by₀ + c| / √(a² + b²)。"
    ],
    steps: [
      `直線 BC 斜率 m = ${frac("3 − (−2)", "−7 − 5")} = −${frac("5", "12")}。`,
      `過 B(5, −2) 點斜式：y + 2 = −${frac("5", "12")}(x − 5) ⇒ 12y + 24 = −5x + 25 ⇒ 5x + 12y − 1 = 0。`,
      `點 A(3, 1) 到直線 BC 距離：d = ${frac("|5(3) + 12(1) − 1|", sqrt("5² + 12²"))} = ${frac("|26|", "13")} = 2，故選 (B)。`
    ],
    diagram: { kind: "distance", a: 5, b: 12, c: -1, p: { x: 3, y: 1, label: "A(3,1)" }, extraPts: [{ x: 5, y: -2, label: "B(5,-2)" }, { x: -7, y: 3, label: "C(-7,3)" }] }
  },
  {
    id: "mc-9",
    part: "一、單選題",
    num: 9,
    points: 4,
    type: "mc",
    topic: "slope",
    examStatus: "wrong",
    examNote: "原卷選 (C) 4，正解為 (B) 3。「無法圍成三角形」就是「三點共線」！",
    stem: "若 A(2, 1)、B(10, 5)、C(6, k) 三點在坐標平面上無法圍成一個三角形，則 k = ?",
    options: ["(A) 2", "(B) 3", "(C) 4", "(D) 5"],
    answerIndex: 1,
    hints: [
      "三個點無法圍成三角形，表示這三個點在同一條直線上（三點共線）。",
      "三點共線代表任意兩段的斜率相等：m_AB = m_AC（其實觀察 x=6 正好是 A,B 的中點也可心算）。"
    ],
    steps: [
      "三點無法圍成三角形 ⇔ A、B、C 三點共線 ⇔ m<sub>AB</sub> = m<sub>AC</sub>。",
      `m<sub>AB</sub> = ${frac("5 − 1", "10 − 2")} = ${frac("4", "8")} = ${frac("1", "2")}；m<sub>AC</sub> = ${frac("k − 1", "6 − 2")} = ${frac("k − 1", "4")}。`,
      `令 ${frac("k − 1", "4")} = ${frac("1", "2")} ⇒ k − 1 = 2 ⇒ k = 3，故選 (B)。`
    ],
    diagram: { kind: "line", a: 1, b: -2, c: 0, points: [{ x: 2, y: 1, label: "A(2,1)" }, { x: 6, y: 3, label: "C(6,3)" }, { x: 10, y: 5, label: "B(10,5)" }] }
  },
  {
    id: "mc-10",
    part: "一、單選題",
    num: 10,
    points: 4,
    type: "mc",
    topic: "slope",
    examStatus: "wrong",
    examNote: "原卷選 (D)，正解為 (B)。水平線 L₃ 的斜率 m₃ = 0，任何數乘以 0 都等於 0，不可能小於 0！",
    stem: "如附圖，直線 L₁、L₂、L₃、L₄、L₅ 的斜率分別為 m₁、m₂、m₃、m₄、m₅（L₁、L₂ 右上斜；L₃ 水平；L₄、L₅ 右下斜），下列何者錯誤？",
    options: [
      "(A) m₁ · m₂ · m₃ = 0",
      "(B) m₂ · m₃ · m₄ < 0",
      "(C) m₁ · m₄ · m₅ > 0",
      "(D) m₁ · m₂ · m₄ < 0"
    ],
    answerIndex: 1,
    hints: [
      "先判斷每條直線斜率的正負與 0：右上斜為正，水平線為 0，右下斜為負。",
      "注意到 L₃ 是水平線，所以 m₃ = 0！檢查含有 m₃ 的選項。"
    ],
    steps: [
      "由圖形傾斜方向判別：m₁ > 0，m₂ > 0，m₃ = 0，m₄ < 0，m₅ < 0。",
      "(A) m₁·m₂·m₃ = 0（因為 m₃ = 0，正確）。",
      "(B) m₂·m₃·m₄ 因為乘了 m₃ = 0，結果必為 0，不可能 < 0（錯誤！）。",
      "(C) (+)(−)(−) = + > 0（正確）；(D) (+)(+)(−) = − < 0（正確）。故選 (B)。"
    ],
    diagram: { kind: "fiveLines" }
  },

  // 二、計算題 (1-10)
  {
    id: "calc-1",
    part: "二、計算題",
    num: 1,
    points: 6,
    type: "calc",
    topic: "parallel-perp",
    examStatus: "ok",
    examNote: "原卷做法正確（+6 分），利用斜率 m = −a/b 算出 k = −6。",
    stem: "設兩直線 L₁：3x + 2y − 5 = 0 與 L₂：kx − 4y + 2 = 0 相互平行，試求 k = ?",
    answerType: "number",
    answerValue: "-6",
    answerDisplay: "k = −6",
    hints: [
      "兩直線平行時，斜率相等（m₁ = m₂），或 x、y 係數成比例。",
      `m₁ = −${frac("3", "2")}，m₂ = −${frac("k", "−4")} = ${frac("k", "4")}，令兩者相等。`
    ],
    steps: [
      `L₁ 斜率 m₁ = −${frac("3", "2")}；L₂ 斜率 m₂ = −${frac("k", "−4")} = ${frac("k", "4")}。`,
      `因 L₁ ∥ L₂，故 m₁ = m₂ ⇒ −${frac("3", "2")} = ${frac("k", "4")}。`,
      "交叉相乘得 2k = −12 ⇒ k = −6。"
    ],
    diagram: { kind: "parallel", l1: { a: 3, b: 2, c: -5 }, l2: { a: -6, b: -4, c: 2 } }
  },
  {
    id: "calc-2",
    part: "二、計算題",
    num: 2,
    points: 6,
    type: "calc",
    topic: "system",
    examStatus: "ok",
    examNote: "原卷判別完全正確（+6 分）。",
    stem: `試判別下列各方程組為相容、相依或矛盾方程組：<br>(1) ${sysEq("4x − y − 7 = 0", "12x − 3y + 21 = 0")}　　(2) ${sysEq("8x + 12y − 4 = 0", "2x + 3y − 1 = 0")}`,
    answerType: "system",
    answerValue: ["矛盾", "相依"],
    answerDisplay: "(1) 矛盾方程組　(2) 相依方程組",
    hints: [
      "比較兩條直線方程式的係數比 a₁/a₂、b₁/b₂ 與 c₁/c₂。",
      "若前兩者相等但與常數比不同，為矛盾方程組（平行無解）；若三者全相等，為相依方程組（重合無限多解）。"
    ],
    steps: [
      `(1) ${frac("4", "12")} = ${frac("−1", "−3")} = ${frac("1", "3")}，但 ${frac("−7", "21")} = −${frac("1", "3")} ≠ ${frac("1", "3")}，故為「矛盾方程組」（無解）。`,
      `(2) ${frac("8", "2")} = ${frac("12", "3")} = ${frac("−4", "−1")} = 4，三者比值全相等，故為「相依方程組」（無限多組解）。`
    ],
    diagram: null
  },
  {
    id: "calc-3",
    part: "二、計算題",
    num: 3,
    points: 6,
    type: "calc",
    topic: "line-eq",
    examStatus: "ok",
    examNote: "原卷利用過 (0,4) 點斜式算對（+6 分），也可用斜截式更快。",
    stem: `若直線 L 的斜率為 −${frac("2", "3")}，y 截距為 4，試求直線 L 的方程式。`,
    answerType: "line",
    answerLine: { a: 2, b: 3, c: -12 },
    answerDisplay: "2x + 3y − 12 = 0",
    hints: [
      "y 截距為 4，代表直線通過 (0, 4)，也可直接用斜截式 y = mx + b。",
      `代入 y = −${frac("2", "3")}x + 4，兩邊同乘 3 後移項整理為一般式。`
    ],
    steps: [
      `由斜截式 y = mx + b，代入 m = −${frac("2", "3")}，b = 4：y = −${frac("2", "3")}x + 4。`,
      "兩邊同乘 3：3y = −2x + 12。",
      "移項得一般式：2x + 3y − 12 = 0。"
    ],
    diagram: { kind: "line", a: 2, b: 3, c: -12, points: [{ x: 0, y: 4, label: "(0,4)" }] }
  },
  {
    id: "calc-4",
    part: "二、計算題",
    num: 4,
    points: 6,
    type: "calc",
    topic: "distance",
    examStatus: "partial",
    examNote: "原卷答案 9√5/5 正確，但老師在轉換 L₁ 為 2x+y+3=0 時圈起扣 1 分（+5 分），請留意移項與係數書寫清晰。",
    stem: "試求兩平行線 L₁：y = −2x − 3 與 L₂：6x + 3y = 18 間的距離為何？",
    answerType: "number",
    answerValue: "9sqrt(5)/5",
    answerNumeric: (9 * Math.sqrt(5)) / 5,
    answerDisplay: `${frac(`9${sqrt("5")}`, "5")}`,
    hints: [
      "先將兩條直線化成一般式，並讓 x 與 y 的係數完全相同！",
      "L₁ 可化為 2x + y + 3 = 0（或 6x + 3y + 9 = 0）；L₂ 同除以 3 可化為 2x + y − 6 = 0。"
    ],
    steps: [
      "將 L₁ 整理為一般式：2x + y + 3 = 0。",
      "將 L₂：6x + 3y − 18 = 0 兩邊同除以 3，得 2x + y − 6 = 0（與 L₁ 有相同 x, y 係數）。",
      `套用平行線距離公式：d = ${frac("|3 − (−6)|", sqrt("2² + 1²"))} = ${frac("9", sqrt("5"))} = ${frac(`9${sqrt("5")}`, "5")}。`
    ],
    diagram: { kind: "parallel", l1: { a: 2, b: 1, c: 3 }, l2: { a: 2, b: 1, c: -6 } }
  },
  {
    id: "calc-5",
    part: "二、計算題",
    num: 5,
    points: 6,
    type: "calc",
    topic: "slope",
    examStatus: "ok",
    examNote: "原卷利用 m_AB = m_BC 正確算出 a = 11（+6 分）。",
    stem: "平面上三點 A(9, −17)、B(2, −3)、C(−5, a)，若 C 點為直線 AB 上一點，則 a = ?",
    answerType: "number",
    answerValue: "11",
    answerDisplay: "a = 11",
    hints: [
      "C 點在直線 AB 上代表 A、B、C 三點共線，故 m_AB = m_BC。",
      "先算出 m_AB = (−3 − (−17)) / (2 − 9) = −2，再令 m_BC = −2。"
    ],
    steps: [
      `m<sub>AB</sub> = ${frac("−3 − (−17)", "2 − 9")} = ${frac("14", "−7")} = −2。`,
      `m<sub>BC</sub> = ${frac("a − (−3)", "−5 − 2")} = ${frac("a + 3", "−7")}。`,
      `因三點共線，${frac("a + 3", "−7")} = −2 ⇒ a + 3 = 14 ⇒ a = 11。`
    ],
    diagram: { kind: "line", a: 2, b: 1, c: -1, points: [{ x: 9, y: -17, label: "A(9,-17)" }, { x: 2, y: -3, label: "B(2,-3)" }, { x: -5, y: 11, label: "C(-5,11)" }] }
  },
  {
    id: "calc-6",
    part: "二、計算題",
    num: 6,
    points: 6,
    type: "calc",
    topic: "distance",
    examStatus: "ok",
    examNote: "原卷套用點到直線距離公式完全正確，得 10（+6 分）。",
    stem: "試求平面上一點 P(−5, −6) 到直線 L：4x + 3y − 12 = 0 的距離。",
    answerType: "number",
    answerValue: "10",
    answerDisplay: "10",
    hints: [
      "套用點到直線距離公式：d = |ax₀ + by₀ + c| / √(a² + b²)。",
      "將 (x₀, y₀) = (−5, −6) 與 a = 4, b = 3, c = −12 代入，注意絕對值。"
    ],
    steps: [
      `代入點到直線距離公式：d = ${frac("|4(−5) + 3(−6) − 12|", sqrt("4² + 3²"))}。`,
      `分子計算：|−20 − 18 − 12| = |−50| = 50；分母：${sqrt("16 + 9")} = 5。`,
      `故距離 d = ${frac("50", "5")} = 10。`
    ],
    diagram: { kind: "distance", a: 4, b: 3, c: -12, p: { x: -5, y: -6, label: "P(-5,-6)" } }
  },
  {
    id: "calc-7",
    part: "二、計算題",
    num: 7,
    points: 6,
    type: "calc",
    topic: "intercept",
    examStatus: "ok",
    examNote: "原卷完全正確，寫出 x/(−7) + y/3 = 1（+6 分）。",
    stem: "設直線 L：3x − 7y + 21 = 0，求 L 的截距式。",
    answerType: "intercept",
    answerValue: { a: -7, b: 3 },
    answerDisplay: `${frac("x", "−7")} + ${frac("y", "3")} = 1`,
    hints: [
      "截距式的標準形式為 x/a + y/b = 1（右側必須是 1，且中間是 + 號）。",
      "先把 +21 移到等號右邊變成 −21，再兩邊同除以 −21。"
    ],
    steps: [
      "將常數項移至右邊：3x − 7y = −21。",
      `兩邊同除以 −21：${frac("3x", "−21")} + ${frac("−7y", "−21")} = 1。`,
      `約分後得截距式：${frac("x", "−7")} + ${frac("y", "3")} = 1（x 截距 −7，y 截距 3）。`
    ],
    diagram: { kind: "line", a: 3, b: -7, c: 21, highlight: ["xint", "yint"] }
  },
  {
    id: "calc-8",
    part: "二、計算題",
    num: 8,
    points: 6,
    type: "calc",
    topic: "intercept",
    examStatus: "partial",
    examNote: "原卷被扣 1 分（+5 分）：第(1)小題算出 x = 3 漏了負號，第(2)小題寫成 3y+6=0 漏負號。",
    stem: "設直線 L：2x − 3y + 6 = 0，求：<br>(1) x 截距　(2) y 截距　(3) 直線 L 與兩軸所圍成三角形面積。",
    answerType: "triple",
    answerValue: ["-3", "2", "3"],
    answerDisplay: "(1) x 截距 = −3　(2) y 截距 = 2　(3) 面積 = 3",
    hints: [
      "(1) 令 y = 0 代入 2x − 3y + 6 = 0，注意移項後是 2x = −6。",
      "(2) 令 x = 0 代入，注意是「−3y」+ 6 = 0，別漏掉 y 前面的負號！",
      "(3) 三角形面積 = ½ × |x 截距| × |y 截距|（面積必為正數）。"
    ],
    steps: [
      "(1) 令 y = 0 ⇒ 2x + 6 = 0 ⇒ x = −3，故 x 截距為 −3。",
      "(2) 令 x = 0 ⇒ −3y + 6 = 0 ⇒ −3y = −6 ⇒ y = 2，故 y 截距為 2。",
      `(3) 與兩軸圍成直角三角形面積 = ${frac("1", "2")} × |−3| × |2| = 3。`
    ],
    diagram: { kind: "line", a: 2, b: -3, c: 6, highlight: ["xint", "yint", "area"] }
  },
  {
    id: "calc-9",
    part: "二、計算題",
    num: 9,
    points: 6,
    type: "calc",
    topic: "parallel-perp",
    examStatus: "ok",
    examNote: "原卷作答得 −1/8 正確（+6 分），但分母 5−(−3) 誤筆寫成 5−3 卻寫出 8，計算時要小心寫清楚。",
    stem: "設 A(5, 4)、B(−3, 5)、C(−1, −1) 為平行四邊形 ABCD 的三個頂點，試求直線 CD 的斜率。",
    answerType: "number",
    answerValue: "-1/8",
    answerNumeric: -1 / 8,
    answerDisplay: `−${frac("1", "8")}`,
    hints: [
      "平行四邊形 ABCD 按頂點順序排列，AB 與 CD 是對邊，有什麼性質？",
      "對邊平行代表斜率相等！所以不需要真的求出 D 點坐標，直接算 m_AB 即可。"
    ],
    steps: [
      `因 ABCD 為平行四邊形，對邊 ${seg("CD")} ∥ ${seg("AB")}，故 m<sub>CD</sub> = m<sub>AB</sub>。`,
      `m<sub>AB</sub> = ${frac("5 − 4", "−3 − 5")} = ${frac("1", "−8")} = −${frac("1", "8")}。`,
      `因此 ${seg("CD")} 的斜率為 −${frac("1", "8")}。`
    ],
    diagram: {
      kind: "parallelogram",
      pts: [
        { x: 5, y: 4, label: "A(5,4)" },
        { x: -3, y: 5, label: "B(-3,5)" },
        { x: -1, y: -1, label: "C(-1,-1)" },
        { x: 7, y: -2, label: "D(7,-2)" }
      ]
    }
  },
  {
    id: "calc-10",
    part: "二、計算題",
    num: 10,
    points: 6,
    type: "calc",
    topic: "line-eq",
    examStatus: "partial",
    examNote: "原卷扣 2 分（+4 分）：中點 M 應為 (−1, 2) 卻圖標 (−1, −1)、點斜式代入 (1, −3) 寫錯成 y − 3 與 2y + 3。",
    stem: `若 A(1, −3)、B(2, 9)、C(−4, −5) 為 △ABC 三頂點，求 ${seg("BC")} 上中線的方程式。`,
    answerType: "line",
    answerLine: { a: 5, b: 2, c: 1 },
    answerDisplay: "5x + 2y + 1 = 0",
    hints: [
      "BC 邊上的中線，就是連接頂點 A 與 BC 中點 M 的直線。",
      "先用中點公式 M = ((x_B+x_C)/2, (y_B+y_C)/2) 求出 M(−1, 2)，注意 9 + (−5) = +4，除以 2 得 +2！",
      "再求過 A(1, −3) 與 M(−1, 2) 的直線斜率與方程式。"
    ],
    steps: [
      `求 ${seg("BC")} 中點 M = (${frac("2 + (−4)", "2")}, ${frac("9 + (−5)", "2")}) = (${frac("−2", "2")}, ${frac("4", "2")}) = (−1, 2)。`,
      `中線即直線 AM，斜率 m = ${frac("2 − (−3)", "−1 − 1")} = ${frac("5", "−2")} = −${frac("5", "2")}。`,
      `過 A(1, −3) 套用點斜式：y − (−3) = −${frac("5", "2")}(x − 1) ⇒ 2(y + 3) = −5(x − 1) ⇒ 2y + 6 = −5x + 5 ⇒ 5x + 2y + 1 = 0。`
    ],
    diagram: {
      kind: "median",
      pts: [
        { x: 1, y: -3, label: "A(1,-3)" },
        { x: 2, y: 9, label: "B(2,9)" },
        { x: -4, y: -5, label: "C(-4,-5)" },
        { x: -1, y: 2, label: "M(-1,2)" }
      ]
    }
  }
];
