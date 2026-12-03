import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { createCircuitModule } from './circuitModule.js';
import { createAIModule } from './aiModule.js?v=3';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x090d16, 0.018);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
camera.position.set(-7, 6, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('viewport').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);
scene.add(new THREE.GridHelper(120, 120, 0x1e293b, 0x0f172a));

// --- 1. Vehicle Showcase Object ---
const vehicleGroup = new THREE.Group();
const chassisMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.4, roughness: 0.3 });
const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.1), chassisMat);
chassis.position.y = 0.4;
vehicleGroup.add(chassis);
scene.add(vehicleGroup);

// --- 2. Initialize Modular Workstations ---
const circuitStation = createCircuitModule(scene);
const aiStation = createAIModule(scene);

// --- 3. Dynamic HTML5 Canvas Textures for Financial Monitors ---
function createScreenCanvas(width = 512, height = 320) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    return { canvas, ctx, texture };
}

const leftMonitorTex = createScreenCanvas();
const centerMonitorTex = createScreenCanvas();
const rightMonitorTex = createScreenCanvas();

let priceHistory = Array.from({ length: 40 }, (_, i) => 100 + Math.sin(i * 0.3) * 5);
let barValues = [65, 40, 85, 50, 72, 30];

function updateFinancialScreens(roi = 8.5, vol = 0.18) {
    const { ctx: cCtx, canvas: cCan, texture: cTex } = centerMonitorTex;
    cCtx.fillStyle = '#040b18';
    cCtx.fillRect(0, 0, cCan.width, cCan.height);
    
    cCtx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
    cCtx.lineWidth = 1;
    for (let y = 40; y < cCan.height; y += 40) {
        cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(cCan.width, y); cCtx.stroke();
    }

    cCtx.fillStyle = '#38bdf8';
    cCtx.font = 'bold 18px monospace';
    cCtx.fillText('COMPUTATIONAL FINANCE // EQUITY PATH', 20, 30);
    cCtx.fillStyle = '#34d399';
    cCtx.fillText(`ROI: ${roi.toFixed(2)}% | VOL: ${vol.toFixed(2)}`, 20, 55);

    cCtx.strokeStyle = '#34d399';
    cCtx.lineWidth = 3;
    cCtx.beginPath();
    priceHistory.forEach((val, idx) => {
        const x = 20 + (idx / (priceHistory.length - 1)) * (cCan.width - 40);
        const y = cCan.height - 30 - ((val - 70) / 60) * (cCan.height - 100);
        if (idx === 0) cCtx.moveTo(x, y);
        else cCtx.lineTo(x, y);
    });
    cCtx.stroke();
    cTex.needsUpdate = true;

    const { ctx: lCtx, canvas: lCan, texture: lTex } = leftMonitorTex;
    lCtx.fillStyle = '#040b18';
    lCtx.fillRect(0, 0, lCan.width, lCan.height);
    lCtx.fillStyle = '#38bdf8';
    lCtx.font = 'bold 18px monospace';
    lCtx.fillText('PORTFOLIO RISK WEIGHTS', 20, 30);

    const labels = ['EQT', 'BND', 'FX', 'CMD', 'DRV', 'CRY'];
    barValues.forEach((val, i) => {
        const barW = 50;
        const x = 35 + i * 75;
        const barH = (val / 100) * 200;
        const y = lCan.height - 45 - barH;

        lCtx.fillStyle = i % 2 === 0 ? '#0284c7' : '#38bdf8';
        lCtx.fillRect(x, y, barW, barH);
        lCtx.fillStyle = '#94a3b8';
        lCtx.font = '14px monospace';
        lCtx.fillText(labels[i], x + 10, lCan.height - 20);
    });
    lTex.needsUpdate = true;

    const { ctx: rCtx, canvas: rCan, texture: rTex } = rightMonitorTex;
    rCtx.fillStyle = '#040b18';
    rCtx.fillRect(0, 0, rCan.width, rCan.height);
    rCtx.fillStyle = '#38bdf8';
    rCtx.font = 'bold 18px monospace';
    rCtx.fillText('STOCHASTIC GREEKS & VAR', 20, 30);

    const sharpe = (roi / (vol * 25 + 0.1)).toFixed(2);
    const var95 = (-1.645 * vol * 100).toFixed(2);
    const rows = [
        `SHARPE RATIO : ${sharpe}`,
        `95% VaR      : ${var95}%`,
        `DELTA (Δ)    : ${(0.5 + roi * 0.01).toFixed(3)}`,
        `GAMMA (Γ)    : ${(vol * 0.12).toFixed(4)}`,
        `VEGA  (ν)    : ${(vol * 18.4).toFixed(2)}`,
        `ENGINE       : JETSON ORIN CUDA`
    ];
    rCtx.fillStyle = '#e2e8f0';
    rCtx.font = '16px monospace';
    rows.forEach((txt, idx) => {
        rCtx.fillText(txt, 25, 75 + idx * 36);
    });
    rTex.needsUpdate = true;
}
updateFinancialScreens();

