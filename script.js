(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const DESIGN_WIDTH = 1440;
  const DESIGN_HEIGHT = 900;
  const accent = "#68f0c2";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
    if (!reducedMotion.matches && !document.hidden) {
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
  let gameEnded = false;
  let activeLevel = 1;
  const maxLevelTwoEnergy = 5;
  let levelTwoEnergy = maxLevelTwoEnergy;
  let powerOn = false;
  let securityOn = false;
  let networkOn = false;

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
      if (gameEnded) {
        stopTimer();
        return;
      }

      remainingSeconds = Math.max(0, remainingSeconds - 1);
      renderTimer();
      if (remainingSeconds === 0) {
        stopTimer();
        gameEnded = true;
        gameInterface.hidden = true;
        levelTwoGameScreen.hidden = true;
        gameOverScore.textContent = String(score).padStart(3, "0");
        gameOverScreen.hidden = false;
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
  }

  function finishGame() {
    gameEnded = true;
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
    gameInterface.hidden = true;
    levelCompleteScreen.hidden = false;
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
    if (gameEnded || levelTwoEnergy === 0) {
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
    levelTwoAnswerFeedback.dataset.state = "info";
    levelTwoAnswerFeedback.textContent = `${label} is ${enabled ? "ON" : "OFF"}.`;
  }

  function finishLevelTwo() {
    gameEnded = true;
    stopTimer();
    levelTwoAnswerInput.disabled = true;
    levelTwoSubmitButton.disabled = true;
    levelTwoGameScreen.hidden = true;
    levelTwoFinalScore.textContent = String(score).padStart(3, "0");
    levelTwoCompleteScreen.hidden = false;
    document.getElementById("return-to-menu").focus();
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

    activeLevel = 2;
    gameEnded = false;
    currentLevelTwoPuzzle = 0;
    levelTwoEnergy = maxLevelTwoEnergy;
    powerOn = false;
    securityOn = false;
    networkOn = false;
    setSwitchState(powerSwitch, powerOn);
    setSwitchState(securitySwitch, securityOn);
    setSwitchState(networkSwitch, networkOn);
    gameShell.dataset.environment = "level-two";
    gameInterface.hidden = true;
    gameOverScreen.hidden = true;
    levelCompleteScreen.hidden = true;
    levelTwoScreen.hidden = true;
    levelTwoCompleteScreen.hidden = true;
    levelTwoGameScreen.hidden = false;
    scoreDisplay.textContent = String(score).padStart(3, "0");
    levelTwoScoreDisplay.textContent = String(score).padStart(3, "0");
    showLevelTwoPuzzle();
    startTimer(180);
    levelTwoAnswerInput.focus();
  }

  function submitLevelTwoAnswer(event) {
    event.preventDefault();
    if (gameEnded || currentLevelTwoPuzzle >= levelTwoPuzzles.length) {
      return;
    }

    const submittedAnswer = levelTwoAnswerInput.value.trim().replace(/\s+/g, " ").toUpperCase();
    if (!submittedAnswer) {
      levelTwoAnswerInput.setAttribute("aria-invalid", "true");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      levelTwoAnswerFeedback.textContent = "Enter the decrypted message before submitting.";
      levelTwoAnswerInput.focus();
      return;
    }

    const puzzle = levelTwoPuzzles[currentLevelTwoPuzzle];
    if (submittedAnswer !== puzzle.answer) {
      levelTwoAnswerInput.setAttribute("aria-invalid", "true");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      levelTwoAnswerFeedback.textContent = "That message is not correct. Check the shift value and try again.";
      return;
    }

    if (powerOn !== puzzle.switches.power || securityOn !== puzzle.switches.security || networkOn !== puzzle.switches.network) {
      levelTwoAnswerInput.removeAttribute("aria-invalid");
      levelTwoAnswerFeedback.dataset.state = "error";
      playFeedbackEffect(levelTwoAnswerFeedback, "failure");
      if (levelTwoEnergy === 0) {
        levelTwoAnswerFeedback.textContent = "Correct message, but the switches do not match. Energy is depleted; restart Level 2.";
      } else {
        levelTwoAnswerFeedback.textContent = `Correct message. Set Power ${puzzle.switches.power ? "ON" : "OFF"}, Security ${puzzle.switches.security ? "ON" : "OFF"}, and Network ${puzzle.switches.network ? "ON" : "OFF"} to route it.`;
      }
      return;
    }

    levelTwoAnswerInput.removeAttribute("aria-invalid");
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
    currentPuzzle = 0;
    activeLevel = 1;
    score = 0;
    gameEnded = false;
    gameShell.dataset.environment = "level-one";
    scoreDisplay.textContent = "000";
    gameOverScore.textContent = "000";
    gameOverScreen.hidden = true;
    levelCompleteScreen.hidden = true;
    levelTwoScreen.hidden = true;
    levelTwoGameScreen.hidden = true;
    levelTwoCompleteScreen.hidden = true;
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
    showPuzzle();
  }

  function startGame() {
    resetGame();
    welcomeScreen.hidden = true;
    gameOverScreen.hidden = true;
    gameInterface.hidden = false;
    answerInput.focus();
    startTimer(120);
  }

  showPuzzle();

  document.getElementById("start-button").addEventListener("click", () => {
    startGame();
  });

  restartButton.addEventListener("click", () => {
    if (activeLevel === 2) {
      startLevelTwo(true);
    } else {
      startGame();
    }
  });

  proceedToLevelTwoButton.addEventListener("click", () => {
    levelCompleteScreen.hidden = true;
    levelTwoScreen.hidden = false;
    gameShell.dataset.environment = "level-two";
    document.getElementById("back-to-level-complete").focus();
  });

  beginLevelTwoButton.addEventListener("click", () => {
    startLevelTwo();
  });

  document.getElementById("back-to-level-complete").addEventListener("click", () => {
    levelTwoScreen.hidden = true;
    levelCompleteScreen.hidden = false;
    gameShell.dataset.environment = "level-one";
    proceedToLevelTwoButton.focus();
  });

  document.getElementById("exit-game-button").addEventListener("click", () => {
    stopTimer();
    gameEnded = true;
    gameInterface.hidden = true;
    welcomeScreen.hidden = false;
    gameShell.dataset.environment = "level-one";
    document.getElementById("start-button").focus();
  });

  document.getElementById("exit-level-two-button").addEventListener("click", () => {
    stopTimer();
    gameEnded = true;
    levelTwoGameScreen.hidden = true;
    welcomeScreen.hidden = false;
    gameShell.dataset.environment = "level-one";
    document.getElementById("start-button").focus();
  });

  document.getElementById("restart-level-two").addEventListener("click", () => {
    startLevelTwo(true);
  });

  document.getElementById("return-to-menu").addEventListener("click", () => {
    levelTwoCompleteScreen.hidden = true;
    welcomeScreen.hidden = false;
    gameShell.dataset.environment = "level-one";
    document.getElementById("start-button").focus();
  });

  answerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (gameEnded || currentPuzzle >= puzzles.length) {
      return;
    }

    const submittedAnswer = answerInput.value.trim().replace(/\s+/g, " ").toUpperCase();
    if (!submittedAnswer) {
      answerInput.setAttribute("aria-invalid", "true");
      answerFeedback.dataset.state = "error";
      playFeedbackEffect(answerFeedback, "failure");
      answerFeedback.textContent = "Enter an answer before submitting.";
      answerInput.focus();
      return;
    }

    const correctAnswer = puzzles[currentPuzzle].answer.toUpperCase();
    if (submittedAnswer !== correctAnswer) {
      answerInput.setAttribute("aria-invalid", "true");
      answerFeedback.dataset.state = "error";
      playFeedbackEffect(answerFeedback, "failure");
      answerFeedback.textContent = "Not quite. Check the shift value and try again.";
      return;
    }

    answerInput.removeAttribute("aria-invalid");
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
    welcomeScreen.hidden = true;
    instructionsScreen.hidden = false;
    document.getElementById("back-button").focus();
  });

  document.getElementById("back-button").addEventListener("click", () => {
    instructionsScreen.hidden = true;
    welcomeScreen.hidden = false;
    document.getElementById("instructions-button").focus();
  });

  [powerSwitch, securitySwitch, networkSwitch].forEach((button) => {
    button.addEventListener("animationend", (event) => {
      if (event.animationName === "switch-activation") {
        button.classList.remove("switch-activating");
      }
    });
  });

  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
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
  });
})();
