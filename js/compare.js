import { bindCameraHud, bindParametersPanel } from './controls.js';
import { SHADERS } from './shaders.js';
import { createShaderViewport } from './webglRenderer.js';

function getInitialSlots() {
  try {
    const params = new URLSearchParams(window.location.search);
    const a = parseInt(params.get('shaderA') || params.get('shader') || '', 10);
    const b = parseInt(params.get('shaderB') || '', 10);
    const slotA = !Number.isNaN(a) && a >= 0 && a < SHADERS.length ? a : 0;
    const slotB = !Number.isNaN(b) && b >= 0 && b < SHADERS.length ? b : slotA === 2 ? 1 : 2;
    return { slotA, slotB };
  } catch {
    return { slotA: 0, slotB: 2 };
  }
}

const initial = getInitialSlots();
let slotAIndex = initial.slotA;
let slotBIndex = initial.slotB;
let layoutMode = 'side-by-side';
let splitRatio = 0.5;

const canvas = document.getElementById('shader-canvas');
const fallbackEl = document.getElementById('webgl-fallback');
const layoutDualBtn = document.getElementById('layout-dual-btn');
const layoutWipeBtn = document.getElementById('layout-wipe-btn');
const swapSlotsBtn = document.getElementById('swap-slots-btn');
const selectA = document.getElementById('compare-select-a');
const selectB = document.getElementById('compare-select-b');
const divider = document.getElementById('compare-divider');
const splitWipeBar = document.getElementById('split-wipe-bar');
const splitWipeRange = document.getElementById('split-wipe-range');
const splitWipeLabel = document.getElementById('split-wipe-label');
const slotATitle = document.getElementById('slot-a-title');
const slotAStage = document.getElementById('slot-a-stage');
const slotADetailsLink = document.getElementById('slot-a-details-link');
const slotBTitle = document.getElementById('slot-b-title');
const slotBStage = document.getElementById('slot-b-stage');
const slotBDetailsLink = document.getElementById('slot-b-details-link');
const comparisonCards = document.getElementById('comparison-cards');

let hudControls = null;
const viewport = createShaderViewport({
  canvas,
  fallbackEl,
  slotAIndex,
  slotBIndex,
  compareMode: true,
  splitRatio: 0.5,
  onZoomChange: (z) => hudControls?.updateZoomUI(z),
  onFpsUpdate: (fps) => hudControls?.updateFpsUI(fps),
});

hudControls = bindCameraHud(viewport);
const parameterControls = bindParametersPanel(viewport);

function populateSelect(selectEl) {
  if (!selectEl) return;
  SHADERS.forEach((shader) => {
    const opt = document.createElement('option');
    opt.value = String(shader.id);
    opt.textContent = shader.title;
    selectEl.appendChild(opt);
  });
}

populateSelect(selectA);
populateSelect(selectB);

function renderComparisonCards() {
  if (!comparisonCards) return;
  comparisonCards.replaceChildren();

  const slots = [
    { label: 'Slot A', shader: SHADERS[slotAIndex] },
    { label: 'Slot B', shader: SHADERS[slotBIndex] },
  ];

  slots.forEach(({ label, shader }) => {
    const article = document.createElement('article');
    article.className = 'surface-card';

    const header = document.createElement('header');
    header.className = 'surface-card-header';

    const title = document.createElement('h3');
    title.className = 'text-headline-md';
    title.textContent = `${label}: ${shader.title}`;

    const category = document.createElement('span');
    category.className = 'text-mono-sm';
    category.style.color = 'var(--light-primary)';
    category.textContent = shader.category;

    header.appendChild(title);
    header.appendChild(category);

    const summary = document.createElement('p');
    summary.className = 'text-body-md placard-desc';
    summary.textContent = shader.summary;

    const dl = document.createElement('dl');
    dl.className = 'meta-grid';

    const stageWrap = document.createElement('div');
    const stageDt = document.createElement('dt');
    stageDt.className = 'text-label-sm placard-desc';
    stageDt.textContent = 'Pipeline Stage';
    const stageDd = document.createElement('dd');
    stageDd.className = 'text-mono-sm';
    stageDd.textContent = shader.pipelineStage;
    stageWrap.appendChild(stageDt);
    stageWrap.appendChild(stageDd);

    const compWrap = document.createElement('div');
    const compDt = document.createElement('dt');
    compDt.className = 'text-label-sm placard-desc';
    compDt.textContent = 'Complexity';
    const compDd = document.createElement('dd');
    compDd.className = 'text-mono-sm';
    compDd.textContent = shader.complexity;
    compWrap.appendChild(compDt);
    compWrap.appendChild(compDd);

    dl.appendChild(stageWrap);
    dl.appendChild(compWrap);

    article.appendChild(header);
    article.appendChild(summary);
    article.appendChild(dl);
    comparisonCards.appendChild(article);
  });
}