// --- 4. Massive Financial Supercomputer Terminal (Distant Sector) ---
const terminalGroup = new THREE.Group();
terminalGroup.position.set(-45, 0, -45);

const consoleMat = new THREE.MeshStandardMaterial({ color: 0x0b1329, roughness: 0.1, metalness: 0.9 });
const baseDesk = new THREE.Mesh(new THREE.BoxGeometry(9, 0.3, 3.5), consoleMat);
baseDesk.position.set(0, 1.0, 0);
terminalGroup.add(baseDesk);

const rackMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.2 });
const leftRack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.5, 2.0), rackMat);
leftRack.position.set(-5.5, 2.25, 0);
terminalGroup.add(leftRack);

const rightRack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.5, 2.0), rackMat);
rightRack.position.set(5.5, 2.25, 0);
terminalGroup.add(rightRack);

const lightStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
for (let i = -1.5; i <= 1.5; i += 0.75) {
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.05), lightStripMat);
    stripL.position.set(-4.5, 2.2 + i, 1.01);
    terminalGroup.add(stripL);

    const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.05), lightStripMat);
    stripR.position.set(4.5, 2.2 + i, 1.01);
    terminalGroup.add(stripR);
}

const screenFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });
const panelGeo = new THREE.PlaneGeometry(2.2, 1.4);
const frameGeo = new THREE.BoxGeometry(2.3, 1.5, 0.08);
const interactiveScreens = [];

const screenConfigs = [
    { idx: -2, mat: new THREE.MeshBasicMaterial({ map: leftMonitorTex.texture }), name: 'Risk Weights' },
    { idx: -1, mat: new THREE.MeshBasicMaterial({ map: leftMonitorTex.texture }), name: 'Allocation' },
    { idx: 0,  mat: new THREE.MeshBasicMaterial({ map: centerMonitorTex.texture }), name: 'Equity Curve' },
    { idx: 1,  mat: new THREE.MeshBasicMaterial({ map: rightMonitorTex.texture }), name: 'Greeks' },
    { idx: 2,  mat: new THREE.MeshBasicMaterial({ map: rightMonitorTex.texture }), name: 'VaR Matrix' }
];

screenConfigs.forEach(cfg => {
    const angle = cfg.idx * 0.32;
    const xPos = Math.sin(angle) * 3.8;
    const zPos = -Math.cos(angle) * 3.8 + 1.0;

    const screenObj = new THREE.Group();
    const frame = new THREE.Mesh(frameGeo, screenFrameMat);
    const display = new THREE.Mesh(panelGeo, cfg.mat);
    display.position.z = 0.05;
    display.userData = { isScreen: true, name: cfg.name };

    screenObj.add(frame);
    screenObj.add(display);
    screenObj.position.set(xPos, 3.2, zPos);
    screenObj.rotation.y = angle;

    terminalGroup.add(screenObj);
    interactiveScreens.push(display);
});

const coreGeo = new THREE.CylinderGeometry(0.6, 0.8, 3.0, 32, 1, true);
const coreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.4 });
const holoCore = new THREE.Mesh(coreGeo, coreMat);
holoCore.position.set(0, 2.5, -0.5);
holoCore.userData = { isCore: true };
terminalGroup.add(holoCore);

