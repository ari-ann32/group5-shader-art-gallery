import { flatShadingShader } from './shader/flatShading.js';
import { gouraudShadingShader } from './shader/gouraudShading.js';
import { phongShadingShader } from './shader/phongShading.js';

export const SHADERS = [
  flatShadingShader,
  gouraudShadingShader,
  phongShadingShader,
];
