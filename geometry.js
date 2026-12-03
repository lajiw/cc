// HTML5 Canvas coordinate plane renderer for diagrams & interactive concept lab

function createCoordTransform(width, height, range) {
  const { minX, maxX, minY, maxY } = range;
  const pad = 34;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;
  const scaleX = plotW / (maxX - minX);
  const scaleY = plotH / (maxY - minY);
  const scale = Math.min(scaleX, scaleY);
  const cx = width / 2 - ((minX + maxX) / 2) * scale;
  const cy = height / 2 + ((minY + maxY) / 2) * scale;

  return {
    scale,
    toPx: (x, y) => [cx + x * scale, cy - y * scale],
    minX, maxX, minY, maxY
  };
}

function drawGridAndAxes(ctx, width, height, tf) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const [ox, oy] = tf.toPx(0, 0);
  const step = Math.max(1, Math.round((tf.maxX - tf.minX) / 14));

  ctx.lineWidth = 1;
  ctx.strokeStyle = "#eef2f7";
  for (let x = Math.ceil(tf.minX); x <= Math.floor(tf.maxX); x += step) {
    const [px] = tf.toPx(x, 0);
    ctx.beginPath();
    ctx.moveTo(px, 12);
    ctx.lineTo(px, height - 12);
    ctx.stroke();
  }
  for (let y = Math.ceil(tf.minY); y <= Math.floor(tf.maxY); y += step) {
    const [, py] = tf.toPx(0, y);
    ctx.beginPath();
    ctx.moveTo(12, py);
    ctx.lineTo(width - 12, py);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(14, oy);
  ctx.lineTo(width - 14, oy);
  ctx.moveTo(ox, 14);
  ctx.lineTo(ox, height - 14);
  ctx.stroke();

  // Axis arrows & labels
  ctx.fillStyle = "#475569";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("x", width - 22, oy - 8);
  ctx.fillText("y", ox + 8, 22);
  ctx.fillText("O", ox - 14, oy + 14);

  // Ticks
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#94a3b8";
  for (let x = Math.ceil(tf.minX); x <= Math.floor(tf.maxX); x += step) {
    if (x === 0) continue;
    const [px] = tf.toPx(x, 0);
    if (px > 24 && px < width - 24) ctx.fillText(String(x), px - 4, oy + 13);
  }
  for (let y = Math.ceil(tf.minY); y <= Math.floor(tf.maxY); y += step) {
    if (y === 0) continue;
    const [, py] = tf.toPx(0, y);
    if (py > 24 && py < height - 24) ctx.fillText(String(y), ox + 5, py + 4);
  }
}

function drawLineEq(ctx, tf, a, b, c, color = "#3b5bdb", lineWidth = 2.5, dashed = false, label = "") {
  if (a === 0 && b === 0) return;
  const pts = [];
  const { minX, maxX, minY, maxY } = tf;
  if (Math.abs(b) > 1e-6) {
    const y1 = (-a * minX - c) / b;
    const y2 = (-a * maxX - c) / b;
    pts.push([minX, y1], [maxX, y2]);
  } else {
    const x0 = -c / a;
    pts.push([x0, minY], [x0, maxY]);
  }
  const [px1, py1] = tf.toPx(pts[0][0], pts[0][1]);
  const [px2, py2] = tf.toPx(pts[1][0], pts[1][1]);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(px1, py1);
  ctx.lineTo(px2, py2);
  ctx.stroke();
  ctx.restore();

  if (label) {
    ctx.fillStyle = color;
    ctx.font = "bold 12px sans-serif";
    const lx = (px1 + px2) / 2 + 8;
    const ly = (py1 + py2) / 2 - 8;
    ctx.fillText(label, Math.min(Math.max(lx, 24), 440), Math.min(Math.max(ly, 24), 320));
  }
}

function drawPoint(ctx, tf, x, y, label, color = "#e03131") {
  const [px, py] = tf.toPx(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(label, px + 8, py - 8);
  }
}

function computeRangeFromPoints(pts) {
  let minX = -6, maxX = 6, minY = -6, maxY = 6;
  for (const p of pts) {
    minX = Math.min(minX, p.x - 2);
    maxX = Math.max(maxX, p.x + 2);
    minY = Math.min(minY, p.y - 2);
    maxY = Math.max(maxY, p.y + 2);
  }
  return { minX, maxX, minY, maxY };
}

