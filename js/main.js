import { bindCameraHud, bindParametersPanel } from './controls.js';
import { SHADERS } from './shaders.js';
import { createShaderViewport } from './webglRenderer.js';

function getInitialShaderIndex() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = parseInt(params.get('shader') || '', 10);
    if (!Number.isNaN(q) && q >= 0 && q < SHADERS.length) return q;
  } catch {
    // Ignore malformed search query
  }
  return 0;
}

const canvas = document.getElementById('shader-canvas');
const fallbackEl = document.getElementById('webgl-fallback');
const modeSingleBtn = document.getElementById('mode-single-btn');
const modeCompareBtn = document.getElementById('mode-compare-btn');
const compareViewLink = document.getElementById('compare-view-link');
const compareDivider = document.getElementById('compare-divider');
const compareHud = document.getElementById('compare-hud');
const comparePlacardB = document.getElementById('compare-placard-b');
const slotABtn = document.getElementById('slot-a-btn');
const slotBBtn = document.getElementById('slot-b-btn');
const slotAName = document.getElementById('slot-a-name');
const slotBName = document.getElementById('slot-b-name');
const activeTitle = document.getElementById('active-shader-title');
const activeDesc = document.getElementById('active-shader-desc');
const detailsLink = document.getElementById('shader-details-link');
const slotBTitle = document.getElementById('slot-b-title');
const slotBDesc = document.getElementById('slot-b-desc');
const slotBDetailsLink = document.getElementById('slot-b-details-link');
const shaderDock = document.getElementById('shader-dock');
const studiesCount = document.getElementById('studies-count');

let slotAIndex = getInitialShaderIndex();
let slotBIndex = slotAIndex === 2 ? 1 : 2;
let compareMode = false;
let activeSlot = 'A';

let hudControls = null;
const viewport = createShaderViewport({
  canvas,
  fallbackEl,
  slotAIndex,
  slotBIndex,
  compareMode: false,
  onZoomChange: (z) => hudControls?.updateZoomUI(z),
  onFpsUpdate: (fps) => hudControls?.updateFpsUI(fps),
});

hudControls = bindCameraHud(viewport);
const parameterControls = bindParametersPanel(viewport);

if (studiesCount) {
  studiesCount.textContent = `${SHADERS.length} STUDIES`;
}

// Render shader cards cleanly into the bottom dock
const shaderCards = SHADERS.map((shader, idx) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'shader-card';
  card.setAttribute('aria-pressed', 'false');

  const header = document.createElement('header');
  header.className = 'shader-card-header';

  const title = document.createElement('h3');
  title.className = 'shader-card-title text-label-lg';
  title.textContent = shader.title;

  const badge = document.createElement('span');
  badge.className = 'shader-badge text-mono-sm';
  badge.textContent = 'GLSL';

  header.appendChild(title);
  header.appendChild(badge);

  const desc = document.createElement('p');
  desc.className = 'shader-card-desc text-body-sm';
  desc.textContent = shader.shortDesc;

  card.appendChild(header);
  card.appendChild(desc);

  card.addEventListener('click', () => {
    if (compareMode && activeSlot === 'B') {
      slotBIndex = idx;
      viewport.setSlotB(slotBIndex);
    } else {
      slotAIndex = idx;
      viewport.setSlotA(slotAIndex);
    }
    syncUI();
  });

  shaderDock?.appendChild(card);
  return { card, badge };
});

function syncUI() {
  const itemA = SHADERS[slotAIndex];
  const itemB = SHADERS[slotBIndex];
  const showToonControls = compareMode
    ? itemA.id === 3 || itemB.id === 3
    : itemA.id === 3;
  parameterControls?.setToonControlsVisible(showToonControls);
  const showOutlineControls = compareMode
    ? itemA.id === 4 || itemB.id === 4
    : itemA.id === 4;
  parameterControls?.setOutlineControlsVisible(showOutlineControls);
  parameterControls?.setRimControlsVisible(itemA.id === 9 || (compareMode && itemB.id === 9));
  parameterControls?.setXrayControlsVisible(itemA.id === 7 || (compareMode && itemB.id === 7));

  if (activeTitle) activeTitle.textContent = itemA.title;
  if (activeDesc) activeDesc.textContent = compareMode ? `${itemA.title} · Slot A` : itemA.desc;
  if (detailsLink) detailsLink.href = `./page/details.html?shader=${slotAIndex}`;
  if (compareViewLink) compareViewLink.href = `./page/compare.html?shaderA=${slotAIndex}&shaderB=${slotBIndex}`;

  if (slotAName) slotAName.textContent = itemA.title;
  if (slotBName) slotBName.textContent = itemB.title;
  if (slotBTitle) slotBTitle.textContent = itemB.title;
  if (slotBDesc) slotBDesc.textContent = `${itemB.title} · Slot B`;
  if (slotBDetailsLink) slotBDetailsLink.href = `./page/details.html?shader=${slotBIndex}`;

  compareDivider?.classList.toggle('hidden', !compareMode);
  compareHud?.classList.toggle('hidden', !compareMode);
  comparePlacardB?.classList.toggle('hidden', !compareMode);

  modeSingleBtn?.setAttribute('aria-pressed', compareMode ? 'false' : 'true');
  modeSingleBtn?.classList.toggle('is-active', !compareMode);
  modeCompareBtn?.setAttribute('aria-pressed', compareMode ? 'true' : 'false');
  modeCompareBtn?.classList.toggle('is-active', compareMode);

  slotABtn?.setAttribute('aria-pressed', activeSlot === 'A' ? 'true' : 'false');
  slotABtn?.classList.toggle('is-active', activeSlot === 'A');
  slotBBtn?.setAttribute('aria-pressed', activeSlot === 'B' ? 'true' : 'false');
  slotBBtn?.classList.toggle('is-active', activeSlot === 'B');

  shaderCards.forEach(({ card, badge }, i) => {
    const isA = i === slotAIndex;
    const isB = compareMode && i === slotBIndex;
    const isSelected = isA || isB;
    card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    card.classList.toggle('is-selected', isSelected);

    if (isSelected) {
      if (compareMode) {
        badge.textContent = isA && isB ? 'A + B' : isA ? 'SLOT A' : 'SLOT B';
      } else {
        badge.textContent = 'ACTIVE';
      }
    } else {
      badge.textContent = 'GLSL';
    }
  });
}

modeSingleBtn?.addEventListener('click', () => {
  compareMode = false;
  activeSlot = 'A';
  viewport.setCompareMode(false);
  syncUI();
});

modeCompareBtn?.addEventListener('click', () => {
  compareMode = true;
  viewport.setCompareMode(true);
  syncUI();
});

slotABtn?.addEventListener('click', () => {
  activeSlot = 'A';
  syncUI();
});

slotBBtn?.addEventListener('click', () => {
  activeSlot = 'B';
  syncUI();
});

syncUI();
