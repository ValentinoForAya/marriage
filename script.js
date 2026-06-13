/* ============================================
   ROMANTIC EXPERIENCE - SCRIPT.JS
   Experiencia romántica interactiva completa
   ============================================ */

'use strict';

// ============================================
// CONFIGURACIÓN GLOBAL
// ============================================
const CONFIG = {
  holdDuration: 3000,       // Duración para mantener presionado (ms)
  floatingHearts: 18,       // Número de corazones flotantes
  phraseInterval: 4000,     // Intervalo de frases (ms)
  typewriterSpeed: 60,      // Velocidad máquina de escribir (ms)
  maxBurstHearts: 10,       // Corazones en explosión al tocar
  heartEmojis: ['❤️', '🩷', '💕', '💗', '💖', '💓', '💝', '🌸', '✨'],
};

// Frases románticas para la sección de momentos especiales
const PHRASES = [
  { main: 'Mi lugar favorito\nes contigo', sub: '— siempre y para siempre' },
  { main: 'Siempre tú', sub: '— mi elección eterna' },
  { main: 'Para siempre\nnosotros', sub: '— dos almas, una historia' },
  { main: 'Eres mi casualidad\nfavorita', sub: '— el universo nos unió' },
  { main: 'Mi corazón\nte eligió', sub: '— desde el primer momento' },
  { main: 'Contigo, todo\ntiene sentido', sub: '— eres mi razón' },
  { main: 'Tú eres mi hogar', sub: '— donde quiera que estés' },
  { main: 'Gracias por existir', sub: '— eres mi mayor regalo' },
];

// ============================================
// VARIABLES DE ESTADO
// ============================================
let holdTimer = null;
let holdStartTime = null;
let holdInterval = null;
let isHolding = false;
let isUnlocked = false;
let musicPlaying = false;
let currentPhraseIndex = 0;
let phraseTimer = null;
let scrollObserver = null;

// Referencias DOM
let lockScreen, mainContent, fingerprintContainer;
let progressCircle, musicControl, audioEl;
let phraseItems, phraseDots;

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initDOMRefs();
  initFloatingHearts();
  initBgCanvas();
  initFingerprintEvents();
  initMusicControl();
  initTouchHearts();
  initScrollReveal();
  initPhrases();
  updateCertDate();
});

function initDOMRefs() {
  lockScreen          = document.getElementById('lockScreen');
  mainContent         = document.getElementById('mainContent');
  fingerprintContainer = document.getElementById('fingerprintContainer');
  progressCircle      = document.getElementById('progressCircle');
  musicControl        = document.getElementById('musicControl');
  audioEl             = document.getElementById('bgMusic');
  phraseItems         = document.querySelectorAll('.phrase-item');
  phraseDots          = document.querySelectorAll('.phrase-dot');
}

// ============================================
// CANVAS DE FONDO - PARTÍCULAS
// ============================================
function initBgCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particles = [];
  let animFrame;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.4 + 0.05,
      speed: Math.random() * 0.3 + 0.1,
      drift: (Math.random() - 0.5) * 0.3,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.02 + 0.01,
      color: Math.random() > 0.5 ? 'rgba(244,143,177,' : 'rgba(212,175,55,',
    };
  }

  function initParticles() {
    particles = [];
    const count = Math.min(40, Math.floor((canvas.width * canvas.height) / 20000));
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.pulse += p.pulseSpeed;
      const currentOpacity = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color + currentOpacity + ')';
      ctx.fill();

      p.y -= p.speed;
      p.x += p.drift;

      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < -10 || p.x > canvas.width + 10) {
        p.x = Math.random() * canvas.width;
      }
    });
    animFrame = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  initParticles();
  drawParticles();

  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });
}

// ============================================
// CORAZONES FLOTANTES
// ============================================
function initFloatingHearts() {
  const container = document.getElementById('floatingHeartsContainer');
  if (!container) return;
  container.innerHTML = '';

  const heartTypes = ['❤️', '🩷', '💕', '💗', '💖', '🌸', '✨', '💫'];
  const count = CONFIG.floatingHearts;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';

    const size = Math.random() * 20 + 12;
    const x = Math.random() * 100;
    const duration = Math.random() * 8 + 7;
    const delay = Math.random() * 10;
    const drift = (Math.random() - 0.5) * 120;
    const rotation = Math.random() * 360;

    heart.innerHTML = heartTypes[Math.floor(Math.random() * heartTypes.length)];
    heart.style.cssText = `
      --duration: ${duration}s;
      --delay: ${delay}s;
      --size: ${size}px;
      --x: ${x}%;
      --drift: ${drift}px;
      --rotation: ${rotation}deg;
      font-size: ${size}px;
      left: ${x}%;
      animation-delay: ${delay}s;
    `;

    container.appendChild(heart);
  }
}

