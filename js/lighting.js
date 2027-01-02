// Shared fallback vertex shader used when a shader object omits `vertex`.
export const DEFAULT_VERTEX_SRC = `attribute vec3 a_position;
attribute vec3 a_normal;
attribute vec2 a_uv;

uniform mat4 u_projection;
uniform mat4 u_view;
uniform mat4 u_model;

varying vec3 v_normal;
varying vec3 v_worldPos;
varying vec2 v_uv;

void main() {
  vec4 worldPos = u_model * vec4(a_position, 1.0);
  v_worldPos = worldPos.xyz;
  v_normal = (u_model * vec4(a_normal, 0.0)).xyz;
  v_uv = a_uv;
  gl_Position = u_projection * u_view * worldPos;
}`;

// Shared GLSL lighting helpers (shiftHue, applyStudioLighting) for shader modules.
export const LIGHTING_GLSL = `const vec3 PLAIN_COLOR = vec3(0.76, 0.25, 0.05);
const float GENERAL_LIGHT = 0.32;
const float MAIN_LIGHT_STRENGTH = 0.78;
const float SHININESS = 0.85;
const float SHINE_SHARPNESS = 64.0;

// Same colour for Flat, Gouraud and Phong, with soft bands that move.
vec3 plainColor(float height, float scale, float time) {
  float band = 0.5 + 0.5 * sin(height * 8.0 * scale + time * 1.5);
  return PLAIN_COLOR * mix(0.8, 1.15, band);
}

vec3 shiftHue(vec3 col, float angleRad) {
  const vec3 k = vec3(0.57735, 0.57735, 0.57735);
  float cosAngle = cos(angleRad);
  return col * cosAngle + cross(k, col) * sin(angleRad) + k * dot(k, col) * (1.0 - cosAngle);
}

vec3 applyStudioLighting(vec3 albedo, vec3 normal, vec3 viewDir, float gloss, float hueRad) {
  albedo = clamp(shiftHue(albedo, hueRad), 0.0, 1.0);
  vec3 N = normalize(normal);
  vec3 V = normalize(viewDir);
  vec3 L1 = normalize(vec3(0.65, 0.85, 0.75));
  vec3 L2 = normalize(vec3(-0.75, -0.35, 0.45));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  vec3 H = normalize(L1 + V);
  float shininess = mix(12.0, SHINE_SHARPNESS, gloss);
  float spec = pow(max(dot(N, H), 0.0), shininess);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);

  vec3 ambient = albedo * GENERAL_LIGHT;
  vec3 keyLight = albedo * diff1 * MAIN_LIGHT_STRENGTH;
  vec3 fillLight = albedo * diff2 * 0.22;
  vec3 specColor = vec3(1.0, 0.96, 0.92) * spec * (gloss * SHININESS);
  vec3 rimColor = vec3(0.98, 0.90, 0.84) * rim * (0.15 + gloss * 0.35);

  return ambient + keyLight + fillLight + specColor + rimColor;
}`;

export const DEFAULT_SHADER_PARAMS = {
  speed: 1.0,
  scale: 1.0,
  hueDeg: 0,
  gloss: 0.35,
  toonBands: 4,
  toonHighlightSize: 0.35,
  toonEdgeGlow: 0.25,
  outlineColorDeg: 0,
  rimWidth: 0.7,
  rimStrength: 1.0,
  rimColorDeg: 0,
  xraySeeThrough: 0.6,
  xrayTintDeg: 0,
};
