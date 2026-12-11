// =======================================================
// CONFIGURACIÓN DEL EVENTO - SUREM QUIMEY (5 AÑOS)
// =======================================================
const CONFIG = {
  nombre: "Surem Quimey",
  edad: 5,
  fechaISO: "2027-01-16T12:00:00-06:00",
  fechaFinISO: "2027-01-16T17:00:00-06:00",
  lugar: "Rancho El Tranchete, Jojutla, Morelos",
  lat: 18.634639,
  lng: -99.181194,
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=18.634639,-99.181194",
  whatsapp: "5217775138817",
};

// =======================================================
// 1. CUENTA REGRESIVA EN VIVO
// =======================================================
const fechaEvento = new Date(CONFIG.fechaISO).getTime();

function actualizarContador() {
  const ahora = Date.now();
  const diff = Math.max(0, fechaEvento - ahora);

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById("dias").textContent = String(d).padStart(2, "0");
  document.getElementById("horas").textContent = String(h).padStart(2, "0");
  document.getElementById("minutos").textContent = String(m).padStart(2, "0");
  document.getElementById("segundos").textContent = String(s).padStart(2, "0");

  const msg = document.getElementById("mensaje-contador");
  if (diff === 0 && msg) {
    msg.textContent = "🎉 ¡Hoy es el gran día de la Dino Fiesta de Surem Quimey!";
  }
}

actualizarContador();
setInterval(actualizarContador, 1000);

// =======================================================
// 2. REPRODUCTOR DE MÚSICA (AUTOPLAY + PRIMER TOQUE)
//    Guarda la canción en: audio/cancion-dino.mp3 (o .m4a)
// =======================================================
const audioEl = document.getElementById("musica-fondo");
let audioRealDisponible = false;
let audioCtx = null;
let musicInterval = null;
let isPlaying = false;
let pausadoPorUsuario = false;
let stepIndex = 0;

if (audioEl) {
  audioEl.volume = 0.85;
  audioEl.addEventListener("canplay", () => {
    audioRealDisponible = true;
  });
  audioEl.addEventListener("play", () => {
    isPlaying = true;
    actualizarBotonesMusica();
  });
  audioEl.addEventListener("pause", () => {
    if (!musicInterval) {
      isPlaying = false;
      actualizarBotonesMusica();
    }
  });
  audioEl.addEventListener("ended", () => {
    isPlaying = false;
    actualizarBotonesMusica();
  });
}

// Melodía alegre de respaldo (por si no existe audio/cancion-dino.mp3)
const MELODIA = [
  523.25, 659.25, 783.99, 659.25,
  880.00, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99,
  659.25, 0,      783.99, 1046.50,
  880.00, 783.99, 659.25, 783.99,
  659.25, 587.33, 523.25, 0,
];

function tocarNota(freq, duracion = 0.22) {
  if (!audioCtx || !freq) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duracion);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + duracion + 0.02);
}

function actualizarBotonesMusica() {
  const btnBarra = document.getElementById("btn-musica");
  const btnFloat = document.getElementById("btn-musica-float");

  if (btnBarra) {
    btnBarra.textContent = isPlaying ? "❚❚ Pausar" : "♪ Música";
    btnBarra.classList.toggle("sonando", isPlaying);
  }
  if (btnFloat) {
    btnFloat.classList.toggle("sonando", isPlaying);
    const txt = btnFloat.querySelector(".texto-musica");
    if (txt) txt.textContent = isPlaying ? "Pausar" : "Música";
  }
}

function iniciarMelodiaRespaldo() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  isPlaying = true;
  actualizarBotonesMusica();

  tocarNota(MELODIA[stepIndex % MELODIA.length]);
  stepIndex++;
  musicInterval = setInterval(() => {
    tocarNota(MELODIA[stepIndex % MELODIA.length]);
    stepIndex++;
  }, 280);
}

function detenerTodoAudio() {
  if (audioEl && !audioEl.paused) {
    audioEl.pause();
  }
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  isPlaying = false;
  actualizarBotonesMusica();
}

