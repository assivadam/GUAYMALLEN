// ==================== DATOS DEL JUEGO ====================
const ALFAJORES_DATA = {
  negro: {
    id: 'negro', nombre: 'Guaymallen Negro', costo: 0, clickValue: 1, aps: 0.1, emoji: '🍫',
    catchphrase: 'Relleno de dulce de leche y baño de chocolate',
    mordiscos: 5,
    images: {
      envuelto1: 'images/negro/A_negro_envuelto2.png',
      envuelto2: 'images/negro/A_negro_envuelto1.png',
      completo:  'images/negro/A_negro_completo.png',
      mordisco1: 'images/negro/A_negro_mordisco1.png',
      mordisco2: 'images/negro/A_negro_mordisco2.png',
      mordisco3: 'images/negro/A_negro_mordisco3.png',
      mordisco4: 'images/negro/A_negro_mordisco4.png',
      mordisco5: 'images/negro/A_negro_mordisco5.png'
    },
    unlocked: true
  },
  blanco: {
    id: 'blanco', nombre: 'Guaymallen Blanco', costo: 500, clickValue: 2, aps: 0.5, emoji: '⚪',
    catchphrase: 'Relleno de dulce de leche y baño de repostería blanco',
    mordiscos: 4,
    images: {
      envuelto1: 'images/blanco/envuelto1.png',
      envuelto2: 'images/blanco/envuelto2.png',
      completo:  'images/blanco/completo.png',
      mordisco1: 'images/blanco/mordisco1.png',
      mordisco2: 'images/blanco/mordisco2.png',
      mordisco3: 'images/blanco/mordisco3.png',
      mordisco4: 'images/blanco/mordisco4.png'
    },
    unlocked: false
  },
  caviar: {
    id: 'caviar', nombre: 'Guaymallen de Membrillo', costo: 3000, clickValue: 5, aps: 1.5, emoji: '🍊',
    mordiscos: 4,
    catchphrase: '¡¡¡¡CAVIAAAAAAR!!!!',
    images: {
      envuelto1: 'images/caviar/envuelto1.png',
      envuelto2: 'images/caviar/envuelto2.png',
      completo:  'images/caviar/completo.png',
      mordisco1: 'images/caviar/mordisco1.png',
      mordisco2: 'images/caviar/mordisco2.png',
      mordisco3: 'images/caviar/mordisco3.png',
      mordisco4: 'images/caviar/mordisco4.png'
    },
    unlocked: false
  }
};

const EDIFICIOS_DATA = {
  kiosquero:  { id: 'kiosquero',  nombre: 'Kiosquero',           desc: 'El pibe de la esquina vende tus alfajores',        precioBase: 15,     aps: 0.1,   emoji: '🏪' },
  panaderia:  { id: 'panaderia',  nombre: 'Cafetería',           desc: 'Un alfajor y un café, la mejor merienda/desayuno', precioBase: 100,    aps: 0.5,   emoji: '☕' },
  maquina:    { id: 'maquina',    nombre: 'Máquina DDL',         desc: '¡Dulce de leche sin parar!',                       precioBase: 500,    aps: 2.0,   emoji: '🍯' },
  linea:      { id: 'linea',      nombre: 'Línea de chocolate',  desc: 'El bañado perfecto',                               precioBase: 2000,   aps: 8.0,   emoji: '🍫' },
  camion:     { id: 'camion',     nombre: 'Camioncito',          desc: 'Reparte por todo el país',                  precioBase: 8000,   aps: 25.0,  emoji: '🚚' },
  fabrica:    { id: 'fabrica',    nombre: 'Fábrica',             desc: 'La fábrica de Mataderos',                   precioBase: 30000,  aps: 80.0,  emoji: '🏭' },
  exportadora:{ id: 'exportadora',nombre: 'Exportadora',         desc: 'Alfajores al mundo',                        precioBase: 150000, aps: 300.0, emoji: '🌎' },
  fabrica2:   { id: 'fabrica2',   nombre: 'Planta Nacional',     desc: 'Segunda planta, máxima producción',          precioBase: 500000, aps: 800.0, emoji: '🏗️' }
};

const MEJORAS_BASE = [
  { id: 'click_x2',  nombre: 'Clic hambriento',   desc: 'Cada clic vale el doble',      costo: 200,    tipo: 'click', multiplicador: 2,  comprado: false, requiere: { totalAlfajores: 50     } },
  { id: 'click_x4',  nombre: 'Furia alfajorera',   desc: 'Cada clic vale 4 veces más',   costo: 5000,   tipo: 'click', multiplicador: 4,  comprado: false, requiere: { totalAlfajores: 2000   } },
  { id: 'click_x8',  nombre: 'Clic bestia',        desc: 'Cada clic vale 8 veces más',   costo: 50000,  tipo: 'click', multiplicador: 8,  comprado: false, requiere: { totalAlfajores: 20000  } },
  { id: 'click_x16', nombre: 'Modo dios alfajor',  desc: 'Cada clic vale 16 veces más',  costo: 500000, tipo: 'click', multiplicador: 16, comprado: false, requiere: { totalAlfajores: 200000 } }
];

