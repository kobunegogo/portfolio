/**
 * ヒーローセクション 昼夜サイクル
 *
 * 120秒で1周期：朝(10%) → 昼(25%) → 夕方(15%) → 夜(50%)
 * requestAnimationFrame による滑らかなアニメーション
 * 夜フェーズから開始
 */
(function () {
  "use strict";

  var CYCLE_MS = 90000;
  var START_OFFSET = 0.5; // 夜から開始

  // ===== 色補間ユーティリティ =====

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(rgb) {
    return (
      "#" +
      ((1 << 24) | (rgb[0] << 16) | (rgb[1] << 8) | rgb[2])
        .toString(16)
        .slice(1)
    );
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  /** キーフレーム配列から色配列を補間して返す */
  function lerpColors(keyframes, progress) {
    var i = 0;
    while (i < keyframes.length - 1 && keyframes[i + 1].t <= progress) i++;

    var kf0 = keyframes[i];
    var kf1 = keyframes[Math.min(i + 1, keyframes.length - 1)];
    if (kf0.t === kf1.t) return kf0.colors.slice();

    var t = smoothstep((progress - kf0.t) / (kf1.t - kf0.t));

    return kf0.colors.map(function (c, idx) {
      var a = hexToRgb(c);
      var b = hexToRgb(kf1.colors[idx]);
      return rgbToHex([
        Math.round(lerp(a[0], b[0], t)),
        Math.round(lerp(a[1], b[1], t)),
        Math.round(lerp(a[2], b[2], t)),
      ]);
    });
  }

  /** キーフレーム配列から数値を補間して返す */
  function lerpValue(keyframes, progress) {
    var i = 0;
    while (i < keyframes.length - 1 && keyframes[i + 1].t <= progress) i++;

    var kf0 = keyframes[i];
    var kf1 = keyframes[Math.min(i + 1, keyframes.length - 1)];
    if (kf0.t === kf1.t) return kf0.v;

    var t = smoothstep((progress - kf0.t) / (kf1.t - kf0.t));
    return lerp(kf0.v, kf1.v, t);
  }

  /** キーフレーム配列から {r,g,b,a} を補間して返す */
  function lerpRgba(keyframes, progress) {
    var i = 0;
    while (i < keyframes.length - 1 && keyframes[i + 1].t <= progress) i++;

    var kf0 = keyframes[i];
    var kf1 = keyframes[Math.min(i + 1, keyframes.length - 1)];
    if (kf0.t === kf1.t) return kf0.v;

    var t = smoothstep((progress - kf0.t) / (kf1.t - kf0.t));
    return {
      r: Math.round(lerp(kf0.v.r, kf1.v.r, t)),
      g: Math.round(lerp(kf0.v.g, kf1.v.g, t)),
      b: Math.round(lerp(kf0.v.b, kf1.v.b, t)),
      a: lerp(kf0.v.a, kf1.v.a, t),
    };
  }

  // =========================================================
  // キーフレームデータ
  // =========================================================

  // 空グラデーション（7色ストップ: 0% / 18% / 38% / 52% / 68% / 85% / 100%）
  var SKY = [
    {
      t: 0.0,
      colors: [
        "#050510",
        "#0a0e2a",
        "#0f1b4d",
        "#1a2a6c",
        "#2e4a8a",
        "#c06848",
        "#e8a87c",
      ],
    },
    {
      t: 0.06,
      colors: [
        "#1a3a6a",
        "#2a5a88",
        "#4a80a8",
        "#78b0d0",
        "#a0d0e8",
        "#dcc090",
        "#f0d8b0",
      ],
    },
    {
      t: 0.12,
      colors: [
        "#1870a0",
        "#2a90c0",
        "#50b0d8",
        "#78c8e8",
        "#98daf0",
        "#b0e8f4",
        "#c8f0ff",
      ],
    },
    {
      t: 0.25,
      colors: [
        "#1878a8",
        "#2a98c8",
        "#58b8e0",
        "#80d0f0",
        "#a0e0f8",
        "#b8e8fc",
        "#d0f4ff",
      ],
    },
    {
      t: 0.35,
      colors: [
        "#1868a0",
        "#2a88b8",
        "#50a8d0",
        "#78c0e0",
        "#98d0e8",
        "#b0d8e8",
        "#c0e4f0",
      ],
    },
    {
      t: 0.43,
      colors: [
        "#0a1040",
        "#1a2060",
        "#3a3070",
        "#804848",
        "#c06040",
        "#e08850",
        "#f0b068",
      ],
    },
    {
      t: 0.5,
      colors: [
        "#050510",
        "#080820",
        "#0c1030",
        "#101840",
        "#141830",
        "#100a20",
        "#0c0818",
      ],
    },
    {
      t: 0.65,
      colors: [
        "#030308",
        "#050510",
        "#080820",
        "#0a0e28",
        "#0c1030",
        "#0a0e28",
        "#080a20",
      ],
    },
    {
      t: 0.9,
      colors: [
        "#040410",
        "#070818",
        "#0a0e2a",
        "#101840",
        "#182050",
        "#1a2858",
        "#1a2a5a",
      ],
    },
    {
      t: 1.0,
      colors: [
        "#050510",
        "#0a0e2a",
        "#0f1b4d",
        "#1a2a6c",
        "#2e4a8a",
        "#c06848",
        "#e8a87c",
      ],
    },
  ];

  // 海グラデーション（3色ストップ: 0% / 40% / 100%）
  var SEA = [
    { t: 0.0, colors: ["#0c1a3d", "#091230", "#060e28"] },
    { t: 0.06, colors: ["#1a4060", "#123050", "#0a2040"] },
    { t: 0.12, colors: ["#1a5a80", "#155060", "#0f3a50"] },
    { t: 0.25, colors: ["#1a6890", "#156078", "#104a60"] },
    { t: 0.35, colors: ["#1a5a80", "#155060", "#0f3a50"] },
    { t: 0.43, colors: ["#1a3050", "#122040", "#0a1530"] },
    { t: 0.5, colors: ["#0c1a3d", "#091230", "#060e28"] },
    { t: 0.65, colors: ["#080e28", "#060a20", "#040818"] },
    { t: 1.0, colors: ["#0c1a3d", "#091230", "#060e28"] },
  ];

  // 星の不透明度
  var STARS = [
    { t: 0.0, v: 0.3 },
    { t: 0.06, v: 0.05 },
    { t: 0.1, v: 0 },
    { t: 0.35, v: 0 },
    { t: 0.43, v: 0.1 },
    { t: 0.5, v: 0.5 },
    { t: 0.6, v: 0.85 },
    { t: 0.7, v: 1.0 },
    { t: 0.9, v: 0.8 },
    { t: 1.0, v: 0.3 },
  ];

  // 水平線グロー（RGBA）
  var GLOW = [
    { t: 0.0, v: { r: 232, g: 168, b: 124, a: 0.35 } },
    { t: 0.04, v: { r: 245, g: 190, b: 130, a: 0.55 } },
    { t: 0.08, v: { r: 220, g: 200, b: 160, a: 0.25 } },
    { t: 0.15, v: { r: 180, g: 220, b: 240, a: 0.1 } },
    { t: 0.25, v: { r: 160, g: 210, b: 240, a: 0.08 } },
    { t: 0.35, v: { r: 200, g: 200, b: 220, a: 0.1 } },
    { t: 0.4, v: { r: 245, g: 155, b: 85, a: 0.5 } },
    { t: 0.47, v: { r: 200, g: 80, b: 40, a: 0.3 } },
    { t: 0.55, v: { r: 40, g: 20, b: 40, a: 0.05 } },
    { t: 0.7, v: { r: 20, g: 20, b: 40, a: 0.03 } },
    { t: 0.92, v: { r: 50, g: 35, b: 70, a: 0.08 } },
    { t: 1.0, v: { r: 232, g: 168, b: 124, a: 0.35 } },
  ];

  // =========================================================
  // 天体（太陽・月）の軌道計算
  // =========================================================

  /**
   * startT〜endT の区間で左→右の放物線弧を描く
   * 返り値: { x: %, y: %, opacity: 0-1 }
   */
  function calcArc(progress, startT, endT) {
    var t = Math.max(0, Math.min(1, (progress - startT) / (endT - startT)));

    var x = lerp(8, 92, t);

    var arcHeight = 48;
    var horizonY = 66;
    var y = horizonY - arcHeight * Math.sin(t * Math.PI);

    // 出入り時のフェード
    var opacity = 1;
    var fade = 0.08;
    if (t < fade) opacity = t / fade;
    else if (t > 1 - fade) opacity = (1 - t) / fade;

    return { x: x, y: y, opacity: Math.max(0, Math.min(1, opacity)) };
  }

  // =========================================================
  // レンダリング
  // =========================================================

  var els = {};

  function render(progress) {
    // --- 空 ---
    var sky = lerpColors(SKY, progress);
    els.sky.style.background =
      "linear-gradient(180deg," +
      sky[0] +
      " 0%," +
      sky[1] +
      " 18%," +
      sky[2] +
      " 38%," +
      sky[3] +
      " 52%," +
      sky[4] +
      " 68%," +
      sky[5] +
      " 85%," +
      sky[6] +
      " 100%)";

    // --- 海 ---
    var sea = lerpColors(SEA, progress);
    els.sea.style.background =
      "linear-gradient(180deg," +
      sea[0] +
      " 0%," +
      sea[1] +
      " 40%," +
      sea[2] +
      " 100%)";

    // --- 星 ---
    els.stars.style.opacity = lerpValue(STARS, progress);

    // --- 水平線グロー ---
    var g = lerpRgba(GLOW, progress);
    els.glow.style.background =
      "radial-gradient(ellipse 50% 100% at 50% 100%," +
      "rgba(" +
      g.r +
      "," +
      g.g +
      "," +
      g.b +
      "," +
      g.a +
      ") 0%," +
      "rgba(" +
      g.r +
      "," +
      g.g +
      "," +
      g.b +
      "," +
      g.a * 0.4 +
      ") 40%," +
      "transparent 70%)";

    // --- 太陽（0.00 – 0.50）---
    if (progress < 0.52) {
      var sun = calcArc(progress, 0.0, 0.5);
      els.sun.style.left = sun.x + "%";
      els.sun.style.top = sun.y + "%";
      els.sun.style.opacity = sun.opacity;
    } else {
      els.sun.style.opacity = 0;
    }

    // --- 月（0.50 – 1.00）---
    if (progress > 0.48) {
      var moon = calcArc(progress, 0.5, 1.0);
      els.moon.style.left = moon.x + "%";
      els.moon.style.top = moon.y + "%";
      els.moon.style.opacity = progress < 0.5 ? 0 : moon.opacity;
    } else {
      els.moon.style.opacity = 0;
    }
  }

  // =========================================================
  // アニメーションループ
  // =========================================================

  var startTime = null;

  function tick(timestamp) {
    if (!startTime) startTime = timestamp;

    var elapsed = timestamp - startTime;
    var progress = (elapsed / CYCLE_MS + START_OFFSET) % 1;

    render(progress);
    requestAnimationFrame(tick);
  }

  // =========================================================
  // 初期化
  // =========================================================

  function init() {
    els.sky = document.querySelector(".hero__sky");
    els.stars = document.querySelector(".hero__stars");
    els.sun = document.querySelector(".hero__sun");
    els.moon = document.querySelector(".hero__moon");
    els.sea = document.querySelector(".hero__sea");
    els.glow = document.querySelector(".hero__horizon-glow");

    if (!els.sky) return;

    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

// =========================================================
// スクロール フェードインアニメーション（IntersectionObserver）
// =========================================================
(function () {
  "use strict";

  function initFadeIn() {
    var targets = document.querySelectorAll(".fade-in");
    if (!targets.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFadeIn);
  } else {
    initFadeIn();
  }
})();

// =========================================================
// タイムライン 船の成長アニメーション
// =========================================================
(function () {
  "use strict";

  function initBoatGrowth() {
    var boat = document.querySelector(".timeline__boat");
    var items = document.querySelectorAll(".timeline__item");
    if (!boat || !items.length) return;

    var visibleItems = {};
    var currentStage = 0;

    function updateStage() {
      var maxIndex = -1;
      for (var key in visibleItems) {
        if (visibleItems.hasOwnProperty(key)) {
          var k = parseInt(key, 10);
          if (k > maxIndex) maxIndex = k;
        }
      }

      // items 0-1: stage 0 (船体のみ)
      // items 2-3: stage 1 (オール)
      // items 4-5: stage 2 (帆)
      // items 6-7: stage 3 (船体拡張)
      // item  8:   stage 4 (エンジン)
      var newStage = 0;
      if (maxIndex >= 8) newStage = 4;
      else if (maxIndex >= 6) newStage = 3;
      else if (maxIndex >= 4) newStage = 2;
      else if (maxIndex >= 2) newStage = 1;

      if (newStage !== currentStage) {
        boat.classList.remove("boat--stage-" + currentStage);
        boat.classList.add("boat--stage-" + newStage);
        currentStage = newStage;
      }
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var idx = Array.prototype.indexOf.call(items, entry.target);
          if (entry.isIntersecting) {
            visibleItems[idx] = true;
          } else {
            delete visibleItems[idx];
          }
        });
        updateStage();
      },
      { threshold: 0.3 },
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBoatGrowth);
  } else {
    initBoatGrowth();
  }
})();
