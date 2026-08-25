/* ============================================================
   地球儀引擎 —— 要改地圖行為（旋轉、縮放、hover、上色）動這個檔
   文案與國家分組不在這裡，在 data/chapters.js
   ============================================================ */
(function () {
  "use strict";

  const canvas  = document.getElementById("globe");
  const ctx     = canvas.getContext("2d");
  const tooltip = document.getElementById("tooltip");

  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  const projection = d3.geoOrthographic().precision(0.4);
  const path       = d3.geoPath(projection, ctx);
  const graticule  = d3.geoGraticule10();

  let countries = [], borders = null, sphere = { type: "Sphere" };
  let chapterIndex = 0;
  let colorMap = new Map();      // 國名 → 顏色（當前章節）
  let strongSet = new Set();     // 當前章節要加粗國界的國家
  let mergeSet  = new Set();     // 當前章節要「當成一個國家」的國家（隱藏內部國界）
  let borderMode = "normal";     // normal 正常 | none 完全不畫國界 | soft 淡化
  let routes = [];               // 這章要畫的航線（大圓弧）
  let bordersDraw = null;        // 實際畫出來的國界 mesh（合併模式下會排掉內部線）
  let mergeOutline = null;       // 合併區塊的外框
  let worldTopo = null;
  let hovered = null;
  let autoSpin = true, spinPaused = false;
  let baseScale = 1;

  const PALETTE = {
    // 紙色底配色（Design Token 方向 B）：
    // 海用深墨藍當主體、陸地用紙色系，明暗關係與深底版相反。
    ocean:      "#1A2F4F",              // 墨藍海面 —— token --c-ink
    oceanEdge:  "#0B1F4D",              // 海緣壓深 —— token --vol1-blue-deep
    land:       "#E8E0C2",              // 陸地紙色 —— token --c-paper-deep
    border:     "rgba(26,47,79,0.32)",  // 國界 —— token --c-line-strong
    borderHi:   "#0F2D6B",              // highlight 國界 —— token --vol1-blue
    graticule:  "rgba(240,234,214,0.14)",// 經緯線：畫在深色海上，用紙色
    hover:      "#0F2D6B"
  };

  /* ---------- 尺寸 ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width  = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    baseScale = Math.min(W, H) / 2 - 24;
    projection.translate([W / 2, H / 2]);
    applyScale();
    render();
  }
  function applyScale() {
    const ch = CHAPTERS[chapterIndex];
    projection.scale(baseScale * (ch.scale || 1) * userZoom);
  }
  let userZoom = 1;

  // chapters.js 的 rotate 填的是「要看的經緯度」（東經正、北緯正），
  // d3 的 projection.rotate 方向相反，這裡統一換算。
  function focusToRotate(f) { return [-f[0], -f[1], 0]; }

  /* ---------- 繪製 ---------- */
  function render() {
    ctx.clearRect(0, 0, W, H);

    // 海洋
    ctx.beginPath(); path(sphere);
    ctx.fillStyle = PALETTE.ocean; ctx.fill();

    // 經緯線
    ctx.beginPath(); path(graticule);
    ctx.strokeStyle = PALETTE.graticule; ctx.lineWidth = 0.6; ctx.stroke();

    // 陸地：先畫沒被著色的，再畫著色的（著色的疊在上面比較顯眼）
    const plain = [], tinted = [];
    for (const f of countries) {
      (colorMap.has(f.properties.name) ? tinted : plain).push(f);
    }
    for (const f of plain) {
      ctx.beginPath(); path(f);
      ctx.fillStyle = PALETTE.land; ctx.fill();
    }
    for (const f of tinted) {
      ctx.beginPath(); path(f);
      ctx.fillStyle = colorMap.get(f.properties.name); ctx.fill();
    }

    // 國界（borderMode === "none" 時完全不畫 —— 用在「還沒有國界的世界」）
    if (borderMode !== "none") {
      ctx.beginPath(); path(bordersDraw || borders);
      ctx.strokeStyle = PALETTE.border;
      ctx.lineWidth = borderMode === "soft" ? 0.4 : 0.7;
      ctx.globalAlpha = borderMode === "soft" ? 0.35 : 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 合併區塊的外框（讓「一整個國家」的輪廓清楚）
    if (mergeOutline) {
      ctx.beginPath(); path(mergeOutline);
      ctx.strokeStyle = PALETTE.border; ctx.lineWidth = 1.4; ctx.stroke();
    }

    // 這章要強調的國界（例如蘇聯解體那章）
    if (strongSet.size) {
      ctx.lineWidth = 1.6; ctx.strokeStyle = PALETTE.borderHi;
      for (const f of countries) {
        if (!strongSet.has(f.properties.name)) continue;
        ctx.beginPath(); path(f); ctx.stroke();
      }
    }

    // 航線（大圓弧，會貼著球面繞，轉到背面自動被裁掉）
    for (const r of routes) {
      const line = { type: "LineString", coordinates: r.path };
      ctx.beginPath(); path(line);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width || 2;
      if (r.dashed) ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 端點小圓
      for (const pt of [r.path[0], r.path[r.path.length - 1]]) {
        const xy = projection(pt);
        if (!xy) continue;
        // 背面的點不畫：用 geoDistance 判斷是否在可見半球
        const center = [-projection.rotate()[0], -projection.rotate()[1]];
        if (d3.geoDistance(pt, center) > Math.PI / 2) continue;
        ctx.beginPath();
        ctx.arc(xy[0], xy[1], 3, 0, 2 * Math.PI);
        ctx.fillStyle = r.color; ctx.fill();
      }
    }

    // hover 外框
    if (hovered) {
      ctx.beginPath(); path(hovered);
      ctx.strokeStyle = PALETTE.hover; ctx.lineWidth = 1.8; ctx.stroke();
    }

    // 地球外緣
    ctx.beginPath(); path(sphere);
    ctx.strokeStyle = PALETTE.oceanEdge; ctx.lineWidth = 1.2; ctx.stroke();
  }

  /* ---------- 章節 ---------- */
  function applyChapter(i, animate) {
    chapterIndex = (i + CHAPTERS.length) % CHAPTERS.length;
    const ch = CHAPTERS[chapterIndex];

    colorMap = new Map();
    for (const g of ch.groups) for (const n of g.countries) colorMap.set(n, g.color);
    strongSet = ch.showBorders === "highlight"
      ? new Set(ch.groups.flatMap(g => g.countries)) : new Set();

    borderMode = ch.borders || "normal";

    // 背景歷史照片（章節填 image 才有；淡入淡出）
    const bg = document.getElementById("bg");
    const bgImg = document.getElementById("bg-img");
    const bgCredit = document.getElementById("bg-credit");
    if (ch.image && ch.image.src) {
      if (bgImg.getAttribute("src") !== ch.image.src) bgImg.src = ch.image.src;
      bg.classList.add("on");
      bgCredit.textContent = ch.image.credit || "";
    } else {
      bg.classList.remove("on");
      bgCredit.textContent = "";
    }

    // 航線：把起訖點插值成大圓弧（40 段夠平滑）
    routes = (ch.routes || []).map(r => {
      const pts = [];
      for (let i = 0; i < r.via.length - 1; i++) {
        const interp = d3.geoInterpolate(r.via[i], r.via[i + 1]);
        const steps = i === r.via.length - 2 ? 40 : 39;
        for (let k = 0; k <= steps; k++) pts.push(interp(k / 40));
      }
      return { path: pts, color: r.color, width: r.width, dashed: r.dashed };
    });

    // 合併模式：把這章指定的組畫成「一整塊」，內部國界不畫
    mergeSet = new Set();
    if (ch.mergeGroups && worldTopo) {
      for (const label of ch.mergeGroups) {
        const g = ch.groups.find(x => x.label === label);
        if (g) for (const n of g.countries) mergeSet.add(n);
      }
    }
    if (mergeSet.size) {
      const inM = o => mergeSet.has(o.properties.name);
      bordersDraw = topojson.mesh(worldTopo, worldTopo.objects.countries,
        (a, b) => a !== b && !(inM(a) && inM(b)));
      mergeOutline = topojson.mesh(worldTopo, worldTopo.objects.countries,
        (a, b) => (inM(a) !== inM(b)) || (a === b && inM(a)));
    } else {
      bordersDraw = borders; mergeOutline = null;
    }

    // 封面／片尾：走置中版型
    const isCover = !!ch.cover;
    document.body.classList.toggle("cover-mode", isCover);
    if (isCover) {
      const c = ch.cover;
      document.getElementById("cover-kicker").textContent = c.kicker || "";
      document.getElementById("cover-title").textContent  = c.title || "";
      document.getElementById("cover-sub").textContent    = c.sub || "";
      document.getElementById("cover-foot").textContent   = c.foot || "";
      const list = document.getElementById("cover-list");
      list.innerHTML = "";
      for (const row of (c.list || [])) {
        const el = document.createElement("div");
        el.className = "row";
        const a = document.createElement("span"); a.className = "role"; a.textContent = row[0];
        const b = document.createElement("span"); b.className = "who";  b.textContent = row[1];
        el.appendChild(a); el.appendChild(b); list.appendChild(el);
      }
    }

    // 文字
    document.getElementById("year").textContent  = ch.year;
    document.getElementById("title").textContent = ch.title;
    // 封面／片尾沒有年份與標題，整張卡片要收起來，否則留下空白色塊
    const card = document.getElementById("head-card");
    if (card) card.style.display = (ch.year || ch.title) ? "" : "none";

    const noteEl = document.getElementById("note");
    noteEl.textContent = ch.note || "";
    noteEl.style.display = ch.note ? "" : "none";
    noteEl.scrollTop = 0;
    // 提詞若被裁掉，掛 .can-scroll 讓底部漸層與「▾ 還有」浮出來。
    // 手機沒有捲軸可看，不提示的話讀者會以為內容就到這裡。
    syncNoteFade();

    // 圖例
    const lg = document.getElementById("legend");
    lg.innerHTML = "";
    for (const g of ch.groups) {
      const el = document.createElement("div");
      el.className = "legend-item";
      el.innerHTML = '<span class="swatch" style="background:' + g.color + '"></span>' +
                     '<span>' + g.label + '</span>';
      lg.appendChild(el);
    }

    // 進度
    document.getElementById("progress").textContent =
      (chapterIndex + 1) + " / " + CHAPTERS.length;
    document.querySelectorAll(".dot").forEach((d, k) => {
      const on = k === chapterIndex;
      d.classList.toggle("on", on);
      // 窄螢幕的圓點列會橫向捲動，把目前這顆帶進視野
      if (on && d.scrollIntoView) {
        d.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      }
    });

    userZoom = 1;
    const target = focusToRotate(ch.rotate);
    if (animate === false) {
      projection.rotate(target); applyScale(); render(); return;
    }
    const from = projection.rotate();
    const iRot = d3.interpolate(from, target);
    const fromScale = projection.scale();
    applyScale();
    const toScale = projection.scale();
    projection.scale(fromScale);
    const iScale = d3.interpolate(fromScale, toScale);

    if (window.__t) window.__t.stop();
    window.__t = d3.timer(function (el) {
      const t = Math.min(1, el / 900);
      const e = t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;   // easeInOutCubic
      projection.rotate(iRot(e)).scale(iScale(e));
      render();
      if (t === 1) { window.__t.stop(); window.__t = null; }
    });
  }

  /* ---------- 互動：拖曳旋轉 ---------- */
  let dragStart = null, rotStart = null;
  canvas.addEventListener("pointerdown", e => {
    dragStart = [e.offsetX, e.offsetY];
    rotStart  = projection.rotate();
    spinPaused = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    if (window.__t) { window.__t.stop(); window.__t = null; }
  });
  canvas.addEventListener("pointermove", e => {
    if (dragStart) {
      const k = 0.35 * (baseScale / projection.scale()) * 1.6;
      const dx = (e.offsetX - dragStart[0]) * k;
      const dy = (e.offsetY - dragStart[1]) * k;
      projection.rotate([
        rotStart[0] + dx,
        Math.max(-85, Math.min(85, rotStart[1] - dy)),
        rotStart[2]
      ]);
      render();
    } else {
      hoverAt(e.offsetX, e.offsetY, e.clientX, e.clientY);
    }
  });
  function endDrag(e) {
    if (!dragStart) return;
    dragStart = null; canvas.style.cursor = "grab";
    setTimeout(() => { spinPaused = false; }, 1500);
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => {
    hovered = null; tooltip.style.display = "none"; render();
  });

  /* ---------- 互動：hover 顯示國名 ---------- */
  function hoverAt(ox, oy, cx, cy) {
    const inv = projection.invert([ox, oy]);
    let found = null;
    if (inv && isFinite(inv[0]) && isFinite(inv[1])) {
      // 先確認點在球面上（正射投影球外會 invert 出邊緣值）
      const dx = ox - W / 2, dy = oy - H / 2;
      if (Math.sqrt(dx*dx + dy*dy) <= projection.scale()) {
        for (const f of countries) {
          if (d3.geoContains(f, inv)) { found = f; break; }
        }
      }
    }
    if (found !== hovered) { hovered = found; render(); }
    if (found) {
      const en = found.properties.name;
      tooltip.textContent = (NAMES_ZH[en] || en);
      tooltip.style.display = "block";
      tooltip.style.left = (cx + 14) + "px";
      tooltip.style.top  = (cy + 14) + "px";
    } else {
      tooltip.style.display = "none";
    }
  }

  /* ---------- 互動：滾輪縮放 ---------- */
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    userZoom = Math.max(0.6, Math.min(4, userZoom * (e.deltaY < 0 ? 1.12 : 1/1.12)));
    applyScale(); render();
  }, { passive: false });

  /* ---------- 自動微轉 ---------- */
  d3.timer(function () {
    if (!autoSpin || spinPaused || dragStart || window.__t) return;
    const r = projection.rotate();
    projection.rotate([r[0] + 0.055, r[1], r[2]]);
    render();
  });

  /* ---------- 鍵盤與按鈕 ---------- */
  function go(d) { applyChapter(chapterIndex + d, true); }

  // 點完按鈕就把焦點移開：否則按鈕保持 focus 時，空白鍵會同時觸發
  // 按鈕的 click 和下面的鍵盤處理器，一次跳兩章。
  function bindNav(id, d) {
    const el = document.getElementById(id);
    el.onclick = e => { e.currentTarget.blur(); go(d); };
  }
  bindNav("prev", -1);
  bindNav("next", 1);

  document.addEventListener("keydown", e => {
    // 焦點在按鈕上時交給按鈕自己處理，避免重複觸發
    const onButton = document.activeElement &&
                     document.activeElement.tagName === "BUTTON";
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault(); if (!onButton) go(1);
    }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (!onButton) go(-1); }
    else if (e.key === "n") {  // n = 收起/展開提詞
      document.body.classList.toggle("hide-note");
    } else if (e.key === "r") {
      autoSpin = !autoSpin;
    }
  });

  /* ---------- 載入 ---------- */
  d3.json("/world-borders/lib/world-110m.json").then(world => {
    worldTopo = world;
    countries = topojson.feature(world, world.objects.countries).features;
    borders   = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);
    bordersDraw = borders;

    // 建進度點
    const dots = document.getElementById("dots");
    CHAPTERS.forEach((c, i) => {
      const d = document.createElement("button");
      d.className = "dot"; d.title = c.year + "　" + c.title;
      d.onclick = e => { e.currentTarget.blur(); applyChapter(i, true); };
      dots.appendChild(d);
    });

    // 提詞捲到底時把漸層收起來
    document.getElementById("note").addEventListener("scroll", syncNoteFade, { passive: true });
    window.addEventListener("resize", syncNoteFade);

    // 除錯接口：在 console 打 __globe 可以看到目前狀態
    window.__globe = {
      projection, countries, hoverAt,
      goTo: i => applyChapter(i, true),
      get chapter() { return CHAPTERS[chapterIndex]; },
      get colors() { return colorMap; },
      countryAt: (lon, lat) => {
        const f = countries.find(x => d3.geoContains(x, [lon, lat]));
        return f ? (NAMES_ZH[f.properties.name] || f.properties.name) : null;
      }
    };

    window.addEventListener("resize", resize);
    resize();
    applyChapter(0, false);
    document.getElementById("loading").style.display = "none";
  }).catch(err => {
    document.getElementById("loading").textContent =
      "地圖資料載不到：" + err.message + "（要用本機伺服器開，不能直接雙擊 HTML）";
  });
})();

// 提詞區溢出提示：內容被裁切時顯示底部漸層 +「▾ 還有」，捲到底就收起來。
// 桌機有捲軸看得出來，手機沒有，所以要另外給訊號。
function syncNoteFade() {
  const el = document.getElementById("note");
  const wrap = document.getElementById("note-wrap");
  if (!el || !wrap) return;
  const cut = el.scrollHeight > el.clientHeight + 2;
  wrap.classList.toggle("can-scroll", cut);
  const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
  wrap.classList.toggle("at-end", atEnd);
}