function generarMejorasEdificios() {
  const mejoras = [];
  Object.values(EDIFICIOS_DATA).forEach(edif => {
    [
      { suffix: '_x2', mult: 2, cantReq: 1,  costMult: 10  },
      { suffix: '_x4', mult: 4, cantReq: 5,  costMult: 50  },
      { suffix: '_x8', mult: 8, cantReq: 25, costMult: 250 }
    ].forEach(tier => {
      mejoras.push({
        id: edif.id + tier.suffix,
        nombre: edif.nombre + ' +' + (tier.mult * 100 - 100) + '%',
        desc: edif.nombre + ' produce ' + tier.mult + 'x más',
        costo: Math.floor(edif.precioBase * tier.costMult),
        tipo: 'edificio', target: edif.id, multiplicador: tier.mult,
        comprado: false,
        requiere: { edificio: edif.id, cantidad: tier.cantReq }
      });
    });
  });
  return mejoras;
}

let MEJORAS_DATA = [...MEJORAS_BASE, ...generarMejorasEdificios()];

// Mejoras sin nivel máximo. Costo = costoBase * factor^nivel * (nivel+1)^exponente.
// La receta duplica la producción y su costo crece apenas más que el doble:
// cada nivel tarda un poco más que el anterior, pero nunca se traba.
const MEJORAS_INFINITAS = {
  receta: {
    id: 'receta', nombre: 'Receta secreta', emoji: '📜',
    desc: nivel => 'Duplica toda la producción (ahora x' + formatNumber(Math.pow(2, nivel)) + ')',
    costoBase: 1e6, factor: 2, exponente: 2.5, desde: 500000
  },
  mordida: {
    id: 'mordida', nombre: 'Mordida legendaria', emoji: '🦷',
    desc: nivel => 'Cada clic suma +1% de tu producción por segundo (ahora ' + nivel + '%)',
    costoBase: 100000, factor: 8, exponente: 1, desde: 50000
  }
};
const MAX_ALFAJORES = 1e300;

let gameState = {
  alfajores: 0, totalAlfajores: 0, aps: 0,
  clickMultiplier: 1,
  currentAlfajor: 'negro',
  alfajorState: 'envuelto1',
  clicksOnWrapper: 0,
  clicksOnAlfajor: 0,
  alfajoresUnlocked: { negro: true, blanco: false, caviar: false },
  edificios: {}, mejoras: {}, niveles: {},
  lastUpdate: Date.now(),
  goldenCount: 0
};

let buyAmount = 1;
let shopNeedsUpdate = false;
let isProcessingClick = false;
let goldenActive = false;
const imageCache = {};

// ==================== AUDIO ====================
let bgMusic = null;
let caviarSound = null;
let isMuted = false;
let caviarClickCount = 0;
const CAVIAR_CLICK_INTERVAL = 30;
let caviarIsPlaying = false;

// Crunch al clickear. Para activarlo: poner el archivo en la raíz, escribir acá su nombre
// (ej. 'crunch.mp3') y sumarlo a urlsToCache en sw.js. Con null no suena nada.
const CRUNCH_SRC = null;
const CRUNCH_POOL_SIZE = 6;
const CRUNCH_VOLUME = 0.6;
let crunchPool = [];

function initAudio() {
  bgMusic = new Audio('Inklock Tango.mp3');
  bgMusic.loop = true;
  bgMusic.volume = 0.5;

  caviarSound = new Audio('CAVIAR_CAVIARPREMIUM.m4a');
  caviarSound.volume = 1.0;

  // Cuando termina el caviar, restauramos el volumen de la música
  caviarSound.addEventListener('ended', () => {
    caviarIsPlaying = false;
    // También con mute activo: si no, al volver el sonido la música queda bajita
    if (bgMusic) fadeMusicVolume(bgMusic, bgMusic.volume, 0.5, 800);
  });

  if (CRUNCH_SRC) {
    crunchPool = Array.from({ length: CRUNCH_POOL_SIZE }, () => {
      const audio = new Audio(CRUNCH_SRC);
      audio.preload = 'auto';
      audio.volume = CRUNCH_VOLUME;
      audio.muted = isMuted;
      audio.preservesPitch = false; // así playbackRate también cambia el tono
      return audio;
    });
  }
}

