const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");

let width, height;
let snowflakes = [];     
let snowmen = [];        
let bgSnow = [];         
let bottomSnow = [];     

let snowCollected = 0;
// УВЕЛИЧИЛИ НЕОБХОДИМОЕ КОЛИЧЕСТВО (теперь собирать нужно в 2 раза дольше)
const SNOW_NEEDED = 800; 

function getGroundY() {
  return document.documentElement.scrollHeight - 50; 
}

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initBgSnow();

  snowmen.forEach(sm => {
    sm.groundY = getGroundY();
    if (!sm.isFalling) sm.y = sm.groundY - sm.radius;
  });
}
window.addEventListener("resize", resize);

function initBgSnow() {
  bgSnow = [];
  for (let i = 0; i < 80; i++) {
    bgSnow.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.5,
      speed: Math.random() * 0.15 + 0.05, // Фоновый снег летит еще медленнее
      drift: (Math.random() - 0.5) * 0.15,
      opacity: Math.random() * 0.25 + 0.08
    });
  }
}

class Snowflake {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    // ЗАМЕДЛИЛИ СНЕЖКИ (скорость вылета и падения)
    this.vx = (Math.random() - 0.5) * 1.5; 
    this.vy = (Math.random() - 0.5) * 1.5 - 0.5; 
    this.radius = Math.random() * 2.5 + 1.5;
    this.alive = true;
    this.gravity = 0.05; // Гравитация еще меньше
    this.friction = 0.99; // Дольше сохраняют инерцию (плавнее)
  }

  update() {
    this.vx *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y > height) this.alive = false; 
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.shadowBlur = 6;
    ctx.shadowColor = "rgba(255,255,255,0.7)";
  }
}

class Snowman {
  constructor(x, y) {
    this.x = x;
    this.y = y + window.scrollY; 
    this.vy = 0;
    this.gravity = 0.5; // Снеговик тоже падает плавнее
    this.radius = 50;
    this.groundY = getGroundY();
    this.isFalling = true;
    this.scale = 0;
  }

  update() {
    if (this.scale < 1) this.scale += 0.03; // Появление снеговика стало плавнее

    if (this.isFalling) {
      this.vy += this.gravity;
      this.y += this.vy;
      
      if (this.y + this.radius >= this.groundY) {
        this.y = this.groundY - this.radius;
        this.isFalling = false;
      }
    }
  }

  draw() {
    const screenY = this.y - window.scrollY;

    if (screenY < -200 || screenY > height + 200) return;

    ctx.save();
    ctx.translate(this.x, screenY);
    ctx.scale(this.scale, this.scale);

    if (!this.isFalling) {
      ctx.beginPath();
      ctx.ellipse(0, this.radius, 55, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#87cefa";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -65, 35, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(0, -75 + i * 15, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#0b132b";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, -115, 25, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-8, -120, 3, 0, Math.PI * 2);
    ctx.arc(8, -120, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#0b132b";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -115);
    ctx.lineTo(15, -112);
    ctx.lineTo(0, -108);
    ctx.fillStyle = "#ff7b72";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -108, 10, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = "#0b132b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-30, -90);
    ctx.quadraticCurveTo(0, -80, 30, -90);
    ctx.strokeStyle = "#ff7b72";
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.restore();
  }
}

let lastMouseX = null;
let lastMouseY = null;
let lastSpawnTime = 0; 

window.addEventListener("mousemove", (e) => {
  const currentX = e.clientX;
  const currentY = e.clientY;

  if (lastMouseX !== null) {
    const dist = Math.hypot(currentX - lastMouseX, currentY - lastMouseY);
    
    // УВЕЛИЧИЛИ ПОРОГ С 20 ДО 35 (снежки появляются только при более активном движении)
    if (dist > 35) {
      snowflakes.push(new Snowflake(currentX, currentY));
      lastMouseX = currentX;
      lastMouseY = currentY;

      if (snowCollected < SNOW_NEEDED) {
        snowCollected++;
      } else {
        const now = Date.now();
        // Пауза 1.5 секунды между появлением снеговиков
        if (now - lastSpawnTime > 1500) {
          snowmen.push(new Snowman(currentX, currentY));
          lastSpawnTime = now;
          snowCollected = 0; 
        }
      }
    }
  } else {
    lastMouseX = currentX;
    lastMouseY = currentY;
  }
});

window.addEventListener("mouseleave", () => {
  lastMouseX = null;
  lastMouseY = null;
});

function animate() {
  ctx.clearRect(0, 0, width, height);

  bgSnow.forEach(s => {
    s.y += s.speed;
    s.x += s.drift;
    if (s.y > height) {
      s.y = -10;
      s.x = Math.random() * width;
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${s.opacity})`;
    ctx.fill();
  });

  const driftHeight = Math.min(80, (snowCollected / SNOW_NEEDED) * 80);
  
  if (driftHeight > 0) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - driftHeight / 2);
    ctx.quadraticCurveTo(width / 4, height - driftHeight, width / 2, height - driftHeight / 2);
    ctx.quadraticCurveTo(3 * width / 4, height - driftHeight * 1.2, width, height - driftHeight / 2);
    ctx.lineTo(width, height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.fill();
  }

  if (Math.random() < 0.3) { // Чуть меньше мелких снежинок на земле
    bottomSnow.push({
      x: Math.random() * width,
      y: height - Math.random() * 20,
      r: Math.random() * 1.8 + 0.8,
      opacity: 0.6
    });
  }
  if (bottomSnow.length > 300) bottomSnow.shift();

  bottomSnow.forEach(s => {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${s.opacity})`;
    ctx.fill();
  });

  for (let i = snowflakes.length - 1; i >= 0; i--) {
    const f = snowflakes[i];
    f.update();
    f.draw();
    if (!f.alive) snowflakes.splice(i, 1);
  }

  if (snowCollected > 0) {
    const progress = snowCollected / SNOW_NEEDED;
    
    ctx.fillStyle = "rgba(135, 206, 250, 0.8)";
    ctx.font = "14px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Сбор снега на снеговика: " + Math.floor(progress * 100) + "%", width / 2, height - 40);

    const barWidth = 200;
    const barX = width / 2 - barWidth / 2;
    const barY = height - 30;

    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(barX, barY, barWidth, 6);
    ctx.fillStyle = "#87cefa";
    ctx.fillRect(barX, barY, barWidth * progress, 6);
  }

  snowmen.forEach(sm => {
    sm.update();
    sm.draw();
  });

  requestAnimationFrame(animate);
}

resize();
animate();
document.getElementById("year").textContent = new Date().getFullYear();
