import { LIGHTING_GLSL } from '../lighting.js';

export const toonShadingShader = {
  id: 3,
  title: 'Toon Shading',
  shortDesc: 'Quantized cel-shaded light bands',
  desc: 'Quantized cel-shaded light bands · Drag to orbit, scroll to zoom',
  category: 'Stylized Shading',
  pipelineStage: 'Fragment Quantization',
  complexity: 'Stepped diffuse + hard specular',
  summary:
    'Replaces smooth gradients with discrete, hand-inked tonal bands (cel shading) and a crisp specular cutout.',
  mathNotes:
    'Evaluates N·L in the fragment shader and quantizes the continuous irradiance into discrete steps using floor() and smoothstep(), paired with a hard-thresholded Blinn-Phong highlight.',
  fragment: `precision highp float;
varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;
uniform float u_toonBands;
uniform float u_toonHighlightSize;
uniform float u_toonEdgeGlow;
${LIGHTING_GLSL}

void main() {
  vec3 N = normalize(v_normal);
  vec3 V = normalize(u_cameraPos - v_worldPos);
  float lightAngle = u_time * 0.35;
  vec3 L = normalize(vec3(cos(lightAngle) * 0.75, 0.85, sin(lightAngle) * 0.65 + 0.35));

  float ndotl = max(dot(N, L), 0.0);
  float cel = floor(ndotl * u_toonBands) / u_toonBands;
  cel = mix(0.28, 1.0, cel);

  vec3 H = normalize(L + V);
  float spec = step(mix(0.98, 0.80, u_toonHighlightSize), max(dot(N, H), 0.0));
  float rim = smoothstep(0.62, 0.72, 1.0 - max(dot(N, V), 0.0)) * u_toonEdgeGlow;

  vec3 base = clamp(shiftHue(vec3(0.84, 0.32, 0.14), u_hueShift), 0.0, 1.0);
  vec3 col = base * cel + vec3(1.0, 0.96, 0.90) * (spec * (0.35 + u_gloss * 0.65) + rim);
  gl_FragColor = vec4(col, 1.0);
}`,
};
