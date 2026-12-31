import { LIGHTING_GLSL } from '../lighting.js';

export const fresnelRimShader = {
  id: 9,
  title: 'Fresnel Rim',
  shortDesc: 'Grazing-angle backlit glow',
  desc: 'Grazing-angle backlit glow · Drag to orbit, scroll to zoom',
  category: 'Stylized Shading',
  pipelineStage: 'View-Dependent Rim',
  complexity: 'Schlick-style power falloff',
  summary:
    'Highlights curved silhouettes with an atmospheric rim glow that intensifies as surface normals approach perpendicularity to the camera.',
  mathNotes:
    'Computes Fresnel reflectance approximation (1 - max(N·V, 0))^p, where p is modulated by pattern scale and rim brightness is driven by surface gloss.',
  fragment: `precision highp float;
varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;
uniform float u_rimWidth;
uniform float u_rimStrength;
uniform float u_rimColor;
${LIGHTING_GLSL}

void main() {
  vec3 N = normalize(v_normal);
  vec3 V = normalize(u_cameraPos - v_worldPos);

  float fresnelBase = 1.0 - max(dot(N, V), 0.0);
  float power = mix(4.5, 1.6, u_rimWidth);
  float rim = pow(fresnelBase, power);
  float wave = 0.85 + 0.15 * sin(u_time * 1.5 + v_worldPos.y * 3.0 * u_scale);

  vec3 coreAlbedo = vec3(0.12, 0.14, 0.22);
  vec3 coreLit = applyStudioLighting(coreAlbedo, N, V, u_gloss * 0.4, u_hueShift);
  vec3 rimColor = clamp(shiftHue(vec3(0.98, 0.48, 0.18), u_hueShift + u_rimColor), 0.0, 1.0);

  vec3 col = coreLit + rimColor * rim * u_rimStrength * wave * (0.75 + u_gloss * 1.15);
  gl_FragColor = vec4(col, 1.0);
}`,
};
