// Una escena por espacio. Cada función devuelve { node, play }:
// "node" se coloca bajo el título y "play" se llama al abrir el espacio.

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
export const canMove = () => motion.matches;

function scene(name, html) {
  const node = document.createElement("figure");
  node.className = `scene scene-${name}`;
  node.setAttribute("aria-live", "off");
  node.innerHTML = html;
  return node;
}

// Reinicia las animaciones CSS que cuelgan de .play
function restart(node) {
  node.classList.remove("play");
  void node.offsetWidth;
  node.classList.add("play");
}

function replayable(node) {
  const play = () => restart(node);
  node.querySelector(".replay").addEventListener("click", play);
  return { node, play };
}

const REPLAY = '<button type="button" class="replay">Repetir</button>';

/* Sobre mí: las dependencias del módulo se apilan */

function stack() {
  const groups = [
    ["keyword", ["Python", "Dart", "PHP", "JavaScript", "C#"]],
    ["name", ["Odoo", "Flutter", "Laravel", "Astro", "Unity"]],
    ["string", ["Supabase", "PostgreSQL", "MySQL"]],
    ["number", ["Git", "Linux"]],
  ];
  let i = 0;
  const tiles = groups
    .flatMap(([color, names]) => names.map((name) => `<li class="t-${color}" style="--i:${i++}">${name}</li>`))
    .join("");
  return replayable(scene("stack", `<ul aria-label="Tecnologías">${tiles}</ul>${REPLAY}`));
}

/* Odoo: una venta recorre los módulos y cada paso cuenta qué he hecho ahí */

function flow() {
  const steps = [
    ["Oportunidad", '<path d="M4 5h16v11H11l-4 4v-4H4z"/>', "Nace de una visita comercial y crea sola su actividad de seguimiento."],
    ["Presupuesto", '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>', "Si el cliente no lo ha visto, sale un recordatorio automático."],
    ["Pedido", '<path d="M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01"/>', "El margen se calcula con lo que ha costado de verdad la compra."],
    ["Entrega", '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20h.01M18 20h.01"/>', "El albarán y la etiqueta de envío se imprimen solos."],
  ];
  const items = steps
    .map(
      ([name, icon], i) =>
        `<li style="--i:${i}"><button type="button"><span class="step"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span>${name}</button></li>`,
    )
    .join("");
  const node = scene(
    "flow",
    `<ol aria-label="Recorrido de una venta">${items}</ol><span class="parcel" aria-hidden="true"></span><p class="note"></p>${REPLAY}`,
  );
  const buttons = [...node.querySelectorAll("li button")];
  const note = node.querySelector(".note");
  let timers = [];

  function select(index) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    const text = document.createElement("span");
    text.textContent = steps[index][2];
    note.replaceChildren(text);
  }

  function play() {
    timers.forEach(clearTimeout);
    note.removeAttribute("aria-live");
    select(0);
    if (!canMove()) return;
    restart(node);
    timers = [1, 2, 3].map((i) => setTimeout(select, 400 + i * 1500, i));
  }

  buttons.forEach((button, i) =>
    button.addEventListener("click", () => {
      timers.forEach(clearTimeout);
      node.classList.remove("play");
      note.setAttribute("aria-live", "polite");
      select(i);
    }),
  );
  node.querySelector(".replay").addEventListener("click", play);
  return { node, play };
}

/* trueq: tarjetas que se deslizan */

