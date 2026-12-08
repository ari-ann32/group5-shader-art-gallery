import { LIGHTING_GLSL } from '../lighting.js';

export const flatShadingShader = {
  id: 0,
  title: 'Flat Shading',
  shortDesc: 'Faceted per-polygon lighting',
  desc: 'Faceted per-polygon lighting · Drag to orbit, scroll to zoom',
  category: 'Classic Illumination',
  pipelineStage: 'Derivative Faceted',
  complexity: 'Screen-space partial derivatives',
  summary:
    'Reveals the underlying triangle tessellation of the procedural teapot by reconstructing constant per-face normals in the fragment shader.',
  mathNotes:
    'Uses WebGL OES_standard_derivatives (dFdx and dFdy of v_worldPos) and takes their cross product to compute the true geometric normal of each triangle face without vertex normal smoothing.',
  fragment: `#extension GL_OES_standard_derivatives : enable
precision highp float;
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
  vec3 faceNormal = normalize(cross(dFdx(v_worldPos), dFdy(v_worldPos)));
  float band = 0.5 + 0.5 * sin((v_uv.x * 6.0 + v_uv.y * 6.0) * u_scale + u_time * 0.6);
  vec3 terra = vec3(0.76, 0.25, 0.05);
  vec3 cream = vec3(0.95, 0.87, 0.80);
  vec3 albedo = mix(terra, cream, smoothstep(0.35, 0.65, band) * 0.45);
  vec3 col = applyStudioLighting(albedo, faceNormal, u_cameraPos - v_worldPos, u_gloss, u_hueShift);
  gl_FragColor = vec4(col, 1.0);
}`,
};