function renderDiagram(canvas, diagram) {
  if (!canvas || !diagram) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  let ptsForRange = [];
  if (diagram.points) ptsForRange = ptsForRange.concat(diagram.points);
  if (diagram.pts) ptsForRange = ptsForRange.concat(diagram.pts);
  if (diagram.p) ptsForRange.push(diagram.p);
  if (diagram.extraPts) ptsForRange = ptsForRange.concat(diagram.extraPts);
  if (diagram.kind === "line" && diagram.a && diagram.b) {
    if (diagram.a !== 0) ptsForRange.push({ x: -diagram.c / diagram.a, y: 0 });
    if (diagram.b !== 0) ptsForRange.push({ x: 0, y: -diagram.c / diagram.b });
  }

  const tf = createCoordTransform(W, H, computeRangeFromPoints(ptsForRange));
  drawGridAndAxes(ctx, W, H, tf);

  if (diagram.kind === "fiveLines") {
    drawLineEq(ctx, tf, 2.2, -1, 1.5, "#3b5bdb", 2.2, false, "L₁ (m₁>0)");
    drawLineEq(ctx, tf, 0.7, -1, 1.5, "#0ca678", 2.2, false, "L₂ (m₂>0)");
    drawLineEq(ctx, tf, 0, 1, -1.5, "#f08c00", 2.4, false, "L₃ (m₃=0)");
    drawLineEq(ctx, tf, 1.8, 1, -2.5, "#e03131", 2.2, false, "L₄ (m₄<0)");
    drawLineEq(ctx, tf, 0.6, 1, -1.2, "#9c36b5", 2.2, false, "L₅ (m₅<0)");
    return;
  }

  if (diagram.kind === "line") {
    const { a, b, c, highlight = [], points = [] } = diagram;
    if (highlight.includes("area") && a !== 0 && b !== 0) {
      const xi = -c / a;
      const yi = -c / b;
      const [ox, oy] = tf.toPx(0, 0);
      const [px, py] = tf.toPx(xi, 0);
      const [qx, qy] = tf.toPx(0, yi);
      ctx.fillStyle = "rgba(59, 91, 219, 0.16)";
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(px, py);
      ctx.lineTo(qx, qy);
      ctx.closePath();
      ctx.fill();
    }
    drawLineEq(ctx, tf, a, b, c, "#3b5bdb", 2.5);
    if (highlight.includes("xint") && a !== 0) {
      const xi = -c / a;
      drawPoint(ctx, tf, xi, 0, `(${Number(xi.toFixed(2))}, 0)`, "#0ca678");
    }
    if (highlight.includes("yint") && b !== 0) {
      const yi = -c / b;
      drawPoint(ctx, tf, 0, yi, `(0, ${Number(yi.toFixed(2))})`, "#e67700");
    }
    for (const p of points) drawPoint(ctx, tf, p.x, p.y, p.label, "#e03131");
  }

  if (diagram.kind === "parallel") {
    drawLineEq(ctx, tf, diagram.l1.a, diagram.l1.b, diagram.l1.c, "#3b5bdb", 2.5, false, "L₁");
    drawLineEq(ctx, tf, diagram.l2.a, diagram.l2.b, diagram.l2.c, "#0ca678", 2.5, false, "L₂");
    if (diagram.points) {
      for (const p of diagram.points) drawPoint(ctx, tf, p.x, p.y, p.label, "#e03131");
    }
  }

  if (diagram.kind === "perp") {
    drawLineEq(ctx, tf, diagram.l1.a, diagram.l1.b, diagram.l1.c, "#3b5bdb", 2.5, false, "L₁");
    drawLineEq(ctx, tf, diagram.l2.a, diagram.l2.b, diagram.l2.c, "#e03131", 2.5, false, "L₂");
  }

  if (diagram.kind === "distance") {
    const { a, b, c, p, extraPts = [] } = diagram;
    drawLineEq(ctx, tf, a, b, c, "#3b5bdb", 2.5, false, "L");
    const denom = a * a + b * b;
    const val = a * p.x + b * p.y + c;
    const fx = p.x - (a * val) / denom;
    const fy = p.y - (b * val) / denom;

    const [px, py] = tf.toPx(p.x, p.y);
    const [qpx, qpy] = tf.toPx(fx, fy);
    ctx.save();
    ctx.strokeStyle = "#e03131";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(qpx, qpy);
    ctx.stroke();
    ctx.restore();

    drawPoint(ctx, tf, fx, fy, "垂足", "#0ca678");
    drawPoint(ctx, tf, p.x, p.y, p.label, "#e03131");
    for (const ep of extraPts) drawPoint(ctx, tf, ep.x, ep.y, ep.label, "#475569");
  }

  if (diagram.kind === "triangle" || diagram.kind === "parallelogram") {
    const pts = diagram.pts;
    ctx.fillStyle = "rgba(59, 91, 219, 0.12)";
    ctx.strokeStyle = "#3b5bdb";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const [px, py] = tf.toPx(pt.x, pt.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (const pt of pts) drawPoint(ctx, tf, pt.x, pt.y, pt.label, "#e03131");
  }

  if (diagram.kind === "median") {
    const [A, B, C, M] = diagram.pts;
    ctx.fillStyle = "rgba(59, 91, 219, 0.10)";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    const [ax, ay] = tf.toPx(A.x, A.y);
    const [bx, by] = tf.toPx(B.x, B.y);
    const [cx, cy] = tf.toPx(C.x, C.y);
    const [mx, my] = tf.toPx(M.x, M.y);
    ctx.beginPath();
    ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Median line extended
    const a = M.y - A.y;
    const b = A.x - M.x;
    const c = -(a * A.x + b * A.y);
    drawLineEq(ctx, tf, a, b, c, "#0ca678", 2.4, false, "中線 AM");
    drawPoint(ctx, tf, A.x, A.y, A.label, "#e03131");
    drawPoint(ctx, tf, B.x, B.y, B.label, "#3b5bdb");
    drawPoint(ctx, tf, C.x, C.y, C.label, "#3b5bdb");
    drawPoint(ctx, tf, M.x, M.y, M.label, "#0ca678");
  }
}
