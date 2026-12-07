import { LIGHTING_GLSL } from '../lighting.js';

export const gouraudShadingShader = {
  id: 1,
  title: 'Gouraud Shading',
  shortDesc: 'Per-vertex color interpolation',
  desc: 'Per-vertex color interpolation · Drag to orbit, scroll to zoom',
  category: 'Classic Illumination',
  pipelineStage: 'Vertex + Fragment',
  complexity: 'Vertex-stage lighting + barycentric lerp',
  summary:
    'Computes the entire studio lighting model once per vertex and lets the GPU hardware linearly interpolate the resulting RGB colors across triangle faces.',
  mathNotes:
    'Demonstrates the classic trade-off between Gouraud and Phong shading: specular highlights that fall inside large triangles are softened or lost compared to per-fragment evaluation.',
  vertex: `attribute vec3 a_position;
attribute vec3 a_normal;
attribute vec2 a_uv;

uniform mat4 u_projection;
uniform mat4 u_view;
uniform mat4 u_model;
uniform float u_time;
uniform vec3 u_cameraPos;
uniform float u_scale;
uniform float u_hueShift;
uniform float u_gloss;

varying vec3 v_gouraudColor;

${LIGHTING_GLSL}

void main() {
  vec4 worldPos = u_model * vec4(a_position, 1.0);
  vec3 worldNormal = (u_model * vec4(a_normal, 0.0)).xyz;
  vec3 albedo = mix(vec3(0.24, 0.42, 0.06), vec3(0.76, 0.25, 0.05), 0.5 + 0.5 * sin(worldPos.x * 2.5 * u_scale + u_time * 0.6));
  v_gouraudColor = applyStudioLighting(albedo, worldNormal, u_cameraPos - worldPos.xyz, u_gloss, u_hueShift);
  gl_Position = u_projection * u_view * worldPos;
}`,
  fragment: `precision highp float;
varying vec3 v_gouraudColor;
void main() {
  gl_FragColor = vec4(v_gouraudColor, 1.0);
}`,
};
