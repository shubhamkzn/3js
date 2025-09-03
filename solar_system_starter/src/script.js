import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { Pane } from "tweakpane";

// initialize pane
const pane = new Pane();

// initialize the scene
const scene = new THREE.Scene();

const textureLoader = new THREE.TextureLoader();

const sunTexture = textureLoader.load("/textures/2k_sun.jpg");
sunTexture.colorSpace = THREE.SRGBColorSpace;
const earthTexture = textureLoader.load("/textures/2k_earth_daymap.jpg");
earthTexture.colorSpace = THREE.SRGBColorSpace;
const moonTexture = textureLoader.load("/textures/2k_moon.jpg");
moonTexture.colorSpace = THREE.SRGBColorSpace;
const mercuryTexture = textureLoader.load("/textures/2k_mercury.jpg");
mercuryTexture.colorSpace = THREE.SRGBColorSpace;
const venusTexture = textureLoader.load("/textures/2k_venus_surface.jpg");
venusTexture.colorSpace = THREE.SRGBColorSpace;
const marsTexture = textureLoader.load("/textures/2k_mars.jpg");
marsTexture.colorSpace = THREE.SRGBColorSpace;
const milkywayTexture = textureLoader.load("/textures/2k_stars_milky_way.jpg");
milkywayTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = milkywayTexture;

// initialize the camera
const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.1,
  400
);

// add lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 2, 500);
sunLight.position.set(10, 10, 10);
scene.add(sunLight);

// geometry & materials
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
// Sun sphere
const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture }); 
// Use MeshBasicMaterial so it always "glows"
const sun = new THREE.Mesh(sphereGeometry, sunMaterial);
sun.scale.setScalar(5);
scene.add(sun);



// reusable materials
const materials = {
  mercury: new THREE.MeshStandardMaterial({ map: mercuryTexture }),
  venus: new THREE.MeshStandardMaterial({ map: venusTexture }),
  earth: new THREE.MeshStandardMaterial({ map: earthTexture }),
  moon: new THREE.MeshStandardMaterial({ map: moonTexture }),
  mars: new THREE.MeshStandardMaterial({ map: marsTexture }),
  jupiter: new THREE.MeshStandardMaterial({ color: "brown" }),
  saturn: new THREE.MeshStandardMaterial({ color: "goldenrod" }),
  uranus: new THREE.MeshStandardMaterial({ color: "lightblue" }),
  neptune: new THREE.MeshStandardMaterial({ color: "blue" }),
};

// planet definitions
const planets = [
  { name: "mercury", radius: 0.38, distance: 15, material: materials.mercury, moons: [] },
  { name: "venus", radius: 0.95, distance: 22, material: materials.venus, moons: [] },
  {
    name: "earth",
    radius: 1,
    distance: 30,
    material: materials.earth,
    moons: [{ name: "moon", radius: 0.27, distance: 3, material: materials.moon }],
  },
  {
    name: "mars",
    radius: 0.53,
    distance: 40,
    material: materials.mars,
    moons: [
      { name: "phobos", radius: 0.1, distance: 2, material: materials.moon },
      { name: "deimos", radius: 0.07, distance: 3, material: materials.moon },
    ],
  },
];

// build planet meshes
const planetMeshes = planets.map((planet) => {
  const planetMesh = new THREE.Mesh(sphereGeometry, planet.material);
  planetMesh.scale.setScalar(planet.radius);
  planetMesh.userData = { distance: planet.distance, angle: Math.random() * Math.PI * 2 };

  scene.add(planetMesh);

  planet.moons.forEach((moon) => {
    const moonMesh = new THREE.Mesh(sphereGeometry, moon.material);
    moonMesh.scale.setScalar(moon.radius);
    moonMesh.userData = { distance: moon.distance, angle: Math.random() * Math.PI * 2 };
    planetMesh.add(moonMesh);
  });

  return planetMesh;
});

// camera
camera.position.set(0, 5, 100);

// renderer
const canvas = document.querySelector("canvas.threejs");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxDistance = 200;
controls.minDistance = 20;

// resize listener
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// clock
const clock = new THREE.Clock();

// render loop
const renderloop = () => {
  const elapsed = clock.getElapsedTime();

  // orbit planets
  planetMeshes.forEach((mesh, i) => {
    const planet = planets[i];
    mesh.userData.angle += 0.001; // slow orbit
    mesh.position.x = Math.cos(mesh.userData.angle) * planet.distance;
    mesh.position.z = Math.sin(mesh.userData.angle) * planet.distance;

    // orbit moons
    mesh.children.forEach((moon) => {
      moon.userData.angle += 0.01;
      moon.position.x = Math.cos(moon.userData.angle) * moon.userData.distance;
      moon.position.z = Math.sin(moon.userData.angle) * moon.userData.distance;
    });
  });

  controls.update();
  renderer.render(scene, camera);
  window.requestAnimationFrame(renderloop);
};

renderloop();