function reproducirMusica(usarRespaldo = true) {
  if (isPlaying) return Promise.resolve(true);

  if (audioEl) {
    return audioEl
      .play()
      .then(() => {
        audioRealDisponible = true;
        isPlaying = true;
        actualizarBotonesMusica();
        return true;
      })
      .catch(() => {
        if (usarRespaldo && !audioRealDisponible && audioEl.networkState === 3) {
          iniciarMelodiaRespaldo();
          return true;
        }
        return false;
      });
  }

  if (usarRespaldo) {
    iniciarMelodiaRespaldo();
    return Promise.resolve(true);
  }
  return Promise.resolve(false);
}

function toggleMusica(e) {
  if (e) e.stopPropagation();
  if (isPlaying) {
    pausadoPorUsuario = true;
    detenerTodoAudio();
    return;
  }
  pausadoPorUsuario = false;
  reproducirMusica(true);
}

document.getElementById("btn-musica")?.addEventListener("click", toggleMusica);
document.getElementById("btn-musica-float")?.addEventListener("click", toggleMusica);

// Portada de entrada: arranca la canción garantizada al 100% y siempre lleva al inicio
(function iniciarPortadaYMusica() {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  function irAlInicio() {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } catch {
      window.scrollTo(0, 0);
    }
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  irAlInicio();
  window.addEventListener("pageshow", irAlInicio);

  const portada = document.getElementById("portada-entrada");
  const btnAbrir = document.getElementById("btn-abrir-invitacion");
  const btnSilencio = document.getElementById("btn-abrir-silencio");

  if (!portada || !btnAbrir) return;

  document.body.classList.add("portada-abierta");

  function cerrarPortada() {
    document.body.classList.remove("portada-abierta");
    irAlInicio();
    requestAnimationFrame(irAlInicio);
    portada.classList.add("oculta");
    setTimeout(() => {
      portada.remove();
      irAlInicio();
      mostrarIndicadorScroll();
    }, 520);
  }

  // Indicador sutil "Desliza hacia abajo" que aparece al abrir y se oculta al bajar
  function mostrarIndicadorScroll() {
    const indicador = document.getElementById("indicador-scroll");
    if (!indicador) return;

    indicador.classList.add("visible");

    function alHacerScroll() {
      if (window.scrollY > 80) {
        indicador.classList.remove("visible");
        indicador.classList.add("oculto");
        window.removeEventListener("scroll", alHacerScroll);
      }
    }

    window.addEventListener("scroll", alHacerScroll, { passive: true });
  }

  btnAbrir.addEventListener("click", () => {
    pausadoPorUsuario = false;
    // Llamada síncrona dentro del clic para que Safari, Chrome, iPhone y Android permitan el audio al instante
    if (audioEl) {
      audioEl.currentTime = 0;
      const promesa = audioEl.play();
      if (promesa && typeof promesa.then === "function") {
        promesa
          .then(() => {
            audioRealDisponible = true;
            isPlaying = true;
            actualizarBotonesMusica();
          })
          .catch(() => {
            iniciarMelodiaRespaldo();
          });
      }
    } else {
      iniciarMelodiaRespaldo();
    }
    cerrarPortada();
  });

  btnSilencio?.addEventListener("click", () => {
    pausadoPorUsuario = true;
    cerrarPortada();
  });
})();

