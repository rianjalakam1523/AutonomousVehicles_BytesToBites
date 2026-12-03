import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene, Camera & Renderer
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x090d16, 0.025);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(-7, 6, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('viewport').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 2. Lighting & Environment Grid
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);
scene.add(new THREE.GridHelper(60, 60, 0x1e293b, 0x0f172a));

// 3. 3D Vehicle & Sensor Mount Assembly
const vehicleGroup = new THREE.Group();
const chassisMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.4, roughness: 0.3 });
const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.1), chassisMat);
chassis.position.y = 0.4;
vehicleGroup.add(chassis);

// LiDAR Turret & EM Field Cone
const turret = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
);
turret.position.set(0.4, 0.75, 0);
vehicleGroup.add(turret);

const coneMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, wireframe: false });
const sensorCone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.5, 24, 1, true), coneMat);
sensorCone.rotation.z = -Math.PI / 2;
sensorCone.position.set(2.2, 0.75, 0);
vehicleGroup.add(sensorCone);

scene.add(vehicleGroup);

// 4. Bidirectional WebSocket Bridge
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws/sim`);

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    // Update 3D Pose (mapping 2D XY plane to Three.js XZ ground plane)
    vehicleGroup.position.set(data.pose.x, 0, data.pose.y);
    vehicleGroup.rotation.y = -data.pose.yaw;

    // Thermodynamic color shift (Emerald -> Amber -> Red)
    const t = data.thermo.core_temp;
    chassisMat.color.setHex(t < 60 ? 0x10b981 : t < 80 ? 0xf59e0b : 0xef4444);

    // EM Noise visual opacity pulse
    coneMat.opacity = Math.max(0.05, data.em.confidence * 0.28);

    // Update HUD Readouts
    document.getElementById('tel-pose').innerText = `${data.pose.x.toFixed(1)}, ${data.pose.y.toFixed(1)}`;
    document.getElementById('tel-temp').innerText = `${t.toFixed(1)} °C (${data.thermo.power_w}W)`;
    document.getElementById('tel-snr').innerText = `${data.em.snr_db} dB`;
    document.getElementById('tel-conf').innerText = `${(data.em.confidence * 100).toFixed(1)}%`;
};

// Bind Sliders & Controls
['velocity', 'steering', 'em_noise'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById(`val-${id === 'velocity' ? 'vel' : id === 'steering' ? 'steer' : 'noise'}`).innerText = val.toFixed(2);
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ [id]: val }));
    });
});

document.getElementById('reset-btn').addEventListener('click', () => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: 'reset' }));
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

