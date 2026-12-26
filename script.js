(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const playerArenaCanvases = [...document.querySelectorAll(".player-arena-canvas")].map((arenaCanvas) => ({
    canvas: arenaCanvas,
    context: arenaCanvas.getContext("2d"),
    width: 0,
    height: 0,
    pixelRatio: 0,
  }));
  const DESIGN_WIDTH = 1440;
  const DESIGN_HEIGHT = 900;
  const accent = "#68f0c2";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const player = { x: 0.14, y: 0.5, vx: 0, vy: 0 };
  const movementKeys = new Set();
  let movementTarget = null;
  let width = 0;
  let height = 0;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let animationFrame = 0;
  let previousFrameTime = 0;

  const particles = Array.from({ length: 42 }, (_, index) => ({
    x: ((index * 173 + 61) % DESIGN_WIDTH),
    y: ((index * 257 + 89) % DESIGN_HEIGHT),
    radius: 0.8 + (index % 4) * 0.45,
    phase: index * 0.71,
    speedX: 0.004 + (index % 3) * 0.002,
    speedY: 0.006 + (index % 4) * 0.002,
  }));

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    scale = Math.max(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
    offsetX = (width - DESIGN_WIDTH * scale) / 2;
    offsetY = (height - DESIGN_HEIGHT * scale) / 2;
    resizePlayerArenas();
  }

  function resizePlayerArenas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    playerArenaCanvases.forEach((arena) => {
      const { canvas: arenaCanvas, context: arenaContext } = arena;
      const rect = arenaCanvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        arena.width = 0;
        arena.height = 0;
        return;
      }
      arena.width = rect.width;
      arena.height = rect.height;
      const canvasWidth = Math.round(rect.width * pixelRatio);
      const canvasHeight = Math.round(rect.height * pixelRatio);
      if (arenaCanvas.width !== canvasWidth
        || arenaCanvas.height !== canvasHeight
        || arena.pixelRatio !== pixelRatio) {
        arenaCanvas.width = canvasWidth;
        arenaCanvas.height = canvasHeight;
        arenaContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        arena.pixelRatio = pixelRatio;
      }
    });
  }

  function drawBackground(time, delta) {
    const background = context.createLinearGradient(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
    background.addColorStop(0, "#0b1920");
    background.addColorStop(0.52, "#091318");
    background.addColorStop(1, "#101c20");
    context.fillStyle = background;
    context.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    const glow = context.createRadialGradient(720, 425, 30, 720, 425, 560);
    glow.addColorStop(0, "rgba(36, 132, 112, 0.15)");
    glow.addColorStop(1, "rgba(7, 16, 21, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    context.strokeStyle = "rgba(139, 192, 183, 0.055)";
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 0; x <= DESIGN_WIDTH; x += 48) {
      context.moveTo(x, 0);
      context.lineTo(x, DESIGN_HEIGHT);
    }
    for (let y = 0; y <= DESIGN_HEIGHT; y += 48) {
      context.moveTo(0, y);
      context.lineTo(DESIGN_WIDTH, y);
    }
    context.stroke();

    context.strokeStyle = "rgba(112, 222, 207, 0.045)";
    for (let index = 0; index < 3; index += 1) {
      const scanY = (time * 0.012 + index * 300) % DESIGN_HEIGHT;
      context.beginPath();
      context.moveTo(0, scanY);
      context.lineTo(DESIGN_WIDTH, scanY);
      context.stroke();
    }

    particles.forEach((particle) => {
      particle.x = (particle.x + particle.speedX * delta) % DESIGN_WIDTH;
      particle.y = (particle.y + particle.speedY * delta) % DESIGN_HEIGHT;
      const shimmer = 0.25 + (Math.sin(time * 0.0007 + particle.phase) + 1) * 0.22;
      context.fillStyle = `rgba(104, 240, 194, ${shimmer})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });
  }

  function drawVault(time) {
    const centerX = width / height > 1 ? 980 : 720;
    const centerY = 430;
    const pulse = 0.5 + Math.sin(time * 0.0012) * 0.5;

    context.save();
    context.translate(centerX, centerY);

    context.strokeStyle = `rgba(104, 240, 194, ${0.1 + pulse * 0.09})`;
    context.lineWidth = 1;
    [228, 246, 268].forEach((radius, index) => {
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.stroke();
      context.save();
      context.rotate(time * (index % 2 ? -0.000035 : 0.000035));
      context.strokeStyle = "rgba(104, 240, 194, 0.24)";
      context.setLineDash(index === 1 ? [2, 12] : [42, 18, 5, 18]);
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    });

    const halo = context.createRadialGradient(0, 0, 84, 0, 0, 260);
    halo.addColorStop(0, "rgba(74, 226, 181, 0.12)");
    halo.addColorStop(1, "rgba(74, 226, 181, 0)");
    context.fillStyle = halo;
    context.beginPath();
    context.arc(0, 0, 260, 0, Math.PI * 2);
    context.fill();

    const door = context.createLinearGradient(-115, -150, 125, 150);
    door.addColorStop(0, "#233a3d");
    door.addColorStop(0.45, "#17292d");
    door.addColorStop(1, "#101d22");
    context.fillStyle = door;
    context.strokeStyle = "rgba(120, 239, 199, 0.62)";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(-112, -156, 224, 312, 18);
    context.fill();
    context.stroke();

    context.strokeStyle = "rgba(181, 226, 214, 0.16)";
    context.lineWidth = 1;
    context.beginPath();
    context.roundRect(-96, -140, 192, 280, 12);
    context.stroke();

    context.strokeStyle = "rgba(104, 240, 194, 0.35)";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(0, 0, 68, 0, Math.PI * 2);
    context.stroke();

    context.save();
    context.rotate(time * 0.00012);
    context.strokeStyle = accent;
    context.lineWidth = 5;
    context.beginPath();
    context.arc(0, 0, 54, -0.65, 1.65);
    context.stroke();
    context.restore();

    context.fillStyle = "#0b171b";
    context.strokeStyle = "rgba(130, 244, 205, 0.75)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, 31, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = accent;
    context.beginPath();
    context.arc(0, 0, 5, 0, Math.PI * 2);
    context.fill();

    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      const x = Math.cos(angle) * 88;
      const y = Math.sin(angle) * 88;
      context.fillStyle = "#102024";
      context.strokeStyle = "rgba(160, 213, 200, 0.55)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }

    context.restore();
  }

  function drawPlayer(time) {
    const centerX = width / height > 1 ? 980 : 720;
    const angle = time * 0.00016 - 1.2;
    const x = centerX + Math.cos(angle) * 188;
    const y = 430 + Math.sin(angle) * 188;

    context.save();
    context.translate(x, y);
    context.rotate(angle + Math.PI / 2);
    context.shadowColor = accent;
    context.shadowBlur = 10;
    context.strokeStyle = "rgba(120, 243, 205, 0.72)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-20, 0);
    context.lineTo(-7, 0);
    context.stroke();
    context.fillStyle = "#102923";
    context.beginPath();
    context.moveTo(0, -7);
    context.lineTo(7, 0);
    context.lineTo(0, 7);
    context.lineTo(-7, 0);
    context.closePath();
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = accent;
    context.beginPath();
    context.arc(0, 0, 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function clearPlayerInput() {
    movementKeys.clear();
    movementTarget = null;
    player.vx = 0;
    player.vy = 0;
  }

  function resetPlayer() {
    clearPlayerInput();
    player.x = 0.14;
    player.y = 0.5;
  }

  function playerCollidesWithVault(x, y, widthInArena, heightInArena, radius) {
    const centerX = widthInArena / 2;
    const centerY = heightInArena / 2;
    const vaultRadius = Math.min(heightInArena * 0.29, widthInArena * 0.08);
    return Math.hypot(x - centerX, y - centerY) < vaultRadius + radius;
  }

  function updatePlayer(widthInArena, heightInArena, delta) {
    if (!isPlayingState(gameState)) {
      return;
    }

    const radius = Math.max(4, Math.min(6, heightInArena * 0.08));
    const boundary = radius + 7;
    const x = player.x * widthInArena;
    const y = player.y * heightInArena;
    let directionX = Number(movementKeys.has("arrowright") || movementKeys.has("d"))
      - Number(movementKeys.has("arrowleft") || movementKeys.has("a"));
    let directionY = Number(movementKeys.has("arrowdown") || movementKeys.has("s"))
      - Number(movementKeys.has("arrowup") || movementKeys.has("w"));

    if (movementTarget) {
      directionX = movementTarget.x * widthInArena - x;
      directionY = movementTarget.y * heightInArena - y;
      if (Math.hypot(directionX, directionY) <= radius + 2) {
        movementTarget = null;
        directionX = 0;
        directionY = 0;
      }
    }

    const directionLength = Math.hypot(directionX, directionY);
    if (directionLength > 0) {
      directionX /= directionLength;
      directionY /= directionLength;
    }

    const response = Math.min(1, (delta / 1000) * 12);
    const speed = Math.min(190, widthInArena * 0.58);
    player.vx += (directionX * speed - player.vx) * response;
    player.vy += (directionY * speed - player.vy) * response;

    const seconds = Math.min(delta / 1000, 0.04);
    const nextX = Math.max(boundary, Math.min(widthInArena - boundary, x + player.vx * seconds));
    if (nextX !== x && !playerCollidesWithVault(nextX, y, widthInArena, heightInArena, radius)) {
      player.x = nextX / widthInArena;
    } else if (nextX !== x) {
      player.vx = 0;
      movementTarget = null;
    }

    const updatedX = player.x * widthInArena;
    const nextY = Math.max(boundary, Math.min(heightInArena - boundary, y + player.vy * seconds));
    if (nextY !== y && !playerCollidesWithVault(updatedX, nextY, widthInArena, heightInArena, radius)) {
      player.y = nextY / heightInArena;
    } else if (nextY !== y) {
      player.vy = 0;
      movementTarget = null;
    }
  }

  function drawPlayerArena(delta) {
    const activeArena = playerArenaCanvases.find(({ width: arenaWidth, height: arenaHeight }) => (
      arenaWidth > 0 && arenaHeight > 0
    ));
    if (!activeArena) {
      return;
    }

    const { context: arenaContext, width: arenaWidth, height: arenaHeight } = activeArena;
    updatePlayer(arenaWidth, arenaHeight, delta);

    arenaContext.clearRect(0, 0, arenaWidth, arenaHeight);
    arenaContext.fillStyle = "rgba(5, 13, 20, 0.88)";
    arenaContext.fillRect(0, 0, arenaWidth, arenaHeight);
    arenaContext.strokeStyle = "rgba(151, 183, 191, 0.1)";
    arenaContext.lineWidth = 1;
    arenaContext.beginPath();
    for (let x = 20; x < arenaWidth; x += 24) {
      arenaContext.moveTo(x, 0);
      arenaContext.lineTo(x, arenaHeight);
    }
    arenaContext.stroke();

    arenaContext.strokeStyle = "rgba(120, 243, 205, 0.25)";
    arenaContext.strokeRect(1, 1, arenaWidth - 2, arenaHeight - 2);

    const centerX = arenaWidth / 2;
    const centerY = arenaHeight / 2;
    const vaultRadius = Math.min(arenaHeight * 0.29, arenaWidth * 0.08);
    arenaContext.fillStyle = "rgba(49, 73, 79, 0.94)";
    arenaContext.strokeStyle = "rgba(120, 243, 205, 0.76)";
    arenaContext.lineWidth = 2;
    arenaContext.beginPath();
    arenaContext.arc(centerX, centerY, vaultRadius, 0, Math.PI * 2);
    arenaContext.fill();
    arenaContext.stroke();
    arenaContext.strokeStyle = "rgba(120, 243, 205, 0.45)";
    arenaContext.beginPath();
    arenaContext.arc(centerX, centerY, Math.max(3, vaultRadius * 0.38), 0, Math.PI * 2);
    arenaContext.stroke();

    if (movementTarget) {
      arenaContext.strokeStyle = "rgba(120, 243, 205, 0.42)";
      arenaContext.beginPath();
      arenaContext.arc(movementTarget.x * arenaWidth, movementTarget.y * arenaHeight, 5, 0, Math.PI * 2);
      arenaContext.stroke();
    }

    const playerX = player.x * arenaWidth;
    const playerY = player.y * arenaHeight;
    const heading = Math.atan2(player.vy, player.vx);
    arenaContext.save();
    arenaContext.translate(playerX, playerY);
    arenaContext.rotate(heading);
    arenaContext.shadowColor = accent;
    arenaContext.shadowBlur = reducedMotion.matches ? 0 : 8;
    arenaContext.fillStyle = "#102923";
    arenaContext.strokeStyle = accent;
    arenaContext.lineWidth = 1.5;
    arenaContext.beginPath();
    arenaContext.moveTo(7, 0);
    arenaContext.lineTo(0, 5);
    arenaContext.lineTo(-5, 0);
    arenaContext.lineTo(0, -5);
    arenaContext.closePath();
    arenaContext.fill();
    arenaContext.stroke();
    arenaContext.restore();
  }

  function drawFrame(time) {
    const delta = previousFrameTime === 0 ? 16 : Math.min(time - previousFrameTime, 40);
    previousFrameTime = time;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    drawBackground(time, delta);
    drawVault(time);
    drawPlayer(time);
    context.restore();
    drawPlayerArena(delta);
    const playerMoving = movementKeys.size > 0
      || movementTarget !== null
      || Math.abs(player.vx) > 0.5
      || Math.abs(player.vy) > 0.5;
    if (!document.hidden && (!reducedMotion.matches || playerMoving)) {
      animationFrame = window.requestAnimationFrame(drawFrame);
    } else {
      animationFrame = 0;
    }
  }

  function stopCanvasAnimation() {
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    previousFrameTime = 0;
  }

  function startCanvasAnimation() {
    if (document.hidden) {
      return;
    }
    if (reducedMotion.matches) {
      drawFrame(0);
    } else if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(drawFrame);
    }
  }

  const welcomeScreen = document.getElementById("welcome-screen");
  const instructionsScreen = document.getElementById("instructions-screen");
  const gameShell = document.querySelector(".game-shell");
  const gameInterface = document.getElementById("game-interface");
  const puzzles = [
    { encrypted: "IFMMP", shift: 1, answer: "HELLO", file: "ACCESS_LOG.TXT" },
    { encrypted: "FDW", shift: 3, answer: "CAT", file: "CIPHER_KEY.DAT" },
    { encrypted: "WKH YDXOW", shift: 3, answer: "THE VAULT", file: "VAULT_CORE.SYS" },
  ];
  const answerForm = document.getElementById("answer-form");
  const answerInput = document.getElementById("answer-input");
  const answerFeedback = document.getElementById("answer-feedback");
  const scoreDisplay = document.getElementById("score-display");
  const timerDisplay = document.getElementById("timer-display");
  const puzzleIndex = document.getElementById("puzzle-index");
  const encryptedText = document.getElementById("encrypted-text");
  const shiftValue = document.getElementById("shift-value");
  const cipherHint = document.getElementById("cipher-hint");
  const shiftDescription = document.getElementById("shift-description");
  const progressSegments = document.querySelectorAll(".vault-panel .progress-segment");
  const vaultProgress = document.querySelector(".vault-progress");
  const fileStatus = document.getElementById("file-status");
  const vaultStatus = document.getElementById("vault-status-text");
  const lockStatus = document.querySelector(".lock-status");
  const puzzleTitle = document.getElementById("puzzle-title");
  const panelDescription = document.querySelector(".panel-description");
  const panelKicker = document.querySelector(".panel-kicker");
  const submitButton = answerForm.querySelector('button[type="submit"]');
  const unlockToast = document.getElementById("unlock-toast");
  const unlockToastFile = document.getElementById("unlock-toast-file");
  const soundToggle = document.getElementById("sound-toggle");
  const soundToggleLabel = document.getElementById("sound-toggle-label");
  const actionNotification = document.getElementById("action-notification");
  const actionNotificationMessage = document.getElementById("action-notification-message");
  const gameOverScreen = document.getElementById("game-over-screen");
  const gameOverScore = document.getElementById("game-over-score");
  const restartButton = document.getElementById("restart-button");
  const levelCompleteScreen = document.getElementById("level-complete-screen");
  const levelCompleteScore = document.getElementById("level-complete-score");
  const levelTwoScreen = document.getElementById("level-two-screen");
  const proceedToLevelTwoButton = document.getElementById("proceed-to-level-two");
  const beginLevelTwoButton = document.getElementById("begin-level-two");
  const levelTwoGameScreen = document.getElementById("level-two-game-screen");
  const levelTwoCompleteScreen = document.getElementById("level-two-complete-screen");
  const levelTwoPuzzles = [
    { encrypted: "DWWDFN DW GDZQ", shift: 3, answer: "ATTACK AT DAWN", file: "SIGNAL_LOG.TXT", switches: { power: true, security: false, network: true } },
    { encrypted: "MJQQT BTWQI", shift: 5, answer: "HELLO WORLD", file: "SECURITY_MAP.DAT", switches: { power: true, security: true, network: true } },
    { encrypted: "ZEYPX", shift: 4, answer: "VAULT", file: "NETWORK_CORE.SYS", switches: { power: false, security: true, network: false } },
  ];
  const levelTwoPuzzleIndex = document.getElementById("level-two-puzzle-index");
  const levelTwoCipher = document.getElementById("level-two-cipher");
  const levelTwoShift = document.getElementById("level-two-shift");
  const levelTwoCipherHint = document.getElementById("level-two-cipher-hint");
  const levelTwoAnswerForm = document.getElementById("level-two-answer-form");
  const levelTwoAnswerInput = document.getElementById("level-two-answer-input");
  const levelTwoAnswerFeedback = document.getElementById("level-two-answer-feedback");
  const levelTwoSubmitButton = levelTwoAnswerForm.querySelector('button[type="submit"]');
  const levelTwoScoreDisplay = document.getElementById("level-two-score-display");
  const levelTwoTimerDisplay = document.getElementById("level-two-timer-display");
  const levelTwoProgressSegments = document.querySelectorAll(".level-two-progress .progress-segment");
  const levelTwoProgressCount = document.getElementById("level-two-progress-count");
  const levelTwoProgress = document.querySelector(".level-two-progress .vault-progress");
  const levelTwoFileRows = document.querySelectorAll(".level-two-files .file-row");
  const powerSwitch = document.getElementById("power-switch");
  const securitySwitch = document.getElementById("security-switch");
  const networkSwitch = document.getElementById("network-switch");
  const resourceCount = document.getElementById("resource-count");
  const resourcePips = document.querySelectorAll(".resource-pips span");
  const resourceFeedback = document.getElementById("resource-feedback");
  const switchTarget = document.querySelector("#switch-target strong");
  const levelTwoFinalScore = document.getElementById("level-two-final-score");
  let currentPuzzle = 0;
  let currentLevelTwoPuzzle = 0;
  let score = 0;
  let levelTwoStartingScore = 0;
  let toastTimeout = 0;
  let remainingSeconds = 120;
  let timerInterval = null;
  const GAME_STATES = Object.freeze({
    WELCOME: "welcome",
    INSTRUCTIONS: "instructions",
    PLAYING_LEVEL_ONE: "playing-level-one",
    LEVEL_ONE_COMPLETED: "level-one-completed",
    LEVEL_TWO_BRIEFING: "level-two-briefing",
    PLAYING_LEVEL_TWO: "playing-level-two",
    LEVEL_TWO_COMPLETED: "level-two-completed",
    GAME_OVER: "game-over",
  });
  const GAME_TRANSITIONS = {
    [GAME_STATES.WELCOME]: [GAME_STATES.INSTRUCTIONS, GAME_STATES.PLAYING_LEVEL_ONE],
    [GAME_STATES.INSTRUCTIONS]: [GAME_STATES.WELCOME],
    [GAME_STATES.PLAYING_LEVEL_ONE]: [GAME_STATES.LEVEL_ONE_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.WELCOME],
    [GAME_STATES.LEVEL_ONE_COMPLETED]: [GAME_STATES.LEVEL_TWO_BRIEFING, GAME_STATES.PLAYING_LEVEL_ONE, GAME_STATES.WELCOME],
    [GAME_STATES.LEVEL_TWO_BRIEFING]: [GAME_STATES.PLAYING_LEVEL_TWO, GAME_STATES.LEVEL_ONE_COMPLETED, GAME_STATES.WELCOME],
    [GAME_STATES.PLAYING_LEVEL_TWO]: [GAME_STATES.LEVEL_TWO_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.PLAYING_LEVEL_TWO, GAME_STATES.WELCOME],
    [GAME_STATES.LEVEL_TWO_COMPLETED]: [GAME_STATES.PLAYING_LEVEL_TWO, GAME_STATES.PLAYING_LEVEL_ONE, GAME_STATES.WELCOME],
    [GAME_STATES.GAME_OVER]: [GAME_STATES.PLAYING_LEVEL_ONE, GAME_STATES.PLAYING_LEVEL_TWO, GAME_STATES.WELCOME],
  };
  let gameState = GAME_STATES.WELCOME;
  let gameOverLevel = 1;
  const maxLevelTwoEnergy = 5;
  let levelTwoEnergy = maxLevelTwoEnergy;
  let powerOn = false;
  let securityOn = false;
  let networkOn = false;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  const soundPatterns = {
    click: { notes: [740], interval: 0.045, volume: 0.025, waveform: "sine" },
    correct: { notes: [523, 784], interval: 0.085, volume: 0.04, waveform: "sine" },
    incorrect: { notes: [330, 220], interval: 0.105, volume: 0.035, waveform: "triangle" },
    fileUnlock: { notes: [784, 988, 1318], interval: 0.075, volume: 0.04, waveform: "sine" },
    switchActivation: { notes: [480, 720], interval: 0.055, volume: 0.03, waveform: "square" },
    levelComplete: { notes: [523, 659, 784, 1046], interval: 0.095, volume: 0.045, waveform: "sine" },
    gameOver: { notes: [392, 294, 220, 165], interval: 0.12, volume: 0.04, waveform: "triangle" },
  };
  let soundEnabled = true;
  let audioContext = null;
  let activeOscillator = null;
  let activeGain = null;
  let activeSoundEndTime = 0;
  let audioResumePending = false;
  let actionNotificationTimeout = 0;
  const soundQueue = [];

  function transitionTo(nextState) {
    if (nextState !== gameState && !GAME_TRANSITIONS[gameState].includes(nextState)) {
      throw new Error(`Invalid game state transition: ${gameState} -> ${nextState}`);
    }
    if (nextState !== gameState) {
      clearPlayerInput();
    }
    gameState = nextState;
    gameShell.dataset.gameState = gameState;
    welcomeScreen.hidden = gameState !== GAME_STATES.WELCOME;
    instructionsScreen.hidden = gameState !== GAME_STATES.INSTRUCTIONS;
    gameInterface.hidden = gameState !== GAME_STATES.PLAYING_LEVEL_ONE;
    gameOverScreen.hidden = gameState !== GAME_STATES.GAME_OVER;
    levelCompleteScreen.hidden = gameState !== GAME_STATES.LEVEL_ONE_COMPLETED;
    levelTwoScreen.hidden = gameState !== GAME_STATES.LEVEL_TWO_BRIEFING;
    levelTwoGameScreen.hidden = gameState !== GAME_STATES.PLAYING_LEVEL_TWO;
    levelTwoCompleteScreen.hidden = gameState !== GAME_STATES.LEVEL_TWO_COMPLETED;

    const isLevelTwoState = gameState === GAME_STATES.LEVEL_TWO_BRIEFING
      || gameState === GAME_STATES.PLAYING_LEVEL_TWO
      || gameState === GAME_STATES.LEVEL_TWO_COMPLETED
      || (gameState === GAME_STATES.GAME_OVER && gameOverLevel === 2);
    gameShell.dataset.environment = isLevelTwoState ? "level-two" : "level-one";
    resizePlayerArenas();
    if (reducedMotion.matches) {
      drawPlayerArena(16);
    }
  }

  function isPlayingState(state) {
    return state === GAME_STATES.PLAYING_LEVEL_ONE || state === GAME_STATES.PLAYING_LEVEL_TWO;
  }

  function notifyAction(message) {
    actionNotificationMessage.textContent = message;
    actionNotification.hidden = false;
    if (actionNotificationTimeout) {
      window.clearTimeout(actionNotificationTimeout);
    }
    actionNotificationTimeout = window.setTimeout(() => {
      actionNotification.hidden = true;
      actionNotificationTimeout = 0;
    }, 2600);
  }

  function updateSoundToggle() {
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggleLabel.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  }

  function stopSoundPlayback() {
    soundQueue.length = 0;
    if (!activeOscillator) {
      return;
    }

    const oscillator = activeOscillator;
    const gain = activeGain;
    const shouldStop = audioContext && audioContext.currentTime < activeSoundEndTime;
    activeOscillator = null;
    activeGain = null;
    activeSoundEndTime = 0;
    oscillator.onended = null;
    if (shouldStop) {
      oscillator.stop();
    }
    oscillator.disconnect();
    if (gain) {
      gain.disconnect();
    }
  }

  function startQueuedSound() {
    if (!soundEnabled || !audioContext || audioContext.state !== "running" || activeOscillator) {
      return;
    }

    const pattern = soundPatterns[soundQueue.shift()];
    if (!pattern) {
      return;
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startTime = audioContext.currentTime + 0.01;
    const endTime = startTime + pattern.notes.length * pattern.interval;
    oscillator.type = pattern.waveform;
    oscillator.frequency.setValueAtTime(pattern.notes[0], startTime);
    pattern.notes.slice(1).forEach((frequency, index) => {
      oscillator.frequency.setTargetAtTime(frequency, startTime + (index + 1) * pattern.interval, 0.008);
    });
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(pattern.volume, startTime + 0.008);
    gain.gain.setValueAtTime(pattern.volume, endTime - 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.025);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    activeOscillator = oscillator;
    activeGain = gain;
    activeSoundEndTime = endTime + 0.03;
    oscillator.onended = () => {
      if (activeOscillator !== oscillator) {
        return;
      }
      oscillator.disconnect();
      gain.disconnect();
      activeOscillator = null;
      activeGain = null;
      activeSoundEndTime = 0;
      startQueuedSound();
    };
    oscillator.start(startTime);
    oscillator.stop(activeSoundEndTime);
  }

  function playSound(name, queueAfterCurrent = false) {
    if (!soundEnabled || !AudioContextConstructor) {
      return;
    }
    if (!audioContext) {
      audioContext = new AudioContextConstructor();
    }

    if (queueAfterCurrent) {
      if (soundQueue.length < 3) {
        soundQueue.push(name);
      }
    } else {
      stopSoundPlayback();
      soundQueue.push(name);
    }

    if (audioContext.state === "running") {
      startQueuedSound();
    } else if (!audioResumePending) {
      audioResumePending = true;
      audioContext.resume().then(
        () => {
          audioResumePending = false;
          startQueuedSound();
        },
        () => {
          audioResumePending = false;
          stopSoundPlayback();
          soundEnabled = false;
          updateSoundToggle();
          notifyAction("Sound could not be enabled in this browser.");
        },
      );
    }
  }

  function showPuzzle() {
    const puzzle = puzzles[currentPuzzle];
    const sequence = String(currentPuzzle + 1).padStart(2, "0");
    puzzleIndex.textContent = sequence;
    encryptedText.textContent = puzzle.encrypted;
    shiftValue.textContent = `SHIFT +${puzzle.shift}`;
    shiftDescription.textContent = `${puzzle.shift} ${puzzle.shift === 1 ? "place" : "places"} forward.`;
    puzzleTitle.textContent = "Intercepted message";
    panelDescription.textContent = "Starter guide: each Caesar cipher shifts letters forward by the value shown. Move them back by the same amount to decrypt.";
    panelKicker.textContent = "INCOMING TRANSMISSION";
    answerInput.value = "";
    answerInput.disabled = false;
    answerInput.removeAttribute("aria-invalid");
    submitButton.disabled = false;
    answerFeedback.dataset.state = "info";
    answerFeedback.textContent = "Enter the decrypted word and submit.";
  }

  function updateVaultProgress(unlockedCount) {
    progressSegments.forEach((segment, index) => {
      segment.dataset.unlocked = String(index < unlockedCount);
    });
    vaultProgress.setAttribute("aria-label", `Vault access: ${unlockedCount} of ${puzzles.length} files unlocked`);
    fileStatus.textContent = `${unlockedCount} / ${puzzles.length} FILES UNLOCKED`;
  }

  function renderTimer() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const time = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    timerDisplay.textContent = time;
    levelTwoTimerDisplay.textContent = time;
  }

  function stopTimer() {
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer(duration) {
    stopTimer();
    remainingSeconds = duration;
    renderTimer();
    timerInterval = window.setInterval(() => {
      if (!isPlayingState(gameState)) {
        stopTimer();
        return;
      }

      remainingSeconds = Math.max(0, remainingSeconds - 1);
      renderTimer();
      if (remainingSeconds === 0) {
        stopTimer();
        playSound("gameOver");
        gameOverScore.textContent = String(score).padStart(3, "0");
        transitionTo(GAME_STATES.GAME_OVER);
        unlockToast.hidden = true;
        restartButton.focus();
        if (toastTimeout) {
          window.clearTimeout(toastTimeout);
          toastTimeout = 0;
        }
      }
    }, 1000);
  }

  function showUnlockToast(file) {
    unlockToastFile.textContent = `${file} is ready to access.`;
    unlockToast.hidden = false;
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
    }
    toastTimeout = window.setTimeout(() => {
      unlockToast.hidden = true;
      toastTimeout = 0;
    }, 3200);
  }

  function unlockFile(fileIndex) {
    const fileRow = document.getElementById(`file-row-${fileIndex + 1}`);
    fileRow.dataset.state = "unlocked";
    fileRow.querySelector(".file-mark").textContent = "✓";
    document.getElementById(`file-state-${fileIndex + 1}`).textContent = "UNLOCKED";

    showUnlockToast(puzzles[fileIndex].file);
    playSound("fileUnlock", true);
  }

  function finishGame() {
    playSound("levelComplete", true);
    stopTimer();
    panelKicker.textContent = "SEQUENCE COMPLETE";
    puzzleTitle.textContent = "Vault access granted";
    panelDescription.textContent = `Every cipher has been decrypted. Final score: ${score} points.`;
    encryptedText.textContent = "ACCESS GRANTED";
    shiftValue.textContent = "ALL FILES DECRYPTED";
    cipherHint.textContent = "Encryption sequence complete.";
    vaultStatus.textContent = "UNLOCKED";
    lockStatus.classList.add("is-unlocked");
    answerInput.disabled = true;
    submitButton.disabled = true;
    answerFeedback.dataset.state = "success";
    answerFeedback.textContent = `Vault unlocked! Final score: ${score} points.`;
    levelCompleteScore.textContent = String(score).padStart(3, "0");
    transitionTo(GAME_STATES.LEVEL_ONE_COMPLETED);
    proceedToLevelTwoButton.focus();
  }

  function showLevelTwoPuzzle() {
    const puzzle = levelTwoPuzzles[currentLevelTwoPuzzle];
    levelTwoPuzzleIndex.textContent = String(currentLevelTwoPuzzle + 1).padStart(2, "0");
    levelTwoCipher.textContent = puzzle.encrypted;
    levelTwoShift.textContent = `+${puzzle.shift}`;
    levelTwoCipherHint.textContent = `Each letter was shifted ${puzzle.shift} ${puzzle.shift === 1 ? "place" : "places"} forward. Move each letter back by ${puzzle.shift}.`;
    switchTarget.textContent = `Power ${puzzle.switches.power ? "ON" : "OFF"} · Security ${puzzle.switches.security ? "ON" : "OFF"} · Network ${puzzle.switches.network ? "ON" : "OFF"}`;
    levelTwoAnswerInput.value = "";
    levelTwoAnswerInput.disabled = false;
    levelTwoAnswerInput.removeAttribute("aria-invalid");
    levelTwoSubmitButton.disabled = false;
    levelTwoAnswerFeedback.dataset.state = "info";
    levelTwoAnswerFeedback.textContent = "Match the switch pattern, then enter the decrypted message.";
    updateLevelTwoProgress();
    updateLevelTwoResources();
  }

  function updateLevelTwoProgress() {
    levelTwoProgressCount.textContent = `${currentLevelTwoPuzzle} / ${levelTwoPuzzles.length}`;
    levelTwoProgress.setAttribute(
      "aria-label",
      `Level 2 progress: ${currentLevelTwoPuzzle} of ${levelTwoPuzzles.length} files unlocked`,
    );
    levelTwoProgressSegments.forEach((segment, index) => {
      segment.dataset.unlocked = String(index < currentLevelTwoPuzzle);
    });
    levelTwoFileRows.forEach((row, index) => {
      const unlocked = index < currentLevelTwoPuzzle;
      row.dataset.state = unlocked ? "unlocked" : "locked";
      row.querySelector(".level-two-file-name").textContent = levelTwoPuzzles[index].file;
      row.querySelector(".file-mark").textContent = unlocked ? "✓" : "◈";
      row.querySelector(".file-state").textContent = unlocked ? "UNLOCKED" : "LOCKED";
    });
  }

  function updateLevelTwoResources() {
    resourceCount.textContent = String(levelTwoEnergy).padStart(2, "0");
    resourcePips.forEach((pip, index) => {
      pip.dataset.available = String(index < levelTwoEnergy);
    });
    document.querySelector(".resource-pips").setAttribute(
      "aria-label",
      `${levelTwoEnergy} of ${maxLevelTwoEnergy} energy units remaining`,
    );
    powerSwitch.disabled = levelTwoEnergy === 0;
    securitySwitch.disabled = levelTwoEnergy === 0;
    networkSwitch.disabled = levelTwoEnergy === 0;
    if (levelTwoEnergy === 0) {
      resourceFeedback.dataset.state = "empty";
      resourceFeedback.textContent = "Energy depleted. Restart Level 2 to reset the switches.";
    } else if (levelTwoEnergy <= 2) {
      resourceFeedback.dataset.state = "low";
      resourceFeedback.textContent = `Low energy: ${levelTwoEnergy} units left. Plan your remaining switch flips.`;
    } else {
      resourceFeedback.dataset.state = "normal";
      resourceFeedback.textContent = `${levelTwoEnergy} of ${maxLevelTwoEnergy} energy units remain. Each switch flip costs one.`;
    }
  }

  function setSwitchState(button, enabled) {
    button.setAttribute("aria-pressed", String(enabled));
    button.querySelector(".switch-state-label").textContent = enabled ? "ON" : "OFF";
  }

  function playSwitchEffect(button) {
    button.classList.remove("switch-activating");
    void button.offsetWidth;
    button.classList.add("switch-activating");
  }

  function playFeedbackEffect(feedback, outcome) {
    feedback.classList.remove("feedback-success", "feedback-failure");
    void feedback.offsetWidth;
    feedback.classList.add(`feedback-${outcome}`);
  }

  function toggleLevelTwoSwitch(name) {
    if (gameState !== GAME_STATES.PLAYING_LEVEL_TWO || levelTwoEnergy === 0) {
      return;
    }

    levelTwoEnergy -= 1;
    let label;
    let enabled;
    if (name === "power") {
      powerOn = !powerOn;
      enabled = powerOn;
      label = "Power Switch";
      setSwitchState(powerSwitch, powerOn);
      playSwitchEffect(powerSwitch);
    } else if (name === "security") {
      securityOn = !securityOn;
      enabled = securityOn;
      label = "Security Switch";
      setSwitchState(securitySwitch, securityOn);
      playSwitchEffect(securitySwitch);
    } else {
      networkOn = !networkOn;
      enabled = networkOn;
      label = "Network Switch";
      setSwitchState(networkSwitch, networkOn);
      playSwitchEffect(networkSwitch);
    }
    updateLevelTwoResources();
    playSound("switchActivation");
    levelTwoAnswerFeedback.dataset.state = "info";
    levelTwoAnswerFeedback.textContent = `${label} is ${enabled ? "ON" : "OFF"}.`;
    notifyAction(`${label} ${enabled ? "on" : "off"}. ${levelTwoEnergy} energy units remain.`);
  }

  function finishLevelTwo() {
    playSound("levelComplete", true);
    stopTimer();
    levelTwoAnswerInput.disabled = true;
    levelTwoSubmitButton.disabled = true;
    levelTwoFinalScore.textContent = String(score).padStart(3, "0");
    transitionTo(GAME_STATES.LEVEL_TWO_COMPLETED);
    document.getElementById("restart-level-two-complete").focus();
  }

  function startLevelTwo(isRestart = false) {
    stopTimer();
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
      toastTimeout = 0;
    }
    unlockToast.hidden = true;
    if (isRestart) {
      score = levelTwoStartingScore;
    } else {
      levelTwoStartingScore = score;
    }

    gameOverLevel = 2;
    currentLevelTwoPuzzle = 0;
    resetPlayer();
    levelTwoEnergy = maxLevelTwoEnergy;
    powerOn = false;
    securityOn = false;
    networkOn = false;
    setSwitchState(powerSwitch, powerOn);
    setSwitchState(securitySwitch, securityOn);
    setSwitchState(networkSwitch, networkOn);
    scoreDisplay.textContent = String(score).padStart(3, "0");
    levelTwoScoreDisplay.textContent = String(score).padStart(3, "0");
    showLevelTwoPuzzle();
    transitionTo(GAME_STATES.PLAYING_LEVEL_TWO);
    startTimer(180);
    levelTwoAnswerInput.focus();
    notifyAction(isRestart ? "Level 2 restarted. Five energy units restored." : "Level 2 started. Five energy units available.");
  }

  function submitLevelTwoAnswer(event) {
    event.preventDefault();
    if (gameState !== GAME_STATES.PLAYING_LEVEL_TWO || currentLevelTwoPuzzle >= levelTwoPuzzles.length) {
      return;
    }

    const submittedAnswer = levelTwoAnswerInput.value.trim().replace(/\s+/g, " ").toUpperCase();
    if (!submittedAnswer) {
      levelTwoAnswerInput.setAttribute("aria-invalid", "true");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      playSound("incorrect");
      levelTwoAnswerFeedback.textContent = "Enter the decrypted message before submitting.";
      levelTwoAnswerInput.focus();
      return;
    }

    const puzzle = levelTwoPuzzles[currentLevelTwoPuzzle];
    if (submittedAnswer !== puzzle.answer) {
      levelTwoAnswerInput.setAttribute("aria-invalid", "true");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      playSound("incorrect");
      levelTwoAnswerFeedback.textContent = "That message is not correct. Check the shift value and try again.";
      return;
    }

    if (powerOn !== puzzle.switches.power || securityOn !== puzzle.switches.security || networkOn !== puzzle.switches.network) {
      levelTwoAnswerInput.removeAttribute("aria-invalid");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      playSound("incorrect");
      if (levelTwoEnergy === 0) {
        levelTwoAnswerFeedback.textContent = "Correct message, but the switches do not match. Energy is depleted; restart Level 2.";
      } else {
        levelTwoAnswerFeedback.textContent = `Correct message. Set Power ${puzzle.switches.power ? "ON" : "OFF"}, Security ${puzzle.switches.security ? "ON" : "OFF"}, and Network ${puzzle.switches.network ? "ON" : "OFF"} to route it.`;
      }
      return;
    }

    levelTwoAnswerInput.removeAttribute("aria-invalid");
    playSound("correct");
    playSound("fileUnlock", true);
    currentLevelTwoPuzzle += 1;
    showUnlockToast(puzzle.file);
    score += 20;
    scoreDisplay.textContent = String(score).padStart(3, "0");
    levelTwoScoreDisplay.textContent = String(score).padStart(3, "0");
    updateLevelTwoProgress();

    if (currentLevelTwoPuzzle === levelTwoPuzzles.length) {
      finishLevelTwo();
      return;
    }

    showLevelTwoPuzzle();
    levelTwoAnswerFeedback.dataset.state = "success";
    playFeedbackEffect(levelTwoAnswerFeedback, "success");
    levelTwoAnswerFeedback.textContent = `${puzzle.file} unlocked. Next cipher ready.`;
    levelTwoAnswerInput.focus();
  }

  function resetGame() {
    stopTimer();
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
      toastTimeout = 0;
    }
    unlockToast.hidden = true;
    if (actionNotificationTimeout) {
      window.clearTimeout(actionNotificationTimeout);
      actionNotificationTimeout = 0;
    }
    actionNotification.hidden = true;
    currentPuzzle = 0;
    currentLevelTwoPuzzle = 0;
    resetPlayer();
    score = 0;
    levelTwoStartingScore = 0;
    levelTwoEnergy = maxLevelTwoEnergy;
    gameOverLevel = 1;
    powerOn = false;
    securityOn = false;
    networkOn = false;
    remainingSeconds = 120;
    renderTimer();
    scoreDisplay.textContent = "000";
    gameOverScore.textContent = "000";
    levelTwoScoreDisplay.textContent = "000";
    levelCompleteScore.textContent = "000";
    levelTwoFinalScore.textContent = "000";
    vaultStatus.textContent = "LOCKED";
    lockStatus.classList.remove("is-unlocked");
    for (let index = 0; index < puzzles.length; index += 1) {
      const fileNumber = index + 1;
      const fileRow = document.getElementById(`file-row-${fileNumber}`);
      fileRow.dataset.state = "locked";
      fileRow.querySelector(".file-mark").textContent = "◈";
      document.getElementById(`file-state-${fileNumber}`).textContent = "LOCKED";
    }
    updateVaultProgress(0);
    setSwitchState(powerSwitch, powerOn);
    setSwitchState(securitySwitch, securityOn);
    setSwitchState(networkSwitch, networkOn);
    showPuzzle();
    showLevelTwoPuzzle();
  }

  function startGame() {
    resetGame();
    gameOverLevel = 1;
    transitionTo(GAME_STATES.PLAYING_LEVEL_ONE);
    answerInput.focus();
    startTimer(120);
    notifyAction("Level 1 started.");
  }

  function restartCurrentLevel() {
    if (gameOverLevel === 2) {
      startLevelTwo(true);
    } else {
      startGame();
    }
  }

  function returnToMainMenu() {
    stopTimer();
    resetGame();
    transitionTo(GAME_STATES.WELCOME);
    document.getElementById("start-button").focus();
    notifyAction("Returned to welcome screen.");
  }

  if (AudioContextConstructor) {
    updateSoundToggle();
  } else {
    soundEnabled = false;
    updateSoundToggle();
    soundToggleLabel.textContent = "SOUND N/A";
    soundToggle.disabled = true;
    notifyAction("Sound effects are unavailable in this browser.");
  }

  showPuzzle();
  transitionTo(GAME_STATES.WELCOME);

  document.getElementById("start-button").addEventListener("click", () => {
    startGame();
  });

  soundToggle.addEventListener("click", () => {
    if (!AudioContextConstructor) {
      return;
    }
    soundEnabled = !soundEnabled;
    updateSoundToggle();
    if (soundEnabled) {
      playSound("click");
    } else {
      stopSoundPlayback();
    }
    notifyAction(`Sound ${soundEnabled ? "on" : "off"}.`);
  });

  restartButton.addEventListener("click", () => {
    restartCurrentLevel();
  });

  proceedToLevelTwoButton.addEventListener("click", () => {
    transitionTo(GAME_STATES.LEVEL_TWO_BRIEFING);
    document.getElementById("back-to-level-complete").focus();
    notifyAction("Level 2 briefing opened.");
  });

  beginLevelTwoButton.addEventListener("click", () => {
    startLevelTwo();
  });

  document.getElementById("back-to-level-complete").addEventListener("click", () => {
    transitionTo(GAME_STATES.LEVEL_ONE_COMPLETED);
    proceedToLevelTwoButton.focus();
    notifyAction("Returned to Level 1 results.");
  });

  [
    "exit-game-button",
    "exit-level-two-button",
    "main-menu-from-game-over",
    "main-menu-level-one-complete",
    "main-menu-level-two-briefing",
    "main-menu-level-two-complete",
  ].forEach((id) => {
    document.getElementById(id).addEventListener("click", returnToMainMenu);
  });

  document.getElementById("restart-level-two").addEventListener("click", () => {
    startLevelTwo(true);
  });

  document.getElementById("restart-game-from-game-over").addEventListener("click", startGame);
  document.getElementById("restart-level-one-complete").addEventListener("click", startGame);
  document.getElementById("restart-game-level-one-complete").addEventListener("click", startGame);
  document.getElementById("restart-level-two-complete").addEventListener("click", () => {
    startLevelTwo(true);
  });
  document.getElementById("restart-game-level-two-complete").addEventListener("click", startGame);

  answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (gameState !== GAME_STATES.PLAYING_LEVEL_ONE || currentPuzzle >= puzzles.length) {
      return;
    }

    const submittedAnswer = answerInput.value.trim().replace(/\s+/g, " ").toUpperCase();
    if (!submittedAnswer) {
      answerInput.setAttribute("aria-invalid", "true");
      answerFeedback.dataset.state = "error";
      playFeedbackEffect(answerFeedback, "failure");
      playSound("incorrect");
      answerFeedback.textContent = "Enter an answer before submitting.";
      answerInput.focus();
      return;
    }

    const correctAnswer = puzzles[currentPuzzle].answer.toUpperCase();
    if (submittedAnswer !== correctAnswer) {
      answerInput.setAttribute("aria-invalid", "true");
      answerFeedback.dataset.state = "error";
      playFeedbackEffect(answerFeedback, "failure");
      playSound("incorrect");
      answerFeedback.textContent = "Not quite. Check the shift value and try again.";
      return;
    }

    answerInput.removeAttribute("aria-invalid");
    playSound("correct");
    const solvedPuzzle = currentPuzzle;
    currentPuzzle += 1;
    score += 10;
    scoreDisplay.textContent = String(score).padStart(3, "0");
    unlockFile(solvedPuzzle);
    updateVaultProgress(currentPuzzle);

    if (currentPuzzle === puzzles.length) {
      finishGame();
      return;
    }

    showPuzzle();
    answerFeedback.dataset.state = "success";
    playFeedbackEffect(answerFeedback, "success");
    answerFeedback.textContent = `Correct! ${puzzles[solvedPuzzle].file} unlocked. Next puzzle is ready.`;
    answerInput.focus();
  });

  powerSwitch.addEventListener("click", () => {
    toggleLevelTwoSwitch("power");
  });

  securitySwitch.addEventListener("click", () => {
    toggleLevelTwoSwitch("security");
  });

  networkSwitch.addEventListener("click", () => {
    toggleLevelTwoSwitch("network");
  });

  levelTwoAnswerForm.addEventListener("submit", submitLevelTwoAnswer);

  document.getElementById("instructions-button").addEventListener("click", () => {
    transitionTo(GAME_STATES.INSTRUCTIONS);
    document.getElementById("back-button").focus();
    notifyAction("Instructions opened.");
  });

  document.getElementById("back-button").addEventListener("click", () => {
    transitionTo(GAME_STATES.WELCOME);
    document.getElementById("instructions-button").focus();
    notifyAction("Welcome screen opened.");
  });

  [powerSwitch, securitySwitch, networkSwitch].forEach((button) => {
    button.addEventListener("animationend", (event) => {
      if (event.animationName === "switch-activation") {
        button.classList.remove("switch-activating");
      }
    });
  });

  const buttonsWithDedicatedSounds = new Set([
    submitButton,
    levelTwoSubmitButton,
    powerSwitch,
    securitySwitch,
    networkSwitch,
    soundToggle,
  ]);
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const button = target.closest("button");
    if (button && !buttonsWithDedicatedSounds.has(button)) {
      playSound("click");
    }
  });

  const movementControlKeys = new Set([
    "arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d",
  ]);
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (!isPlayingState(gameState) || !movementControlKeys.has(key)) {
      return;
    }
    if (event.target instanceof HTMLElement
      && event.target.closest("input, textarea, select, button, [contenteditable='true']")) {
      return;
    }
    movementKeys.add(key);
    event.preventDefault();
    startCanvasAnimation();
  });
  document.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (movementKeys.delete(key)) {
      event.preventDefault();
    }
  });
  playerArenaCanvases.forEach(({ canvas: arenaCanvas }) => {
    arenaCanvas.addEventListener("pointerdown", (event) => {
      if (!isPlayingState(gameState)) {
        return;
      }
      const rect = arenaCanvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const boundary = Math.max(4, Math.min(6, rect.height * 0.08)) + 7;
      const targetX = (event.clientX - rect.left) / rect.width;
      const targetY = (event.clientY - rect.top) / rect.height;
      movementKeys.clear();
      movementTarget = {
        x: Math.max(boundary / rect.width, Math.min(1 - boundary / rect.width, targetX)),
        y: Math.max(boundary / rect.height, Math.min(1 - boundary / rect.height, targetY)),
      };
      arenaCanvas.focus({ preventScroll: true });
      event.preventDefault();
      startCanvasAnimation();
    });
  });
  window.addEventListener("blur", clearPlayerInput);

  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearPlayerInput();
      stopCanvasAnimation();
    } else {
      startCanvasAnimation();
    }
  });
  reducedMotion.addEventListener("change", () => {
    stopCanvasAnimation();
    startCanvasAnimation();
  });
  window.addEventListener("pageshow", startCanvasAnimation);
  resizeCanvas();
  startCanvasAnimation();

  window.addEventListener("pagehide", () => {
    stopCanvasAnimation();
    stopTimer();
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
    }
    if (actionNotificationTimeout) {
      window.clearTimeout(actionNotificationTimeout);
    }
    stopSoundPlayback();
  });
})();
