const signals = [
  "60fps input interactions tuned with Instruments traces",
  "Swift APIs shaped around explicit contracts and invariants",
  "keyboard avoidance, focus state, and layout behavior handled together",
  "XCTest and XCUITest coverage for repeatable input edge cases",
  "telemetry and signposts turning runtime behavior into evidence",
  "async API flows that keep native screens responsive under weak networks"
];

const dynamicSignal = document.querySelector("#dynamic-signal");
let signalIndex = 0;
let charIndex = 0;
let deleting = false;

function typeSignal() {
  const phrase = signals[signalIndex];
  const visible = phrase.slice(0, charIndex);
  dynamicSignal.textContent = visible || "\u00a0";

  if (!deleting && charIndex < phrase.length) {
    charIndex += 1;
    setTimeout(typeSignal, 34);
    return;
  }

  if (!deleting && charIndex === phrase.length) {
    deleting = true;
    setTimeout(typeSignal, 1500);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    setTimeout(typeSignal, 18);
    return;
  }

  deleting = false;
  signalIndex = (signalIndex + 1) % signals.length;
  setTimeout(typeSignal, 240);
}

if (dynamicSignal) {
  typeSignal();
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target;
    const finalValue = Number(target.dataset.count);
    const duration = 980;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      target.textContent = Math.round(finalValue * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    metricObserver.unobserve(target);
  });
}, { threshold: 0.4 });

document.querySelectorAll("[data-count]").forEach((metric) => {
  metricObserver.observe(metric);
});

const canvas = document.querySelector("#input-field");
const ctx = canvas.getContext("2d");
let particles = [];
let width = 0;
let height = 0;
let deviceScale = Math.min(window.devicePixelRatio || 1, 2);

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  deviceScale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * deviceScale);
  canvas.height = Math.floor(height * deviceScale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(deviceScale, 0, 0, deviceScale, 0, 0);
  const count = width < 640 ? 38 : 72;
  particles = Array.from({ length: count }, () => createParticle(true));
}

function createParticle(randomizeY = false) {
  return {
    x: Math.random() * width,
    y: randomizeY ? Math.random() * height : height + Math.random() * 120,
    vx: 0.18 + Math.random() * 0.58,
    vy: -0.16 - Math.random() * 0.42,
    size: 1 + Math.random() * 2.8,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.72 ? "255, 178, 74" : Math.random() > 0.45 ? "93, 242, 163" : "88, 225, 255"
  };
}

function drawCanvas(time) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;

  particles.forEach((particle, index) => {
    const wave = Math.sin(time * 0.0012 + particle.phase) * 0.34;
    particle.x += particle.vx + wave;
    particle.y += particle.vy;

    if (particle.x > width + 20 || particle.y < -20) {
      particles[index] = createParticle(false);
      particles[index].x = -20;
      particles[index].y = height * (0.2 + Math.random() * 0.72);
      return;
    }

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${particle.hue}, 0.45)`;
    ctx.fill();

    const neighbor = particles[index + 1];
    if (neighbor) {
      const dx = particle.x - neighbor.x;
      const dy = particle.y - neighbor.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(neighbor.x, neighbor.y);
        ctx.strokeStyle = `rgba(${particle.hue}, ${0.14 * (1 - distance / 150)})`;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
requestAnimationFrame(drawCanvas);
window.addEventListener("resize", resizeCanvas, { passive: true });
