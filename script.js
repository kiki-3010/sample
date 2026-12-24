(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const DESIGN_WIDTH = 1440;
  const DESIGN_HEIGHT = 900;
  const accent = "#68f0c2";
  let width = 0;
  let height = 0;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let animationFrame = 0;

  const particles = Array.from({ length: 42 }, (_, index) => ({
    x: ((index * 173 + 61) % DESIGN_WIDTH),
    y: ((index * 257 + 89) % DESIGN_HEIGHT),
    radius: 0.8 + (index % 4) * 0.45,
    phase: index * 0.71,
  }));

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    scale = Math.max(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
    offsetX = (width - DESIGN_WIDTH * scale) / 2;
    offsetY = (height - DESIGN_HEIGHT * scale) / 2;
  }

  function drawBackground(time) {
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
    for (let x = 0; x <= DESIGN_WIDTH; x += 48) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, DESIGN_HEIGHT);
      context.stroke();
    }
    for (let y = 0; y <= DESIGN_HEIGHT; y += 48) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(DESIGN_WIDTH, y);
      context.stroke();
    }

    particles.forEach((particle) => {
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

  function drawFrame(time) {
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    drawBackground(time);
    drawVault(time);
    context.restore();
    animationFrame = window.requestAnimationFrame(drawFrame);
  }

  const welcomeScreen = document.getElementById("welcome-screen");
  const instructionsScreen = document.getElementById("instructions-screen");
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
  const progressSegments = document.querySelectorAll(".progress-segment");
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
  let currentPuzzle = 0;
  let score = 0;
  let toastTimeout = 0;
  let remainingSeconds = 120;
  let timerInterval = null;
  let gameEnded = false;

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
    timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    stopTimer();
    remainingSeconds = 120;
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

  function unlockFile(fileIndex) {
    const fileRow = document.getElementById(`file-row-${fileIndex + 1}`);
    fileRow.dataset.state = "unlocked";
    fileRow.querySelector(".file-mark").textContent = "✓";
    document.getElementById(`file-state-${fileIndex + 1}`).textContent = "UNLOCKED";

    unlockToastFile.textContent = `${puzzles[fileIndex].file} is ready to access.`;
    unlockToast.hidden = false;
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
    }
    toastTimeout = window.setTimeout(() => {
      unlockToast.hidden = true;
      toastTimeout = 0;
    }, 3200);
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

  function resetGame() {
    stopTimer();
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
      toastTimeout = 0;
    }
    unlockToast.hidden = true;
    currentPuzzle = 0;
    score = 0;
    gameEnded = false;
    scoreDisplay.textContent = "000";
    gameOverScore.textContent = "000";
    gameOverScreen.hidden = true;
    levelCompleteScreen.hidden = true;
    levelTwoScreen.hidden = true;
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
    startTimer();
  }

  showPuzzle();

  document.getElementById("start-button").addEventListener("click", () => {
    startGame();
  });

  restartButton.addEventListener("click", () => {
    startGame();
  });

  proceedToLevelTwoButton.addEventListener("click", () => {
    levelCompleteScreen.hidden = true;
    levelTwoScreen.hidden = false;
    document.getElementById("back-to-level-complete").focus();
  });

  document.getElementById("back-to-level-complete").addEventListener("click", () => {
    levelTwoScreen.hidden = true;
    levelCompleteScreen.hidden = false;
    proceedToLevelTwoButton.focus();
  });

  document.getElementById("exit-game-button").addEventListener("click", () => {
    stopTimer();
    gameEnded = true;
    gameInterface.hidden = true;
    welcomeScreen.hidden = false;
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
      answerFeedback.textContent = "Enter an answer before submitting.";
      answerInput.focus();
      return;
    }

    const correctAnswer = puzzles[currentPuzzle].answer.toUpperCase();
    if (submittedAnswer !== correctAnswer) {
      answerInput.setAttribute("aria-invalid", "true");
      answerFeedback.dataset.state = "error";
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
    answerFeedback.textContent = `Correct! ${puzzles[solvedPuzzle].file} unlocked. Next puzzle is ready.`;
    answerInput.focus();
  });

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

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  animationFrame = window.requestAnimationFrame(drawFrame);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(animationFrame);
    stopTimer();
    if (toastTimeout) {
      window.clearTimeout(toastTimeout);
    }
  });
})();
