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

// ===== SCENE =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 5);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

// ===== MODEL =====
const geometry = new THREE.TorusKnotGeometry(1, 0.35, 128, 32);
const material = new THREE.ShaderMaterial({
  uniforms: { uBase: { value: new THREE.Color(0xd9a441) } },
  vertexShader: solidVS,
  fragmentShader: solidFS,
});
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

// ===== LOOP =====
function animate() {
  requestAnimationFrame(animate);
  mesh.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
