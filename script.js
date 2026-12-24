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
    const centerX = 720;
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

  function drawText() {
    context.textAlign = "center";
    context.textBaseline = "middle";

    context.fillStyle = accent;
    context.font = "600 12px 'Segoe UI', sans-serif";
    context.letterSpacing = "4px";
    context.fillText("G0457  /  SECURE SYSTEMS", 720, 104);

    context.fillStyle = "#e9f4f0";
    context.font = "500 46px 'Segoe UI', sans-serif";
    context.letterSpacing = "2px";
    context.fillText("ENCRYPTION VAULT", 720, 164);

    context.fillStyle = "rgba(215, 233, 226, 0.56)";
    context.font = "14px 'Segoe UI', sans-serif";
    context.letterSpacing = "1px";
    context.fillText("A QUIET PLACE BETWEEN THE KEYS", 720, 201);

    context.fillStyle = "rgba(215, 233, 226, 0.48)";
    context.font = "11px 'Segoe UI', sans-serif";
    context.letterSpacing = "2px";
    context.fillText("ENCRYPTED STORAGE  ·  NODE 0457", 720, 805);

    context.textAlign = "left";
    context.fillStyle = "rgba(215, 233, 226, 0.4)";
    context.font = "10px 'Segoe UI', sans-serif";
    context.letterSpacing = "1.5px";
    context.fillText("VAULT STATUS", 92, 82);
    context.fillStyle = accent;
    context.fillText("SEALED", 92, 102);

    context.textAlign = "right";
    context.fillStyle = "rgba(215, 233, 226, 0.4)";
    context.fillText("NETWORK", 1348, 82);
    context.fillStyle = accent;
    context.fillText("ISOLATED", 1348, 102);
  }

  function drawFrame(time) {
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    drawBackground(time);
    drawVault(time);
    drawText();
    context.restore();
    animationFrame = window.requestAnimationFrame(drawFrame);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  animationFrame = window.requestAnimationFrame(drawFrame);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(animationFrame);
  });
})();
