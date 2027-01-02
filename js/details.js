import { bindCameraHud, bindParametersPanel } from './controls.js';
import { DEFAULT_VERTEX_SRC } from './lighting.js';
import { SHADERS } from './shaders.js';
import { createShaderViewport } from './webglRenderer.js';

function getInitialShaderIndex() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = parseInt(params.get('shader') || '', 10);
    if (!Number.isNaN(q) && q >= 0 && q < SHADERS.length) return q;
  } catch {
    // Ignore malformed query
  }
  return 0;
}

let shaderIndex = getInitialShaderIndex();
let codeTab = 'fragment';

const canvas = document.getElementById('shader-canvas');
const fallbackEl = document.getElementById('webgl-fallback');
const backGalleryLink = document.getElementById('back-gallery-link');
const studyKicker = document.getElementById('study-kicker');
const detailTitle = document.getElementById('detail-title');
const detailSummary = document.getElementById('detail-summary');
const prevStudyBtn = document.getElementById('prev-study-btn');
const nextStudyBtn = document.getElementById('next-study-btn');
const compareStudyLink = document.getElementById('compare-study-link');
const placardTitle = document.getElementById('placard-title');
const placardDesc = document.getElementById('placard-desc');
const detailMathNotes = document.getElementById('detail-math-notes');
const detailStage = document.getElementById('detail-stage');
const detailComplexity = document.getElementById('detail-complexity');
const tabFragmentBtn = document.getElementById('tab-fragment-btn');
const tabVertexBtn = document.getElementById('tab-vertex-btn');
const copyGlslBtn = document.getElementById('copy-glsl-btn');
const copyGlslIcon = document.getElementById('copy-glsl-icon');
const copyGlslLabel = document.getElementById('copy-glsl-label');
const glslCodeOutput = document.getElementById('glsl-code-output');

let hudControls = null;
const viewport = createShaderViewport({
  canvas,
  fallbackEl,
  slotAIndex: shaderIndex,
  compareMode: false,
  onZoomChange: (z) => hudControls?.updateZoomUI(z),
  onFpsUpdate: (fps) => hudControls?.updateFpsUI(fps),
});

hudControls = bindCameraHud(viewport);
const parameterControls = bindParametersPanel(viewport);

function getActiveSource() {
  const shader = SHADERS[shaderIndex] || SHADERS[0];
  return codeTab === 'fragment' ? shader.fragment : shader.vertex || DEFAULT_VERTEX_SRC;
}

function syncUI() {
  const shader = SHADERS[shaderIndex] || SHADERS[0];
  const compareTarget = shader.id === 2 ? 1 : 2;
  parameterControls?.setToonControlsVisible(shader.id === 3);
  parameterControls?.setOutlineControlsVisible(shader.id === 4);
  parameterControls?.setRimControlsVisible(shader.id === 9);
  parameterControls?.setXrayControlsVisible(shader.id === 7);

  document.title = `${shader.title} — Shader Art Gallery`;
  if (backGalleryLink) backGalleryLink.href = `../index.html?shader=${shader.id}`;
  if (studyKicker) studyKicker.textContent = `Study ${String(shader.id + 1).padStart(2, '0')} · ${shader.category}`;
  if (detailTitle) detailTitle.textContent = shader.title;
  if (detailSummary) detailSummary.textContent = shader.summary;
  if (compareStudyLink) compareStudyLink.href = `./compare.html?shaderA=${shader.id}&shaderB=${compareTarget}`;

  if (placardTitle) placardTitle.textContent = shader.title;
  if (placardDesc) placardDesc.textContent = shader.desc;
  if (detailMathNotes) detailMathNotes.textContent = shader.mathNotes;
  if (detailStage) detailStage.textContent = shader.pipelineStage;
  if (detailComplexity) detailComplexity.textContent = shader.complexity;

  tabFragmentBtn?.setAttribute('aria-pressed', codeTab === 'fragment' ? 'true' : 'false');
  tabFragmentBtn?.classList.toggle('is-active', codeTab === 'fragment');
  tabVertexBtn?.setAttribute('aria-pressed', codeTab === 'vertex' ? 'true' : 'false');
  tabVertexBtn?.classList.toggle('is-active', codeTab === 'vertex');

  if (glslCodeOutput) glslCodeOutput.textContent = getActiveSource();

  try {
    const url = new URL(window.location.href);
    url.searchParams.set('shader', String(shader.id));
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history restrictions
  }
}

prevStudyBtn?.addEventListener('click', () => {
  shaderIndex = (shaderIndex - 1 + SHADERS.length) % SHADERS.length;
  viewport.setSlotA(shaderIndex);
  syncUI();
});

nextStudyBtn?.addEventListener('click', () => {
  shaderIndex = (shaderIndex + 1) % SHADERS.length;
  viewport.setSlotA(shaderIndex);
  syncUI();
});

tabFragmentBtn?.addEventListener('click', () => {
  codeTab = 'fragment';
  syncUI();
});

tabVertexBtn?.addEventListener('click', () => {
  codeTab = 'vertex';
  syncUI();
});

let copyTimer = null;
copyGlslBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(getActiveSource());
    if (copyGlslIcon) copyGlslIcon.textContent = 'check';
    if (copyGlslLabel) copyGlslLabel.textContent = 'Copied GLSL';
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      if (copyGlslIcon) copyGlslIcon.textContent = 'content_copy';
      if (copyGlslLabel) copyGlslLabel.textContent = 'Copy GLSL';
    }, 1800);
  } catch {
    // Ignore clipboard error
  }
});

syncUI();
