import { DEFAULT_SHADER_PARAMS } from './lighting.js';
import { MAX_ZOOM, MIN_ZOOM } from './webglRenderer.js';

export function bindCameraHud(viewport) {
  const fpsReadout = document.getElementById('fps-readout');
  const zoomReadout = document.getElementById('zoom-readout');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const zoomResetBtn = document.getElementById('zoom-reset-btn');

  function updateZoomUI(zoom) {
    if (zoomReadout) zoomReadout.textContent = zoom.toFixed(2) + '×';
    if (zoomInBtn) zoomInBtn.disabled = zoom >= MAX_ZOOM;
    if (zoomOutBtn) zoomOutBtn.disabled = zoom <= MIN_ZOOM;
  }

  function updateFpsUI(fps) {
    if (fpsReadout) fpsReadout.textContent = fps + ' FPS';
  }

  zoomInBtn?.addEventListener('click', () => viewport.setZoom(viewport.getZoom() * 1.2));
  zoomOutBtn?.addEventListener('click', () => viewport.setZoom(viewport.getZoom() / 1.2));
  zoomResetBtn?.addEventListener('click', () => viewport.resetCamera());

  updateZoomUI(viewport.getZoom());

  return { updateZoomUI, updateFpsUI };
}

export function bindParametersPanel(viewport) {
  const paramSpeed = document.getElementById('param-speed');
  const paramSpeedVal = document.getElementById('param-speed-val');
  const paramScale = document.getElementById('param-scale');
  const paramScaleVal = document.getElementById('param-scale-val');
  const paramHue = document.getElementById('param-hue');
  const paramHueVal = document.getElementById('param-hue-val');
  const paramGloss = document.getElementById('param-gloss');
  const paramGlossVal = document.getElementById('param-gloss-val');
  const paramsResetBtn = document.getElementById('params-reset-btn');
  const orbitToggleBtn = document.getElementById('orbit-toggle-btn');
  const orbitToggleLabel = document.getElementById('orbit-toggle-label');

  const params = { ...DEFAULT_SHADER_PARAMS };
  let autoOrbit = true;

  function syncUI() {
    if (paramSpeed) paramSpeed.value = String(params.speed);
    if (paramSpeedVal) paramSpeedVal.textContent = params.speed.toFixed(2) + '×';
    if (paramScale) paramScale.value = String(params.scale);
    if (paramScaleVal) paramScaleVal.textContent = params.scale.toFixed(2) + '×';
    if (paramHue) paramHue.value = String(params.hueDeg);
    if (paramHueVal) paramHueVal.textContent = params.hueDeg + '°';
    if (paramGloss) paramGloss.value = String(params.gloss);
    if (paramGlossVal) paramGlossVal.textContent = Math.round(params.gloss * 100) + '%';
    viewport.setParams(params);
  }

  paramSpeed?.addEventListener('input', () => {
    params.speed = parseFloat(paramSpeed.value);
    syncUI();
  });

  paramScale?.addEventListener('input', () => {
    params.scale = parseFloat(paramScale.value);
    syncUI();
  });

  paramHue?.addEventListener('input', () => {
    params.hueDeg = parseInt(paramHue.value, 10);
    syncUI();
  });

  paramGloss?.addEventListener('input', () => {
    params.gloss = parseFloat(paramGloss.value);
    syncUI();
  });

  paramsResetBtn?.addEventListener('click', () => {
    Object.assign(params, DEFAULT_SHADER_PARAMS);
    syncUI();
  });

  orbitToggleBtn?.addEventListener('click', () => {
    autoOrbit = !autoOrbit;
    viewport.setAutoOrbit(autoOrbit);
    orbitToggleBtn.setAttribute('aria-checked', autoOrbit ? 'true' : 'false');
    if (orbitToggleLabel) orbitToggleLabel.textContent = autoOrbit ? 'ON' : 'OFF';
    orbitToggleBtn.classList.toggle('is-off', !autoOrbit);
  });

  const paramsDropdown = document.getElementById('params-dropdown');
  const paramsMenuBtn = document.getElementById('params-menu-btn');
  const paramsMenuPanel = document.getElementById('params-menu-panel');

  if (paramsDropdown && paramsMenuBtn && paramsMenuPanel) {
    const setOpen = (open) => {
      paramsMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      paramsMenuPanel.classList.toggle('hidden', !open);
    };

    paramsMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = paramsMenuBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    document.addEventListener('click', (e) => {
      if (!paramsDropdown.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    });
  }

  syncUI();
}