// ============================================
// CONTROL DE MÚSICA
// ============================================
function initMusicControl() {
  if (!musicControl || !audioEl) return;

  audioEl.volume = 0.4;
  audioEl.loop = true;

  musicControl.addEventListener('click', toggleMusic);

  // Intentar reproducir automáticamente
  tryAutoPlay();
}

function tryAutoPlay() {
  if (!audioEl) return;
  const playPromise = audioEl.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      musicPlaying = true;
      updateMusicIcon();
    }).catch(() => {
      musicPlaying = false;
      updateMusicIcon();
    });
  }
}

function toggleMusic() {
  if (!audioEl) return;
  if (musicPlaying) {
    audioEl.pause();
    musicPlaying = false;
  } else {
    audioEl.play().catch(() => {});
    musicPlaying = true;
  }
  updateMusicIcon();
}

function updateMusicIcon() {
  if (!musicControl) return;
  musicControl.innerHTML = musicPlaying ? '🎵' : '🔇';
  musicControl.title = musicPlaying ? 'Pausar música' : 'Reproducir música';
}

// ============================================
// HUELLA DIGITAL - EVENTOS DE PRESIÓN
// ============================================
function initFingerprintEvents() {
  if (!fingerprintContainer) return;

  const circumference = getCircumference();

  // Touch events (móvil)
  fingerprintContainer.addEventListener('touchstart', onHoldStart, { passive: false });
  fingerprintContainer.addEventListener('touchend', onHoldEnd, { passive: true });
  fingerprintContainer.addEventListener('touchcancel', onHoldEnd, { passive: true });

  // Mouse events (desktop)
  fingerprintContainer.addEventListener('mousedown', onHoldStart);
  document.addEventListener('mouseup', onHoldEnd);

  // Prevenir menú contextual
  fingerprintContainer.addEventListener('contextmenu', e => e.preventDefault());
}

function getCircumference() {
  if (!progressCircle) return 565.48;
  const r = progressCircle.r ? progressCircle.r.baseVal.value : 90;
  return 2 * Math.PI * r;
}

function onHoldStart(e) {
  if (isUnlocked || isHolding) return;
  e.preventDefault();

  isHolding = true;
  holdStartTime = Date.now();
  fingerprintContainer.classList.add('scanning');

  const scanPercent = document.getElementById('scanPercent');

  // Iniciar progreso
  holdInterval = setInterval(() => {
    if (!isHolding) return;
    const elapsed = Date.now() - holdStartTime;
    const progress = Math.min(elapsed / CONFIG.holdDuration, 1);
    updateProgressRing(progress);

    // Actualizar porcentaje visual
    if (scanPercent) {
      scanPercent.textContent = Math.floor(progress * 100) + '%';
    }

    if (progress >= 1) {
      clearInterval(holdInterval);
      if (scanPercent) scanPercent.textContent = '✓';
      onHoldComplete();
    }
  }, 30);

  // Seguridad: forzar completar si no se soltó
  holdTimer = setTimeout(() => {
    if (isHolding) onHoldComplete();
  }, CONFIG.holdDuration + 200);
}

function onHoldEnd(e) {
  if (!isHolding || isUnlocked) return;
  isHolding = false;

  clearTimeout(holdTimer);
  clearInterval(holdInterval);
  holdTimer = null;
  holdInterval = null;

  fingerprintContainer.classList.remove('scanning');
  updateProgressRing(0);

  // Resetear porcentaje
  const scanPercent = document.getElementById('scanPercent');
  if (scanPercent) scanPercent.textContent = '0%';
}

function updateProgressRing(progress) {
  if (!progressCircle) return;
  const circumference = getCircumference();
  const offset = circumference - (progress * circumference);
  progressCircle.style.strokeDashoffset = offset;
}

