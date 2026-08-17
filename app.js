const palette = {
  standard: {
    bg: "#080507",
    panel: "#181016",
    red: "#9d111b",
    redDeep: "#42060b",
    gold: "#c8a24a",
    bone: "#ead9b6",
    mute: "#806858"
  },
  amoled: {
    bg: "#000000",
    panel: "#050304",
    red: "#5b0710",
    redDeep: "#190206",
    gold: "#b89340",
    bone: "#e7d3aa",
    mute: "#665243"
  },
  gold: {
    bg: "#090604",
    panel: "#1f1710",
    red: "#7f0e17",
    redDeep: "#32070a",
    gold: "#dfbd67",
    bone: "#fff0c9",
    mute: "#92734d"
  }
};

const groups = {
  wallpapers: [
    ["Reliquary Home", "wallpaper", "home"],
    ["Chapel Lock", "wallpaper", "lock"],
    ["Winged Drop", "wallpaper", "wings"],
    ["AMOLED Halo", "wallpaper", "halo"],
    ["Chalice Night", "wallpaper", "chalice"]
  ],
  icons: [
    ["Phone", "icon", "phone"], ["Messages", "icon", "message"], ["Camera", "icon", "camera"], ["Gallery", "icon", "gallery"],
    ["Browser", "icon", "browser"], ["Gmail", "icon", "mail"], ["Maps", "icon", "map"], ["YouTube", "icon", "play"],
    ["Music", "icon", "music"], ["Settings", "icon", "gear"], ["Calendar", "icon", "calendar"], ["Clock", "icon", "clock"],
    ["Files", "icon", "file"], ["Store", "icon", "store"], ["Social", "icon", "person"], ["Security", "icon", "shield"]
  ],
  folders: [
    ["Command", "folder", "star"], ["Media", "folder", "play"], ["Comms", "folder", "message"],
    ["Tools", "folder", "gear"], ["Archive", "folder", "file"], ["AMOLED", "folder", "drop"]
  ],
  widgets: [
    ["Reliquary Panel", "widget", "wide"], ["Chapel Panel", "widget", "arches"],
    ["AMOLED Panel", "widget", "minimal"], ["Gold Trim Panel", "widget", "trim"]
  ]
};

const state = {
  group: "wallpapers",
  selected: 0,
  variant: "standard",
  intensity: 4
};

const phoneCanvas = document.querySelector("#phoneCanvas");
const assetGrid = document.querySelector("#assetGrid");
const setupGuide = document.querySelector("#setupGuide");
const panelKicker = document.querySelector("#panelKicker");
const panelTitle = document.querySelector("#panelTitle");
const assetCount = document.querySelector("#assetCount");

document.querySelector("#variantSelect").addEventListener("change", (event) => {
  state.variant = event.target.value;
  renderAll();
});

document.querySelector("#intensityRange").addEventListener("input", (event) => {
  state.intensity = Number(event.target.value);
  renderAll();
});

document.querySelectorAll(".segmented button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segmented button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.group = button.dataset.panel;
    state.selected = 0;
    renderAll();
  });
});

document.querySelector("#downloadSelected").addEventListener("click", () => {
  if (state.group === "guide") return;
  downloadAsset(groups[state.group][state.selected], state.selected);
});

document.querySelector("#downloadVisible").addEventListener("click", () => {
  if (state.group === "guide") return;
  groups[state.group].forEach((asset, index) => {
    window.setTimeout(() => downloadAsset(asset, index), index * 160);
  });
});

function renderAll() {
  renderPhone();
  renderPanel();
}

function renderPanel() {
  const isGuide = state.group === "guide";
  assetGrid.classList.toggle("hidden", isGuide);
  setupGuide.classList.toggle("hidden", !isGuide);

  const titles = {
    wallpapers: ["Wallpapers", "Home and lockscreen gallery"],
    icons: ["Icons", "Common app icon set"],
    folders: ["Folders", "Launcher folder icons"],
    widgets: ["Widgets", "Widget background panels"],
    guide: ["Setup", "Apply and export guide"]
  };

  panelKicker.textContent = titles[state.group][0];
  panelTitle.textContent = titles[state.group][1];
  assetCount.textContent = isGuide ? "Manual setup" : `${groups[state.group].length} assets`;
  assetGrid.innerHTML = "";

  if (isGuide) return;

  groups[state.group].forEach((asset, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `assetCard ${index === state.selected ? "selected" : ""}`;
    card.addEventListener("click", () => {
      state.selected = index;
      renderAll();
    });

    const preview = document.createElement("canvas");
    preview.width = asset[1] === "wallpaper" ? 360 : 256;
    preview.height = asset[1] === "wallpaper" ? 640 : asset[1] === "widget" ? 132 : 256;
    renderAsset(preview, asset, index);

    const meta = document.createElement("div");
    meta.className = "assetMeta";
    meta.innerHTML = `<strong>${asset[0]}</strong><span>${asset[1]} PNG</span>`;

    card.append(preview, meta);
    assetGrid.append(card);
  });
}