// Usa un Audio libre del pool. Si están todos sonando se saltea: no corta ni acumula.
function playCrunchSound() {
  if (isMuted) return;
  const audio = crunchPool.find(a => a.paused || a.ended);
  if (!audio) return;
  audio.currentTime = 0;
  audio.playbackRate = 0.9 + Math.random() * 0.25;
  audio.play().catch(() => {});
}

let fadeTimer = null;
function fadeMusicVolume(audio, from, to, duration) {
  const steps = 20;
  const interval = duration / steps;
  const delta = (to - from) / steps;
  let current = from;
  audio.volume = from;
  clearInterval(fadeTimer); // un fade nuevo reemplaza al anterior
  const timer = fadeTimer = setInterval(() => {
    current += delta;
    if ((delta > 0 && current >= to) || (delta < 0 && current <= to)) {
      audio.volume = to;
      clearInterval(timer);
    } else {
      audio.volume = Math.max(0, Math.min(1, current));
    }
  }, interval);
}

function startBgMusic() {
  if (!bgMusic) return;
  bgMusic.play().catch(() => {
    // Autoplay bloqueado: esperamos primer interaction
    document.addEventListener('pointerdown', function resumeMusic() {
      if (!isMuted) bgMusic.play().catch(() => {});
      document.removeEventListener('pointerdown', resumeMusic);
    }, { once: true });
  });
}

function playCaviarSound() {
  if (!caviarSound || isMuted) return;
  // Solo suena cada CAVIAR_CLICK_INTERVAL clicks y si no está ya sonando
  caviarClickCount++;
  if (caviarClickCount < CAVIAR_CLICK_INTERVAL || caviarIsPlaying) return;
  caviarClickCount = 0;
  caviarIsPlaying = true;
  // Baja el volumen de la música suavemente
  if (bgMusic) fadeMusicVolume(bgMusic, bgMusic.volume, 0.08, 500);
  caviarSound.play().catch(() => { caviarIsPlaying = false; });
}

function toggleMute() {
  isMuted = !isMuted;
  if (bgMusic) bgMusic.muted = isMuted;
  if (caviarSound) caviarSound.muted = isMuted;
  crunchPool.forEach(audio => { audio.muted = isMuted; });
  const btn = document.getElementById('muteBtn');
  if (btn) btn.textContent = isMuted ? '🔇' : '🔊';
}

function preloadImages() {
  const allImages = [];
  Object.values(ALFAJORES_DATA).forEach(alf => {
    Object.values(alf.images).forEach(src => allImages.push(src));
  });
  allImages.push('images/dulce-de-leche.svg');
  allImages.forEach(src => {
    const img = new Image();
    img.src = src;
    imageCache[src] = img;
  });
}

window.addEventListener('load', () => {
  preloadImages();
  initAudio();
  loadGame();
  renderShop();
  updateUI();
  startGameLoop();
  setupEventListeners();
  setupBuyButtons();
  scheduleGoldenAlfajor();

  // Pantalla de inicio
  const splashBtn = document.getElementById('splashBtn');
  const splashScreen = document.getElementById('splashScreen');
  if (splashBtn && splashScreen) {
    splashBtn.addEventListener('click', () => {
      splashScreen.classList.add('hidden');
      startBgMusic();
    });
  } else {
    startBgMusic();
  }
});

function setupBuyButtons() {
  document.querySelectorAll('.buy-amount-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      buyAmount = btn.dataset.amount === 'max' ? 'max' : parseInt(btn.dataset.amount);
      document.querySelectorAll('.buy-amount-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderEdificiosShop();
    });
  });
}