// ============================================
// DESBLOQUEO COMPLETO
// ============================================
function onHoldComplete() {
  if (isUnlocked) return;
  isUnlocked = true;
  isHolding = false;

  clearTimeout(holdTimer);
  clearInterval(holdInterval);

  // Vibración si disponible
  if (navigator.vibrate) {
    navigator.vibrate([50, 30, 80, 30, 50]);
  }

  // Quitar clase scanning
  fingerprintContainer.classList.remove('scanning');

  // Añadir ola de desbloqueo
  const wave = document.createElement('div');
  wave.className = 'unlock-wave';
  fingerprintContainer.appendChild(wave);
  setTimeout(() => wave.remove(), 1100);

  // Explosión de corazones en el centro
  const rect = fingerprintContainer.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  createBurstHearts(cx, cy, 16);

  // Asegurar música
  if (audioEl && !musicPlaying) {
    audioEl.play().then(() => {
      musicPlaying = true;
      updateMusicIcon();
    }).catch(() => {});
  }

  // Transición a contenido principal
  setTimeout(() => {
    lockScreen.classList.add('fade-out');
    setTimeout(() => {
      lockScreen.style.display = 'none';
      mainContent.classList.add('visible');
      startTypewriterEffects();
      startPhrases();
      triggerFinalHearts();
    }, 1200);
  }, 800);
}

// ============================================
// EXPLOSIÓN DE CORAZONES
// ============================================
function createBurstHearts(x, y, count) {
  const emojis = ['❤️', '💕', '🩷', '💖', '✨', '💗', '💝', '🌸'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'heart-burst';
      el.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const distance = 60 + Math.random() * 80;
      const tx = Math.cos(angle) * distance - 50;
      const ty = -(Math.sin(angle) * distance + 80);
      const rot = (Math.random() - 0.5) * 120;
      const rot2 = (Math.random() - 0.5) * 180;

      el.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        font-size: ${16 + Math.random() * 18}px;
        --tx: ${tx}px;
        --ty: ${ty}px;
        --rot: ${rot}deg;
        --rot2: ${rot2}deg;
      `;

      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }, i * 40);
  }
}

// ============================================
// EXPLOSIÓN AL TOCAR LA PANTALLA
// ============================================
function initTouchHearts() {
  document.addEventListener('click', handleTouchBurst);
  document.addEventListener('touchstart', handleTouchBurstTouch, { passive: true });
}

function handleTouchBurst(e) {
  if (e.target.closest('#lockScreen') || !isUnlocked) return;
  createBurstHearts(e.clientX, e.clientY, 6);
  createSparkles(e.clientX, e.clientY);
}

function handleTouchBurstTouch(e) {
  if (!isUnlocked) return;
  const touch = e.touches[0];
  if (touch && !e.target.closest('#lockScreen')) {
    createSparkles(touch.clientX, touch.clientY);
  }
}

function createSparkles(x, y) {
  const stars = ['✦', '✧', '⋆', '★', '✨'];
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'sparkle-star';
      el.innerHTML = stars[Math.floor(Math.random() * stars.length)];
      const dx = (Math.random() - 0.5) * 60;
      const dy = -(Math.random() * 50 + 20);
      el.style.cssText = `
        left: ${x + dx}px;
        top: ${y + dy}px;
        font-size: ${10 + Math.random() * 10}px;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }, i * 60);
  }
}

// ============================================
// EFECTO MÁQUINA DE ESCRIBIR
// ============================================
function startTypewriterEffects() {
  const typewriters = document.querySelectorAll('.typewriter[data-text]');
  typewriters.forEach((el, idx) => {
    const text = el.getAttribute('data-text');
    const delay = (el.getAttribute('data-delay') || 0) * 1 + idx * 200;
    setTimeout(() => {
      typeWrite(el, text, CONFIG.typewriterSpeed);
    }, delay);
  });
}

function typeWrite(el, text, speed) {
  el.textContent = '';
  let i = 0;
  const cursor = setInterval(() => {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
    } else {
      clearInterval(cursor);
      // Remover cursor parpadeante
      setTimeout(() => {
        el.style.borderRight = 'none';
      }, 2000);
    }
  }, speed);
}

// ============================================
// FRASES ROMÁNTICAS ROTATIVAS
// ============================================
function startPhrases() {
  if (phraseItems.length === 0) return;

  // Mostrar primera frase
  showPhrase(0);

  // Rotar frases
  phraseTimer = setInterval(() => {
    const next = (currentPhraseIndex + 1) % phraseItems.length;
    hidePhrase(currentPhraseIndex);
    setTimeout(() => {
      currentPhraseIndex = next;
      showPhrase(currentPhraseIndex);
    }, 400);
  }, CONFIG.phraseInterval);
}

