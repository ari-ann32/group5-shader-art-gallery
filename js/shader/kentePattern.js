import { LIGHTING_GLSL } from '../lighting.js';

export const kentePatternShader = {
  id: 8,
  title: 'Kente Pattern',
  shortDesc: 'Procedural woven Kente cloth',
  desc: 'Procedural woven Kente cloth · Drag to orbit, scroll to zoom',
  category: 'Procedural Patterns',
  pipelineStage: 'UV Weave Synthesis',
  complexity: 'Alternating warp/weft strips',
  summary:
    'Synthesizes a traditional Ghanaian Kente-inspired textile pattern directly in GLSL using interlocking warp and weft strips, stepped chevrons, and gold accents.',
  mathNotes:
    'Partitions scaled UV coordinates into alternating strip cells with floor() and fract(), blending warp/weft thread micro-shading before applying studio lighting.',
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
  vec2 uv = v_uv * vec2(8.0, 5.0) * u_scale;
  uv.x += u_time * 0.08;

  vec2 cell = floor(uv);
  vec2 f = fract(uv);
  float parity = mod(cell.x + cell.y, 2.0);
  float band = mod(cell.y, 3.0);

  vec3 gold = vec3(0.94, 0.72, 0.12);
  vec3 crimson = vec3(0.76, 0.14, 0.12);
  vec3 emerald = vec3(0.10, 0.48, 0.24);
  vec3 indigo = vec3(0.11, 0.12, 0.24);
  vec3 cream = vec3(0.95, 0.90, 0.78);

  vec3 albedo = gold;
  if (parity < 0.5) {
    float stripe = step(0.5, fract(f.x * 4.0));
    float bar = step(0.2, f.y) * step(f.y, 0.8);
    vec3 primary = band < 0.5 ? crimson : (band < 1.5 ? emerald : indigo);
    albedo = mix(primary, gold, stripe * bar);
  } else {
    float zig = abs(f.x - 0.5) * 2.0;
    float chevron = step(0.5, fract(f.y * 3.0 + zig * 0.5));
    albedo = mix(indigo, cream, chevron);
    albedo = mix(albedo, gold, step(0.86, f.y) + step(f.y, 0.14));
  }

  float thread = 0.88 + 0.12 * sin(f.x * 31.4159) * sin(f.y * 31.4159);
  albedo *= thread;

  vec3 col = applyStudioLighting(albedo, v_normal, u_cameraPos - v_worldPos, u_gloss, u_hueShift);
  gl_FragColor = vec4(col, 1.0);
}`,
};
