import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

export function initTransform(container) {

    container.innerHTML = `
        <div style="
            position:absolute;
            top:10px;
            width:100%;
            text-align:center;
            color:white;
            font-family:monospace;
            font-size:13px;
            pointer-events:none;
        ">
            "W" translate | "E" rotate | "R" scale | "+/-" size<br>
            "Q" world/local | "Shift" snap<br>
            "X/Y/Z" axis | "Space" enable<br>
            "Esc" reset | "C" camera
        </div>
    `;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
        50,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );
    camera.position.set(3, 3, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Grid grande como demo
    scene.add(new THREE.GridHelper(10, 20, 0x888888, 0x444444));

    // Luces
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(1, 1, 1);
    scene.add(light);

    // Cubo
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(),
        new THREE.MeshStandardMaterial({
            color: 0x888888,
            roughness: 0.5,
            metalness: 0.1
        })
    );
    scene.add(mesh);

    // Controles
    const orbit = new OrbitControls(camera, renderer.domElement);

    const control = new TransformControls(camera, renderer.domElement);
    control.attach(mesh);
    scene.add(control);

    control.addEventListener('dragging-changed', (event) => {
        orbit.enabled = !event.value;
    });

    // Teclado
    const onKeyDown = (event) => {
        switch (event.key.toLowerCase()) {
            case 'q':
                control.setSpace(control.space === 'local' ? 'world' : 'local');
                break;
            case 'w':
                control.setMode('translate');
                break;
            case 'e':
                control.setMode('rotate');
                break;
            case 'r':
                control.setMode('scale');
                break;
            case ' ':
                control.enabled = !control.enabled;
                break;
        }
    };

    window.addEventListener('keydown', onKeyDown);

    // Render loop
    renderer.setAnimationLoop(() => {
        renderer.render(scene, camera);
    });

    // Resize
    const onResize = () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', onResize);

    return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', onResize);
        control.dispose();
        orbit.dispose();
        renderer.dispose();
        container.innerHTML = '';
    };
}