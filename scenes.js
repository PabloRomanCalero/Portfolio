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

/* Beaver Siege: un minijuego. Dibujos propios, no los del juego. */

const SPRITES = {
  archer: ["..gggg..", ".gggggg.", ".gssssg.", ".gsksk..", "..ssss.b", ".ggggg.b", ".gggggsb", "..g..g.b"],
  enemy: [".r....r.", ".rrrrrr.", "rrwrrwrr", "rrrrrrrr", ".rkkkkr.", "..rrrr..", ".rr..rr."],
  heart: [".hh.hh.", "hhhhhhh", "hhhhhhh", ".hhhhh.", "..hhh..", "...h..."],
};
const INK = { g: "#7ad08f", s: "#f0c9a0", k: "#1a1410", b: "#c98d4f", r: "#c65b6b", w: "#fff4e0", h: "#ff6b7a" };
const WAYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

function game() {
  const W = 160;
  const H = 88;
  const SECONDS = 30;
  const node = scene(
    "game",
    `<canvas width="${W}" height="${H}" tabindex="0" role="img" aria-label="Minijuego: dispara a los enemigos con las flechas del teclado o tocando hacia donde quieras disparar"></canvas>
    <div class="controls"><button type="button" class="start">Probar demo</button><p class="small" aria-live="polite">Resiste ${SECONDS} segundos.</p></div>`,
  );
  const canvas = node.querySelector("canvas");
  const button = node.querySelector(".start");
  const message = node.querySelector("p");
  const pen = canvas.getContext("2d");
  let state;
  let frame = 0;

  function reset(mode) {
    state = { mode, time: 0, next: 0.4, lives: 3, kills: 0, cooldown: 0, hurt: 0, enemies: [], arrows: [], bits: [] };
  }

  function sprite(name, x, y) {
    SPRITES[name].forEach((row, dy) =>
      [...row].forEach((ink, dx) => {
        if (ink === ".") return;
        pen.fillStyle = INK[ink];
        pen.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
      }),
    );
  }

  function draw() {
    pen.fillStyle = "#1d3a2a";
    pen.fillRect(0, 0, W, H);
    pen.fillStyle = "#274b36";
    for (let i = 0; i < 46; i += 1) pen.fillRect((i * 67) % W, (i * 41) % H, 2, 1);
    for (const { x, y } of state.enemies) sprite("enemy", x - 4, y - 4 + (Math.floor(state.time * 6) % 2));
    pen.fillStyle = "#f3e2b8";
    for (const { x, y, dx } of state.arrows) pen.fillRect(Math.round(x) - (dx ? 3 : 0), Math.round(y) - (dx ? 0 : 3), dx ? 6 : 1, dx ? 1 : 6);
    for (const bit of state.bits) {
      pen.fillStyle = INK.r;
      pen.fillRect(Math.round(bit.x), Math.round(bit.y), 2, 2);
    }
    if (state.hurt <= 0 || Math.floor(state.hurt * 5) % 2 === 0) sprite("archer", W / 2 - 4, H / 2 - 4);
    for (let i = 0; i < state.lives; i += 1) sprite("heart", 4 + i * 9, 4);
    if (state.mode === "play") {
      pen.fillStyle = "#f3e2b8";
      pen.fillRect(W - 44, 6, 40 * (1 - state.time / SECONDS), 2);
    }
  }

  function shoot([dx, dy]) {
    if (state.cooldown > 0) return;
    state.cooldown = 0.22;
    state.arrows.push({ x: W / 2, y: H / 2, dx, dy });
  }

  function update(dt) {
    const s = state;
    s.time += dt;
    s.cooldown -= dt;
    s.hurt -= dt;
    s.next -= dt;
    if (s.next <= 0) {
      const [dx, dy] = Object.values(WAYS)[Math.floor(Math.random() * 4)];
      s.enemies.push({ x: W / 2 + dx * (W / 2 + 5), y: H / 2 + dy * (H / 2 + 5), dx: -dx, dy: -dy, speed: dy ? 14 : 24 });
      s.next = Math.max(1.3 - s.time * 0.026, 0.55);
    }
    for (const enemy of s.enemies) {
      const pace = enemy.speed * (1 + s.time / 45) * dt;
      enemy.x += enemy.dx * pace;
      enemy.y += enemy.dy * pace;
      if (Math.hypot(enemy.x - W / 2, enemy.y - H / 2) < 7) {
        enemy.gone = true;
        s.lives -= 1;
        s.hurt = 1;
      }
    }
    for (const arrow of s.arrows) {
      arrow.x += arrow.dx * 170 * dt;
      arrow.y += arrow.dy * 170 * dt;
      if (arrow.x < 0 || arrow.x > W || arrow.y < 0 || arrow.y > H) arrow.gone = true;
      const hit = s.enemies.find((enemy) => !enemy.gone && Math.hypot(enemy.x - arrow.x, enemy.y - arrow.y) < 6);
      if (!hit || arrow.gone) continue;
      hit.gone = arrow.gone = true;
      s.kills += 1;
      for (let i = 0; i < 7; i += 1) {
        s.bits.push({ x: hit.x, y: hit.y, vx: Math.random() * 60 - 30, vy: Math.random() * 60 - 30, life: 0.4 });
      }
    }
    for (const bit of s.bits) {
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.life -= dt;
      bit.gone = bit.life <= 0;
    }
    for (const list of ["enemies", "arrows", "bits"]) s[list] = s[list].filter((item) => !item.gone);
    // En la demostración, el arquero apunta solo.
    if (s.mode === "demo") {
      const near = s.enemies.find((enemy) => Math.hypot(enemy.x - W / 2, enemy.y - H / 2) < 34);
      if (near && !s.arrows.length) shoot([-near.dx, -near.dy]);
    }
  }

  function stop(text) {
    cancelAnimationFrame(frame);
    const played = state.mode === "play";
    state.mode = "off";
    if (!played) return;
    message.textContent = text;
    button.textContent = "Repetir demo";
  }

  function run(mode) {
    cancelAnimationFrame(frame);
    reset(mode);
    let last = performance.now();
    const loop = (now) => {
      // Al cambiar de espacio o de panel, la partida se acaba.
      if (!canvas.isConnected || canvas.offsetParent === null) return stop("Partida interrumpida.");
      update(Math.min(Math.max(now - last, 0) / 1000, 0.05));
      last = now;
      if (state.lives <= 0) stop(`Has caído. Enemigos derrotados: ${state.kills}.`);
      else if (mode === "play" && state.time >= SECONDS) stop(`¡Has resistido! Enemigos derrotados: ${state.kills}.`);
      else if (mode === "demo" && state.time >= 4.8) stop();
      draw();
      if (state.mode !== "off") frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
  }

  button.addEventListener("click", () => {
    message.textContent = "Dispara con las flechas o tocando hacia donde vienen.";
    button.textContent = "Reiniciar";
    canvas.focus({ preventScroll: true });
    run("play");
  });
  canvas.addEventListener("keydown", (event) => {
    if (state.mode !== "play" || !WAYS[event.key]) return;
    event.preventDefault();
    shoot(WAYS[event.key]);
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (state.mode !== "play") return;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    shoot(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y) || 1]);
  });

  reset("off");
  state.enemies = [{ x: 24, y: H / 2 }, { x: 132, y: H / 2 }, { x: W / 2, y: 16 }];
  draw();
  return { node, play: () => canMove() && run("demo") };
}

export const SCENES = { "sobre-mi": stack, odoo: flow, trueq: swipe, chicverse: likes, "beaver-siege": game };
