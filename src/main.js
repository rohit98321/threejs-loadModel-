import "../src/style.css"
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { FilmPass } from "three/examples/jsm/postprocessing/FilmPass.js";
import { GlitchPass } from "three/examples/jsm/postprocessing/GlitchPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";

const scene = new THREE.Scene();

// 🎥 Camera
const camera = new THREE.PerspectiveCamera(
  100,
  window.innerWidth / window.innerHeight,
  0.5,
  1000
);
camera.position.z=800;

// 🖥️ Renderer
const canvas = document.getElementById("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 📦 Geometry + Material
// const geometry = new THREE.BoxGeometry(1, 1, 1);
// const material = new THREE.MeshStandardMaterial({
//   color: 0x0077ff,
//   metalness: 0.6,
//   roughness: 0.4,
// });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);

// 💡 Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // soft global light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1); // main light
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// 🎮 Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping=true;
controls.dampingFactor=.1


//rgbloader
const rgbLoader= new RGBELoader()
  
  .load("https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/cobblestone_street_night_1k.hdr", (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;

    // scene.background = texture;      // HDR as background
    scene.environment = texture;     // HDR as lighting
  });


  const loader = new GLTFLoader();
loader.load(
  "robot.glb", // or "model.glb"
  function (gltf) {
    
    
    // gltf.scene.scale=100;

    scene.add(gltf.scene);
    const model = gltf.scene;
  model.scale.set(1, 1, 1);   // scale adjust
  model.position.set(0, 0, 0);      // center me lao
  scene.add(model);



  })
  

  // 🎨 Effect Composer
const composer = new EffectComposer(renderer);

// 1️⃣ Normal Render
composer.addPass(new RenderPass(scene, camera));

// 2️⃣ Bloom
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5, // strength
  0.4, // radius
  0.85 // threshold
);
composer.addPass(bloomPass);

// 3️⃣ Outline (highlight selected objects)
const outlinePass = new OutlinePass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  scene,
  camera
);

outlinePass.edgeStrength = 5;
outlinePass.edgeGlow = 1;
outlinePass.visibleEdgeColor.set("#00ffcc");
outlinePass.hiddenEdgeColor.set("#000000");
composer.addPass(outlinePass);

// 4️⃣ FXAA Anti-aliasing
const fxaaPass = new ShaderPass(FXAAShader);
fxaaPass.uniforms["resolution"].value.set(
  1 / window.innerWidth,
  1 / window.innerHeight
);
composer.addPass(fxaaPass);

// 5️⃣ Film Pass (grain/scanlines)
const filmPass = new FilmPass(
  0.35, // noise intensity
  0.025, // scanline intensity
  648,   // scanline count
  false  // grayscale
);
composer.addPass(filmPass);

// 6️⃣ Glitch Pass (digital glitch)
const glitchPass = new GlitchPass();
glitchPass.goWild = false; // set true for crazy glitch mode 😁
composer.addPass(glitchPass);





// 🔄 Animation loop
function animate() {
  requestAnimationFrame(animate);


  composer.render();
  controls.update();
  renderer.render(scene, camera);
}
animate();

// 📏 Handle Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