function syncUI() {
  const itemA = SHADERS[slotAIndex];
  const itemB = SHADERS[slotBIndex];
  parameterControls?.setToonControlsVisible(itemA.id === 3 || itemB.id === 3);
  parameterControls?.setOutlineControlsVisible(itemA.id === 4 || itemB.id === 4);
  parameterControls?.setRimControlsVisible(itemA.id === 9 || itemB.id === 9);
  parameterControls?.setXrayControlsVisible(itemA.id === 7 || itemB.id === 7);

  if (selectA) selectA.value = String(slotAIndex);
  if (selectB) selectB.value = String(slotBIndex);

  if (slotATitle) slotATitle.textContent = itemA.title;
  if (slotAStage) slotAStage.textContent = `Slot A · ${itemA.pipelineStage}`;
  if (slotADetailsLink) slotADetailsLink.href = `./details.html?shader=${slotAIndex}`;

  if (slotBTitle) slotBTitle.textContent = itemB.title;
  if (slotBStage) slotBStage.textContent = `Slot B · ${itemB.pipelineStage}`;
  if (slotBDetailsLink) slotBDetailsLink.href = `./details.html?shader=${slotBIndex}`;

  const effectiveRatio = layoutMode === 'side-by-side' ? 0.5 : splitRatio;
  viewport.setSplitRatio(effectiveRatio);

  if (divider) divider.style.left = `${effectiveRatio * 100}%`;
  splitWipeBar?.classList.toggle('hidden', layoutMode !== 'split-wipe');
  if (splitWipeRange) splitWipeRange.value = String(splitRatio);
  if (splitWipeLabel) splitWipeLabel.textContent = `Wipe ${Math.round(splitRatio * 100)}%`;

  layoutDualBtn?.setAttribute('aria-pressed', layoutMode === 'side-by-side' ? 'true' : 'false');
  layoutDualBtn?.classList.toggle('is-active', layoutMode === 'side-by-side');
  layoutWipeBtn?.setAttribute('aria-pressed', layoutMode === 'split-wipe' ? 'true' : 'false');
  layoutWipeBtn?.classList.toggle('is-active', layoutMode === 'split-wipe');

  renderComparisonCards();
}

selectA?.addEventListener('change', () => {
  slotAIndex = Number(selectA.value);
  viewport.setSlotA(slotAIndex);
  syncUI();
});

selectB?.addEventListener('change', () => {
  slotBIndex = Number(selectB.value);
  viewport.setSlotB(slotBIndex);
  syncUI();
});

swapSlotsBtn?.addEventListener('click', () => {
  const tmp = slotAIndex;
  slotAIndex = slotBIndex;
  slotBIndex = tmp;
  viewport.setSlotA(slotAIndex);
  viewport.setSlotB(slotBIndex);
  syncUI();
});

layoutDualBtn?.addEventListener('click', () => {
  layoutMode = 'side-by-side';
  syncUI();
});

layoutWipeBtn?.addEventListener('click', () => {
  layoutMode = 'split-wipe';
  if (Math.abs(splitRatio - 0.5) < 0.01) {
    splitRatio = 0.48;
  }
  syncUI();
});

splitWipeRange?.addEventListener('input', () => {
  splitRatio = parseFloat(splitWipeRange.value);
  syncUI();
});

syncUI();