function setupEventListeners() {
  const clickEl = document.getElementById('alfajorClick');
  clickEl.addEventListener('pointerdown', handleAlfajorClick, { passive: false });
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

// ==================== CLICK HANDLER ====================
function handleAlfajorClick(e) {
  e.preventDefault();
  if (isProcessingClick) return;
  isProcessingClick = true;
  requestAnimationFrame(() => { isProcessingClick = false; });

  const clickX = e.clientX;
  const clickY = e.clientY;

  playCrunchSound();

  // Sonido caviar al cliquear el alfajor de fruta
  if (gameState.currentAlfajor === 'caviar') {
    playCaviarSound();
  }

  // Todos los clics dan puntos, también los que sacan el envoltorio
  const earned = getClickValue();
  sumarAlfajores(earned);
  showClickEffect(earned, clickX, clickY);

  if (gameState.alfajorState === 'envuelto1') {
    gameState.alfajorState = 'envuelto2';
  } else if (gameState.alfajorState === 'envuelto2') {
    gameState.alfajorState = 'completo';
    gameState.clicksOnAlfajor = 0;
  } else {
    spawnMigajas(clickX, clickY);
    gameState.clicksOnAlfajor++;
    if (gameState.clicksOnAlfajor >= ALFAJORES_DATA[gameState.currentAlfajor].mordiscos) {
      gameState.alfajorState = 'envuelto1';
      gameState.clicksOnAlfajor = 0;
    } else {
      gameState.alfajorState = 'mordisco' + gameState.clicksOnAlfajor;
    }
  }
  updateAlfajorImage();
  updateUI();
  shopNeedsUpdate = true; // la partida se guarda cada 5 s y al salir, no en cada clic
}

function updateAlfajorImage() {
  const img = document.getElementById('alfajorImg');
  const currentAlf = ALFAJORES_DATA[gameState.currentAlfajor];
  const src = currentAlf.images[gameState.alfajorState] || currentAlf.images.completo;
  if (img.getAttribute('src') !== src) {
    img.src = src;
  }
}

// Efectos con elementos reutilizados: por más rápido que se clickee, nunca hay más que estos
const REDUCIR_MOVIMIENTO = matchMedia('(prefers-reduced-motion: reduce)');
const efectosClick = { nodos: [], proximo: 0, max: 12 };
const migajas = { nodos: [], proximo: 0, max: 36 };

function siguienteNodo(pool, crear) {
  const i = pool.proximo;
  pool.proximo = (i + 1) % pool.max;
  if (!pool.nodos[i]) {
    pool.nodos[i] = crear();
    document.getElementById('migajasContainer').appendChild(pool.nodos[i]);
  }
  pool.nodos[i].getAnimations().forEach(a => a.cancel());
  return pool.nodos[i];
}

function showClickEffect(value, x, y) {
  const el = siguienteNodo(efectosClick, () => {
    const div = document.createElement('div');
    div.className = 'click-effect';
    return div;
  });
  el.textContent = '+' + formatNumber(value);
  const px = x + (Math.random() - 0.5) * 40;
  el.animate([
    { opacity: 1, transform: `translate(${px}px, ${y - 30}px) translateX(-50%) scale(1)` },
    { opacity: 0, transform: `translate(${px}px, ${y - 110}px) translateX(-50%) scale(1.3)` }
  ], { duration: 800, easing: 'ease-out' });
}

function spawnMigajas(clickX, clickY) {
  if (REDUCIR_MOVIMIENTO.matches) return;
  const count = Math.floor(Math.random() * 4) + 3;
  for (let i = 0; i < count; i++) {
    const el = siguienteNodo(migajas, () => {
      const img = document.createElement('img');
      img.src = 'images/migaja_chica.png';
      img.alt = '';
      img.className = 'migaja';
      return img;
    });
    const x = clickX + (Math.random() - 0.5) * 30;
    const y = clickY + (Math.random() - 0.5) * 20;
    const velX = (Math.random() - 0.5) * 140;
    el.animate([
      { opacity: 1, transform: `translate(${x}px, ${y}px) rotate(0deg) scale(1)` },
      { opacity: 1, offset: 0.3 },
      { opacity: 0, transform: `translate(${x + velX}px, ${y + 260}px) rotate(540deg) scale(0.3)` }
    ], { duration: 1200, easing: 'ease-in' });
  }
}

// ==================== ALFAJOR DORADO ====================
function scheduleGoldenAlfajor() {
  const delay = (Math.random() * 60 + 30) * 1000;
  setTimeout(showGoldenAlfajor, delay);
}

function showGoldenAlfajor() {
  if (goldenActive) return;
  goldenActive = true;

  // Aparece en el area de click del alfajor (no en la tienda)
  const clickArea = document.getElementById('alfajorClick');
  if (!clickArea) {
    goldenActive = false;
    scheduleGoldenAlfajor();
    return;
  }
  const rect = clickArea.getBoundingClientRect();

  const golden = document.createElement('div');
  golden.id = 'goldenAlfajor';
  golden.className = 'golden-alfajor';
  golden.innerHTML = '<img src="images/dulce-de-leche.svg" alt="Dulce de leche" draggable="false">';

  // Posicion aleatoria dentro del area de click
  const offsetX = Math.random() * (rect.width - 96);
  const offsetY = Math.random() * (rect.height - 112);
  golden.style.left = (rect.left + offsetX + window.scrollX) + 'px';
  golden.style.top  = (rect.top  + offsetY + window.scrollY) + 'px';
  golden.style.position = 'fixed';

  golden.addEventListener('pointerdown', claimGoldenAlfajor);
  document.getElementById('goldenContainer').appendChild(golden);

  setTimeout(() => {
    if (golden.parentNode) {
      golden.remove();
      goldenActive = false;
      scheduleGoldenAlfajor();
    }
  }, 8000);
}

function claimGoldenAlfajor() {
  const golden = document.getElementById('goldenAlfajor');
  if (!golden) return;
  golden.remove();
  goldenActive = false;
  const bonus = Math.max(Math.floor(gameState.aps * 60), 100);
  sumarAlfajores(bonus);
  gameState.goldenCount = (gameState.goldenCount || 0) + 1;
  updateUI();
  saveGame();
  showNotificacion('¡Dulce de leche!', '+' + formatNumber(bonus) + ' alfajores');
  scheduleGoldenAlfajor();
}

// ==================== TIENDA ====================
// Las filas se crean una sola vez y después solo se actualiza lo que cambió:
// rehacer el HTML en cada refresco era lento y se comía clics.
const filasAlfajores = {};
const filasEdificios = {};
const filasMejoras = {};
let firmaMejoras = null;

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function crearFila(clase, html, alClickear) {
  const el = document.createElement('div');
  el.className = clase;
  el.innerHTML = html;
  el.addEventListener('click', alClickear);
  const refs = { el };
  el.querySelectorAll('[data-ref]').forEach(n => { refs[n.dataset.ref] = n; });
  return refs;
}

function tabActiva() {
  return document.querySelector('.tab-btn.active').dataset.tab;
}

// Solo se dibuja la pestaña visible; las otras se actualizan al abrirlas
function renderShop() {
  const tab = tabActiva();
  if (tab === 'alfajores') renderAlfajoresShop();
  else if (tab === 'edificios') renderEdificiosShop();
  else renderMejorasShop();
  checkMejoras();
}

function renderAlfajoresShop() {
  const container = document.getElementById('alfajoresShop');
  Object.values(ALFAJORES_DATA).forEach(alf => {
    let f = filasAlfajores[alf.id];
    if (!f) {
      f = filasAlfajores[alf.id] = crearFila('shop-item',
        '<div class="item-icon"><img src="' + alf.images.envuelto2 + '" alt=""></div>' +
        '<div class="item-info">' +
          '<div class="item-name">' + alf.nombre + '</div>' +
          '<div class="item-description">' + alf.catchphrase + '</div>' +
          '<div class="item-stats"><span>+' + alf.clickValue + ' por clic</span><span>+' + alf.aps + ' APS</span></div>' +
        '</div>' +
        '<div class="item-right"><div class="item-price" data-ref="precio"></div></div>',
        () => {
          if (!gameState.alfajoresUnlocked[alf.id]) buyAlfajor(alf.id);
          else if (gameState.currentAlfajor !== alf.id) equipAlfajor(alf.id);
        });
      container.appendChild(f.el);
    }
    const unlocked = !!gameState.alfajoresUnlocked[alf.id];
    const disponible = unlocked || gameState.alfajores >= alf.costo;
    const equipped = unlocked && alf.id === gameState.currentAlfajor;
    f.el.classList.toggle('locked', !disponible);
    f.el.classList.toggle('equipped', equipped);
    f.precio.classList.toggle('price-locked', !disponible);
    setText(f.precio, unlocked ? (equipped ? 'EQUIPADO' : 'EQUIPAR') : formatNumber(alf.costo));
  });
}

function renderEdificiosShop() {
  const container = document.getElementById('edificiosShop');
  Object.values(EDIFICIOS_DATA).forEach(edif => {
    let f = filasEdificios[edif.id];
    if (!f) {
      f = filasEdificios[edif.id] = crearFila('shop-item edificio-item',
        '<div class="item-icon">' + edif.emoji + '</div>' +
        '<div class="item-info">' +
          '<div class="item-name">' + edif.nombre + ' <span class="owned-badge" data-ref="cantidad"></span></div>' +
          '<div class="item-description">' + edif.desc + '</div>' +
          '<div class="item-stats"><span data-ref="aps"></span><span data-ref="total"></span></div>' +
        '</div>' +
        '<div class="item-right"><div class="item-price" data-ref="precio"></div><div class="buy-label" data-ref="lote"></div></div>',
        () => buyEdificio(edif.id));
      container.appendChild(f.el);
    }
    const owned = gameState.edificios[edif.id] || 0;
    const n = cantidadAComprar(edif, owned);
    const precio = calculateEdificioPrecioN(edif.precioBase, owned, n);
    const canBuy = gameState.alfajores >= precio;
    const edifAps = edif.aps * getEdificioMultiplier(edif.id) * getRecetaMultiplier();
    f.el.classList.toggle('locked', !canBuy);
    f.precio.classList.toggle('price-locked', !canBuy);
    f.cantidad.classList.toggle('hidden', owned === 0);
    setText(f.cantidad, 'x' + owned);
    setText(f.aps, formatNumber(edifAps, 1) + ' APS/u');
    setText(f.total, owned > 0 ? formatNumber(edifAps * owned, 1) + ' APS total' : '');
    setText(f.precio, formatNumber(precio));
    setText(f.lote, 'x' + n);
  });
}

function filaMejora(id, icono, nombre, desc, alClickear) {
  return crearFila('mejora-item',
    '<div class="mejora-icon" data-ref="icono">' + icono + '</div>' +
    '<div class="mejora-info"><div class="mejora-name" data-ref="nombre">' + nombre + '</div>' +
    '<div class="mejora-desc" data-ref="desc">' + desc + '</div></div>' +
    '<div class="mejora-price" data-ref="precio"></div>', alClickear);
}

function renderMejorasShop() {
  const container = document.getElementById('mejorasShop');
  const infinitas   = Object.values(MEJORAS_INFINITAS).filter(isInfinitaVisible);
  const disponibles = MEJORAS_DATA.filter(m => !gameState.mejoras[m.id] && isMejoraVisible(m));
  const compradas   = MEJORAS_DATA.filter(m => gameState.mejoras[m.id]);

  // La lista se rearma únicamente cuando aparece o se compra una mejora
  const firma = [infinitas, disponibles, compradas].map(l => l.map(m => m.id).join()).join('|');
  if (firma !== firmaMejoras) {
    firmaMejoras = firma;
    const nodos = [];
    infinitas.forEach(m => {
      filasMejoras[m.id] = filasMejoras[m.id] || filaMejora(m.id, m.emoji, '', '', () => buyInfinita(m.id));
      filasMejoras[m.id].el.classList.add('infinita');
      nodos.push(filasMejoras[m.id].el);
    });
    disponibles.concat(compradas).forEach(m => {
      filasMejoras[m.id] = filasMejoras[m.id] || filaMejora(m.id, '⬆️', m.nombre, m.desc, () => buyMejora(m.id));
    });
    disponibles.forEach(m => nodos.push(filasMejoras[m.id].el));
    if (compradas.length > 0) {
      const sep = document.createElement('div');
      sep.className = 'mejoras-sep';
      sep.textContent = 'Mejoras compradas';
      nodos.push(sep);
      compradas.forEach(m => {
        const f = filasMejoras[m.id];
        f.el.classList.add('comprada');
        f.el.classList.remove('can-buy');
        setText(f.icono, '✅');
        setText(f.precio, '');
        nodos.push(f.el);
      });
    }
    if (nodos.length === 0) {
      const vacio = document.createElement('div');
      vacio.className = 'no-mejoras';
      vacio.textContent = 'Comprá productores para desbloquear mejoras';
      nodos.push(vacio);
    }
    container.replaceChildren(...nodos);
  }

  infinitas.forEach(m => {
    const f = filasMejoras[m.id];
    const nivel = getNivel(m.id);
    setText(f.nombre, m.nombre + ' · nivel ' + (nivel + 1));
    setText(f.desc, m.desc(nivel));
    actualizarPrecio(f, costoInfinita(m.id));
  });
  disponibles.forEach(m => actualizarPrecio(filasMejoras[m.id], m.costo));
}

function actualizarPrecio(f, costo) {
  const canBuy = gameState.alfajores >= costo;
  f.el.classList.toggle('can-buy', canBuy);
  f.precio.classList.toggle('price-locked', !canBuy);
  setText(f.precio, formatNumber(costo));
}

function isMejoraVisible(m) {
  if (m.requiere) {
    if (m.requiere.edificio && (gameState.edificios[m.requiere.edificio] || 0) < m.requiere.cantidad) return false;
    if (m.requiere.totalAlfajores && gameState.totalAlfajores < m.requiere.totalAlfajores) return false;
  }
  return true;
}

function buyMejora(id) {
  const mejora = MEJORAS_DATA.find(m => m.id === id);
  if (!mejora || gameState.mejoras[id] || gameState.alfajores < mejora.costo) return;
  gameState.alfajores -= mejora.costo;
  gameState.mejoras[id] = true;
  if (mejora.tipo === 'click') gameState.clickMultiplier *= mejora.multiplicador;
  calculateAPS();
  renderShop();
  updateUI();
  saveGame();
  showNotificacion('¡' + mejora.nombre + ' comprada!', mejora.desc);
}

function getEdificioMultiplier(id) {
  let mult = 1;
  MEJORAS_DATA.forEach(m => {
    if (gameState.mejoras[m.id] && m.tipo === 'edificio' && m.target === id && m.multiplicador > mult)
      mult = m.multiplicador;
  });
  return mult;
}

// ==================== MEJORAS INFINITAS ====================
function getNivel(id) {
  return gameState.niveles[id] || 0;
}

function isInfinitaVisible(m) {
  return getNivel(m.id) > 0 || gameState.totalAlfajores >= m.desde;
}

function costoInfinita(id) {
  const m = MEJORAS_INFINITAS[id];
  const nivel = getNivel(id);
  return Math.floor(m.costoBase * Math.pow(m.factor, nivel) * Math.pow(nivel + 1, m.exponente));
}

function buyInfinita(id) {
  const costo = costoInfinita(id);
  if (!isInfinitaVisible(MEJORAS_INFINITAS[id]) || gameState.alfajores < costo) return;
  gameState.alfajores -= costo;
  gameState.niveles[id] = getNivel(id) + 1;
  calculateAPS();
  renderShop();
  updateUI();
  saveGame();
}

function getRecetaMultiplier() {
  return Math.pow(2, getNivel('receta'));
}

function getClickValue() {
  return ALFAJORES_DATA[gameState.currentAlfajor].clickValue * gameState.clickMultiplier
    + gameState.aps * 0.01 * getNivel('mordida');
}

// Suma con tope de seguridad: JavaScript pasa a Infinity cerca de 1.8e308 y rompería la partida
function sumarAlfajores(cantidad) {
  gameState.alfajores = Math.min(MAX_ALFAJORES, gameState.alfajores + cantidad);
  gameState.totalAlfajores = Math.min(MAX_ALFAJORES, gameState.totalAlfajores + cantidad);
}

// ==================== COMPRAS ====================
function calculateEdificioPrecioN(precioBase, owned, n) {
  if (n === 1) return Math.floor(precioBase * Math.pow(1.15, owned));
  const r = 1.15;
  return Math.floor(precioBase * Math.pow(r, owned) * (Math.pow(r, n) - 1) / (r - 1));
}

// Con MAX devuelve todo lo que alcanza (mínimo 1, para mostrar el próximo precio)
function cantidadAComprar(edif, owned) {
  if (buyAmount !== 'max') return buyAmount;
  const r = 1.15;
  let n = Math.floor(Math.log(gameState.alfajores * (r - 1) / (edif.precioBase * Math.pow(r, owned)) + 1) / Math.log(r));
  while (n > 1 && calculateEdificioPrecioN(edif.precioBase, owned, n) > gameState.alfajores) n--;
  return Math.max(1, n || 0);
}

function buyAlfajor(id) {
  const alf = ALFAJORES_DATA[id];
  if (gameState.alfajores >= alf.costo && !gameState.alfajoresUnlocked[id]) {
    gameState.alfajores -= alf.costo;
    gameState.alfajoresUnlocked[id] = true;
    equipAlfajor(id);
    showNotificacion('¡' + alf.nombre + ' desbloqueado!', alf.catchphrase);
  }
}

function equipAlfajor(id) {
  gameState.currentAlfajor = id;
  gameState.alfajorState = 'envuelto1';
  gameState.clicksOnAlfajor = 0;
  updateAlfajorImage();
  calculateAPS();
  renderShop(); updateUI(); saveGame();
}

function buyEdificio(id) {
  const edif  = EDIFICIOS_DATA[id];
  const owned = gameState.edificios[id] || 0;
  const n = cantidadAComprar(edif, owned);
  const precio = calculateEdificioPrecioN(edif.precioBase, owned, n);
  if (gameState.alfajores >= precio) {
    gameState.alfajores -= precio;
    gameState.edificios[id] = owned + n;
    calculateAPS();
    renderShop(); updateUI(); saveGame();
  }
}

function calculateAPS() {
  let totalAps = 0;
  if (gameState.alfajoresUnlocked[gameState.currentAlfajor])
    totalAps += ALFAJORES_DATA[gameState.currentAlfajor].aps;
  Object.entries(gameState.edificios).forEach(([id, count]) => {
    if (count > 0 && EDIFICIOS_DATA[id])
      totalAps += EDIFICIOS_DATA[id].aps * count * getEdificioMultiplier(id);
  });
  gameState.aps = Math.min(MAX_ALFAJORES, totalAps * getRecetaMultiplier());
}

function checkMejoras() {
  const nuevas =
    MEJORAS_DATA.filter(m => !gameState.mejoras[m.id] && gameState.alfajores >= m.costo && isMejoraVisible(m)).length +
    Object.values(MEJORAS_INFINITAS).filter(m => isInfinitaVisible(m) && gameState.alfajores >= costoInfinita(m.id)).length;
  const badge = document.getElementById('mejorasBadge');
  setText(badge, String(nuevas));
  const display = nuevas > 0 ? 'inline-block' : 'none';
  if (badge.style.display !== display) badge.style.display = display;
}

function showNotificacion(titulo, desc) {
  const container = document.getElementById('notificacionesContainer');
  if (!container) return;
  const notif = document.createElement('div');
  notif.className = 'notificacion';
  notif.innerHTML = '<div class="notif-title">' + titulo + '</div><div class="notif-desc">' + desc + '</div>';
  container.appendChild(notif);
  setTimeout(() => notif.classList.add('notif-show'), 10);
  setTimeout(() => { notif.classList.remove('notif-show'); setTimeout(() => notif.remove(), 400); }, 3500);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
  document.getElementById('tab-alfajores').classList.toggle('hidden', tabName !== 'alfajores');
  document.getElementById('tab-edificios').classList.toggle('hidden', tabName !== 'edificios');
  document.getElementById('tab-mejoras').classList.toggle('hidden',   tabName !== 'mejoras');
  const buyBar = document.getElementById('buyBar');
  if (buyBar) buyBar.classList.toggle('hidden', tabName !== 'edificios');
  renderShop();
}

function startGameLoop() {
  setInterval(() => {
    const now = Date.now();
    const deltaTime = Math.max(0, now - gameState.lastUpdate) / 1000;
    gameState.lastUpdate = now;
    const earned = gameState.aps * deltaTime;
    if (earned > 0) {
      sumarAlfajores(earned);
      updateUI();
      shopNeedsUpdate = true;
    }
  }, 100);
  setInterval(() => {
    if (shopNeedsUpdate && !document.hidden) {
      shopNeedsUpdate = false;
      renderShop();
    }
  }, 250);
  setInterval(saveGame, 5000);
  // En el celu la app se puede cerrar sin aviso: guardamos apenas pasa a segundo plano
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  window.addEventListener('pagehide', saveGame);
}

function updateUI() {
  setText(document.getElementById('alfajorCount'), formatNumber(gameState.alfajores));
  setText(document.getElementById('apsCount'), formatNumber(gameState.aps, 1));
}

// 1.5K, 1.5M, 1.5B, 1.5T y después aa, ab, ac... Trunca en vez de redondear,
// para no mostrar que alcanza cuando todavía falta.
const SUFIJOS = ['', 'K', 'M', 'B', 'T'];
function formatNumber(num, decimals = 0) {
  if (!Number.isFinite(num)) return '∞';
  let grupo = num < 1000 ? 0 : Math.floor(Math.log10(num) / 3);
  let valor = num / Math.pow(1000, grupo);
  if (valor >= 1000) { valor /= 1000; grupo++; }
  else if (grupo > 0 && valor < 1) { valor *= 1000; grupo--; }
  const d = grupo > 0 ? 1 : decimals;
  const p = Math.pow(10, d);
  const n = grupo - SUFIJOS.length;
  const sufijo = n < 0 ? SUFIJOS[grupo] : String.fromCharCode(97 + Math.floor(n / 26), 97 + n % 26);
  return (Math.floor(valor * p + 1e-6) / p).toFixed(d) + sufijo;
}

function saveGame() {
  localStorage.setItem('guaymallenClicker', JSON.stringify({
    alfajores:        gameState.alfajores,
    totalAlfajores:   gameState.totalAlfajores,
    clickMultiplier:  gameState.clickMultiplier,
    currentAlfajor:   gameState.currentAlfajor,
    alfajoresUnlocked:gameState.alfajoresUnlocked,
    edificios:        gameState.edificios,
    mejoras:          gameState.mejoras,
    niveles:          gameState.niveles,
    goldenCount:      gameState.goldenCount,
    lastSave:         Date.now()
  }));
}

function loadGame() {
  const saved = localStorage.getItem('guaymallenClicker');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      gameState.alfajores         = data.alfajores         || 0;
      gameState.totalAlfajores    = data.totalAlfajores    || 0;
      gameState.clickMultiplier   = data.clickMultiplier   || 1;
      gameState.currentAlfajor    = data.currentAlfajor    || 'negro';
      gameState.alfajoresUnlocked = data.alfajoresUnlocked || { negro: true, blanco: false, caviar: false };
      gameState.edificios         = data.edificios         || {};
      gameState.mejoras           = data.mejoras           || {};
      gameState.niveles           = data.niveles           || {};
      gameState.goldenCount       = data.goldenCount       || 0;
      if (data.lastSave) {
        const offlineTime = Math.max(0, Date.now() - data.lastSave) / 1000;
        calculateAPS();
        const offlineEarnings = gameState.aps * offlineTime;
        if (offlineEarnings > 1) {
          sumarAlfajores(offlineEarnings);
          setTimeout(() => showNotificacion('Producción offline', '¡Ganaste ' + formatNumber(offlineEarnings) + ' alfajores!'), 500);
        }
      }
    } catch(e) { console.error('Error al cargar:', e); }
  }
  if (Object.keys(gameState.mejoras).length > 0) {
    gameState.clickMultiplier = 1;
    MEJORAS_DATA.forEach(m => {
      if (gameState.mejoras[m.id] && m.tipo === 'click')
        gameState.clickMultiplier *= m.multiplicador;
    });
  }
  calculateAPS();
  updateAlfajorImage();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('SW OK'))
      .catch(err => console.log('SW error:', err));
  });
}
