// Dynamic infinite practice generator covering all 8 core exam archetypes

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randNonZero(min, max) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function fmtLine(a, b, c) {
  let parts = [];
  if (a !== 0) parts.push(a === 1 ? "x" : a === -1 ? "−x" : `${a}x`);
  if (b !== 0) {
    const sign = b > 0 ? (parts.length ? " + " : "") : (parts.length ? " − " : "−");
    const absB = Math.abs(b);
    parts.push(`${sign}${absB === 1 ? "y" : absB + "y"}`);
  }
  if (c !== 0) {
    const sign = c > 0 ? " + " : " − ";
    parts.push(`${sign}${Math.abs(c)}`);
  }
  return `${parts.join("").replace(/−/g, "-")} = 0`.replace(/-/g, "−");
}

function fmtLineStd(a, b, rhs) {
  let s = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  if (b > 0) s += ` + ${b === 1 ? "y" : b + "y"}`;
  else s += ` − ${Math.abs(b) === 1 ? "y" : Math.abs(b) + "y"}`;
  return `${s} = ${rhs}`.replace(/-/g, "−");
}

function shuffleChoices(correctLabel, distractors) {
  const unique = [correctLabel];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
  }
  while (unique.length < 4) {
    unique.push(`${randInt(-12, 12)}`);
  }
  const pool = unique.slice(0, 4);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const letters = ["(A)", "(B)", "(C)", "(D)"];
  const answerIndex = pool.indexOf(correctLabel);
  return {
    options: pool.map((val, idx) => `${letters[idx]} ${val}`),
    answerIndex
  };
}

