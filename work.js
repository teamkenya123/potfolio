const $ = s => document.querySelector(s);
const dl = (txt, name, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const esc = s => s.replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

const items = [{ n: "Notebooks", q: 12 }, { n: "Pens", q: 3 }, { n: "Folders", q: 7 }];
function drawStock() {
  const tb = $("#stockTable tbody"); tb.textContent = "";
  items.forEach(it => {
    const tr = tb.insertRow(); tr.insertCell().textContent = it.n;
    const c = tr.insertCell(); c.textContent = it.q;
    if (it.q <= 3) { const b = document.createElement("b"); b.className = "low"; b.textContent = " Low"; c.append(b); }
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "btn sm"; bt.textContent = "Sell 1"; bt.disabled = it.q < 1;
    bt.onclick = () => { it.q--; drawStock(); }; tr.insertCell().append(bt);
  });
}
$("#stockForm").onsubmit = e => { e.preventDefault(); const n = $("#sName").value.trim(); if (n) { items.push({ n, q: Math.max(0, +$("#sQty").value || 0) }); $("#sName").value = ""; drawStock(); } };

function sim() {
  const z = +$("#zeta").value, w = +$("#wn").value; $("#zv").textContent = z.toFixed(2); $("#wv").textContent = w.toFixed(1);
  const cv = $("#chart"), c = cv.getContext("2d"), W = cv.width, H = cv.height, T = 8, pts = []; let peak = 0, last = 0;
  for (let t = 0; t <= T; t += .01) {
    let y;
    if (z < 1) { const d = w * Math.sqrt(1 - z * z); y = 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z / Math.sqrt(1 - z * z) * Math.sin(d * t)); }
    else if (z === 1) y = 1 - Math.exp(-w * t) * (1 + w * t);
    else { const r = Math.sqrt(z * z - 1), s1 = -w * (z - r), s2 = -w * (z + r); y = 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2); }
    pts.push([t, y]); peak = Math.max(peak, y); if (Math.abs(y - 1) > .02) last = t;
  }
  const ym = Math.max(1.6, peak * 1.05), X = t => 30 + t / T * (W - 40), Y = y => H - 20 - y / ym * (H - 35);
  c.clearRect(0, 0, W, H); c.strokeStyle = "#ff5a1f"; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(30, Y(1)); c.lineTo(W - 10, Y(1)); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "#1a1446"; c.beginPath(); c.moveTo(30, 10); c.lineTo(30, H - 20); c.lineTo(W - 10, H - 20); c.stroke();
  c.lineWidth = 3.5; c.beginPath(); pts.forEach(([t, y], i) => i ? c.lineTo(X(t), Y(y)) : c.moveTo(X(t), Y(y))); c.stroke();
  $("#ctrlOut").textContent = `Overshoot: ${((peak - 1) * 100).toFixed(1)}%.  Settling time (2%): ${last >= T - .02 ? "over 8" : last.toFixed(2)} s.`;
}
$("#m").onclick = () => dl(`wn = ${$("#wn").value};\nzeta = ${$("#zeta").value};\nsys = tf(wn^2, [1 2*zeta*wn wn^2]);\nstep(sys); grid on\ndisp(stepinfo(sys))\n`, "step_response.m", "text/plain");

let svg = "";
function logo() {
  const name = ($("#lname").value.trim() || "Your Brand").slice(0, 18), col = $("#lcol").value, ini = name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 120"><rect x="6" y="6" width="108" height="108" rx="26" fill="${col}" stroke="#1a1446" stroke-width="5"/><text x="60" y="75" font-family="Arial,sans-serif" font-weight="800" font-size="42" text-anchor="middle" fill="#1a1446">${esc(ini)}</text><text x="128" y="70" font-family="Arial,sans-serif" font-weight="800" font-size="28" fill="#1a1446">${esc(name)}</text></svg>`;
  $("#lprev").innerHTML = svg;
}
$("#lsvg").onclick = () => dl(svg, "logo.svg", "image/svg+xml");

