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
  const paramToonBands = document.getElementById('param-toon-bands');
  const paramToonBandsVal = document.getElementById('param-toon-bands-val');
  const paramToonHighlight = document.getElementById('param-toon-highlight');
  const paramToonHighlightVal = document.getElementById('param-toon-highlight-val');
  const paramToonEdge = document.getElementById('param-toon-edge');
  const paramToonEdgeVal = document.getElementById('param-toon-edge-val');
  const paramOutlineColor = document.getElementById('param-outline-color');
  const paramOutlineColorVal = document.getElementById('param-outline-color-val');
  const toonControlGroups = [
    paramToonBands?.closest('.control-group'),
    paramToonHighlight?.closest('.control-group'),
    paramToonEdge?.closest('.control-group'),
  ];
  const outlineControlGroups = [
    paramOutlineColor?.closest('.control-group'),
  ];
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
    if (paramToonBands) paramToonBands.value = String(params.toonBands);
    if (paramToonBandsVal) paramToonBandsVal.textContent = String(params.toonBands);
    if (paramToonHighlight) paramToonHighlight.value = String(params.toonHighlightSize);
    if (paramToonHighlightVal) paramToonHighlightVal.textContent = Math.round(params.toonHighlightSize * 100) + '%';
    if (paramToonEdge) paramToonEdge.value = String(params.toonEdgeGlow);
    if (paramToonEdgeVal) paramToonEdgeVal.textContent = Math.round(params.toonEdgeGlow * 100) + '%';
    if (paramOutlineColor) paramOutlineColor.value = String(params.outlineColorDeg);
    if (paramOutlineColorVal) paramOutlineColorVal.textContent = params.outlineColorDeg + '°';
    syncRim();
    syncXray();
    viewport.setParams(params);
  }

  function setToonControlsVisible(visible) {
    toonControlGroups.forEach((group) => group?.classList.toggle('hidden', !visible));
  }

  function setOutlineControlsVisible(visible) {
    outlineControlGroups.forEach((group) => group?.classList.toggle('hidden', !visible));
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

  paramToonBands?.addEventListener('input', () => {
    params.toonBands = parseInt(paramToonBands.value, 10);
    syncUI();
  });

  paramToonHighlight?.addEventListener('input', () => {
    params.toonHighlightSize = parseFloat(paramToonHighlight.value);
    syncUI();
  });

  paramToonEdge?.addEventListener('input', () => {
    params.toonEdgeGlow = parseFloat(paramToonEdge.value);
    syncUI();
  });

  paramOutlineColor?.addEventListener('input', () => {
    params.outlineColorDeg = parseInt(paramOutlineColor.value, 10);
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

  setToonControlsVisible(false);
  const percent = (v) => Math.round(v * 100) + '%';
  function rimSliders() {
    return [
      ['param-rim-width', 'rimWidth', percent],
      ['param-rim-strength', 'rimStrength', percent],
      ['param-rim-color', 'rimColorDeg', (v) => v + '°'],
    ];
  }
  function syncRim() {
    rimSliders().forEach(([id, key, format]) => {
      const input = document.getElementById(id);
      const label = document.getElementById(id + '-val');
      if (input) input.value = String(params[key]);
      if (label) label.textContent = format(params[key]);
    });
  }
  function setRimControlsVisible(visible) {
    rimSliders().forEach(([id]) => {
      document.getElementById(id)?.closest('.control-group')?.classList.toggle('hidden', !visible);
    });
  }
  rimSliders().forEach(([id, key]) => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      params[key] = parseFloat(input.value);
      syncUI();
    });
  });

  function syncXray() {
    const see = document.getElementById('param-xray-see');
    const tint = document.getElementById('param-xray-tint');
    if (see) see.value = String(params.xraySeeThrough);
    if (tint) tint.value = String(params.xrayTintDeg);
    const seeVal = document.getElementById('param-xray-see-val');
    const tintVal = document.getElementById('param-xray-tint-val');
    if (seeVal) seeVal.textContent = Math.round(params.xraySeeThrough * 100) + '%';
    if (tintVal) tintVal.textContent = params.xrayTintDeg + '\u00b0';
  }
  function setXrayControlsVisible(visible) {
    ['param-xray-see', 'param-xray-tint'].forEach((id) => {
      document.getElementById(id)?.closest('.control-group')?.classList.toggle('hidden', !visible);
    });
  }
  [['param-xray-see', 'xraySeeThrough'], ['param-xray-tint', 'xrayTintDeg']].forEach(([id, key]) => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      params[key] = parseFloat(input.value);
      syncUI();
    });
  });

  setRimControlsVisible(false);
  setOutlineControlsVisible(false);
  syncUI();

  return { setToonControlsVisible, setOutlineControlsVisible, setRimControlsVisible, setXrayControlsVisible };
}