scene.add(terminalGroup);

// --- 5. TransformControls for Moving Terminal ---
const transformControls = new TransformControls(camera, renderer.domElement);
transformControls.size = 0.75;
scene.add(transformControls);
transformControls.attach(terminalGroup);
transformControls.enabled = false;

transformControls.addEventListener('dragging-changed', (event) => {
    controls.enabled = !event.value;
});

const moveBtn = document.getElementById('move-terminal-btn');
let isMovingTerminal = false;
moveBtn?.addEventListener('click', () => {
    isMovingTerminal = !isMovingTerminal;
    transformControls.enabled = isMovingTerminal;
    transformControls.visible = isMovingTerminal;
    moveBtn.classList.toggle('paused', isMovingTerminal);
    moveBtn.innerText = isMovingTerminal ? 'Move Computer: ON' : 'Move Computer: OFF';
});

// --- 6. Raycaster & Custom Cursor Setup ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const cursor = document.getElementById('custom-cursor');

window.addEventListener('mousemove', (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;

    if (document.getElementById('tab-circuits').classList.contains('active')) {
        cursor.style.display = 'block';
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        raycaster.params.Line.threshold = 0.3;
        const hits = raycaster.intersectObjects(circuitStation.components);
        if (hits.length > 0) {
            cursor.classList.add('hovered');
        } else {
            cursor.classList.remove('hovered');
        }
    } else {
        cursor.style.display = 'none';
    }
});

window.addEventListener('click', (event) => {
    if (event.target.closest('.hud-panel')) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    raycaster.params.Line.threshold = 0.3;

    if (document.getElementById('tab-circuits').classList.contains('active')) {
        const hits = raycaster.intersectObjects(circuitStation.components);
        if (hits.length > 0) {
            const hitObj = hits[0].object;
            if (hitObj.userData.id === 'W1') {
                circuitStation.cycleWirePath(hitObj);
                document.getElementById('tel-status').innerText = `RE-ROUTED: ${hitObj.userData.id}`;
                document.getElementById('tel-m1').innerText = `Layout: #${hitObj.userData.pathIndex + 1}`;
                document.getElementById('tel-m2').innerText = `Active Trace`;
            } else {
                circuitStation.cycleComponent(hitObj);
                document.getElementById('tel-status').innerText = `UPDATED: ${hitObj.userData.id}`;
                document.getElementById('tel-m1').innerText = `Type: ${hitObj.userData.type}`;
                document.getElementById('tel-m2').innerText = `Val: ${hitObj.userData.value || hitObj.userData.gain || 'Active'}`;
            }
        }
    } else {
        const hits = raycaster.intersectObjects([...interactiveScreens, holoCore]);
        if (hits.length > 0) {
            const hitObj = hits[0].object;
            if (hitObj.userData.isCore) {
                // Market shock logic
            } else if (hitObj.userData.isScreen) {
                const worldPos = new THREE.Vector3();
                hitObj.getWorldPosition(worldPos);
                const normal = new THREE.Vector3(0, 0, 1);
                normal.applyQuaternion(hitObj.getWorldQuaternion(new THREE.Quaternion()));
                targetCameraPos.copy(worldPos).addScaledVector(normal, 2.4);
                targetLookAt.copy(worldPos);
                isTransitioning = true;
                setTimeout(() => { isTransitioning = false; }, 1000);
            }
        }
    }
});

// --- 7. AI Preset Dropdown Change Handler ---
const aiPresetSelect = document.getElementById('ai-preset-select');
if (aiPresetSelect) {
    aiPresetSelect.addEventListener('change', (e) => {
        const preset = e.target.value;
        aiStation.applyPreset(preset);
        document.getElementById('tel-status').innerText = `AI: ${preset.toUpperCase()}`;
        document.getElementById('tel-domain').innerText = 'NEURAL NET';
        document.getElementById('tel-m1').innerText = `Arch: ${preset.toUpperCase()}`;
        document.getElementById('tel-m2').innerText = `Status: Active`;
    });
}

