import { LIGHTING_GLSL } from '../lighting.js';

export const xrayShadingShader = {
  id: 7,
  title: 'X-Ray',
  shortDesc: 'Translucent silhouette scan',
  desc: 'Translucent silhouette scan · Drag to orbit, scroll to zoom',
  category: 'Stylized Shading',
  pipelineStage: 'Inverted Fresnel + Scanlines',
  complexity: 'Edge opacity + height scan',
  summary:
    'Renders the teapot as a translucent radiographic volume where interior faces fade dark and grazing edges glow brightly.',
  mathNotes:
    'Inverts the N·V dot product to attenuate forward-facing surfaces while amplifying silhouette edges, modulated by animated world-space horizontal scanlines.',
  fragment: `precision highp float;
varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;
uniform float u_xraySeeThrough;
uniform float u_xrayTint;
${LIGHTING_GLSL}

void main() {
  vec3 N = normalize(v_normal);
  vec3 V = normalize(u_cameraPos - v_worldPos);

  float ndotv = abs(dot(N, V));
  float edge = pow(1.0 - ndotv, mix(1.4, 2.8, 1.0 - u_gloss * 0.5));
  float scan = 0.82 + 0.18 * sin(v_worldPos.y * 18.0 * u_scale - u_time * 2.4);

  vec3 core = clamp(shiftHue(vec3(0.03, 0.07, 0.13), u_hueShift + u_xrayTint), 0.0, 1.0);
  vec3 glow = clamp(shiftHue(vec3(0.22, 0.86, 0.98), u_hueShift + u_xrayTint), 0.0, 1.0);

  vec3 col = mix(core, glow, clamp(edge * scan * (0.85 + u_gloss * 0.65), 0.0, 1.0));
  // Faces fade as See-through goes up, edges stay visible.
  float alpha = clamp(1.0 - u_xraySeeThrough * (1.0 - edge * scan), 0.05, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,
};