function stats() {
  const v = $("#dIn").value.split(/[\s,;]+/).map(Number).filter(Number.isFinite), o = $("#dOut"), b = $("#bars"); b.textContent = "";
  if (v.length < 2) { o.textContent = "Enter at least two numbers."; return; }
  const n = v.length, m = v.reduce((a, x) => a + x, 0) / n, s = [...v].sort((a, b) => a - b), med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  const sd = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1)), mn = s[0], mx = s[n - 1];
  o.textContent = `n = ${n}.  Mean = ${m.toFixed(2)}.  Median = ${med.toFixed(2)}.  SD = ${sd.toFixed(2)}.  Range = ${mn} to ${mx}.`;
  const k = 5, w = (mx - mn) / k || 1, bins = Array(k).fill(0); v.forEach(x => bins[Math.min(k - 1, Math.floor((x - mn) / w))]++);
  const top = Math.max(...bins);
  bins.forEach((c, i) => { const d = document.createElement("div"); d.style.height = (c / top * 100) + "%"; d.dataset.r = `${(mn + i * w).toFixed(0)}-${(mn + (i + 1) * w).toFixed(0)}`; const sp = document.createElement("span"); sp.textContent = c; d.append(sp); b.append(d); });
}

const TH = {
  Retail: ["Product spotlight", "Customer story", "Behind the scenes", "Offer of the week", "Tip or how-to", "Meet the team", "Question for followers"],
  Restaurant: ["Signature dish", "Behind the kitchen", "Customer favourite", "Special offer", "Ingredient story", "Meet the team", "Poll: what should we cook next?"],
  Services: ["Client problem solved", "Quick tip", "Service explained", "Testimonial", "Behind the scenes", "Common mistake to avoid", "Question for followers"]
};
let rows = [];
function cal() {
  const ppw = +$("#cPer").value, th = TH[$("#cType").value], d = new Date(); let k = 0; rows = [];
  for (let i = 0; i < 30; i++) {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), wd = (dt.getDay() + 6) % 7;
    if (ppw === 7 || (ppw === 5 && wd < 5) || (ppw === 3 && [0, 2, 4].includes(wd))) rows.push([dt.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }), th[k++ % th.length]]);
  }
  const ol = $("#cList"); ol.textContent = ""; rows.forEach(r => { const li = document.createElement("li"); li.textContent = r.join(": "); ol.append(li); });
}
$("#ccsv").onclick = () => dl("Date,Post theme\n" + rows.map(r => `"${r[0]}","${r[1]}"`).join("\n"), "content_calendar.csv", "text/csv");

function roi() {
  const g = id => +$(id).value || 0, hrs = g("#rStaff") * g("#rHrs") * g("#rPct") / 100 * 52, save = hrs * g("#rCost"), setup = g("#rSetup");
  $("#rOut").textContent = `Hours saved per year: ${Math.round(hrs).toLocaleString()}.  Yearly saving: ${Math.round(save).toLocaleString()}.  Payback: ${save > 0 ? (setup / (save / 12)).toFixed(1) + " months" : "n/a"}.`;
}
function ss() {
  const z = { 90: 1.645, 95: 1.96, 99: 2.576 }[$("#zC").value], e = (+$("#zE").value || 5) / 100, p = (+$("#zP").value || 50) / 100, N = +$("#zN").value;
  let n = z * z * p * (1 - p) / (e * e); if (N > 0) n = n / (1 + (n - 1) / N);
  $("#zOut").textContent = `Minimum sample size: ${Math.ceil(n)} respondents.`;
}

const run = { ctrl: sim, logo: logo, data: stats, cal: cal, roi: roi, ss: ss };
document.addEventListener("input", e => { const d = e.target.closest(".demo"); if (d && run[d.id]) run[d.id](); });
document.addEventListener("change", e => { const d = e.target.closest(".demo"); if (d && run[d.id]) run[d.id](); });
drawStock(); Object.values(run).forEach(f => f());