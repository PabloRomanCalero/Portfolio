import { EMAIL, SPACES } from "./content.js?v=14";
import { SCENES, canMove } from "./scenes.js?v=10";

const $ = (id) => document.getElementById(id);
const ide = $("ide");
const conversations = new Map();
const openTabs = ["sobre-mi"];
let current = null;
let newTab = null;

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const normalize = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const findSpace = (id) => SPACES.find((space) => space.id === id);

/* Barra lateral y pestañas */

function avatar(space) {
  if (space.image) return element("img", { className: "avatar", src: space.image, alt: "", width: 36, height: 36 });
  const box = element("span", { className: "avatar" });
  box.setAttribute("aria-hidden", "true");
  if (space.heart) {
    box.classList.add("heart");
    box.innerHTML =
      '<svg viewBox="0 0 9 8" shape-rendering="crispEdges"><path d="M1 1h3v1h1V1h3v3H7v1H6v1H5v1H4V6H3V5H2V4H1z"/></svg>';
  } else {
    box.textContent = space.badge;
  }
  return box;
}

function buildSidebar() {
  for (const group of new Set(SPACES.map((space) => space.group))) {
    const list = element("ul");
    for (const space of SPACES.filter((item) => item.group === group)) {
      const link = element(
        "a",
        { href: `#${space.id}` },
        avatar(space),
        element("span", {}, element("strong", { textContent: space.title }), element("small", { textContent: space.detail })),
      );
      link.dataset.space = space.id;
      list.append(element("li", {}, link));
    }
    $("spaces").append(element("h2", { textContent: group }), list);
  }
}

function renderTabs() {
  $("tabs").replaceChildren(
    ...openTabs.map((id) => {
      const space = findSpace(id);
      const link = element("a", { href: `#${id}`, textContent: space.title });
      const tab = element("div", { className: "tab" }, link);
      if (id === newTab) tab.classList.add("new");
      if (id === current.id) link.setAttribute("aria-current", "page");
      if (openTabs.length > 1) {
        const close = element("button", { type: "button", textContent: "×" });
        close.setAttribute("aria-label", `Cerrar ${space.title}`);
        close.addEventListener("click", () => closeTab(id));
        tab.append(close);
      }
      return tab;
    }),
  );
  newTab = null;
  const active = $("tabs").querySelector("[aria-current]").parentElement;
  $("tabs").scrollTo(active.offsetLeft - 48, 0);
}

function closeTab(id) {
  const index = openTabs.indexOf(id);
  openTabs.splice(index, 1);
  if (id === current.id) location.hash = openTabs[Math.max(index - 1, 0)];
  else renderTabs();
  $("tabs").querySelector("a").focus();
}

/* Conversación */

function conversation(space) {
  if (!conversations.has(space.id)) {
    const box = element("div", { className: "conversation" });
    box.setAttribute("role", "log");
    const intro = element("article", { className: "message", innerHTML: space.intro });
    const scene = SCENES[space.id]();
    intro.querySelector("h1").after(scene.node);
    box.append(intro);
    conversations.set(space.id, { box, scene, pending: [...space.questions] });
  }
  return conversations.get(space.id);
}

function renderChips() {
  $("chips").replaceChildren(
    ...conversation(current).pending.map((question) => {
      const chip = element("button", { type: "button", textContent: question.ask });
      chip.addEventListener("click", () => {
        reply(question.ask, question);
        ($("chips").querySelector("button") ?? $("messages")).focus({ preventScroll: true });
      });
      return chip;
    }),
  );
}

