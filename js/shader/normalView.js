import { LIGHTING_GLSL } from '../lighting.js';

export const normalViewShader = {
  id: 5,
  title: 'Normal View',
  shortDesc: 'World-space surface normal map',
  desc: 'World-space surface normal map · Drag to orbit, scroll to zoom',
  category: 'Diagnostic / Utility',
  pipelineStage: 'Vector-to-RGB Mapping',
  complexity: 'Direct normal visualization',
  summary:
    'Visualizes the interpolated world-space surface normal vector (X, Y, Z) as RGB color channels for inspecting mesh smoothness and orientation.',
  mathNotes:
    'Normalizes v_normal and remaps each component from [-1, 1] into [0, 1] via N * 0.5 + 0.5, with optional contour lines and hue rotation.',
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

  vec3 normalRgb = N * 0.5 + 0.5;
  normalRgb = clamp(shiftHue(normalRgb, u_hueShift), 0.0, 1.0);

  float grid = 0.92 + 0.08 * sin(v_worldPos.y * 12.0 * u_scale + u_time * 0.8);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * u_gloss * 0.35;

  vec3 col = normalRgb * grid + vec3(rim);
  gl_FragColor = vec4(col, 1.0);
}`,
};