// =======================================================
// 3. AGENDAR EN CALENDARIO (.ICS)
// =======================================================
document.getElementById("btn-calendario")?.addEventListener("click", () => {
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitacion Surem Quimey//ES",
    "BEGIN:VEVENT",
    "DTSTART:20270116T180000Z",
    "DTEND:20270116T230000Z",
    `SUMMARY:Cumpleaños #${CONFIG.edad} de ${CONFIG.nombre} (PAW Patrol Dino)`,
    `LOCATION:${CONFIG.lugar}`,
    `GEO:${CONFIG.lat};${CONFIG.lng}`,
    `URL:${CONFIG.mapsUrl}`,
    `DESCRIPTION:¡Te esperamos en la gran Dino Aventura por los ${CONFIG.edad} años de ${CONFIG.nombre}! Ubicación: ${CONFIG.mapsUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cumpleanos-surem-quimey.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

// =======================================================
// 4. CONFETI DE CELEBRACIÓN AL CONFIRMAR POR WHATSAPP
// =======================================================
function lanzarConfeti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colores = ["#fbbf24", "#ef4444", "#16a34a", "#0284c7", "#ec4899", "#f97316"];
  const particulas = Array.from({ length: 85 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 120,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    color: colores[Math.floor(Math.random() * colores.length)],
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 4.5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.2,
  }));

  let frames = 0;
  function animar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particulas.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frames++;
    if (frames < 110) {
      requestAnimationFrame(animar);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animar();
}

// =======================================================
// 5. MODAL RÁPIDO DE CONFIRMACIÓN POR WHATSAPP
// =======================================================
(function iniciarModalRsvp() {
  const btnAbrir = document.getElementById("btn-whatsapp-rsvp");
  const modal = document.getElementById("modal-rsvp");
  const btnCerrar = document.getElementById("btn-cerrar-modal");
  const form = document.getElementById("form-modal-rsvp");
  const inputNombre = document.getElementById("rsvp-nombre");
  const inputAdultos = document.getElementById("rsvp-adultos");
  const inputNinos = document.getElementById("rsvp-ninos");
  const totalEl = document.getElementById("rsvp-total");
  const errorEl = document.getElementById("rsvp-error");

  if (!btnAbrir || !modal || !form) return;

  function leerNumero(input) {
    const val = parseInt(input.value, 10);
    if (Number.isNaN(val) || val < 0) return 0;
    return Math.min(20, val);
  }

  function actualizarTotal() {
    const adultos = leerNumero(inputAdultos);
    const ninos = leerNumero(inputNinos);
    inputAdultos.value = String(adultos);
    inputNinos.value = String(ninos);
    const total = adultos + ninos;
    totalEl.textContent = `${total} ${total === 1 ? "persona" : "personas"}`;
    if (errorEl) errorEl.hidden = total > 0;
    return { adultos, ninos, total };
  }

  function abrirModal() {
    actualizarTotal();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      modal.classList.add("abierto");
      inputNombre?.focus();
    });
  }

  function cerrarModal() {
    modal.classList.remove("abierto");
    document.body.style.overflow = "";
    setTimeout(() => {
      modal.hidden = true;
    }, 220);
  }

  btnAbrir.addEventListener("click", abrirModal);
  btnCerrar?.addEventListener("click", cerrarModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) cerrarModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) cerrarModal();
  });

  modal.querySelectorAll(".btn-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-target");
      const delta = parseInt(btn.getAttribute("data-delta") || "0", 10);
      const input = target === "adultos" ? inputAdultos : inputNinos;
      const nuevo = Math.max(0, Math.min(20, leerNumero(input) + delta));
      input.value = String(nuevo);
      actualizarTotal();
    });
  });

  inputAdultos?.addEventListener("input", actualizarTotal);
  inputNinos?.addEventListener("input", actualizarTotal);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = inputNombre.value.trim();
    const { adultos, ninos, total } = actualizarTotal();

    if (!nombre) {
      inputNombre.focus();
      return;
    }

    if (total < 1) {
      if (errorEl) errorEl.hidden = false;
      return;
    }

    const txtAdultos = `${adultos} ${adultos === 1 ? "adulto" : "adultos"}`;
    const txtNinos = `${ninos} ${ninos === 1 ? "niño" : "niños"}`;
    const txtTotal = `${total} ${total === 1 ? "persona" : "personas"}`;

    let mensaje = `🦖🐾 *Confirmación de Asistencia*\n`;
    mensaje += `🎉 *Evento:* Cumpleaños #${CONFIG.edad} de ${CONFIG.nombre} (PAW Patrol Dino)\n`;
    mensaje += `📅 *Fecha:* Sábado 16 de Enero 2027 · Recepción 12:00 hrs\n`;
    mensaje += `📍 *Lugar:* ${CONFIG.lugar}\n\n`;
    mensaje += `👤 *Invitado:* ${nombre}\n`;
    mensaje += `👥 *Total de asistentes:* ${txtTotal}\n`;
    mensaje += `• *Adultos:* ${txtAdultos}\n`;
    mensaje += `• *Niños:* ${txtNinos}`;

    const urlWhatsApp = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

    cerrarModal();
    lanzarConfeti();
    window.open(urlWhatsApp, "_blank", "noopener");
  });
})();

