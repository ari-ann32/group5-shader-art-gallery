import { LIGHTING_GLSL } from '../lighting.js';

export const outlineShadingShader = {
  id: 4,
  title: 'Outline Shading',
  shortDesc: 'Ink silhouette edge detection',
  desc: 'Ink silhouette edge detection · Drag to orbit, scroll to zoom',
  category: 'Stylized Shading',
  pipelineStage: 'View-Angle Contour',
  complexity: 'Silhouette threshold + studio fill',
  summary:
    'Detects grazing-angle silhouettes where the surface normal turns perpendicular to the view vector, drawing a crisp dark ink outline.',
  mathNotes:
    'Uses |N·V| to measure surface grazing angle relative to the camera; fragments below the scaled edge threshold transition smoothly to ink black, while interior fragments receive studio lighting.',
  fragment: `precision highp float;
varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;
uniform float u_outlineColor;
${LIGHTING_GLSL}

vec3 outlineInk(float hueAngle) {
  float hue = fract(hueAngle / 6.28318530718);
  vec3 hueRgb = clamp(abs(mod(hue * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return vec3(0.08) + hueRgb * 0.55;
}

void main() {
  vec3 N = normalize(v_normal);
  vec3 V = normalize(u_cameraPos - v_worldPos);

  float edgeWidth = clamp(0.22 * u_scale, 0.08, 0.55);
  float ndotv = abs(dot(N, V));
  float edgeMask = smoothstep(edgeWidth - 0.04, edgeWidth + 0.04, ndotv);

  float pulse = 0.5 + 0.5 * sin(v_uv.y * 8.0 + u_time * 0.8);
  vec3 albedo = mix(vec3(0.92, 0.86, 0.78), vec3(0.80, 0.38, 0.20), pulse * 0.35);
  vec3 lit = applyStudioLighting(albedo, N, V, u_gloss, u_hueShift);

  vec3 ink = outlineInk(u_hueShift + u_outlineColor);
  vec3 col = mix(ink, lit, edgeMask);
  gl_FragColor = vec4(col, 1.0);
}`,
};
