// ===== SHADERS =====
const solidVS = `
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const solidFS = `
uniform vec3 uBase;
void main() {
  gl_FragColor = vec4(uBase, 1.0);
}`;

const normalsVS = `
varying vec3 vNormal;
void main() {
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const normalsFS = `
varying vec3 vNormal;
void main() {
  gl_FragColor = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);
}`;
const phongVS = `
varying vec3 vPos;
varying vec3 vNormal;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

const phongFS = `
uniform vec3 uBase;
uniform vec3 uLightPos;
uniform float uShininess;
varying vec3 vPos;
varying vec3 vNormal;
void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uLightPos - vPos);
  vec3 V = normalize(-vPos);
  vec3 R = reflect(-L, N);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(R, V), 0.0), uShininess);
  vec3 col = uBase * (0.15 + 0.85 * diff) + vec3(1.0) * spec * 0.6;
  gl_FragColor = vec4(col, 1.0);
}`;

const flatVS = `
varying vec3 vPos;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const flatFS = `
uniform vec3 uBase;
uniform vec3 uLightPos;
uniform float uShininess;
varying vec3 vPos;
void main() {
  vec3 N = normalize(cross(dFdx(vPos), dFdy(vPos)));
  vec3 L = normalize(uLightPos - vPos);
  vec3 V = normalize(-vPos);
  vec3 R = reflect(-L, N);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(R, V), 0.0), uShininess);
  vec3 col = uBase * (0.15 + 0.85 * diff) + vec3(1.0) * spec * 0.6;
  gl_FragColor = vec4(col, 1.0);
}`;
const gouraudVS = `
uniform vec3 uBase;
uniform vec3 uLightPos;
uniform float uShininess;
varying vec3 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 N = normalize(normalMatrix * normal);
  vec3 L = normalize(uLightPos - mv.xyz);
  vec3 V = normalize(-mv.xyz);
  vec3 R = reflect(-L, N);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(R, V), 0.0), uShininess);
  vColor = uBase * (0.15 + 0.85 * diff) + vec3(1.0) * spec * 0.6;
  gl_Position = projectionMatrix * mv;
}`;
const gouraudFS = `
varying vec3 vColor;
void main() {
  gl_FragColor = vec4(vColor, 1.0);
}`;

// ===== SCENE =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 5);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
const controls = new THREE.OrbitControls(camera, renderer.domElement);

const uniforms = {
  uBase: { value: new THREE.Color(0xd9a441) },
  uLightPos: { value: new THREE.Vector3() },
  uShininess: { value: 32 },
};

// ===== MODES =====
const modes = {
  'Solid':   { vs: solidVS,   fs: solidFS,   info: 'Hello shader. One colour, no lighting.' },
  'Normals': { vs: normalsVS, fs: normalsFS, info: 'Colour = surface direction.' },
  'Flat':    { vs: flatVS,    fs: flatFS,    info: 'One normal per face. Faceted look.' },
  'Gouraud': { vs: gouraudVS, fs: gouraudFS, info: 'Lighting per vertex, colours blended across faces.' },
  'Phong':   { vs: phongVS,   fs: phongFS,   info: 'Lighting per pixel. Crisp highlight.' },
};
for (const k in modes) {
  const m = modes[k];
  m.material = new THREE.ShaderMaterial({
    uniforms, vertexShader: m.vs, fragmentShader: m.fs,
    extensions: { derivatives: true },
  });
}

// ===== MESH =====
let current = 'Solid';
let mesh = null;
function buildMesh(detail) {
  const old = mesh;
  const geo = new THREE.TorusKnotGeometry(1, 0.35, detail * 3, Math.max(4, Math.round(detail / 2)));
  mesh = new THREE.Mesh(geo, modes[current].material);
  if (old) { scene.remove(old); old.geometry.dispose(); }
  scene.add(mesh);
}
buildMesh(24);

// ===== UI =====
const modesDiv = document.getElementById('modes');
const info = document.getElementById('info');
function setMode(name) {
  current = name;
  mesh.material = modes[name].material;
  info.textContent = modes[name].info;
  [...modesDiv.children].forEach(b => b.classList.toggle('on', b.textContent === name));
}
for (const k in modes) {
  const b = document.createElement('button');
  b.textContent = k;
  b.onclick = () => setMode(k);
  modesDiv.appendChild(b);
}
setMode('Phong');

// ===== LOOP =====
let angle = 45;
function animate() {
  requestAnimationFrame(animate);
  angle = (angle + 0.5) % 360;
  const a = angle * Math.PI / 180;
  const lightWorld = new THREE.Vector3(Math.cos(a) * 4, 2, Math.sin(a) * 4);
  camera.updateMatrixWorld();
  uniforms.uLightPos.value.copy(lightWorld).applyMatrix4(camera.matrixWorldInverse);
  controls.update();
  renderer.render(scene, camera);
}
animate();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