function reply(text, question) {
  const talk = conversation(current);
  const answer = question
    ? question.answer
    : `<p>Para eso no tengo respuesta preparada. Escríbeme a <a href="mailto:${EMAIL}">${EMAIL}</a> y te contesto yo.</p>`;
  const asked = element("p", { className: "asked", textContent: text });
  const message = element("article", { className: "message", innerHTML: answer });
  talk.box.append(asked);
  if (canMove()) {
    const dots = element("p", { className: "dots" }, element("i"), element("i"), element("i"));
    dots.setAttribute("aria-hidden", "true");
    talk.box.append(dots);
    setTimeout(() => {
      dots.replaceWith(message);
      if (asked.isConnected) asked.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 600);
  } else {
    talk.box.append(message);
  }
  talk.pending = talk.pending.filter((item) => item !== question);
  renderChips();
  asked.scrollIntoView({ block: "start" });
}

function matchQuestion(text) {
  const words = normalize(text).split(/[^a-z0-9]+/);
  const everywhere = [...current.questions, ...SPACES.flatMap((space) => space.questions)];
  let best = null;
  let bestScore = 0;
  for (const question of everywhere) {
    const score = question.words.filter((stem) => words.some((word) => word.startsWith(stem))).length;
    if (score > bestScore) [best, bestScore] = [question, score];
  }
  return best;
}

/* Código */

const KEYWORDS = {
  python: "True|False|None",
  dart: "final|int|for|return",
  php: "class|extends|protected|public|function|foreach|as",
  csharp: "public|class|float|int|void|foreach|in|new",
};

function tokenPattern(lang) {
  if (lang === "xml") {
    return /(?<comment><!--.*?-->)|(?<string>"[^"]*")|(?<keyword><[/?]?[\w]+|[/?]?>)|(?<name>[\w]+(?==))/g;
  }
  const comment = lang === "python" ? "#.*" : "\\/\\/.*";
  return new RegExp(
    `(?<comment>${comment})|(?<string>"[^"]*"|'[^']*')|(?<keyword>\\b(?:${KEYWORDS[lang]})\\b)|(?<number>\\b\\d+f?\\b)|(?<name>\\$?\\b\\w+(?=\\())`,
    "g",
  );
}

function highlight(line, pattern) {
  const row = element("span", { className: "line" });
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const type = Object.keys(match.groups).find((key) => match.groups[key] !== undefined);
    row.append(line.slice(last, match.index), element("span", { className: `t-${type}`, textContent: match[0] }));
    last = match.index + match[0].length;
  }
  row.append(`${line.slice(last)}\n`);
  return row;
}

function renderFile() {
  const { name, lang, link, source } = current.file;
  $("file-name").textContent = name;
  $("file-link").hidden = !link;
  if (link) $("file-link").href = link;
  $("file").replaceChildren(
    element("code", {}, ...source.split("\n").map((line, i) => {
      const row = highlight(line, tokenPattern(lang));
      row.style.setProperty("--i", i);
      return row;
    })),
  );
  $("file").scrollTo(0, 0);
}

// Como en un IDE: si intentas escribir, el aviso de solo lectura se sacude.
$("file").addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if ((event.key.length > 1 || event.key === " ") && !["Backspace", "Delete", "Enter"].includes(event.key)) return;
  const badge = $("readonly");
  badge.classList.remove("denied");
  void badge.offsetWidth;
  badge.classList.add("denied");
});

/* Terminal */

const fileNames = () => SPACES.map((space) => space.file.name);

const COMMANDS = {
  help: () => [
    ["open <espacio>", "abre un espacio, por ejemplo: open trueq"],
    ["ls", "lista los archivos"],
    ["cat <archivo>", "muestra un archivo"],
    ["whoami", "quién soy"],
    ["contact", "cómo escribirme"],
    ["odoo -i pablo", "instala el módulo"],
    ["theme", "cambia entre claro y oscuro"],
    ["clear", "vacía la terminal"],
  ],
  open: (target) => {
    const wanted = normalize(target).replace(/\s+/g, "-");
    const space = findSpace(wanted);
    if (!space) return [`Espacios: ${SPACES.map((item) => item.id).join(", ")}`];
    location.hash = space.id;
    return [`Abriendo ${space.title}…`];
  },
  ls: () => fileNames(),
  cat: (target) => {
    const space = SPACES.find(({ file }) => target && (file.name === target || file.name.endsWith(`/${target}`)));
    return space ? space.file.source.split("\n") : ["Indica un archivo de la lista:", ...fileNames()];
  },
  whoami: () => ["Pablo Román. Desarrollo en Odoo, móvil y web. Valencia, España."],
  contact: () => [EMAIL, "https://github.com/PabloRomanCalero"],
  odoo: () => [
    "Cargando pablo…",
    `Dependencias resueltas. ${SPACES.length} espacios cargados.`,
    "Módulo pablo instalado. Para ponerlo en producción: contact",
  ],
  theme: () => {
    toggleTheme();
    return ["Tema cambiado."];
  },
};
// Los nombres en español también funcionan.
const ALIASES = {
  ayuda: "help",
  abrir: "open",
  cd: "open",
  dir: "ls",
  quien: "whoami",
  contacto: "contact",
  tema: "theme",
  limpiar: "clear",
  cls: "clear",
  "odoo-bin": "odoo",
};

// Una línea de texto, o un par [comando, explicación] en dos columnas.
function print(line, className = "") {
  $("output").append(
    Array.isArray(line)
      ? element("div", { className: "pair" }, element("span", { textContent: line[0] }), " ", element("span", { textContent: line[1] }))
      : element("div", { textContent: line, className }),
  );
}

const history = [];
let historyIndex = 0;

// La primera vez que se ve la terminal, instala el módulo sola.
let boot = null;

function finishBoot() {
  if (!boot) return;
  clearInterval(boot.timer);
  boot.line.textContent = boot.command;
  boot.rest.forEach((line) => print(line));
  $("output").removeAttribute("aria-live");
  boot = null;
}

