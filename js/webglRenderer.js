import { DEFAULT_SHADER_PARAMS, DEFAULT_VERTEX_SRC } from './lighting.js';
import { modelMatrix, perspectiveMatrix, viewMatrix } from './math.js';
import { SHADERS } from './shaders.js';
import { createTeapotMesh } from './teapotMesh.js';

export const MIN_ZOOM = 0.45;
export const MAX_ZOOM = 4.0;
export const DEFAULT_ROT_X = 0.32;
export const DEFAULT_ROT_Y = 0.45;

export function createShaderViewport({
  canvas,
  fallbackEl,
  slotAIndex = 0,
  slotBIndex = 2,
  compareMode = false,
  splitRatio = 0.5,
  autoOrbit = true,
  onZoomChange,
  onFpsUpdate,
}) {
  const gl = canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl');

  if (!gl) {
    if (fallbackEl) {
      fallbackEl.classList.remove('hidden');
    }
    return {
      setSlotA() {},
      setSlotB() {},
      setCompareMode() {},
      setSplitRatio() {},
      setParams() {},
      setAutoOrbit() {},
      setZoom() {},
      resetCamera() {},
      getZoom: () => 1.0,
      destroy() {},
    };
  }

  const state = {
    slotAIndex,
    slotBIndex,
    compareMode,
    splitRatio,
    zoom: 1.0,
    rotX: DEFAULT_ROT_X,
    rotY: DEFAULT_ROT_Y,
    autoOrbit,
    params: { ...DEFAULT_SHADER_PARAMS },
    isDragging: false,
    lastPointer: { x: 0, y: 0 },
    isContextLost: false,
  };

  const mesh = createTeapotMesh();
  let programCache = {};
  let posBuf = null;
  let normBuf = null;
  let uvBuf = null;
  let idxBuf = null;
  let rafId = 0;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function getOrCompileProgram(index) {
    if (programCache[index]) return programCache[index];
    const item = SHADERS[index] || SHADERS[0];
    const vs = compileShader(gl.VERTEX_SHADER, item.vertex || DEFAULT_VERTEX_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, item.fragment);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }

    const entry = {
      prog,
      aPosition: gl.getAttribLocation(prog, 'a_position'),
      aNormal: gl.getAttribLocation(prog, 'a_normal'),
      aUv: gl.getAttribLocation(prog, 'a_uv'),
      uProjection: gl.getUniformLocation(prog, 'u_projection'),
      uView: gl.getUniformLocation(prog, 'u_view'),
      uModel: gl.getUniformLocation(prog, 'u_model'),
      uTime: gl.getUniformLocation(prog, 'u_time'),
      uCameraPos: gl.getUniformLocation(prog, 'u_cameraPos'),
      uScale: gl.getUniformLocation(prog, 'u_scale'),
      uHueShift: gl.getUniformLocation(prog, 'u_hueShift'),
      uGloss: gl.getUniformLocation(prog, 'u_gloss'),
      uToonBands: gl.getUniformLocation(prog, 'u_toonBands'),
      uToonHighlightSize: gl.getUniformLocation(prog, 'u_toonHighlightSize'),
      uToonEdgeGlow: gl.getUniformLocation(prog, 'u_toonEdgeGlow'),
      uOutlineColor: gl.getUniformLocation(prog, 'u_outlineColor'),
      uRimWidth: gl.getUniformLocation(prog, 'u_rimWidth'),
      uRimStrength: gl.getUniformLocation(prog, 'u_rimStrength'),
      uRimColor: gl.getUniformLocation(prog, 'u_rimColor'),
      uXraySeeThrough: gl.getUniformLocation(prog, 'u_xraySeeThrough'),
      uXrayTint: gl.getUniformLocation(prog, 'u_xrayTint'),
      // Add new custom uniform locations here if a shader introduces new uniforms.
    };
    programCache[index] = entry;
    return entry;
  }

  function initGLResources() {
    programCache = {};
    gl.getExtension('OES_standard_derivatives');

    posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);

    uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

    idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.SCISSOR_TEST);
  }

  initGLResources();

  function bindEntryAttributes(entry) {
    if (entry.aPosition !== -1 && posBuf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(entry.aPosition);
      gl.vertexAttribPointer(entry.aPosition, 3, gl.FLOAT, false, 0, 0);
    }
    if (entry.aNormal !== -1 && normBuf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.enableVertexAttribArray(entry.aNormal);
      gl.vertexAttribPointer(entry.aNormal, 3, gl.FLOAT, false, 0, 0);
    }
    if (entry.aUv !== -1 && uvBuf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(entry.aUv);
      gl.vertexAttribPointer(entry.aUv, 2, gl.FLOAT, false, 0, 0);
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function setZoom(nextZoom) {
    state.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    if (onZoomChange) onZoomChange(state.zoom);
  }

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setZoom(state.zoom * factor);
  };

  const handlePointerDown = (e) => {
    state.isDragging = true;
    state.lastPointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.lastPointer.x;
    const dy = e.clientY - state.lastPointer.y;
    state.rotY += dx * 0.008;
    state.rotX = Math.max(-1.4, Math.min(1.4, state.rotX + dy * 0.008));
    state.lastPointer = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    state.isDragging = false;
  };

  const handleContextLost = (e) => {
    e.preventDefault();
    state.isContextLost = true;
  };

  const handleContextRestored = () => {
    state.isContextLost = false;
    initGLResources();
  };

  canvas.addEventListener('wheel', handleWheel, { passive: false });
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  let frameCount = 0;
  let lastFpsUpdate = null;
  let lastFrameTime = performance.now();
  let shaderTime = 0;

  function drawSlot(entry, vx, vy, vw, vh, camZ, mMat, projAspect, fullViewportW) {
    if (!entry || vw <= 0 || vh <= 0) return;

    if (fullViewportW !== undefined) {
      gl.viewport(0, 0, fullViewportW, vh);
    } else {
      gl.viewport(vx, vy, vw, vh);
    }
    gl.scissor(vx, vy, vw, vh);
    gl.clearColor(0.996, 0.973, 0.965, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(entry.prog);
    bindEntryAttributes(entry);

    gl.uniformMatrix4fv(entry.uProjection, false, perspectiveMatrix(0.785398, projAspect, 0.1, 20.0));
    gl.uniformMatrix4fv(entry.uView, false, viewMatrix(camZ));
    gl.uniformMatrix4fv(entry.uModel, false, mMat);
    gl.uniform1f(entry.uTime, shaderTime);
    gl.uniform3f(entry.uCameraPos, 0.0, 0.0, camZ);
    gl.uniform1f(entry.uScale, state.params.scale);
    gl.uniform1f(entry.uHueShift, (state.params.hueDeg * Math.PI) / 180.0);
    gl.uniform1f(entry.uGloss, state.params.gloss);
    if (entry.uToonBands !== null) gl.uniform1f(entry.uToonBands, state.params.toonBands);
    if (entry.uToonHighlightSize !== null) gl.uniform1f(entry.uToonHighlightSize, state.params.toonHighlightSize);
    if (entry.uToonEdgeGlow !== null) gl.uniform1f(entry.uToonEdgeGlow, state.params.toonEdgeGlow);
    if (entry.uOutlineColor !== null) gl.uniform1f(entry.uOutlineColor, (state.params.outlineColorDeg * Math.PI) / 180.0);
    if (entry.uRimWidth !== null) gl.uniform1f(entry.uRimWidth, state.params.rimWidth);
    if (entry.uRimStrength !== null) gl.uniform1f(entry.uRimStrength, state.params.rimStrength);
    if (entry.uRimColor !== null) gl.uniform1f(entry.uRimColor, (state.params.rimColorDeg * Math.PI) / 180.0);
    // X-ray draws every layer and blends them, so the inside shows through.
    if (entry.uXraySeeThrough !== null) {
      gl.uniform1f(entry.uXraySeeThrough, state.params.xraySeeThrough);
      gl.uniform1f(entry.uXrayTint, (state.params.xrayTintDeg * Math.PI) / 180.0);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    } else {
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
    }
    // Bind any new custom uniforms here.

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
  }
const hudMs = document.getElementById('hud-ms');
const hudFps = document.getElementById('hud-fps');

let lastTime = performance.now();
let smoothMs = 0;

window.setBenchRes = (width, height) => {
  if (typeof renderer !== 'undefined' && renderer) {
    renderer.setSize(width, height, false);
  }
  if (typeof camera !== 'undefined' && camera) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
};
function updatePerfHUD() {
  if (!hudMs || !hudFps) return;
  const now = performance.now();
  const deltaMs = now - lastTime;
  lastTime = now;

  if (deltaMs > 0 && deltaMs < 1000) {
    smoothMs = smoothMs === 0 ? deltaMs : smoothMs * 0.9 + deltaMs * 0.1;
  }

  const fps = smoothMs > 0 ? Math.round(1000 / smoothMs) : 0;
  hudMs.textContent = smoothMs.toFixed(2);
  hudFps.textContent = String(fps);
}

  function render(now) {
    if (lastFpsUpdate === null) lastFpsUpdate = now;
    const deltaSec = Math.min(0.1, Math.max(0, (now - lastFrameTime) * 0.001));
    lastFrameTime = now;
    shaderTime += deltaSec * state.params.speed;

    resizeCanvas();

    if (!state.isDragging && state.autoOrbit) {
      state.rotY += 0.004;
    }

    if (!state.isContextLost) {
      const camZ = 2.8 / state.zoom;
      const mMat = modelMatrix(state.rotX, state.rotY);

      if (state.compareMode) {
        if (Math.abs(state.splitRatio - 0.5) < 0.005) {
          const halfW = Math.floor(canvas.width / 2);
          const rightW = canvas.width - halfW;
          drawSlot(
            getOrCompileProgram(state.slotAIndex),
            0,
            0,
            halfW,
            canvas.height,
            camZ,
            mMat,
            halfW / Math.max(1, canvas.height)
          );
          drawSlot(
            getOrCompileProgram(state.slotBIndex),
            halfW,
            0,
            rightW,
            canvas.height,
            camZ,
            mMat,
            rightW / Math.max(1, canvas.height)
          );
        } else {
          const splitX = Math.floor(canvas.width * state.splitRatio);
          const fullAspect = canvas.width / Math.max(1, canvas.height);
          drawSlot(
            getOrCompileProgram(state.slotAIndex),
            0,
            0,
            splitX,
            canvas.height,
            camZ,
            mMat,
            fullAspect,
            canvas.width
          );
          drawSlot(
            getOrCompileProgram(state.slotBIndex),
            splitX,
            0,
            canvas.width - splitX,
            canvas.height,
            camZ,
            mMat,
            fullAspect,
            canvas.width
          );
        }
      } else {
        drawSlot(
          getOrCompileProgram(state.slotAIndex),
          0,
          0,
          canvas.width,
          canvas.height,
          camZ,
          mMat,
          canvas.width / Math.max(1, canvas.height)
        );
      }
    }

    frameCount++;
    const dt = now - lastFpsUpdate;
    if (dt >= 300) {
      const fps = Math.max(1, Math.round((frameCount * 1000) / dt));
      if (onFpsUpdate) onFpsUpdate(fps);
      frameCount = 0;
      lastFpsUpdate = now;
    }
    updatePerfHUD();

    rafId = requestAnimationFrame(render);
  }

  getOrCompileProgram(state.slotAIndex);
  if (state.compareMode) {
    getOrCompileProgram(state.slotBIndex);
  }
  rafId = requestAnimationFrame(render);

  return {
    setSlotA(idx) {
      state.slotAIndex = idx;
      getOrCompileProgram(idx);
    },
    setSlotB(idx) {
      state.slotBIndex = idx;
      getOrCompileProgram(idx);
    },
    setCompareMode(enabled) {
      state.compareMode = enabled;
      if (enabled) {
        getOrCompileProgram(state.slotAIndex);
        getOrCompileProgram(state.slotBIndex);
      }
    },
    setSplitRatio(ratio) {
      state.splitRatio = ratio;
    },
    setParams(next) {
      state.params = { ...next };
    },
    setAutoOrbit(enabled) {
      state.autoOrbit = enabled;
    },
    setZoom,
    getZoom: () => state.zoom,
    resetCamera() {
      state.rotX = DEFAULT_ROT_X;
      state.rotY = DEFAULT_ROT_Y;
      setZoom(1.0);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    },
  };
}