const GENERATORS = [
  // 1. Intercept & Triangle Area
  function genIntercept() {
    const xInt = randNonZero(-6, 6);
    const yInt = randNonZero(-6, 6);
    // Line: yInt * x + xInt * y = xInt * yInt => simplify
    let a = yInt, b = xInt, c = -xInt * yInt;
    if (a < 0) { a = -a; b = -b; c = -c; }
    const g = gcd(gcd(a, b), c);
    a /= g; b /= g; c /= g;
    const area = Math.abs(xInt * yInt) / 2;
    const askWhat = randInt(0, 2); // 0: y-intercept, 1: x-intercept, 2: area

    if (askWhat === 0) {
      const { options, answerIndex } = shuffleChoices(`${yInt}`, [`${-yInt}`, `${xInt}`, `${-xInt}`]);
      return {
        id: `dyn-int-${Date.now()}-${Math.random()}`,
        part: "動態變式題",
        topic: "intercept",
        type: "mc",
        stem: `求直線 ${fmtLine(a, b, c)} 的 y 截距為何？`,
        options,
        answerIndex,
        steps: [
          `求 y 截距時，令 x = 0 代入 ${fmtLine(a, b, c)}。`,
          `得 ${b}y + (${c}) = 0 ⇒ y = ${yInt}。`
        ],
        diagram: { kind: "line", a, b, c, highlight: ["yint"] }
      };
    } else if (askWhat === 1) {
      const { options, answerIndex } = shuffleChoices(`${xInt}`, [`${-xInt}`, `${yInt}`, `${-yInt}`]);
      return {
        id: `dyn-int-${Date.now()}-${Math.random()}`,
        part: "動態變式題",
        topic: "intercept",
        type: "mc",
        stem: `求直線 ${fmtLine(a, b, c)} 的 x 截距為何？`,
        options,
        answerIndex,
        steps: [
          `求 x 截距時，令 y = 0 代入 ${fmtLine(a, b, c)}。`,
          `得 ${a}x + (${c}) = 0 ⇒ x = ${xInt}。`
        ],
        diagram: { kind: "line", a, b, c, highlight: ["xint"] }
      };
    } else {
      const areaStr = Number.isInteger(area) ? `${area}` : `${Math.abs(xInt * yInt)}/2`;
      const { options, answerIndex } = shuffleChoices(
        areaStr,
        [`${Math.abs(xInt * yInt)}`, `${Math.abs(xInt) + Math.abs(yInt)}`, `${area + 2}`]
      );
      return {
        id: `dyn-area-${Date.now()}-${Math.random()}`,
        part: "動態變式題",
        topic: "intercept",
        type: "mc",
        stem: `直線 ${fmtLine(a, b, c)} 與兩坐標軸所圍成的三角形面積為何？`,
        options,
        answerIndex,
        steps: [
          `令 y = 0 得 x 截距 = ${xInt}；令 x = 0 得 y 截距 = ${yInt}。`,
          `三角形面積 = ${frac("1", "2")} × |${xInt}| × |${yInt}| = ${areaStr}。`
        ],
        diagram: { kind: "line", a, b, c, highlight: ["xint", "yint", "area"] }
      };
    }
  },

  // 2. Point-Slope Equation
  function genPointSlope() {
    const x1 = randNonZero(-5, 5);
    const y1 = randNonZero(-5, 5);
    const m = randNonZero(-4, 4);
    // y - y1 = m(x - x1) => mx - y + (y1 - m*x1) = 0
    let a = m, b = -1, c = y1 - m * x1;
    if (a < 0) { a = -a; b = -b; c = -c; }
    const ans = fmtLine(a, b, c);
    const d1 = fmtLine(a, -b, c);
    const d2 = fmtLine(a, b, -c === 0 ? c + 4 : -c);
    const d3 = fmtLine(Math.abs(b), a, c);
    const { options, answerIndex } = shuffleChoices(ans, [d1, d2, d3]);
    return {
      id: `dyn-ps-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "line-eq",
      type: "mc",
      stem: `已知直線 L 通過 (${x1}, ${y1})，且斜率為 ${m}，則 L 的方程式為何？`,
      options,
      answerIndex,
      steps: [
        `套用點斜式：y − (${y1}) = ${m}(x − (${x1}))。`,
        `展開整理後得一般式：${ans}。`
      ],
      diagram: { kind: "line", a, b, c, points: [{ x: x1, y: y1, label: `(${x1},${y1})` }] }
    };
  },

  // 3. Three points collinear
  function genCollinear() {
    const x1 = randInt(-4, 2);
    const y1 = randInt(-5, 5);
    const m = randNonZero(-3, 3);
    const dx = randNonZero(2, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    const x3 = x2 + dx;
    const k = y2 + m * dx;
    const { options, answerIndex } = shuffleChoices(`${k}`, [`${k + 2}`, `${k - 2}`, `${-k}`]);
    return {
      id: `dyn-col-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "slope",
      type: "mc",
      stem: `若 A(${x1}, ${y1})、B(${x2}, ${y2})、C(${x3}, k) 三點無法圍成一個三角形（三點共線），則 k = ?`,
      options,
      answerIndex,
      steps: [
        `三點共線 ⇒ m<sub>AB</sub> = m<sub>BC</sub>。`,
        `m<sub>AB</sub> = ${frac(`${y2} − (${y1})`, `${x2} − (${x1})`)} = ${m}。`,
        `令 ${frac(`k − (${y2})`, `${x3} − (${x2})`)} = ${m} ⇒ k = ${k}。`
      ],
      diagram: {
        kind: "line",
        a: m, b: -1, c: y1 - m * x1,
        points: [
          { x: x1, y: y1, label: "A" },
          { x: x2, y: y2, label: "B" },
          { x: x3, y: k, label: "C" }
        ]
      }
    };
  },

  // 4. Parallel line through point
  function genParallel() {
    const a = randInt(2, 5);
    const b = randNonZero(-5, 5);
    const c1 = randNonZero(-7, 7);
    const x0 = randInt(-3, 3);
    const y0 = randInt(-3, 3);
    const c2 = -(a * x0 + b * y0);
    const ans = fmtLine(a, b, c2);
    const { options, answerIndex } = shuffleChoices(ans, [
      fmtLine(a, -b, c2),
      fmtLine(a, b, c2 === 0 ? 4 : -c2),
      fmtLine(Math.abs(b), a, c2 + 2)
    ]);
    return {
      id: `dyn-par-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "parallel-perp",
      type: "mc",
      stem: `求過點 P(${x0}, ${y0})，且與 ${fmtLine(a, b, c1)} 平行的直線方程式為何？`,
      options,
      answerIndex,
      steps: [
        `設平行直線為 ${fmtLine(a, b, 0).replace(" = 0", "")} + k = 0。`,
        `代入 P(${x0}, ${y0})：${a}(${x0}) + (${b})(${y0}) + k = 0 ⇒ k = ${c2}。`,
        `故直線方程式為 ${ans}。`
      ],
      diagram: { kind: "parallel", l1: { a, b, c: c1 }, l2: { a, b, c: c2 }, points: [{ x: x0, y: y0, label: "P" }] }
    };
  },

  // 5. Perpendicular parameter
  function genPerp() {
    const t = randNonZero(-3, 3);
    const b1 = randNonZero(-4, 4);
    const a2 = randNonZero(2, 5);
    // a1 * a2 + b1 * b2 = 0 => let a1 = t * b1, b2 = -t * a2? Simpler: pick a1, b1, and scale!
    const k = randNonZero(-3, 3);
    const a2v = randInt(2, 4);
    const b1v = k * a2v; // so a1 * a2 + b1 * b2 = 0 => a1 = -k * b2
    const b2v = randNonZero(-4, 4);
    const a1v = -k * b2v;
    const c1 = randNonZero(-5, 5);
    const c2 = randNonZero(-5, 5);
    const { options, answerIndex } = shuffleChoices(`${a1v}`, [`${-a1v}`, `${a1v + 2}`, `${-a1v + 1}`]);
    return {
      id: `dyn-perp-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "parallel-perp",
      type: "mc",
      stem: `若兩直線 L₁：ax + (${b1v})y + (${c1}) = 0 與 L₂：${fmtLine(a2v, b2v, c2)} 互相垂直，則 a = ?`,
      options,
      answerIndex,
      steps: [
        "兩直線一般式垂直條件：a₁a₂ + b₁b₂ = 0。",
        `代入得 a(${a2v}) + (${b1v})(${b2v}) = 0 ⇒ ${a2v}a = ${-b1v * b2v} ⇒ a = ${a1v}。`
      ],
      diagram: { kind: "perp", l1: { a: a1v, b: b1v, c: c1 }, l2: { a: a2v, b: b2v, c: c2 } }
    };
  },

  // 6. Point-to-Line Distance (Pythagorean triples: 3-4-5 or 5-12-13)
  function genDistance() {
    const triples = [
      [3, 4, 5],
      [4, 3, 5],
      [5, 12, 13],
      [12, 5, 13]
    ];
    const [a, sb, r] = triples[randInt(0, triples.length - 1)];
    const b = randInt(0, 1) ? sb : -sb;
    const x0 = randInt(-4, 4);
    const y0 = randInt(-4, 4);
    const d = randInt(1, 5);
    const sign = randInt(0, 1) ? 1 : -1;
    const c = sign * d * r - (a * x0 + b * y0);
    const { options, answerIndex } = shuffleChoices(`${d}`, [`${d + 1}`, `${d + 2}`, `${d * 2}`]);
    return {
      id: `dyn-dist-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "distance",
      type: "mc",
      stem: `試求點 P(${x0}, ${y0}) 到直線 L：${fmtLine(a, b, c)} 的距離為何？`,
      options,
      answerIndex,
      steps: [
        `套用點到直線距離公式 d = ${frac("|ax₀ + by₀ + c|", sqrt("a² + b²"))}。`,
        `分子 = |${a}(${x0}) + (${b})(${y0}) + (${c})| = ${d * r}；分母 = ${sqrt(`${a}² + (${b})²`)} = ${r}。`,
        `故 d = ${frac(`${d * r}`, `${r}`)} = ${d}。`
      ],
      diagram: { kind: "distance", a, b, c, p: { x: x0, y: y0, label: `P(${x0},${y0})` } }
    };
  },

  // 7. System of Equations classification
  function genSystem() {
    const a2 = randInt(1, 4);
    const b2 = randNonZero(-4, 4);
    const c2 = randNonZero(-5, 5);
    const mode = randInt(0, 2); // 0: 相容, 1: 相依, 2: 矛盾
    const scale = randInt(2, 3);
    let a1, b1, c1;
    if (mode === 0) {
      a1 = a2 * scale;
      b1 = b2 * scale + (b2 > 0 ? 1 : -1);
      c1 = c2 * scale;
    } else if (mode === 1) {
      a1 = a2 * scale; b1 = b2 * scale; c1 = c2 * scale;
    } else {
      a1 = a2 * scale; b1 = b2 * scale; c1 = -c2 * scale;
    }
    const labels = ["相容方程組（恰一解）", "相依方程組（無限多解）", "矛盾方程組（無解）"];
    const { options, answerIndex } = shuffleChoices(labels[mode], labels.filter((_, i) => i !== mode).concat(["無法判別"]));
    return {
      id: `dyn-sys-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "system",
      type: "mc",
      stem: `試判別方程組 ${sysEq(fmtLine(a1, b1, c1), fmtLine(a2, b2, c2))} 屬於下列何者？`,
      options,
      answerIndex,
      steps: [
        `比較係數比：${frac(a1, a2)}、${frac(b1, b2)}、${frac(c1, c2)}。`,
        mode === 0
          ? `因為 ${frac(a1, a2)} ≠ ${frac(b1, b2)}，兩線交於一點，故為「相容方程組」。`
          : mode === 1
            ? `因為 ${frac(a1, a2)} = ${frac(b1, b2)} = ${frac(c1, c2)} = ${scale}，兩線重合，故為「相依方程組」。`
            : `因為 ${frac(a1, a2)} = ${frac(b1, b2)} = ${scale} ≠ ${frac(c1, c2)}，兩線平行，故為「矛盾方程組」。`
      ],
      diagram: null
    };
  },

  // 8. Triangle Median Equation
  function genMedian() {
    const mx = randInt(-3, 3);
    const my = randInt(-3, 3);
    const dx = randNonZero(-3, 3);
    const dy = randNonZero(-3, 3);
    const bx = mx + dx, by = my + dy;
    const cx = mx - dx, cy = my - dy;
    let ax = mx + randNonZero(-3, 3);
    let ay = my + randNonZero(-3, 3);
    // Line AM:
    let a = my - ay;
    let b = ax - mx;
    let c = -(a * ax + b * ay);
    if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }
    const g = gcd(gcd(a, b), c);
    a /= g; b /= g; c /= g;
    const ans = fmtLine(a, b, c);
    const { options, answerIndex } = shuffleChoices(ans, [
      fmtLine(a, -b, c),
      fmtLine(a, b, c === 0 ? 3 : -c),
      fmtLine(Math.abs(b) || 1, a, c + 1)
    ]);
    return {
      id: `dyn-med-${Date.now()}-${Math.random()}`,
      part: "動態變式題",
      topic: "line-eq",
      type: "mc",
      stem: `若 A(${ax}, ${ay})、B(${bx}, ${by})、C(${cx}, ${cy}) 為 △ABC 三頂點，求 ${seg("BC")} 上中線的方程式。`,
      options,
      answerIndex,
      steps: [
        `先求 ${seg("BC")} 中點 M = (${frac(`${bx} + (${cx})`, "2")}, ${frac(`${by} + (${cy})`, "2")}) = (${mx}, ${my})。`,
        `中線即過 A(${ax}, ${ay}) 與 M(${mx}, ${my}) 的直線。`,
        `求得直線方程式為 ${ans}。`
      ],
      diagram: {
        kind: "median",
        pts: [
          { x: ax, y: ay, label: `A(${ax},${ay})` },
          { x: bx, y: by, label: `B(${bx},${by})` },
          { x: cx, y: cy, label: `C(${cx},${cy})` },
          { x: mx, y: my, label: `M(${mx},${my})` }
        ]
      }
    };
  }
];

function generateDynamicQuiz(count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const gen = GENERATORS[i % GENERATORS.length];
    const q = gen();
    q.num = i + 1;
    q.points = 10;
    result.push(q);
  }
  return result;
}
