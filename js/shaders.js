// To add a new shader:
// 1. Create a module in ./shader/<name>.js exporting a shader object with:
//    id (matching its index in SHADERS), title, shortDesc, desc, category,
//    pipelineStage, complexity, summary, mathNotes, fragment, and optional vertex.
// 2. Import it below and append it to the SHADERS array.
import { flatShadingShader } from './shader/flatShading.js';
import { gouraudShadingShader } from './shader/gouraudShading.js';
import { phongShadingShader } from './shader/phongShading.js';
import { toonShadingShader } from './shader/toonShading.js';
import { outlineShadingShader } from './shader/outlineShading.js';
import { normalViewShader } from './shader/normalView.js';
import { fresnelRimShader } from './shader/fresnelRim.js';
import { hatchingShadingShader } from './shader/hatchingShading.js';
import { xrayShadingShader } from './shader/xrayShading.js';
import { kentePatternShader } from './shader/kentePattern.js';

export const SHADERS = [
  flatShadingShader,
  gouraudShadingShader,
  phongShadingShader,
  toonShadingShader,
  outlineShadingShader,
  normalViewShader,
  hatchingShadingShader,
  xrayShadingShader,
  kentePatternShader,
  fresnelRimShader,
  // Add new shaders here (keep shader.id aligned with its array index).
];