// =======================================================
// 6. ANIMACIONES AL HACER SCROLL (SCROLL REVEAL)
// =======================================================
(function iniciarAnimacionesScroll() {
  const elementos = document.querySelectorAll("[data-anim]");
  if (!elementos.length) return;

  const prefiereReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Si el usuario prefiere animaciones reducidas o no hay IntersectionObserver, todo queda visible al instante
  if (prefiereReducido || !("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("visible"));
    return;
  }

  // Muestra de inmediato cualquier elemento que ya esté visible al abrir la página
  const altoInicial = window.innerHeight || document.documentElement.clientHeight;
  const pendientes = [];

  elementos.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < altoInicial * 0.94 && rect.bottom > 0) {
      el.classList.add("visible");
    } else {
      const delay = el.getAttribute("data-delay");
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
      pendientes.push(el);
    }
  });

  document.documentElement.classList.add("js-anim");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.classList.add("visible");
          observer.unobserve(target);
          // Limpia el delay tras terminar para que los hover respondan al instante
          setTimeout(() => {
            target.style.transitionDelay = "0ms";
          }, 700);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -24px 0px",
    }
  );

  pendientes.forEach((el) => observer.observe(el));

  // Efecto parallax suave en el banner de cuenta regresiva al bajar
  const bannerContador = document.querySelector(".banner-contador");
  if (bannerContador) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const rect = bannerContador.getBoundingClientRect();
          const winH = window.innerHeight;
          if (rect.top < winH && rect.bottom > 0) {
            const progreso = (winH - rect.top) / (winH + rect.height);
            const posY = Math.round(10 + progreso * 24);
            bannerContador.style.backgroundPosition = `center ${posY}%`;
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }
})();

