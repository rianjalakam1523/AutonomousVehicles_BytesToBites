import * as THREE from 'three';

export function createCircuitModule(scene) {
    const circuitGroup = new THREE.Group();
    circuitGroup.position.set(45, 0, -45); // Station sector

    // 1. Breadboard Base
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.2, metalness: 0.9 });
    const breadboard = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.25, 4.5), boardMat);
    breadboard.position.set(0, 1.0, 0);
    circuitGroup.add(breadboard);

    // Breadboard border highlight (created before adding to group)
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(6.5, 0.25, 4.5));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });
    const boardEdges = new THREE.LineSegments(edgeGeo, edgeMat);
    boardEdges.position.set(0, 1.0, 0);
    circuitGroup.add(boardEdges);

    // 2. Oscilloscope / HUD Screen
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);

    const screenMat = new THREE.MeshBasicMaterial({ map: texture });
    const screenGeo = new THREE.PlaneGeometry(3.6, 2.2);
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 2.6, -1.5);
    circuitGroup.add(screen);

    // 3. Structured Components & Interactive Copper Traces
    const componentGroup = new THREE.Group();
    
    // Wire routing path variants
    const wirePaths = [
        [
            new THREE.Vector3(-2.2, 1.15, -0.8),
            new THREE.Vector3(-1.6, 1.15, -0.8),
            new THREE.Vector3(-0.8, 1.15, 0.4),
            new THREE.Vector3(0.5, 1.15, 0.4),
            new THREE.Vector3(1.8, 1.15, 0.5)
        ], // Path A: Standard Route
        [
            new THREE.Vector3(-2.2, 1.15, -0.8),
            new THREE.Vector3(-1.2, 1.15, -1.5),
            new THREE.Vector3(0.0, 1.15, -1.5),
            new THREE.Vector3(1.0, 1.15, -0.5),
            new THREE.Vector3(1.8, 1.15, 0.5)
        ], // Path B: High-Bridge Jumper
        [
            new THREE.Vector3(-2.2, 1.15, -0.8),
            new THREE.Vector3(-2.0, 1.15, 1.2),
            new THREE.Vector3(0.2, 1.15, 1.2),
            new THREE.Vector3(1.8, 1.15, 0.5)
        ]  // Path C: Low-Bus Route
    ];

    let currentWirePathIndex = 0;
    const traceMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, linewidth: 3 });
    const traceGeo = new THREE.BufferGeometry().setFromPoints(wirePaths[0]);
    const copperTrace = new THREE.Line(traceGeo, traceMat);
    copperTrace.userData = { id: 'W1', type: 'Copper Jumper Wire', pathIndex: 0 };
    componentGroup.add(copperTrace);

    // Reusable component materials
    const resMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.5 });
    const indMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });

    // Component R1
    const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2), resMat);
    r1.rotation.z = Math.PI / 2;
    r1.position.set(-1.8, 1.25, -0.8);
    r1.userData = { id: 'R1', type: 'Resistor', value: '4.7 kΩ', stateIndex: 0 };
    componentGroup.add(r1);

    // Component R2
    const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2), resMat);
    r2.rotation.x = Math.PI / 2;
    r2.position.set(-0.2, 1.25, -0.2);
    r2.userData = { id: 'R2', type: 'Resistor', value: '1.2 kΩ', stateIndex: 0 };
    componentGroup.add(r2);

    // Transistor IC Chip (Q1)
    const icMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.2 });
    const q1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.8), icMat);
    q1.position.set(0.5, 1.3, 0.4);
    q1.userData = { id: 'Q1', type: 'IC / Transistor', gain: 'hFE 180' };
    componentGroup.add(q1);

    // Output LED Indicator
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), ledMat);
    led.position.set(1.8, 1.3, 0.5);
    led.userData = { id: 'LED1', type: 'Diode', status: 'Active' };
    componentGroup.add(led);

    circuitGroup.add(componentGroup);
    scene.add(circuitGroup);

    // Function to cycle component type when clicked
    function cycleComponent(mesh) {
        if (!mesh.userData.stateIndex && mesh.userData.stateIndex !== 0) return;
        
        mesh.userData.stateIndex = (mesh.userData.stateIndex + 1) % 3;
        const state = mesh.userData.stateIndex;

        if (state === 0) {
            mesh.material = resMat;
            mesh.scale.set(1, 1, 1);
            mesh.userData.type = 'Resistor';
            mesh.userData.value = '4.7 kΩ';
        } else if (state === 1) {
            mesh.material = capMat;
            mesh.scale.set(0.6, 1.8, 1.8);
            mesh.userData.type = 'Capacitor';
            mesh.userData.value = '220 µF';
        } else if (state === 2) {
            mesh.material = indMat;
            mesh.scale.set(1.2, 1.2, 1.2);
            mesh.userData.type = 'Inductor';
            mesh.userData.value = '10 mH';
        }
    }

    // Function to re-route/move the wire path when clicked
    function cycleWirePath(lineMesh) {
        currentWirePathIndex = (currentWirePathIndex + 1) % wirePaths.length;
        lineMesh.geometry.dispose();
        lineMesh.geometry = new THREE.BufferGeometry().setFromPoints(wirePaths[currentWirePathIndex]);
        lineMesh.userData.pathIndex = currentWirePathIndex;
        lineMesh.userData.value = `Routing Layout #${currentWirePathIndex + 1}`;
    }

    // Oscilloscope Waveform Renderer
    let time = 0;
    function updateWaveform(voltage = 12.0, frequency = 60.0) {
        time += 0.05;
        ctx.fillStyle = '#040b18';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.lineWidth = 1;
        for (let y = 40; y < canvas.height; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(`CIRCUIT SCHEMATIC // V: ${voltage}V f: ${frequency}Hz`, 20, 30);

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        for (let x = 20; x < canvas.width - 20; x++) {
            const t = (x / canvas.width) * Math.PI * 4 + time * (frequency * 0.05);
            const mult = currentWirePathIndex === 1 ? 1.4 : (currentWirePathIndex === 2 ? 0.8 : 1.0);
            const waveY = canvas.height / 2 - Math.sin(t * mult) * (voltage * 3.5);
            if (x === 20) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
        texture.needsUpdate = true;

        ledMat.color.setHSL(0.38, 1.0, Math.min(0.85, 0.2 + (voltage / 48) * 0.65));
    }

    return {
        group: circuitGroup,
        components: [copperTrace, r1, r2, q1, led],
        cycleComponent,
        cycleWirePath,
        update: updateWaveform,
        position: circuitGroup.position
    };
}
