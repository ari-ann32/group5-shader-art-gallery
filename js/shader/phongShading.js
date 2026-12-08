import { LIGHTING_GLSL } from '../lighting.js';

export const phongShadingShader = {
  id: 2,
  title: 'Phong Shading',
  shortDesc: 'Per-pixel normal interpolation',
  desc: 'Per-pixel normal interpolation · Drag to orbit, scroll to zoom',
  category: 'Classic Illumination',
  pipelineStage: 'Fragment Shader',
  complexity: 'Per-fragment Blinn-Phong BRDF',
  summary:
    'Evaluates smooth Bui Tuong Phong normal interpolation at every pixel, producing crisp, continuous specular highlights across curved silhouettes.',
  mathNotes:
    'Interpolates vertex normals across each rasterized triangle and re-normalizes per fragment before computing Blinn-Phong half-vector specular lobes and rim falloff.',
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
  vec3 albedo = mix(vec3(0.68, 0.22, 0.05), vec3(0.86, 0.38, 0.14), 0.5 + 0.5 * sin(u_time * 0.5 + v_worldPos.y * u_scale));
  vec3 col = applyStudioLighting(albedo, v_normal, u_cameraPos - v_worldPos, u_gloss, u_hueShift);
  gl_FragColor = vec4(col, 1.0);
}`,
};
