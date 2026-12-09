import { LIGHTING_GLSL } from '../lighting.js';

export const hatchingShadingShader = {
  id: 6,
  title: 'Hatching',
  shortDesc: 'Procedural pen-and-ink cross-hatching',
  desc: 'Procedural pen-and-ink cross-hatching · Drag to orbit, scroll to zoom',
  category: 'Stylized Shading',
  pipelineStage: 'Procedural Ink Strokes',
  complexity: 'Multi-layer tonal hatching',
  summary:
    'Simulates traditional pen-and-ink illustration by layering diagonal hatch strokes in shadow regions based on surface luminance.',
  mathNotes:
    'Computes diffuse irradiance and compares it against thresholded sine-wave hatch grids in UV space; darker tones progressively activate primary, orthogonal, and dense cross-hatch layers.',
  fragment: `precision highp float;
varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;
${LIGHTING_GLSL}

void main() {
  vec3 N = normalize(v_normal);
  vec3 V = normalize(u_cameraPos - v_worldPos);
  float angle = u_time * 0.25;
  vec3 L = normalize(vec3(0.65 * cos(angle), 0.85, 0.75));

  float diff = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(16.0, 64.0, u_gloss)) * u_gloss;
  float lum = clamp(0.18 + diff * 0.78 + spec * 0.45, 0.0, 1.0);

  float freq = 55.0 * u_scale;
  float h1 = abs(sin((v_uv.x + v_uv.y) * freq));
  float h2 = abs(sin((v_uv.x - v_uv.y) * freq));
  float h3 = abs(sin((v_uv.x * 1.4 + v_uv.y * 0.4) * freq * 1.5));

  float ink = 0.0;
  if (lum < 0.72) ink = max(ink, 1.0 - smoothstep(0.12, 0.22, h1));
  if (lum < 0.48) ink = max(ink, 1.0 - smoothstep(0.12, 0.22, h2));
  if (lum < 0.28) ink = max(ink, 1.0 - smoothstep(0.10, 0.20, h3));

  vec3 paper = clamp(shiftHue(vec3(0.96, 0.93, 0.87), u_hueShift), 0.0, 1.0);
  vec3 inkCol = clamp(shiftHue(vec3(0.12, 0.10, 0.14), u_hueShift), 0.0, 1.0);
  vec3 col = mix(paper, inkCol, ink * 0.9);
  gl_FragColor = vec4(col, 1.0);
}`,
};