function renderPhone() {
  const ctx = phoneCanvas.getContext("2d");
  const c = palette[state.variant];
  renderWallpaper(ctx, phoneCanvas.width, phoneCanvas.height, groups.wallpapers[Math.min(state.selected, groups.wallpapers.length - 1)]?.[2] || "home", c);

  ctx.fillStyle = "rgba(0,0,0,.34)";
  roundRect(ctx, 28, 96, 376, 86, 18, true);
  ctx.fillStyle = c.bone;
  ctx.font = "700 22px system-ui";
  ctx.fillText("Crimson Reliquary", 52, 134);
  ctx.fillStyle = c.gold;
  ctx.font = "600 13px system-ui";
  ctx.fillText("Gothic sci-fi mobile theme", 52, 158);

  const apps = groups.icons.slice(0, 12);
  apps.forEach((asset, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 48 + col * 88;
    const y = 260 + row * 104;
    drawIcon(ctx, x, y, 54, asset[2], c);
    ctx.fillStyle = c.bone;
    ctx.font = "10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(asset[0], x + 27, y + 72, 76);
    ctx.textAlign = "start";
  });

  drawWidget(ctx, 42, 650, 348, 116, "wide", c);
  ctx.fillStyle = c.bone;
  ctx.font = "800 28px system-ui";
  ctx.fillText("22:40", 68, 704);
  ctx.fillStyle = c.gold;
  ctx.font = "600 12px system-ui";
  ctx.fillText("Reliquary panel", 70, 730);
}

function renderAsset(canvas, asset, index) {
  const ctx = canvas.getContext("2d");
  const c = palette[state.variant];
  const [, type, motif] = asset;
  if (type === "wallpaper") renderWallpaper(ctx, canvas.width, canvas.height, motif, c);
  if (type === "icon") drawIcon(ctx, 24, 24, canvas.width - 48, motif, c);
  if (type === "folder") drawFolder(ctx, 22, 46, canvas.width - 44, canvas.height - 74, motif, c);
  if (type === "widget") drawWidget(ctx, 14, 18, canvas.width - 28, canvas.height - 36, motif, c);
}

function renderWallpaper(ctx, w, h, motif, c) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, alpha(c.red, 0.38));
  g.addColorStop(0.46, alpha(c.bg, 0.05));
  g.addColorStop(1, alpha(c.gold, 0.16));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = alpha(c.panel, 0.86);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.lineTo(w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < state.intensity + 2; i++) {
    const x = (w / (state.intensity + 3)) * (i + 1);
    drawArch(ctx, x, h * 0.76, w * 0.16, h * 0.32, c, i % 2 === 0);
  }

  drawWingedDrop(ctx, w / 2, h * 0.39, Math.min(w, h) * 0.46, c);
  if (motif === "lock" || motif === "halo") drawHalo(ctx, w / 2, h * 0.31, Math.min(w, h) * 0.28, c);
  if (motif === "chalice") drawChalice(ctx, w / 2, h * 0.52, Math.min(w, h) * 0.18, c);

  ctx.strokeStyle = alpha(c.gold, 0.5);
  ctx.lineWidth = Math.max(2, w * 0.006);
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.66);
  ctx.lineTo(w * 0.84, h * 0.66);
  ctx.moveTo(w * 0.2, h * 0.7);
  ctx.lineTo(w * 0.8, h * 0.7);
  ctx.stroke();
}

