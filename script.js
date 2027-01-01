// ===== Mark JS as ready =====
document.body.classList.add("js-ready");

// ===== Intro Screen =====
window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("intro").classList.add("hidden");
  }, 2200);
});

// ===== Hero Typing Effect =====
const typedEl = document.getElementById("typed");

const phrases = [
  "BS AI STUDENT",
  "FLUTTER LEARNER",
  "FUTURE DEVELOPER",
  "AI ENTHUSIAST"
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeLoop() {
  const current = phrases[phraseIndex];

  if (isDeleting) {
    typedEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typedEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
  }

  let speed = isDeleting ? 40 : 90;

  if (!isDeleting && charIndex === current.length) {
    speed = 1800;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    speed = 400;
  }

  setTimeout(typeLoop, speed);
}

typeLoop();

// ===== Scroll Reveal =====
const revealEls = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

revealEls.forEach((el) => revealObserver.observe(el));

// ===== Active Nav Link =====
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 150) {
      current = sec.getAttribute("id");
    }
  });
  navLinks.forEach((link) => {
    link.style.color =
      link.getAttribute("href") === `#${current}` ? "var(--accent)" : "";
  });
});

// ===== Space Survivor Game =====
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("gameOverlay");
const startBtn = document.getElementById("startGame");

let game = {
  running: false,
  score: 0,
  best: Number(localStorage.getItem("spaceSurvivorBest") || 0),
  player: { x: 300, y: 350, size: 14 },
  asteroids: [],
  keys: {},
  lastSpawn: 0,
  speed: 1.5
};

bestEl.textContent = game.best;

// Input
document.addEventListener("keydown", (e) => {
  game.keys[e.key.toLowerCase()] = true;
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
});
document.addEventListener("keyup", (e) => { game.keys[e.key.toLowerCase()] = false; });

// Touch drag
canvas.addEventListener("touchmove", (e) => {
  if (!game.running) return;
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  game.player.x = (touch.clientX - rect.left) * (canvas.width / rect.width);
  game.player.y = (touch.clientY - rect.top) * (canvas.height / rect.height);
}, { passive: false });

// Start
startBtn.addEventListener("click", startGame);

function startGame() {
  game.running = true;
  game.score = 0;
  game.asteroids = [];
  game.player.x = canvas.width / 2;
  game.player.y = canvas.height - 50;
  game.speed = 1.5;
  game.lastSpawn = 0;
  overlay.classList.add("hidden");
  scoreEl.textContent = "0";
  requestAnimationFrame(loop);
}

function loop(timestamp) {
  if (!game.running) return;

  // Update player
  const speed = 5;
  if (game.keys["arrowleft"] || game.keys["a"]) game.player.x -= speed;
  if (game.keys["arrowright"] || game.keys["d"]) game.player.x += speed;
  if (game.keys["arrowup"] || game.keys["w"]) game.player.y -= speed;
  if (game.keys["arrowdown"] || game.keys["s"]) game.player.y += speed;

  // Clamp
  game.player.x = Math.max(20, Math.min(canvas.width - 20, game.player.x));
  game.player.y = Math.max(20, Math.min(canvas.height - 20, game.player.y));

  // Spawn asteroids
  if (timestamp - game.lastSpawn > 600) {
    game.asteroids.push({
      x: Math.random() * canvas.width,
      y: -30,
      size: 12 + Math.random() * 18,
      speed: game.speed + Math.random() * 1.5,
      rot: Math.random() * Math.PI
    });
    game.lastSpawn = timestamp;
    game.speed += 0.02;
  }

  // Update asteroids
  game.asteroids.forEach((a) => {
    a.y += a.speed;
    a.rot += 0.03;
  });

  // Remove offscreen
  game.asteroids = game.asteroids.filter((a) => {
    if (a.y > canvas.height + 50) {
      game.score++;
      scoreEl.textContent = game.score;
      return false;
    }
    return true;
  });

  // Collision
  for (const a of game.asteroids) {
    const dx = a.x - game.player.x;
    const dy = a.y - game.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < a.size + game.player.size) {
      endGame();
      return;
    }
  }

  draw();
  requestAnimationFrame(loop);
}

function draw() {
  // Clear
  ctx.fillStyle = "#0a0c14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % canvas.width;
    const y = (i * 71 + Date.now() * 0.01) % canvas.height;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Player
  ctx.save();
  ctx.translate(game.player.x, game.player.y);
  ctx.fillStyle = "#00e5ff";
  ctx.beginPath();
  ctx.moveTo(0, -game.player.size);
  ctx.lineTo(game.player.size, game.player.size);
  ctx.lineTo(0, game.player.size * 0.6);
  ctx.lineTo(-game.player.size, game.player.size);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "#00e5ff";
  ctx.shadowBlur = 20;
  ctx.fill();
  ctx.restore();

  // Asteroids
  game.asteroids.forEach((a) => {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.fillStyle = "#7c5cff";
    ctx.beginPath();
    ctx.arc(0, 0, a.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });
}

function endGame() {
  game.running = false;
  if (game.score > game.best) {
    game.best = game.score;
    localStorage.setItem("spaceSurvivorBest", game.best);
    bestEl.textContent = game.best;
  }
  overlay.classList.remove("hidden");
  overlay.querySelector("h3").textContent = "GAME OVER";
  overlay.querySelector("p").textContent = "Score: " + game.score + " — Best: " + game.best;
  startBtn.textContent = "Play Again";
}