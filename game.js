// G0094: Road Planner - Initial Game Structure & Core Loop

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // HUD elements
  const hudLevel = document.getElementById("hud-level");
  const hudConnected = document.getElementById("hud-connected");
  const hudCost = document.getElementById("hud-cost");
  const hudScore = document.getElementById("hud-score");
  const hudTimer = document.getElementById("hud-timer");
  const statusHint = document.getElementById("status-hint");

  // Buttons & Screens
  const btnMenu = document.getElementById("btn-menu");
  const btnUndo = document.getElementById("btn-undo");
  const btnRestart = document.getElementById("btn-restart");

  const titleScreen = document.getElementById("title-screen");
  const levelSelectScreen = document.getElementById("level-select-screen");
  const levelGrid = document.getElementById("level-grid");
  const instructionsScreen = document.getElementById("instructions-screen");
  const exitScreen = document.getElementById("exit-screen");

  const btnPlay = document.getElementById("btn-play");
  const btnLevelsBack = document.getElementById("btn-levels-back");
  const btnInstructions = document.getElementById("btn-instructions");
  const btnExit = document.getElementById("btn-exit");
  const btnInstructionsBack = document.getElementById("btn-instructions-back");
  const btnInstructionsPlay = document.getElementById("btn-instructions-play");
  const btnExitReturn = document.getElementById("btn-exit-return");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const btnOverlayPrimary = document.getElementById("btn-overlay-primary");
  const btnOverlaySecondary = document.getElementById("btn-overlay-secondary");

  // Animated background network for the title screen
  const bgNodes = [
    { x: 95, y: 110 },
    { x: 240, y: 70 },
    { x: 180, y: 260 },
    { x: 110, y: 430 },
    { x: 320, y: 390 },
    { x: 470, y: 95 },
    { x: 520, y: 270 },
    { x: 490, y: 460 },
    { x: 690, y: 115 },
    { x: 740, y: 320 },
    { x: 660, y: 445 },
    { x: 865, y: 145 },
    { x: 870, y: 405 }
  ];
  const bgEdges = [
    [0, 1], [0, 2], [1, 5], [2, 3], [2, 4], [3, 4],
    [1, 2], [4, 6], [4, 7], [5, 6], [5, 8], [6, 8],
    [6, 9], [7, 10], [8, 11], [8, 9], [9, 10], [9, 12], [11, 12], [10, 12]
  ];

  const SETTLEMENT_RADIUS = 22;

  const PROGRESS_KEY = "road_planner_progress_v1";

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.completed === "object") {
          return parsed;
        }
      }
    } catch (_) {}
    return { completed: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress));
    } catch (_) {}
  }

  const state = {
    mode: "title", // title | level_select | instructions | exit | playing | level_complete | win | lose
    levelIndex: 0,
    level: null,
    roads: [], // { a: id, b: id, cost: number }
    obstacles: [],
    selectedId: null,
    hoverId: null,
    mouse: { x: 0, y: 0 },
    timeRemaining: null,
    totalCost: 0,
    score: 0,
    lastTimestamp: 0,
    pulse: 0,
    progress: loadProgress()
  };

  function isLevelUnlocked(index) {
    if (index === 0) return true;
    const prevId = LEVELS[index - 1].id;
    return Boolean(state.progress.completed[prevId]);
  }

  function renderLevelSelect() {
    levelGrid.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const unlocked = isLevelUnlocked(idx);
      const best = state.progress.completed[lvl.id];
      const isCompleted = Boolean(best);

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (unlocked ? "" : " locked") + (isCompleted ? " completed" : "");
      card.disabled = !unlocked;

      const diffClass = `diff-${lvl.difficulty.toLowerCase()}`;
      const timerText = lvl.timeLimit ? `${lvl.timeLimit}s timer` : "No timer";
      const statusText = !unlocked
        ? `🔒 Complete Level ${LEVELS[idx - 1].id} to unlock`
        : isCompleted
          ? `✔ Completed • Best $${best.bestCost}`
          : "▶ Play Level";

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">Level ${lvl.id}</span>
          <span class="diff-badge ${diffClass}">${lvl.difficulty}</span>
        </div>
        <div class="level-name">${lvl.name}</div>
        <div class="level-meta">${lvl.settlements.length} settlements &bull; $${lvl.budget} budget &bull; ${timerText}</div>
        <div class="level-status">${statusText}</div>
      `;

      if (unlocked) {
        card.addEventListener("click", () => loadLevel(idx, idx === 0));
      }

      levelGrid.appendChild(card);
    });
  }

  function cloneObstacles(list) {
    return list.map((o) => ({ ...o }));
  }

  function setActiveScreen(screenName) {
    titleScreen.classList.toggle("is-hidden", screenName !== "title");
    levelSelectScreen.classList.toggle("is-hidden", screenName !== "level_select");
    instructionsScreen.classList.toggle("is-hidden", screenName !== "instructions");
    exitScreen.classList.toggle("is-hidden", screenName !== "exit");
    if (screenName === "level_select") {
      renderLevelSelect();
    }
  }

  function loadLevel(index, resetScore = false) {
    state.levelIndex = index;
    state.level = LEVELS[index];
    state.roads = [];
    state.obstacles = cloneObstacles(state.level.obstacles);
    state.selectedId = null;
    state.hoverId = null;
    state.totalCost = 0;
    state.timeRemaining = state.level.timeLimit;
    if (resetScore) state.score = 0;
    state.mode = "playing";
    setActiveScreen(null);
    hideOverlay();
    setStatus(`Level ${state.level.id}: ${state.level.name} — ${state.level.description}`);
    updateHUD();
  }

  function showOverlay(title, message, primaryLabel, onPrimary, secondaryLabel = null, onSecondary = null) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    btnOverlayPrimary.textContent = primaryLabel;
    btnOverlayPrimary.onclick = onPrimary;

    if (secondaryLabel && onSecondary) {
      btnOverlaySecondary.textContent = secondaryLabel;
      btnOverlaySecondary.onclick = onSecondary;
      btnOverlaySecondary.classList.remove("hidden");
    } else {
      btnOverlaySecondary.classList.add("hidden");
      btnOverlaySecondary.onclick = null;
    }

    overlay.classList.remove("hidden");
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
  }

  function setStatus(text) {
    statusHint.textContent = text;
  }

  function getSettlement(id) {
    return state.level.settlements.find((s) => s.id === id) || null;
  }

  function distance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function getRoadCost(a, b) {
    return Math.round(distance(a, b) * state.level.costPerPixel);
  }

  function roadExists(idA, idB) {
    return state.roads.some(
      (r) => (r.a === idA && r.b === idB) || (r.a === idB && r.b === idA)
    );
  }

  // Segment vs Axis-Aligned Rectangle collision check
  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    const minX = rect.x;
    const maxX = rect.x + rect.w;
    const minY = rect.y;
    const maxY = rect.y + rect.h;

    if (x1 >= minX && x1 <= maxX && y1 >= minY && y1 <= maxY) return true;
    if (x2 >= minX && x2 <= maxX && y2 >= minY && y2 <= maxY) return true;

    return (
      segmentsIntersect(x1, y1, x2, y2, minX, minY, maxX, minY) ||
      segmentsIntersect(x1, y1, x2, y2, maxX, minY, maxX, maxY) ||
      segmentsIntersect(x1, y1, x2, y2, maxX, maxY, minX, maxY) ||
      segmentsIntersect(x1, y1, x2, y2, minX, maxY, minX, minY)
    );
  }

  function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
    const d1 = cross(x3, y3, x4, y4, x1, y1);
    const d2 = cross(x3, y3, x4, y4, x2, y2);
    const d3 = cross(x1, y1, x2, y2, x3, y3);
    const d4 = cross(x1, y1, x2, y2, x4, y4);
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
      return true;
    }
    return false;
  }

  function cross(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }

  function isRoadBlocked(a, b) {
    return state.obstacles.some((o) => segmentIntersectsRect(a.x, a.y, b.x, b.y, o));
  }

  function getConnectedCount() {
    const settlements = state.level.settlements;
    if (settlements.length === 0) return 0;

    const adj = new Map();
    for (const s of settlements) adj.set(s.id, []);
    for (const r of state.roads) {
      adj.get(r.a).push(r.b);
      adj.get(r.b).push(r.a);
    }

    const visited = new Set([settlements[0].id]);
    const queue = [settlements[0].id];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const next of adj.get(curr)) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    return visited.size;
  }

  function recalcTotalCost() {
    state.totalCost = state.roads.reduce((sum, r) => sum + r.cost, 0);
  }

  function checkLevelStatus() {
    recalcTotalCost();
    const connected = getConnectedCount();
    const total = state.level.settlements.length;

    if (state.totalCost > state.level.budget) {
      state.mode = "lose";
      showOverlay(
        "Budget Exceeded",
        `Your roads cost $${state.totalCost}, exceeding the $${state.level.budget} budget.`,
        "Try Again",
        () => loadLevel(state.levelIndex, false)
      );
      return;
    }

    if (connected === total) {
      const savings = state.level.budget - state.totalCost;
      const timeBonus = state.timeRemaining ? Math.round(state.timeRemaining * 5) : 0;
      state.score += Math.max(100, savings + timeBonus);

      // Save level completion & best cost
      const prev = state.progress.completed[state.level.id];
      if (!prev || state.totalCost < prev.bestCost) {
        state.progress.completed[state.level.id] = { bestCost: state.totalCost };
      }
      saveProgress();

      if (state.levelIndex < LEVELS.length - 1) {
        state.mode = "level_complete";
        showOverlay(
          "Level Complete!",
          `Connected all ${total} settlements for $${state.totalCost} (Budget: $${state.level.budget}). Next level unlocked!`,
          "Next Level",
          () => loadLevel(state.levelIndex + 1, false),
          "Level Select",
          () => {
            hideOverlay();
            state.mode = "level_select";
            setActiveScreen("level_select");
          }
        );
      } else {
        state.mode = "win";
        showOverlay(
          "You Win!",
          `All ${LEVELS.length} levels complete! Final Score: ${state.score}. You mastered Road Planner.`,
          "Level Select",
          () => {
            hideOverlay();
            state.mode = "level_select";
            setActiveScreen("level_select");
          },
          "Play Again",
          () => loadLevel(0, true)
        );
      }
    }
  }

  function updateHUD() {
    if (!state.level) return;
    const connected = getConnectedCount();
    const total = state.level.settlements.length;

    hudLevel.textContent = `${state.level.id} / ${LEVELS.length}`;
    hudConnected.textContent = `${connected} / ${total}`;
    hudCost.textContent = `$${state.totalCost} / $${state.level.budget}`;
    hudCost.classList.toggle("warn", state.totalCost > state.level.budget * 0.9);
    hudScore.textContent = `${state.score}`;

    if (state.timeRemaining === null) {
      hudTimer.textContent = "--";
      hudTimer.classList.remove("warn");
    } else {
      const secs = Math.max(0, Math.ceil(state.timeRemaining));
      hudTimer.textContent = `${secs}s`;
      hudTimer.classList.toggle("warn", secs <= 15);
    }
  }

  function getCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function findSettlementAt(x, y) {
    for (const s of state.level.settlements) {
      if (Math.hypot(x - s.x, y - s.y) <= SETTLEMENT_RADIUS + 6) {
        return s;
      }
    }
    return null;
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function removeRoadNear(x, y) {
    const idx = state.roads.findIndex((r) => {
      const a = getSettlement(r.a);
      const b = getSettlement(r.b);
      return pointToSegmentDist(x, y, a.x, a.y, b.x, b.y) <= 10;
    });
    if (idx !== -1) {
      state.roads.splice(idx, 1);
      recalcTotalCost();
      updateHUD();
      setStatus("Road removed.");
      return true;
    }
    return false;
  }

  // Input listeners
  canvas.addEventListener("mousemove", (e) => {
    if (!state.level) return;
    state.mouse = getCanvasCoords(e);
    const hovered = findSettlementAt(state.mouse.x, state.mouse.y);
    state.hoverId = hovered ? hovered.id : null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (state.mode !== "playing") return;
    const pos = getCanvasCoords(e);

    if (e.button === 2) {
      removeRoadNear(pos.x, pos.y);
      return;
    }

    const clicked = findSettlementAt(pos.x, pos.y);
    if (!clicked) {
      state.selectedId = null;
      return;
    }

    if (!state.selectedId) {
      state.selectedId = clicked.id;
      setStatus(`Selected ${clicked.label}. Click another settlement to build a road.`);
      return;
    }

    if (state.selectedId === clicked.id) {
      state.selectedId = null;
      return;
    }

    const from = getSettlement(state.selectedId);
    const to = clicked;
    if (roadExists(from.id, to.id)) {
      setStatus("A road already exists between those settlements.");
      state.selectedId = null;
      return;
    }

    if (isRoadBlocked(from, to)) {
      setStatus("Path blocked by an obstacle! Route around it.");
      state.selectedId = null;
      return;
    }

    const cost = getRoadCost(from, to);
    state.roads.push({ a: from.id, b: to.id, cost });
    state.selectedId = null;
    setStatus(`Built road ${from.label} ↔ ${to.label} for $${cost}.`);
    checkLevelStatus();
    updateHUD();
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  btnMenu.addEventListener("click", () => {
    hideOverlay();
    state.mode = "title";
    setActiveScreen("title");
    setStatus("Returned to title screen.");
  });

  btnPlay.addEventListener("click", () => {
    state.mode = "level_select";
    setActiveScreen("level_select");
  });
  btnLevelsBack.addEventListener("click", () => {
    state.mode = "title";
    setActiveScreen("title");
  });
  btnInstructions.addEventListener("click", () => {
    state.mode = "instructions";
    setActiveScreen("instructions");
  });
  btnExit.addEventListener("click", () => {
    state.mode = "exit";
    setActiveScreen("exit");
  });
  btnInstructionsBack.addEventListener("click", () => {
    state.mode = "title";
    setActiveScreen("title");
  });
  btnInstructionsPlay.addEventListener("click", () => {
    state.mode = "level_select";
    setActiveScreen("level_select");
  });
  btnExitReturn.addEventListener("click", () => {
    state.mode = "title";
    setActiveScreen("title");
  });

  btnUndo.addEventListener("click", () => {
    if (state.mode !== "playing" || state.roads.length === 0) return;
    state.roads.pop();
    recalcTotalCost();
    updateHUD();
    setStatus("Undid last road.");
  });

  btnRestart.addEventListener("click", () => {
    loadLevel(state.levelIndex, false);
  });

  // Update loop
  function update(dt) {
    state.pulse += dt * 4;
    if (state.mode !== "playing") return;

    // Move dynamic obstacles (Level 2 shifting stage geometry)
    for (const o of state.obstacles) {
      if (!o.dynamic) continue;
      if (o.axis === "y") {
        o.y += o.speed * o.dir * dt;
        if (o.y <= o.min) {
          o.y = o.min;
          o.dir = 1;
        } else if (o.y + o.h >= o.max + o.h) {
          o.y = o.max;
          o.dir = -1;
        }
      }
    }

    // Countdown timer
    if (state.timeRemaining !== null) {
      state.timeRemaining -= dt;
      if (state.timeRemaining <= 0) {
        state.timeRemaining = 0;
        state.mode = "lose";
        showOverlay(
          "Time's Up!",
          "The countdown expired before all settlements were connected.",
          "Try Again",
          () => loadLevel(state.levelIndex, false)
        );
      }
      updateHUD();
    }
  }

  // Rendering
  function drawGrid() {
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function drawObstacles() {
    for (const o of state.obstacles) {
      ctx.fillStyle = o.dynamic ? "#7c2d12" : "#334155";
      ctx.strokeStyle = o.dynamic ? "#fb923c" : "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(o.label, o.x + o.w / 2, o.y + o.h / 2);
    }
  }

  function drawRoads() {
    for (const r of state.roads) {
      const a = getSettlement(r.a);
      const b = getSettlement(r.b);

      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cost pill
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(mx - 24, my - 11, 48, 22, 6);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`$${r.cost}`, mx, my);
    }
  }

  function drawPreviewRoad() {
    if (state.mode !== "playing" || !state.selectedId) return;
    const from = getSettlement(state.selectedId);
    const target = state.hoverId ? getSettlement(state.hoverId) : null;
    const tx = target ? target.x : state.mouse.x;
    const ty = target ? target.y : state.mouse.y;
    const blocked = isRoadBlocked(from, { x: tx, y: ty });

    ctx.strokeStyle = blocked ? "rgba(248, 113, 113, 0.85)" : "rgba(56, 189, 248, 0.85)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    const cost = Math.round(distance(from, { x: tx, y: ty }) * state.level.costPerPixel);
    const mx = (from.x + tx) / 2;
    const my = (from.y + ty) / 2 - 14;
    ctx.fillStyle = blocked ? "#f87171" : "#38bdf8";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(blocked ? "BLOCKED" : `$${cost}`, mx, my);
  }

  function drawSettlements() {
    for (const s of state.level.settlements) {
      const isSelected = state.selectedId === s.id;
      const isHovered = state.hoverId === s.id;

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, SETTLEMENT_RADIUS + 7 + Math.sin(state.pulse) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, SETTLEMENT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? "#0284c7" : isHovered ? "#0ea5e9" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.id, s.x, s.y);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.fillText(s.label, s.x, s.y + SETTLEMENT_RADIUS + 14);
    }
  }

  function drawMenuBackground() {
    const grad = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.45,
      60,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.65
    );
    grad.addColorStop(0, "#1d324d");
    grad.addColorStop(1, "#0d1626");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle topographic rings
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1.5;
    for (let r = 80; r <= 420; r += 65) {
      ctx.beginPath();
      ctx.ellipse(canvas.width * 0.5, canvas.height * 0.5, r * 1.45, r * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawGrid();

    // Animated dashed roads
    bgEdges.forEach(([i, j], idx) => {
      const a = bgNodes[i];
      const b = bgNodes[j];

      ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = "rgba(250, 204, 21, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = -state.pulse * 8 + idx * 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving light pulse along road
      const t = (state.pulse * 0.12 + idx * 0.17) % 1;
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
      ctx.fill();
    });

    // Settlement beacons
    bgNodes.forEach((n, idx) => {
      const glow = 10 + Math.sin(state.pulse + idx) * 3;
      ctx.beginPath();
      ctx.arc(n.x, n.y, glow, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.mode === "title" || state.mode === "level_select" || state.mode === "instructions" || state.mode === "exit") {
      drawMenuBackground();
      return;
    }
    drawGrid();
    if (!state.level) return;
    drawObstacles();
    drawRoads();
    drawPreviewRoad();
    drawSettlements();
  }

  function loop(timestamp) {
    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - state.lastTimestamp) / 1000);
    state.lastTimestamp = timestamp;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Boot
  state.level = LEVELS[0];
  state.obstacles = cloneObstacles(LEVELS[0].obstacles);
  state.mode = "title";
  setActiveScreen("title");
  updateHUD();
  requestAnimationFrame(loop);
})();