function swipe() {
  const products = [
    ["Bicicleta", '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h6l2 8M10 8l3 8H6M8 8h3M16 8l-1-3h2"/>'],
    ["Cámara", '<path d="M3 7h5l2-3h4l2 3h5v12H3z"/><circle cx="12" cy="13" r="3.5"/>'],
    ["Consola", '<path d="M7 7h10a5 5 0 0 1 4 8c-1 3-4 2-5 0H8c-1 2-4 3-5 0a5 5 0 0 1 4-8zM8 9v4M6 11h4M16 10h.01M18 12h.01"/>'],
    ["Auriculares", '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H4zM17 14h3v6h-3z"/>'],
  ];
  const node = scene(
    "swipe",
    `<div class="deck" aria-hidden="true">${products
      .map(
        ([name, icon], i) =>
          `<div class="card card-${i}"><svg viewBox="0 0 24 24">${icon}</svg><strong>${name}</strong><span class="stamp"></span></div>`,
      )
      .join("")}</div>
    <div class="controls"><button type="button" data-way="-1">Paso</button><button type="button" data-way="1">Me interesa</button></div>
    <figcaption class="small">Arrastra la tarjeta o usa los botones.</figcaption>`,
  );
  const deck = node.querySelector(".deck");
  let busy = false;
  let start = null;

  const place = (card, x) => {
    card.style.transform = x ? `translateX(${x}px) rotate(${x / 14}deg)` : "";
    const stamp = card.querySelector(".stamp");
    stamp.textContent = x > 0 ? "Me interesa" : "Paso";
    stamp.classList.toggle("no", x < 0);
    stamp.style.opacity = Math.min(Math.abs(x) / 70, 1);
  };

  async function leave(way, from = 0) {
    if (busy) return;
    busy = true;
    node.classList.remove("play");
    const card = deck.firstElementChild;
    place(card, from || way);
    card.querySelector(".stamp").style.opacity = 1;
    if (canMove()) {
      const far = way * (node.offsetWidth / 2 + 160);
      await card
        .animate(
          [
            { transform: `translateX(${from}px) rotate(${from / 14}deg)` },
            { transform: `translateX(${far}px) rotate(${way * 24}deg)` },
          ],
          { duration: 420, easing: "ease-in" },
        )
        .finished.catch(() => {});
    }
    deck.append(card);
    place(card, 0);
    busy = false;
  }

  node.querySelectorAll("[data-way]").forEach((button) => {
    button.addEventListener("click", () => leave(Number(button.dataset.way)));
  });
  deck.addEventListener("pointerdown", (event) => {
    if (busy || !deck.firstElementChild.contains(event.target)) return;
    start = event.clientX;
    node.classList.remove("play");
    deck.setPointerCapture(event.pointerId);
  });
  deck.addEventListener("pointermove", (event) => {
    if (start !== null) place(deck.firstElementChild, event.clientX - start);
  });
  deck.addEventListener("pointerup", (event) => {
    if (start === null) return;
    const x = event.clientX - start;
    start = null;
    if (Math.abs(x) > 60) leave(Math.sign(x), x);
    else place(deck.firstElementChild, 0);
  });
  deck.addEventListener("pointercancel", () => {
    start = null;
    place(deck.firstElementChild, 0);
  });
  return { node, play: () => restart(node) };
}

/* Chicverse: los likes se convierten en un descuento */

function likes() {
  const GOAL = 6;
  const node = scene(
    "likes",
    `<img class="post" src="img/chicverse.png" alt="" width="127" height="122">
    <div class="likes-side">
      <button type="button" class="like"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.500C21 14.5 12 20 12 20z"/></svg><span>Me gusta</span> <b>0</b></button>
      <div class="meter" aria-hidden="true"><i></i></div>
      <p class="ticket" aria-live="polite">Da likes hasta llenar la barra</p>
    </div>`,
  );
  const button = node.querySelector(".like");
  let count = 0;
  let timers = [];

  function like() {
    count += 1;
    node.querySelector("b").textContent = count;
    node.querySelector("i").style.transform = `scaleX(${Math.min(count / GOAL, 1)})`;
    if (count === GOAL) {
      const ticket = node.querySelector(".ticket");
      ticket.textContent = "¡Descuento conseguido! Dura 30 días";
      ticket.classList.add("won");
    }
    if (!canMove()) return;
    const heart = document.createElement("span");
    heart.className = "float";
    heart.textContent = "♥";
    heart.setAttribute("aria-hidden", "true");
    node.append(heart);
    const drift = Math.random() * 50 - 25;
    heart.animate(
      [
        { transform: "translate(0, 0) scale(0.5)", opacity: 1 },
        { transform: `translate(${drift}px, -110px) scale(1.5)`, opacity: 0 },
      ],
      { duration: 1100, easing: "ease-out" },
    ).onfinish = () => heart.remove();
  }

  button.addEventListener("click", () => {
    timers.forEach(clearTimeout);
    like();
  });
  return {
    node,
    play() {
      if (count || !canMove()) return;
      timers.forEach(clearTimeout);
      timers = [900, 1300, 1700].map((ms) => setTimeout(like, ms));
    },
  };
}

/* Beaver Siege: una partida grabada del juego real */

function game() {
  const node = scene(
    "game",
    `<video src="img/beaver-siege.mp4" poster="img/beaver-siege.jpg" width="720" height="450" muted loop playsinline preload="none" aria-label="Partida de Beaver Siege: el arquero derriba a los castores que se acercan"></video>
    <div class="controls"><a class="cta" href="https://pabloromancalero.itch.io/beaver-siege">Jugar</a><p class="small">Con ordenador y teclado.</p><button type="button" class="toggle">Ver partida</button></div>`,
  );
  const video = node.querySelector("video");
  const button = node.querySelector(".toggle");
  video.muted = true;
  video.addEventListener("play", () => (button.textContent = "Pausar"));
  video.addEventListener("pause", () => (button.textContent = "Ver partida"));
  // El navegador puede negarse a reproducir (ahorro de batería): queda la portada.
  const play = () => video.play().catch(() => {});
  button.addEventListener("click", () => (video.paused ? play() : video.pause()));
  return { node, play: () => canMove() && play() };
}

export const SCENES = { "sobre-mi": stack, odoo: flow, trueq: swipe, chicverse: likes, "beaver-siege": game };
