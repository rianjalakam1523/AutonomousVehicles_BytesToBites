import * as THREE from 'three';

export function createAIModule(scene) {
    const aiGroup = new THREE.Group();
    aiGroup.position.set(45, 0, 45);

    const networkGroup = new THREE.Group();
    networkGroup.position.set(0, 2.5, 0);
    aiGroup.add(networkGroup);

    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const activeNodeMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const linkMat = new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.7 });

    let currentLayers = [4, 6, 6, 2];
    let nodeMeshes = [];

    function buildNetwork(layers) {
        networkGroup.clear();
        nodeMeshes.length = 0; // Clear array in-place to preserve reference

        const layerSpacing = 1.6;
        const startX = -((layers.length - 1) * layerSpacing) / 2;
        const layerNodes = [];

        layers.forEach((nodeCount, lIndex) => {
            const x = startX + lIndex * layerSpacing;
            const columnNodes = [];
            const nodeSpacing = 0.55;
            const startY = -((nodeCount - 1) * nodeSpacing) / 2;

            for (let n = 0; n < nodeCount; n++) {
                const y = startY + n * nodeSpacing;
                const nodeGeo = new THREE.SphereGeometry(0.14, 16, 16);
                const mat = (lIndex === 0 || lIndex === layers.length - 1) ? activeNodeMat : nodeMat;
                const node = new THREE.Mesh(nodeGeo, mat);
                node.position.set(x, y, 0);
                networkGroup.add(node);
                columnNodes.push(node);
                nodeMeshes.push(node);
            }
            layerNodes.push(columnNodes);
        });

        for (let l = 0; l < layerNodes.length - 1; l++) {
            const currentLayer = layerNodes[l];
            const nextLayer = layerNodes[l + 1];

            currentLayer.forEach(nodeA => {
                nextLayer.forEach(nodeB => {
                    const points = [nodeA.position, nodeB.position];
                    const geo = new THREE.BufferGeometry().setFromPoints(points);
                    const link = new THREE.Line(geo, linkMat);
                    networkGroup.add(link);
                });
            });
        }
    }

    buildNetwork(currentLayers);

    const presets = {
        mlp: [4, 6, 6, 2],
        cnn: [8, 12, 8, 4],
        transformer: [6, 10, 10, 6]
    };

    function applyPreset(presetName) {
        if (presets[presetName]) {
            currentLayers = presets[presetName];
            buildNetwork(currentLayers);
        }
    }

    let clockTime = 0;
    function update(dt) {
        clockTime += dt * 3;
        nodeMeshes.forEach((node, idx) => {
            const scale = 1 + Math.sin(clockTime + idx) * 0.12;
            node.scale.set(scale, scale, scale);
        });
    }

    scene.add(aiGroup);

    return {
        group: aiGroup,
        components: nodeMeshes,
        applyPreset,
        update,
        position: aiGroup.position
    };
}