function drawIcon(ctx, x, y, size, motif, c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = c.redDeep;
  roundRect(ctx, 0, 0, size, size, size * 0.16, true);
  ctx.fillStyle = c.red;
  polygon(ctx, size / 2, size / 2, size * 0.45, 8);
  ctx.fillStyle = c.bg;
  polygon(ctx, size / 2, size / 2, size * 0.32, 8);
  ctx.strokeStyle = c.gold;
  ctx.lineWidth = Math.max(2, size * 0.035);
  polygon(ctx, size / 2, size / 2, size * 0.4, 8, true);
  drawSymbol(ctx, motif, size, c);
  ctx.restore();
}

function drawFolder(ctx, x, y, w, h, motif, c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = c.redDeep;
  roundRect(ctx, 0, h * 0.1, w, h * 0.82, 8, true);
  ctx.fillStyle = c.red;
  roundRect(ctx, 0, 0, w * 0.44, h * 0.28, 8, true);
  ctx.fillStyle = c.panel;
  roundRect(ctx, w * 0.08, h * 0.26, w * 0.84, h * 0.56, 8, true);
  drawSymbol(ctx, motif, Math.min(w, h), c, w / 2 - Math.min(w, h) / 2, h * 0.26);
  ctx.restore();
}

function drawWidget(ctx, x, y, w, h, motif, c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = motif === "minimal" ? "#000" : c.panel;
  roundRect(ctx, 0, 0, w, h, 8, true);
  ctx.strokeStyle = c.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 3, 3, w - 6, h - 6, 7, false);
  ctx.fillStyle = alpha(c.red, 0.42);
  ctx.fillRect(12, 12, w * 0.36, h - 24);
  drawWingedDrop(ctx, w * 0.77, h * 0.5, Math.min(w, h) * 0.72, c);
  ctx.restore();
}

function drawWingedDrop(ctx, cx, cy, size, c) {
  ctx.save();
  ctx.strokeStyle = alpha(c.gold, 0.9);
  ctx.lineWidth = Math.max(2, size * 0.025);
  ctx.fillStyle = alpha(c.red, 0.78);
  drawDrop(ctx, cx, cy + size * 0.05, size * 0.24, c);
  ctx.fillStyle = alpha(c.redDeep, 0.72);
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.12, cy);
  ctx.bezierCurveTo(cx - size * 0.46, cy + size * 0.03, cx - size * 0.55, cy + size * 0.15, cx - size * 0.7, cy + size * 0.08);
  ctx.lineTo(cx - size * 0.28, cy + size * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.12, cy);
  ctx.bezierCurveTo(cx + size * 0.46, cy + size * 0.03, cx + size * 0.55, cy + size * 0.15, cx + size * 0.7, cy + size * 0.08);
  ctx.lineTo(cx + size * 0.28, cy + size * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawDrop(ctx, cx, cy, r, c) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.45);
  ctx.bezierCurveTo(cx + r, cy - r * 0.2, cx + r * 0.88, cy + r * 1.1, cx, cy + r * 1.35);
  ctx.bezierCurveTo(cx - r * 0.88, cy + r * 1.1, cx - r, cy - r * 0.2, cx, cy - r * 1.45);
  ctx.fill();
  ctx.strokeStyle = c.gold;
  ctx.lineWidth = Math.max(2, r * 0.08);
  ctx.stroke();
}

function drawHalo(ctx, cx, cy, r, c) {
  ctx.strokeStyle = alpha(c.gold, 0.78);
  ctx.lineWidth = Math.max(3, r * 0.06);
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawChalice(ctx, cx, cy, s, c) {
  ctx.fillStyle = alpha(c.gold, 0.78);
  ctx.beginPath();
  ctx.moveTo(cx - s, cy - s);
  ctx.lineTo(cx + s, cy - s);
  ctx.bezierCurveTo(cx + s * 0.8, cy, cx + s * 0.45, cy + s * 0.5, cx, cy + s * 0.55);
  ctx.bezierCurveTo(cx - s * 0.45, cy + s * 0.5, cx - s * 0.8, cy, cx - s, cy - s);
  ctx.fill();
  ctx.fillRect(cx - s * 0.12, cy + s * 0.5, s * 0.24, s * 0.8);
  ctx.fillRect(cx - s * 0.6, cy + s * 1.22, s * 1.2, s * 0.18);
}

function drawArch(ctx, cx, base, w, h, c, gold) {
  ctx.strokeStyle = alpha(gold ? c.gold : c.red, 0.25);
  ctx.lineWidth = Math.max(1, w * 0.035);
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base);
  ctx.lineTo(cx - w / 2, base - h * 0.65);
  ctx.quadraticCurveTo(cx, base - h, cx + w / 2, base - h * 0.65);
  ctx.lineTo(cx + w / 2, base);
  ctx.stroke();
}