function startBoot() {
  if ($("output").childElementCount || $("screen").offsetParent === null) return;
  const hint = "Escribe help para ver los comandos.";
  if (!canMove()) {
    print(hint);
    return;
  }
  $("output").setAttribute("aria-live", "off");
  print("", "typed");
  const command = "~/pablo $ odoo -i pablo";
  boot = { command, line: $("output").lastChild, rest: [...COMMANDS.odoo(), hint] };
  let step = "~/pablo $ ".length;
  boot.timer = setInterval(() => {
    step += 1;
    boot.line.textContent = command.slice(0, step);
    if (step > command.length && (step - command.length) % 6 === 0) print(boot.rest.shift());
    if (!boot.rest.length) finishBoot();
  }, 70);
}

function run(input) {
  finishBoot();
  const [first, ...rest] = input.split(/\s+/);
  const name = ALIASES[normalize(first)] ?? normalize(first);
  history.push(input);
  historyIndex = history.length;
  if (name === "clear") {
    $("output").replaceChildren();
    return;
  }
  print(`~/pablo $ ${input}`, "typed");
  const command = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;
  const lines = command ? command(rest.join(" ")) : [`No conozco «${first}». Escribe help para ver los comandos.`];
  lines.forEach((line) => print(line));
  $("terminal-form").scrollIntoView({ block: "nearest" });
}

/* Paneles redimensionables. Los límites están en styles.css, con clamp(). */

const SPLITTERS = [
  { id: "split-sidebar", name: "--sidebar", panel: "sidebar", box: "ide", unit: "px" },
  { id: "split-chat", name: "--chat", panel: "panel-chat", box: "workspace", unit: "%" },
  { id: "split-terminal", name: "--terminal", panel: "terminal", box: "side", unit: "%", vertical: true },
];

function panelSize({ panel, box, vertical }) {
  const side = vertical ? "height" : "width";
  return { size: $(panel).getBoundingClientRect()[side], total: $(box).getBoundingClientRect()[side] };
}

function describeSplitters() {
  for (const splitter of SPLITTERS) {
    const { size, total } = panelSize(splitter);
    if (total) $(splitter.id).setAttribute("aria-valuenow", Math.round((size / total) * 100));
  }
}

function resizePanel(splitter, pixels) {
  const { total } = panelSize(splitter);
  const write = (value) =>
    ide.style.setProperty(splitter.name, splitter.unit === "%" ? `${(value / total) * 100}%` : `${value}px`);
  write(Math.min(Math.max(pixels, 0), total));
  // Se guarda el tamaño real, ya limitado por el CSS.
  write(panelSize(splitter).size);
  describeSplitters();
}

function savePanels() {
  try {
    localStorage.setItem("panels", JSON.stringify(SPLITTERS.map(({ name }) => ide.style.getPropertyValue(name))));
  } catch {
    // Sin almacenamiento, los tamaños solo duran esta visita.
  }
}

function resetPanels(splitters = SPLITTERS) {
  splitters.forEach(({ name }) => ide.style.removeProperty(name));
  describeSplitters();
  savePanels();
}

function setupSplitters() {
  try {
    const saved = JSON.parse(localStorage.getItem("panels")) ?? [];
    SPLITTERS.forEach(({ name, unit }, i) => {
      if (parseFloat(saved[i]) > 0) ide.style.setProperty(name, `${parseFloat(saved[i])}${unit}`);
    });
  } catch {
    // Si lo guardado no se puede leer, se usan los tamaños de siempre.
  }
  for (const splitter of SPLITTERS) {
    const handle = $(splitter.id);
    const stop = () => {
      if (!handle.classList.contains("dragging")) return;
      handle.classList.remove("dragging");
      savePanels();
    };
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("dragging");
    });
    handle.addEventListener("pointermove", (event) => {
      if (!handle.classList.contains("dragging")) return;
      const box = $(splitter.box).getBoundingClientRect();
      resizePanel(splitter, splitter.vertical ? box.bottom - event.clientY : event.clientX - box.left);
    });
    handle.addEventListener("lostpointercapture", stop);
    handle.addEventListener("dblclick", () => resetPanels([splitter]));
    handle.addEventListener("keydown", (event) => {
      const { size, total } = panelSize(splitter);
      const [less, more] = splitter.vertical ? ["ArrowDown", "ArrowUp"] : ["ArrowLeft", "ArrowRight"];
      const target = { [less]: size - 24, [more]: size + 24, Home: 0, End: total }[event.key];
      if (event.key === "Enter") resetPanels([splitter]);
      else if (target !== undefined) resizePanel(splitter, target);
      else return;
      event.preventDefault();
      savePanels();
    });
  }
  describeSplitters();
  window.addEventListener("resize", describeSplitters);
}

/* Tema, buscador y vistas en móvil */

