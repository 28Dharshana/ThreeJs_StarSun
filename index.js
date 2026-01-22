import * as THREE from "three";
import { OrbitControls } from "jsm/controls/OrbitControls.js";

// create renderer
const w = window.innerWidth;
const h = window.innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
renderer.setPixelRatio(window.devicePixelRatio); 
document.body.appendChild(renderer.domElement);

// create Camera
const fov = 75;
const aspect = w / h;
const near = 0.1;
const far = 1000;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
camera.position.set(0, 2, 8); 

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; 

// Star creation
const Starcount = 8000; 
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(Starcount * 3);
for(let i = 0; i < Starcount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 1000;
}
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7, 
    transparent: true,
    blending: THREE.AdditiveBlending
});
const Field = new THREE.Points(geometry, material);
scene.add(Field);

// Sun Creation
const sun_geo = new THREE.SphereGeometry(1.2, 32, 32);
const sun_material = new THREE.MeshBasicMaterial({ color: 0xff4400 });
const sun = new THREE.Mesh(sun_geo, sun_material);
scene.add(sun);

// Sun Glow
const glowGeo = new THREE.SphereGeometry(1.5, 32, 32);
const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffaa00,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending
});
const sunGlow = new THREE.Mesh(glowGeo, glowMat);
scene.add(sunGlow);

// Sun Light
const sunlight = new THREE.PointLight(0xffffff, 100, 200);
scene.add(sunlight);

// Earth
const loader = new THREE.TextureLoader();
const earthGeometry = new THREE.SphereGeometry(0.6, 32, 32);
const earthMaterial = new THREE.MeshStandardMaterial({
    map: loader.load("./8k_earth_daymap.jpg"),
    roughness: 0.7,
    metalness: 0.1
});
const earth = new THREE.Mesh(earthGeometry, earthMaterial);  
scene.add(earth);

const ambient = new THREE.AmbientLight(0x222222);
scene.add(ambient);

// animation loop
let starspeed = 1.5;
let orbitangle = 0;

function animation(t = 0) {
    requestAnimationFrame(animation);
    
    const starpos = geometry.attributes.position.array;
    for(let i = 0; i < Starcount; i++) {
        let Z_index = i * 3 + 2;
        starpos[Z_index] += starspeed;
        if(starpos[Z_index] > 500) starpos[Z_index] = -500;
    }
    geometry.attributes.position.needsUpdate = true;

    orbitangle += 0.005;
    const orbitRad = 5;
    earth.position.x = Math.cos(orbitangle) * orbitRad;
    earth.position.z = Math.sin(orbitangle) * orbitRad;
    earth.rotation.y += 0.01;
    
    const pulse = 1 + Math.sin(t * 0.002) * 0.05;
    sunGlow.scale.setScalar(pulse);

    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

animation();