function initPhrases() {
  // No rotar hasta que se desbloquee
  // Ya inicializado en startPhrases
}

function showPhrase(idx) {
  if (!phraseItems[idx]) return;
  phraseItems[idx].classList.add('active');
  if (phraseDots[idx]) {
    phraseDots.forEach(d => d.classList.remove('active'));
    phraseDots[idx].classList.add('active');
  }
}

function hidePhrase(idx) {
  if (!phraseItems[idx]) return;
  phraseItems[idx].classList.remove('active');
}

// ============================================
// SCROLL REVEAL
// ============================================
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => scrollObserver.observe(el));
}

// ============================================
// FECHA DINÁMICA PARA EL CERTIFICADO
// ============================================
function updateCertDate() {
  const dateEl = document.getElementById('certDate');
  if (!dateEl) return;
  
  // Se establece la fecha específica: 12 de junio de 2026 
  const now = new Date(2026, 5, 12); 
  
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  
  // Cambiamos 'es-ES' por 'en-US' para que el resultado sea en inglés
  dateEl.textContent = now.toLocaleDateString('en-US', options);
}

// ============================================
// CORAZONES FINALES ANIMADOS
// ============================================
function triggerFinalHearts() {
  const finalSection = document.querySelector('.section-final');
  if (!finalSection) return;

  // Observer para activar cuando llega al final
  const finalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        spawnFinalHearts();
        finalObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });

  finalObserver.observe(finalSection);
}

function spawnFinalHearts() {
  const container = document.getElementById('finalHeartsContainer');
  if (!container) return;

  const emojis = ['❤️', '🩷', '💕', '💗', '💖', '💓', '💝'];
  const count = 30;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.style.cssText = `
        position: absolute;
        font-size: ${14 + Math.random() * 22}px;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        opacity: 0;
        animation: finalHearts ${2 + Math.random() * 2}s ease-out ${Math.random() * 2}s forwards;
        pointer-events: none;
      `;
      el.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
      container.appendChild(el);
      setTimeout(() => el.remove(), 4500);
    }, i * 100);
  }
}

// ============================================
// INTERACCIÓN HUELLAS DE PERSONAS
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const fpWrappers = document.querySelectorAll('.fp-image-wrapper');
  fpWrappers.forEach(wrapper => {
    wrapper.addEventListener('click', function() {
      const rect = this.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      createBurstHearts(cx, cy, 8);
      createSparkles(cx, cy);
    });
  });
});

// ============================================
// IMAGEN FALLBACK para huellas
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const imgs = document.querySelectorAll('.fp-thumb');
  imgs.forEach(img => {
    img.addEventListener('error', function() {
      // Si la imagen no carga, mostrar emoji de huella
      const wrapper = this.closest('.fp-image-wrapper');
      if (wrapper) {
        this.style.display = 'none';
        const fallback = wrapper.querySelector('.fp-fallback');
        if (fallback) fallback.style.display = 'flex';
      }
    });
  });
});

// ============================================
// BOTÓN DE DESCARGA
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const downloadBtn = document.getElementById('downloadBtn');
  if (!downloadBtn) return;

  downloadBtn.addEventListener('click', function(e) {
    // El enlace nativo manejará la descarga
    // Añadir efecto visual
    this.innerHTML = '✨ Descargando...';
    setTimeout(() => {
      this.innerHTML = '📜 Descargar Certificado';
    }, 2000);

    // Sparkles en el botón
    const rect = this.getBoundingClientRect();
    createBurstHearts(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      8
    );
  });
});

// ============================================
// OPTIMIZACIÓN: REDUCIR ANIMACIONES
// ============================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (prefersReducedMotion.matches) {
  CONFIG.floatingHearts = 6;
  CONFIG.maxBurstHearts = 4;
}



// ============================================
    // DETALLE FINAL: PRECARGA DE IMÁGENES
    // ============================================
    // Esto descarga las 62 fotos en la memoria caché silenciosamente
    // para que cuando les toque caer, aparezcan al instante sin parpadear.
    function preloadPetals() {
      for (let i = 1; i <= totalPetals; i++) {
        const img = new Image();
        img.src = `petal${i}.png`;
      }
    }
    // Iniciamos la precarga apenas se abre la página
    preloadPetals();