function drawSymbol(ctx, motif, size, c, ox = 0, oy = 0) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.strokeStyle = c.bone;
  ctx.fillStyle = c.bone;
  ctx.lineWidth = Math.max(3, size * 0.045);
  ctx.lineCap = "round";
  const m = size / 2;
  const s = size;

  if (["phone", "message", "mail", "file", "calendar"].includes(motif)) {
    roundRect(ctx, s * 0.28, s * 0.3, s * 0.44, s * 0.38, 5, false);
    if (motif === "phone") {
      ctx.beginPath(); ctx.moveTo(s * 0.43, s * 0.28); ctx.lineTo(s * 0.57, s * 0.72); ctx.stroke();
    }
    if (motif === "message" || motif === "mail") {
      ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.34); ctx.lineTo(m, s * 0.52); ctx.lineTo(s * 0.7, s * 0.34); ctx.stroke();
    }
    if (motif === "calendar") {
      ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.43); ctx.lineTo(s * 0.7, s * 0.43); ctx.stroke();
    }
  } else if (motif === "camera") {
    roundRect(ctx, s * 0.25, s * 0.33, s * 0.5, s * 0.34, 5, false);
    ctx.beginPath(); ctx.arc(m, m, s * 0.11, 0, Math.PI * 2); ctx.stroke();
  } else if (motif === "play") {
    ctx.beginPath(); ctx.moveTo(s * 0.4, s * 0.32); ctx.lineTo(s * 0.68, m); ctx.lineTo(s * 0.4, s * 0.68); ctx.closePath(); ctx.fill();
  } else if (motif === "gear") {
    polygon(ctx, m, m, s * 0.2, 8, true);
    ctx.beginPath(); ctx.arc(m, m, s * 0.08, 0, Math.PI * 2); ctx.stroke();
  } else if (motif === "map") {
    drawDrop(ctx, m, m, s * 0.16, c);
  } else if (motif === "music") {
    ctx.beginPath(); ctx.moveTo(s * 0.42, s * 0.66); ctx.lineTo(s * 0.42, s * 0.34); ctx.lineTo(s * 0.65, s * 0.28); ctx.lineTo(s * 0.65, s * 0.58); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.36, s * 0.67, s * 0.08, 0, Math.PI * 2); ctx.stroke();
  } else if (motif === "clock") {
    ctx.beginPath(); ctx.arc(m, m, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m, m); ctx.lineTo(m, s * 0.36); ctx.moveTo(m, m); ctx.lineTo(s * 0.62, s * 0.58); ctx.stroke();
  } else if (motif === "shield") {
    ctx.beginPath(); ctx.moveTo(m, s * 0.26); ctx.lineTo(s * 0.72, s * 0.36); ctx.lineTo(s * 0.66, s * 0.66); ctx.lineTo(m, s * 0.78); ctx.lineTo(s * 0.34, s * 0.66); ctx.lineTo(s * 0.28, s * 0.36); ctx.closePath(); ctx.stroke();
  } else if (motif === "person") {
    ctx.beginPath(); ctx.arc(m, s * 0.4, s * 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(m, s * 0.72, s * 0.2, Math.PI, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = c.red;
    drawDrop(ctx, m, m, s * 0.16, c);
  }
  ctx.restore();
}

function downloadAsset(asset, index) {
  const canvas = document.createElement("canvas");
  if (asset[1] === "wallpaper") {
    canvas.width = 1440;
    canvas.height = 3120;
  } else if (asset[1] === "widget") {
    canvas.width = 1280;
    canvas.height = 420;
  } else {
    canvas.width = 1024;
    canvas.height = 1024;
  }
  renderAsset(canvas, asset, index);
  const link = document.createElement("a");
  link.download = `crimson-reliquary-${state.variant}-${slug(asset[0])}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function polygon(ctx, cx, cy, r, sides, stroke = false) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / sides;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  stroke ? ctx.stroke() : ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  fill ? ctx.fill() : ctx.stroke();
}

function alpha(hex, a) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

renderAll();