// =======================================================
// 7. AMBIENTACIÓN VIVA EN LA ESCENA PRINCIPAL DE LA SELVA
//    (Cascadas fluyendo, bruma, rayos de sol y soporte MP4)
// =======================================================
(function iniciarAmbientacionHero() {
  const canvas = document.getElementById("hero-fx-canvas");
  const video = document.getElementById("hero-video");
  if (!canvas) return;

  // Si el usuario agrega img/hero-dino-island.mp4, se reproduce automáticamente
  let videoActivo = false;
  if (video) {
    video.addEventListener("canplay", () => {
      videoActivo = true;
      video.classList.add("activo");
      canvas.style.display = "none";
      video.play().catch(() => {});
    });
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  function ajustarTamano() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  ajustarTamano();
  window.addEventListener("resize", ajustarTamano);

  // Partículas de agua cayendo en las 3 cascadas (coordenadas exactas de hero-dino-island.jpg)
  const cascadas = [
    { xMin: 0.408, xMax: 0.436, yTop: 0.305, yBot: 0.445, tilt: 0.012, count: 18 }, // Cascada izq
    { xMin: 0.483, xMax: 0.496, yTop: 0.375, yBot: 0.445, tilt: 0.004, count: 8 },  // Cascada centro
    { xMin: 0.728, xMax: 0.764, yTop: 0.225, yBot: 0.405, tilt: -0.022, count: 24 }, // Cascada der alta
  ];

  const gotas = [];
  cascadas.forEach((c) => {
    for (let i = 0; i < c.count; i++) {
      gotas.push({
        c,
        u: Math.random(),
        v: Math.random(),
        speed: 0.22 + Math.random() * 0.26,
        len: 0.018 + Math.random() * 0.022,
        alpha: 0.22 + Math.random() * 0.35,
      });
    }
  });

  // Brillos suaves sobre la pequeña caída del río al centro (x: 42%..50%, y: 50%..56%)
  const destellosRio = Array.from({ length: 12 }, () => ({
    x: 0.415 + Math.random() * 0.095,
    y: 0.505 + Math.random() * 0.065,
    phase: Math.random() * Math.PI * 2,
    speed: 1.6 + Math.random() * 1.4,
    r: 1.2 + Math.random() * 1.6,
  }));

  // Motas doradas flotando suavemente en los rayos de sol de la selva
  const motas = Array.from({ length: 18 }, () => ({
    x: 0.06 + Math.random() * 0.88,
    y: 0.06 + Math.random() * 0.58,
    vx: 0.002 + Math.random() * 0.004,
    vy: -0.001 + (Math.random() - 0.5) * 0.003,
    r: 1.1 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
  }));

  // Bruma ligera al pie de las cascadas
  const brumas = [
    { x: 0.445, y: 0.445, rx: 0.055, ry: 0.022, phase: 0 },
    { x: 0.732, y: 0.405, rx: 0.042, ry: 0.020, phase: 2.1 },
  ];

  let ultimo = performance.now();

  function dibujar(ahora) {
    if (videoActivo) return;
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    const t = ahora / 1000;

    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    ctx.clearRect(0, 0, w, h);

    // 1. Rayos de sol cálidos filtrándose desde la copa superior izquierda
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rayos = [
      { x0: 0.16, x1: 0.36, w0: 0.05, w1: 0.13, fase: 0.0 },
      { x0: 0.24, x1: 0.48, w0: 0.04, w1: 0.11, fase: 1.8 },
      { x0: 0.08, x1: 0.26, w0: 0.04, w1: 0.10, fase: 3.4 },
    ];
    rayos.forEach((r) => {
      const pulso = 0.065 + 0.045 * Math.sin(t * 0.65 + r.fase);
      const grad = ctx.createLinearGradient(r.x0 * w, 0, r.x1 * w, 0.58 * h);
      grad.addColorStop(0, `rgba(255, 248, 200, ${pulso * 1.4})`);
      grad.addColorStop(0.55, `rgba(255, 244, 190, ${pulso * 0.7})`);
      grad.addColorStop(1, "rgba(255, 244, 190, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo((r.x0 - r.w0 * 0.5) * w, 0);
      ctx.lineTo((r.x0 + r.w0 * 0.5) * w, 0);
      ctx.lineTo((r.x1 + r.w1 * 0.5) * w, 0.58 * h);
      ctx.lineTo((r.x1 - r.w1 * 0.5) * w, 0.58 * h);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // 2. Agua fluyendo sutilmente en las cascadas
    ctx.save();
    ctx.lineCap = "round";
    gotas.forEach((g) => {
      g.v += g.speed * dt;
      if (g.v > 1) {
        g.v -= 1;
        g.u = Math.random();
      }
      const c = g.c;
      const y1 = (c.yTop + g.v * (c.yBot - c.yTop)) * h;
      const y2 = Math.min(c.yBot * h, y1 + g.len * h);
      const xBase = c.xMin + g.u * (c.xMax - c.xMin) + c.tilt * g.v;
      const x1 = xBase * w;
      const x2 = (xBase + c.tilt * 0.12) * w;
      const fade = Math.sin(g.v * Math.PI);
      ctx.strokeStyle = `rgba(235, 250, 255, ${g.alpha * fade})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();

    // 3. Bruma suave al pie de las cascadas
    brumas.forEach((b) => {
      const driftY = Math.sin(t * 0.9 + b.phase) * 2.5;
      const alpha = 0.16 + 0.08 * Math.sin(t * 1.1 + b.phase);
      const gx = b.x * w;
      const gy = b.y * h + driftY;
      const r = b.rx * w;
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, r);
      grad.addColorStop(0, `rgba(240, 252, 255, ${alpha})`);
      grad.addColorStop(1, "rgba(240, 252, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(gx, gy, r, b.ry * h, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Destellos sutiles en la caída del río central
    destellosRio.forEach((d) => {
      const a = Math.max(0, Math.sin(t * d.speed + d.phase)) * 0.55;
      ctx.fillStyle = `rgba(240, 253, 255, ${a})`;
      ctx.beginPath();
      ctx.ellipse(d.x * w, d.y * h, d.r * 2.2, d.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Motas cálidas flotando suavemente en la luz de la selva
    motas.forEach((m) => {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(t * 0.9 + m.phase) * 0.002) * dt;
      if (m.x > 0.96) m.x = 0.04;
      if (m.y < 0.04) m.y = 0.58;
      if (m.y > 0.62) m.y = 0.08;
      const alpha = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.5 + m.phase));
      ctx.fillStyle = `rgba(255, 248, 205, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(dibujar);
  }

  requestAnimationFrame(dibujar);
})();

// =======================================================
// 8. CONFETI Y CHISPAS VOLCÁNICAS FLOTANTES (ÁMBAR / ORO / NARANJA)
//    Pequeñas, semitransparentes, lentas y detrás de los textos
// =======================================================
(function iniciarChispasVolcanicas() {
  const canvas = document.getElementById("volcanic-sparks-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;

  function redimensionar() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  redimensionar();
  window.addEventListener("resize", redimensionar);

  const PALETA = [
    { r: 253, g: 224, b: 71 },  // Dorado luminoso
    { r: 251, g: 191, b: 36 },  // Ámbar dorado
    { r: 245, g: 158, b: 11 },  // Ámbar cálido
    { r: 251, g: 146, b: 60 },  // Naranja suave
    { r: 249, g: 115, b: 22 },  // Naranja volcánico cálido
    { r: 234, g: 88, b: 12 },   // Brasa de lava intensa
    { r: 255, g: 244, b: 184 }, // Destello claro
  ];

  function crearParticula(aleatorioY = false) {
    const color = PALETA[Math.floor(Math.random() * PALETA.length)];
    const esConfeti = Math.random() < 0.34;
    return {
      x: Math.random() * width,
      y: aleatorioY ? Math.random() * height : height + 10 + Math.random() * 45,
      size: esConfeti ? 2.4 + Math.random() * 2.8 : 1.6 + Math.random() * 2.3,
      vy: -(11 + Math.random() * 18), // Subida lenta y suave (px/seg)
      swayAmp: 7 + Math.random() * 16,
      swayFreq: 0.45 + Math.random() * 0.72,
      driftX: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.1 + Math.random() * 1.9,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.0,
      baseAlpha: esConfeti ? 0.34 + Math.random() * 0.24 : 0.36 + Math.random() * 0.26,
      color,
      esConfeti,
    };
  }

  const TOTAL = 48;
  const particulas = Array.from({ length: TOTAL }, () => crearParticula(true));
  let ultimo = performance.now();

  function animar(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    const t = ahora / 1000;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particulas.length; i++) {
      const p = particulas[i];
      p.y += p.vy * dt;
      p.x += p.driftX * dt;
      p.rot += p.vrot * dt;

      if (p.y < -18 || p.x < -30 || p.x > width + 30) {
        particulas[i] = crearParticula(false);
        continue;
      }

      const xActual = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;

      // Desvanecimiento suave al entrar abajo y salir arriba
      const fadeIn = Math.min(1, (height - p.y) / 90);
      const fadeOut = Math.min(1, p.y / 120);
      const destello = 0.65 + 0.35 * Math.sin(t * p.twinkleSpeed + p.phase);
      const alpha = Math.max(0, p.baseAlpha * fadeIn * fadeOut * destello);
      const { r, g, b } = p.color;

      if (p.esConfeti) {
        // Pequeña partícula tipo confeti volcánico brillante
        ctx.save();
        ctx.translate(xActual, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha * 0.8})`;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.72, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // Chispa circular con halo cálido suave
        const radioHalo = p.size * 2.85;
        const grad = ctx.createRadialGradient(xActual, p.y, 0.2, xActual, p.y, radioHalo);
        grad.addColorStop(0, `rgba(255, 250, 220, ${Math.min(0.72, alpha * 1.2)})`);
        grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${alpha * 0.75})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(xActual, p.y, radioHalo, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(animar);
  }

  requestAnimationFrame(animar);
})();

// =======================================================
// 9. AMBIENTACIÓN VIVA EN LA ESCENA DE FIESTA (EVENTO)
//    (Rayos de sol cálidos, brillo sutil en globos y soporte MP4)
// =======================================================
(function iniciarAmbientacionEvento() {
  const canvas = document.getElementById("evento-fx-canvas");
  const video = document.getElementById("evento-video");
  if (!canvas) return;

  // Si el usuario guarda img/evento-dino-party.mp4, se reproduce automáticamente
  let videoActivo = false;
  if (video) {
    video.addEventListener("canplay", () => {
      videoActivo = true;
      video.classList.add("activo");
      canvas.style.display = "none";
      video.play().catch(() => {});
    });
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  function ajustarTamano() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  ajustarTamano();
  window.addEventListener("resize", ajustarTamano);

  // Reflejos especulares suaves sobre los globos de izquierda y derecha (sensación de balanceo en la brisa)
  const globos = [
    { x: 0.092, y: 0.195, r: 0.022, fase: 0.0 },  // Globo rojo izq
    { x: 0.062, y: 0.285, r: 0.020, fase: 1.2 },  // Globo amarillo izq
    { x: 0.130, y: 0.275, r: 0.020, fase: 2.3 },  // Globo azul izq
    { x: 0.898, y: 0.198, r: 0.022, fase: 0.8 },  // Globo naranja der
    { x: 0.866, y: 0.292, r: 0.020, fase: 2.0 },  // Globo amarillo der
    { x: 0.928, y: 0.298, r: 0.020, fase: 3.1 },  // Globo rosa der
  ];

  // Motas cálidas flotando suavemente en la luz solar de la selva
  const motas = Array.from({ length: 16 }, () => ({
    x: 0.12 + Math.random() * 0.76,
    y: 0.06 + Math.random() * 0.50,
    vx: 0.002 + Math.random() * 0.004,
    vy: -0.001 + (Math.random() - 0.5) * 0.003,
    r: 1.0 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2,
  }));

  let ultimo = performance.now();

  function dibujar(ahora) {
    if (videoActivo) return;
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    const t = ahora / 1000;

    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 2 || h < 2) {
      requestAnimationFrame(dibujar);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    // 1. Rayos de luz solar cálida filtrándose entre los árboles (x: 32%..46% hacia la selva)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rayos = [
      { x0: 0.36, x1: 0.22, w0: 0.05, w1: 0.13, fase: 0.0 },
      { x0: 0.40, x1: 0.36, w0: 0.05, w1: 0.14, fase: 1.7 },
      { x0: 0.44, x1: 0.54, w0: 0.04, w1: 0.12, fase: 3.2 },
    ];
    rayos.forEach((r) => {
      const pulso = 0.06 + 0.045 * Math.sin(t * 0.7 + r.fase);
      const grad = ctx.createLinearGradient(r.x0 * w, 0, r.x1 * w, 0.62 * h);
      grad.addColorStop(0, `rgba(255, 246, 195, ${pulso * 1.45})`);
      grad.addColorStop(0.55, `rgba(255, 240, 180, ${pulso * 0.7})`);
      grad.addColorStop(1, "rgba(255, 240, 180, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo((r.x0 - r.w0 * 0.5) * w, 0);
      ctx.lineTo((r.x0 + r.w0 * 0.5) * w, 0);
      ctx.lineTo((r.x1 + r.w1 * 0.5) * w, 0.62 * h);
      ctx.lineTo((r.x1 - r.w1 * 0.5) * w, 0.62 * h);
      ctx.closePath();
      ctx.fill();
    });

    // 2. Brillos especulares suaves meciéndose sobre los globos de colores
    globos.forEach((g) => {
      const dx = Math.sin(t * 1.15 + g.fase) * 2.2;
      const dy = Math.cos(t * 1.45 + g.fase) * 2.0;
      const alpha = 0.16 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.3 + g.fase));
      const gx = g.x * w + dx;
      const gy = g.y * h + dy;
      const rad = g.r * w;
      const grad = ctx.createRadialGradient(gx, gy, 0.5, gx, gy, rad);
      grad.addColorStop(0, `rgba(255, 255, 245, ${alpha})`);
      grad.addColorStop(1, "rgba(255, 255, 245, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 3. Motas doradas flotando suavemente en el claro soleado
    motas.forEach((m) => {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(t * 0.95 + m.phase) * 0.002) * dt;
      if (m.x > 0.92) m.x = 0.08;
      if (m.y < 0.05) m.y = 0.52;
      if (m.y > 0.56) m.y = 0.08;
      const alpha = 0.18 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.6 + m.phase));
      ctx.fillStyle = `rgba(255, 248, 200, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(dibujar);
  }

  requestAnimationFrame(dibujar);
})();
