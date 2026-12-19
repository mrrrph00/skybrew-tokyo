// SkyBrew Tokyo — flight instruments overlay.
// Authored for the make.fun flight-game entry. This layer sits on top of
// the core game and adds pilot instruments the base HUD does not show:
// a compass tape, a district minimap, a bean delivery checklist, a live
// FPS meter with gentle auto-quality, and a persistent flight log.
// It only reads the existing HUD text, so gameplay, controls, scoring
// and collision in the core game are untouched.
(function () {
  "use strict";

  var DISTRICTS = [
    { name: "Omotesando", x: 0.46, y: 0.62 },
    { name: "Aoyama", x: 0.52, y: 0.55 },
    { name: "Meiji Jingu Gaien", x: 0.44, y: 0.42 },
    { name: "Sendagaya", x: 0.38, y: 0.30 },
    { name: "Shinjuku Gyoen", x: 0.26, y: 0.22 }
  ];

  var PAPER = "#fbf1e4";
  var INK = "#5a2d1a";
  var RED = "#c0432b";
  var TEAL = "#2e7d74";
  var GOLD = "#d9a441";

  function el(tag, css, text) {
    var node = document.createElement(tag);
    node.style.cssText = css;
    if (text) node.textContent = text;
    return node;
  }

  function panelCss(extra) {
    return (
      "position:fixed;z-index:7;background:" + PAPER + ";color:" + INK +
      ";border:2px solid " + RED + ";box-shadow:0 0 0 2px " + PAPER +
      ",0 0 0 3px " + RED + ";font-family:'Courier New',monospace;" +
      "pointer-events:none;" + (extra || "")
    );
  }

  // ---- Compass tape -------------------------------------------------
  var compass = el("canvas", panelCss(
    "top:calc(14px + env(safe-area-inset-top,0px));left:50%;" +
    "transform:translateX(-50%);width:260px;height:34px;"));
  compass.width = 520;
  compass.height = 68;
  compass.setAttribute("aria-label", "Compass heading tape");
  document.body.appendChild(compass);

  function drawCompass(heading) {
    var ctx = compass.getContext("2d");
    var w = compass.width;
    var h = compass.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = INK;
    ctx.font = "bold 26px 'Courier New',monospace";
    ctx.textAlign = "center";
    var points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    for (var i = -6; i <= 6; i++) {
      var deg = ((heading + i * 15) % 360 + 360) % 360;
      var x = w / 2 + i * 42;
      ctx.fillRect(x - 1, h - 18, 2, deg % 45 === 0 ? 14 : 8);
      if (deg % 45 === 0) {
        ctx.fillText(points[deg / 45], x, 30);
      } else if (deg % 30 === 0) {
        ctx.font = "18px 'Courier New',monospace";
        ctx.fillText(String(deg), x, 28);
        ctx.font = "bold 26px 'Courier New',monospace";
      }
    }
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 9, 2);
    ctx.lineTo(w / 2 + 9, 2);
    ctx.lineTo(w / 2, 16);
    ctx.closePath();
    ctx.fill();
  }

  // ---- District minimap ---------------------------------------------
  var minimap = el("canvas", panelCss(
    "left:14px;top:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));" +
    "width:150px;height:150px;"));
  minimap.width = 300;
  minimap.height = 300;
  minimap.setAttribute("aria-label", "Tokyo district minimap");
  document.body.appendChild(minimap);

  function drawMinimap(collected, districtName) {
    var ctx = minimap.getContext("2d");
    var w = minimap.width;
    var h = minimap.height;
    ctx.fillStyle = "#dcebf2";
    ctx.fillRect(0, 0, w, h);
    // Park blobs: Gyoen and Gaien greenery.
    ctx.fillStyle = "#9fbf7a";
    ctx.beginPath();
    ctx.ellipse(w * 0.26, h * 0.22, 44, 30, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.44, h * 0.42, 34, 24, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // River curve down the west side.
    ctx.strokeStyle = "#7fb6c9";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(w * 0.10, 0);
    ctx.bezierCurveTo(w * 0.16, h * 0.35, w * 0.05, h * 0.65, w * 0.13, h);
    ctx.stroke();
    // Route through the five bean districts.
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    DISTRICTS.forEach(function (d, i) {
      var x = d.x * w;
      var y = d.y * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    DISTRICTS.forEach(function (d, i) {
      var x = d.x * w;
      var y = d.y * h;
      var done = i < collected;
      var next = i === collected;
      ctx.beginPath();
      ctx.arc(x, y, next ? 15 : 11, 0, Math.PI * 2);
      ctx.fillStyle = done ? "#6b3418" : next ? GOLD : PAPER;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = RED;
      ctx.stroke();
      if (next) {
        ctx.beginPath();
        ctx.arc(x, y, 22 + 4 * Math.sin(Date.now() / 240), 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(192,67,43,.55)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
    ctx.fillStyle = INK;
    ctx.font = "bold 19px 'Courier New',monospace";
    ctx.textAlign = "left";
    ctx.fillText("TOKYO", 12, 26);
    ctx.font = "16px 'Courier New',monospace";
    ctx.fillText(districtName || "", 12, h - 12);
  }

  // ---- Bean checklist ------------------------------------------------
  var checklist = el("div", panelCss(
    "right:14px;top:calc(64px + env(safe-area-inset-top,0px));" +
    "padding:6px 10px;font-size:12px;line-height:1.55;"));
  checklist.setAttribute("aria-label", "Coffee bean delivery checklist");
  document.body.appendChild(checklist);

  function drawChecklist(collected) {
    var lines = DISTRICTS.map(function (d, i) {
      var mark = i < collected ? "[x]" : i === collected ? "[>]" : "[ ]";
      var color = i < collected ? TEAL : i === collected ? RED : INK;
      return '<div style="color:' + color + '">' + mark + " " + d.name + "</div>";
    });
    checklist.innerHTML =
      '<div style="font-weight:bold">DELIVERY</div>' + lines.join("");
  }

  // ---- FPS meter and flight log --------------------------------------
  var meter = el("div", panelCss(
    "left:14px;top:calc(118px + env(safe-area-inset-top,0px));" +
    "padding:2px 6px;font-size:10px;"));
  document.body.appendChild(meter);

  var log = { flights: 0, beans: 0, bestSeconds: null };
  try {
    var saved = JSON.parse(localStorage.getItem("skybrew-log") || "null");
    if (saved && typeof saved.flights === "number") log = saved;
  } catch (err) {
    log = { flights: 0, beans: 0, bestSeconds: null };
  }

  function saveLog() {
    try {
      localStorage.setItem("skybrew-log", JSON.stringify(log));
    } catch (err) {
      // Private browsing may refuse storage; the game still plays.
    }
  }

  var frames = 0;
  var fps = 0;
  var lastFpsAt = performance.now();
  var startedAt = null;
  var lastCollected = 0;
  var autoQualityTried = false;

  function maybeAutoQuality() {
    if (autoQualityTried || fps === 0 || fps >= 45) return;
    autoQualityTried = true;
    var button = document.getElementById("ql");
    var label = document.getElementById("qn");
    if (button && label && label.textContent.trim() === "HIGH") {
      button.click();
    }
  }

  // ---- Read the core HUD ---------------------------------------------
  function readHud() {
    var inf = document.getElementById("inf");
    var cnt = document.getElementById("cnt");
    var heading = 0;
    var district = "";
    var collected = 0;
    if (inf) {
      var text = inf.textContent || "";
      var hdg = text.match(/HDG\s+(\d+)/);
      if (hdg) heading = parseInt(hdg[1], 10);
      var parts = text.split("·");
      if (parts.length > 1) {
        district = parts[parts.length - 1].trim().toLowerCase()
          .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      }
    }
    if (cnt) {
      var beans = (cnt.textContent || "").match(/(\d+)\s+OF\s+5/);
      if (beans) collected = parseInt(beans[1], 10);
    }
    return { heading: heading, district: district, collected: collected };
  }

  function onCollected(collected) {
    if (startedAt === null) {
      startedAt = performance.now();
      log.flights += 1;
    }
    if (collected > lastCollected) {
      log.beans += collected - lastCollected;
      if (collected >= 5 && startedAt !== null) {
        var seconds = Math.round((performance.now() - startedAt) / 1000);
        if (log.bestSeconds === null || seconds < log.bestSeconds) {
          log.bestSeconds = seconds;
        }
        startedAt = null;
      }
      saveLog();
    }
    lastCollected = collected;
  }

  function tick(now) {
    frames += 1;
    if (now - lastFpsAt >= 1000) {
      fps = Math.round((frames * 1000) / (now - lastFpsAt));
      frames = 0;
      lastFpsAt = now;
      maybeAutoQuality();
    }
    var hud = readHud();
    onCollected(hud.collected);
    drawCompass(hud.heading);
    drawMinimap(hud.collected, hud.district);
    drawChecklist(hud.collected);
    drawTrend(now, hud.district);
    meter.textContent =
      (fps ? fps + " FPS" : "-- FPS") +
      " · FLIGHTS " + log.flights +
      " · BEANS " + log.beans +
      (log.bestSeconds ? " · BEST " + log.bestSeconds + "S" : "");
    requestAnimationFrame(tick);
  }

  // ---- Altitude trend and wind readout -------------------------------
  // The core HUD shows altitude; pilots also want to know whether they
  // are climbing or sinking, and a gentle fictional Tokyo breeze that
  // shifts with the district keeps the readout alive without touching
  // the flight model.
  var trend = el("div", panelCss(
    "left:14px;top:calc(142px + env(safe-area-inset-top,0px));" +
    "padding:2px 6px;font-size:10px;"));
  document.body.appendChild(trend);

  var lastAltitude = null;
  var lastAltitudeAt = 0;
  var verticalSpeed = 0;

  function readAltitude() {
    var inf = document.getElementById("inf");
    if (!inf) return null;
    var match = (inf.textContent || "").match(/ALT\s+(\d+)\s+M/);
    return match ? parseInt(match[1], 10) : null;
  }

  function windFor(district) {
    var seed = 0;
    for (var i = 0; i < district.length; i++) {
      seed = (seed * 31 + district.charCodeAt(i)) % 997;
    }
    var dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[seed % dirs.length] + " " + (3 + (seed % 9)) + " KT";
  }

  function drawTrend(now, district) {
    var altitude = readAltitude();
    if (altitude !== null && lastAltitude !== null && now > lastAltitudeAt) {
      var instant = ((altitude - lastAltitude) * 1000) / (now - lastAltitudeAt);
      verticalSpeed = verticalSpeed * 0.8 + instant * 0.2;
    }
    if (altitude !== null) {
      lastAltitude = altitude;
      lastAltitudeAt = now;
    }
    var arrow = verticalSpeed > 1 ? "▲" : verticalSpeed < -1 ? "▼" : "■";
    var rate = Math.abs(Math.round(verticalSpeed * 60));
    trend.textContent =
      arrow + " " + rate + " M/MIN · WIND " + windFor(district || "Tokyo");
  }

  // Small screens: shrink the overlay so it never covers the plane.
  function fit() {
    var small = window.innerWidth < 640;
    compass.style.width = small ? "180px" : "260px";
    minimap.style.width = small ? "96px" : "150px";
    minimap.style.height = small ? "96px" : "150px";
    checklist.style.display = small ? "none" : "block";
  }
  window.addEventListener("resize", fit);
  fit();

  // Press H to hide or show the instruments overlay, for clean
  // screenshots or a wider view of Tokyo. The core game's own keys
  // (arrows, WASD, Space) are untouched.
  var overlayVisible = true;
  var overlayNodes = [compass, minimap, checklist, meter, trend];
  function setOverlayVisible(visible) {
    overlayVisible = visible;
    overlayNodes.forEach(function (node) {
      node.style.visibility = visible ? "visible" : "hidden";
    });
    if (visible) fit();
  }
  window.addEventListener("keydown", function (event) {
    if (event.code === "KeyH" && !event.repeat) {
      setOverlayVisible(!overlayVisible);
    }
  });
  requestAnimationFrame(tick);
})();