function toggleTheme() {
  const root = document.documentElement;
  const change = () => {
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : !matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {
      // Sin almacenamiento, el tema solo dura esta visita.
    }
  };
  if (!document.startViewTransition || !canMove()) {
    change();
    return;
  }
  // El tema nuevo se abre en círculo desde el botón.
  const box = $("theme").getBoundingClientRect();
  const x = box.x + box.width / 2;
  const y = Math.min(box.y, innerHeight);
  document
    .startViewTransition(change)
    .ready.then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
}

const ACTIONS = [
  ...SPACES.map((space) => ({ label: space.title, detail: space.detail, run: () => (location.hash = space.id) })),
  { label: "Escribirme un correo", detail: EMAIL, run: () => (location.href = `mailto:${EMAIL}`) },
  { label: "Ver mi GitHub", detail: "PabloRomanCalero", run: () => (location.href = "https://github.com/PabloRomanCalero") },
  { label: "Cambiar tema", detail: "Claro u oscuro", run: toggleTheme },
  { label: "Restablecer paneles", detail: "Tamaño original", run: () => resetPanels() },
];

function renderPalette() {
  const query = normalize($("palette-input").value);
  const found = ACTIONS.filter((action) => normalize(`${action.label} ${action.detail}`).includes(query));
  $("palette-empty").hidden = found.length > 0;
  $("palette-list").replaceChildren(
    ...found.map((action) => {
      const button = element(
        "button",
        { type: "button" },
        element("span", { textContent: action.label }),
        element("small", { textContent: action.detail }),
      );
      button.addEventListener("click", () => {
        $("palette").close();
        action.run();
      });
      return element("li", {}, button);
    }),
  );
}

function openPalette() {
  if ($("palette").open) return;
  $("palette-input").value = "";
  renderPalette();
  $("palette").showModal();
}

function show(view) {
  ide.dataset.view = view;
  document.querySelectorAll("[data-show]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.show === view));
  });
  window.scrollTo(0, 0);
  startBoot();
}

function toggleMenu(open) {
  ide.classList.toggle("menu-open", open);
  $("menu").setAttribute("aria-expanded", String(open));
}

/* Navegación */

function navigate() {
  const next = findSpace(location.hash.slice(1)) ?? SPACES[0];
  toggleMenu(false);
  if (next === current) return;
  const first = current === null;
  current = next;
  if (!openTabs.includes(next.id)) {
    openTabs.push(next.id);
    if (!first) newTab = next.id;
  }
  document.title = next.id === "sobre-mi" ? "Pablo Román · Desarrollo en Odoo, móvil y web" : `${next.title} · Pablo Román`;
  document.querySelectorAll("[data-space]").forEach((link) => {
    if (link.dataset.space === next.id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderTabs();
  $("messages").replaceChildren(conversation(next).box);
  $("messages").scrollTo(0, 0);
  renderChips();
  renderFile();
  if (!first) show("chat");
  conversation(next).scene.play();
}

$("ask-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("ask").value.trim();
  if (!text) return;
  $("ask").value = "";
  reply(text, matchQuestion(text));
});

$("terminal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("command").value.trim();
  $("command").value = "";
  if (input) run(input);
});

$("screen").addEventListener("click", () => {
  if (getSelection().isCollapsed) $("command").focus({ preventScroll: true });
});

$("command").addEventListener("keydown", (event) => {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  event.preventDefault();
  historyIndex = Math.min(Math.max(historyIndex + (event.key === "ArrowUp" ? -1 : 1), 0), history.length);
  $("command").value = history[historyIndex] ?? "";
});

$("palette-input").addEventListener("input", renderPalette);
$("palette").addEventListener("keydown", (event) => {
  const buttons = [...$("palette-list").querySelectorAll("button")];
  const index = buttons.indexOf(document.activeElement);
  if (event.key === "Enter" && index === -1) {
    event.preventDefault();
    buttons[0]?.click();
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    buttons[Math.min(index + 1, buttons.length - 1)]?.focus();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    (index > 0 ? buttons[index - 1] : $("palette-input")).focus();
  }
});
$("palette").addEventListener("click", (event) => {
  if (event.target === $("palette")) $("palette").close();
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openPalette();
  } else if (event.key === "Escape" && ide.classList.contains("menu-open")) {
    toggleMenu(false);
    $("menu").focus();
  }
});

$("open-palette").addEventListener("click", openPalette);
$("theme").addEventListener("click", toggleTheme);
$("menu").addEventListener("click", () => toggleMenu(!ide.classList.contains("menu-open")));
document.querySelectorAll("[data-show]").forEach((button) => {
  button.addEventListener("click", () => show(button.dataset.show));
});
document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  $("panel-chat").focus();
});
window.addEventListener("hashchange", navigate);

buildSidebar();
ide.hidden = false;
setupSplitters();
show("chat");
navigate();