// --- 8. Camera Transition & WASD Controls ---
let targetCameraPos = new THREE.Vector3(-7, 6, 7);
let targetLookAt = new THREE.Vector3(0, 0, 0);
let isTransitioning = false;

const keys = { w: false, a: false, s: false, d: false };
window.addEventListener('keydown', (e) => {
    if (['input', 'textarea'].includes(document.activeElement.tagName.toLowerCase())) return;
    const k = e.key.toLowerCase();
    if (k in keys) keys[k] = true;
});
window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k in keys) keys[k] = false;
});

function processCameraMovement() {
    if (isTransitioning) return;
    const panSpeed = 0.25;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0; dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x);

    if (keys.w) { camera.position.addScaledVector(dir, panSpeed); controls.target.addScaledVector(dir, panSpeed); }
    if (keys.s) { camera.position.addScaledVector(dir, -panSpeed); controls.target.addScaledVector(dir, -panSpeed); }
    if (keys.a) { camera.position.addScaledVector(side, -panSpeed); controls.target.addScaledVector(side, -panSpeed); }
    if (keys.d) { camera.position.addScaledVector(side, panSpeed); controls.target.addScaledVector(side, panSpeed); }
}

// --- 9. WebSocket & UI Bindings ---
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const ws = new WebSocket(`${wsProtocol}//${window.location.host}/ws/sim`);
const pauseBtn = document.getElementById('pause-btn');

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    vehicleGroup.position.set(data.pose.x, 0, data.pose.y);
    vehicleGroup.rotation.y = -data.pose.yaw;

    if (data.paused) {
        pauseBtn.classList.add('paused');
        pauseBtn.innerText = 'Resume Sim';
    } else {
        pauseBtn.classList.remove('paused');
        pauseBtn.innerText = 'Pause Sim';
    }
};

['voltage', 'frequency'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (id === 'voltage') document.getElementById('val-volt').innerText = val.toFixed(1);
            if (id === 'frequency') document.getElementById('val-freq').innerText = val.toFixed(1);
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ [id]: val }));
        });
    }
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        e.target.classList.add('active');
        const targetId = e.target.dataset.target;
        document.getElementById(targetId).classList.add('active');

        const domainName = targetId.replace('tab-', '');
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ domain: domainName }));
        }

        isTransitioning = true;
        if (domainName === 'finance') {
            const termPos = terminalGroup.position;
            targetCameraPos.set(termPos.x, termPos.y + 3.5, termPos.z + 4.5);
            targetLookAt.copy(termPos).add(new THREE.Vector3(0, 2.5, 0));
        } else if (domainName === 'circuits') {
            const circPos = circuitStation.position;
            targetCameraPos.set(circPos.x, circPos.y + 3.5, circPos.z + 4.5);
            targetLookAt.copy(circPos).add(new THREE.Vector3(0, 2.0, 0));
        } else if (domainName === 'ai') {
            const aiPos = aiStation.position;
            targetCameraPos.set(aiPos.x, aiPos.y + 3.5, aiPos.z + 4.5);
            targetLookAt.copy(aiPos).add(new THREE.Vector3(0, 2.0, 0));
        } else {
            targetCameraPos.set(-7, 6, 7);
            targetLookAt.set(0, 0, 0);
        }

        setTimeout(() => { isTransitioning = false; }, 1400);
    });
});

pauseBtn.addEventListener('click', () => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: 'toggle_pause' }));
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
    holoCore.rotation.y += 0.008;

    const voltage = parseFloat(document.getElementById('voltage')?.value || 12);
    const frequency = parseFloat(document.getElementById('frequency')?.value || 60);
    circuitStation.update(voltage, frequency);
    aiStation.update(0.016);

    if (isTransitioning) {
        camera.position.lerp(targetCameraPos, 0.06);
        controls.target.lerp(targetLookAt, 0.06);
    } else {
        processCameraMovement();
    }

    controls.update();
    renderer.render(scene, camera);
}
animate();
