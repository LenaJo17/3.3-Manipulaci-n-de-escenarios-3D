import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export function initPointerlock(container) {

    container.innerHTML = `
        <div id="blocker">
            <div id="instructions">
                <h1>Click to play</h1>
                <p>Move: WASD<br>Jump: SPACE<br>Look: MOUSE</p>
            </div>
        </div>
    `;

    // ESCENA
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.Fog(0xffffff, 0, 750);

    // CÁMARA
    const camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        1,
        1000
    );
    camera.position.y = 10;

    // RENDER
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);

    // 🔥 CLAVE para que funcionen las teclas
    renderer.domElement.setAttribute('tabindex', '0');

    container.appendChild(renderer.domElement);

    // CONTROLES
    const controls = new PointerLockControls(camera, renderer.domElement);
    scene.add(controls.object);

    // LUZ
    const light = new THREE.HemisphereLight(0xeeeeff, 0x777788, 2.5);
    light.position.set(0.5, 1, 0.75);
    scene.add(light);

    // =========================
    // 🔥 SUELO (diamante)
    // =========================
    const floorGeometry = new THREE.PlaneGeometry(2000, 2000, 100, 100);
    floorGeometry.rotateX(-Math.PI / 2);

    const position = floorGeometry.attributes.position;
    const colors = [];
    const color = new THREE.Color();

    for (let i = 0; i < position.count; i++) {
        const y = Math.random() * 2;
        position.setY(i, y);

        color.setHSL(0.6 + Math.random() * 0.2, 0.8, 0.7);
        colors.push(color.r, color.g, color.b);
    }

    floorGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    floorGeometry.computeVertexNormals();

    const floorMaterial = new THREE.MeshLambertMaterial({
        vertexColors: true,
        flatShading: true
    });

    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    scene.add(floor);

    // =========================
    // 🔥 CUBOS (diamante)
    // =========================
    const boxGeometry = new THREE.BoxGeometry(20, 20, 20);
    const boxColors = [];
    const boxColor = new THREE.Color();

    for (let i = 0; i < boxGeometry.attributes.position.count; i++) {
        boxColor.setHSL(0.6 + Math.random() * 0.2, 0.8, 0.7);
        boxColors.push(boxColor.r, boxColor.g, boxColor.b);
    }

    boxGeometry.setAttribute('color', new THREE.Float32BufferAttribute(boxColors, 3));
    boxGeometry.computeVertexNormals();

    for (let i = 0; i < 500; i++) {

        const material = new THREE.MeshLambertMaterial({
            vertexColors: true,
            flatShading: true
        });

        const box = new THREE.Mesh(boxGeometry, material);

        box.position.x = Math.floor(Math.random() * 20 - 10) * 20;
        box.position.y = Math.floor(Math.random() * 20) * 20 + 10;
        box.position.z = Math.floor(Math.random() * 20 - 10) * 20;

        scene.add(box);
    }

    // =========================
    // 🎮 MOVIMIENTO
    // =========================
    let moveForward = false;
    let moveBackward = false;
    let moveLeft = false;
    let moveRight = false;
    let canJump = false;

    const velocity = new THREE.Vector3();
    const direction = new THREE.Vector3();

    const onKeyDown = (event) => {

        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW': moveForward = true; break;

            case 'ArrowLeft':
            case 'KeyA': moveLeft = true; break;

            case 'ArrowDown':
            case 'KeyS': moveBackward = true; break;

            case 'ArrowRight':
            case 'KeyD': moveRight = true; break;

            case 'Space':
                if (canJump) velocity.y += 350;
                canJump = false;
                break;
        }
    };

    const onKeyUp = (event) => {

        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW': moveForward = false; break;

            case 'ArrowLeft':
            case 'KeyA': moveLeft = false; break;

            case 'ArrowDown':
            case 'KeyS': moveBackward = false; break;

            case 'ArrowRight':
            case 'KeyD': moveRight = false; break;
        }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    const blocker = container.querySelector('#blocker');

    // 🔥 FIX PRINCIPAL (FOCO)
    blocker.addEventListener('click', () => {
        controls.lock();
        renderer.domElement.focus(); // 👈 ESTO ARREGLA LAS TECLAS
    });

    controls.addEventListener('lock', () => {
        blocker.style.display = 'none';
    });

    controls.addEventListener('unlock', () => {
        blocker.style.display = 'flex';
    });

    let prevTime = performance.now();

    renderer.setAnimationLoop((time) => {

        if (controls.isLocked === true) {

            const delta = (time - prevTime) / 1000;

            velocity.x -= velocity.x * 10.0 * delta;
            velocity.z -= velocity.z * 10.0 * delta;
            velocity.y -= 9.8 * 100.0 * delta;

            direction.z = Number(moveForward) - Number(moveBackward);
            direction.x = Number(moveRight) - Number(moveLeft);
            direction.normalize();

            if (moveForward || moveBackward)
                velocity.z -= direction.z * 400.0 * delta;

            if (moveLeft || moveRight)
                velocity.x -= direction.x * 400.0 * delta;

            controls.moveRight(-velocity.x * delta);
            controls.moveForward(-velocity.z * delta);

            controls.object.position.y += velocity.y * delta;

            if (controls.object.position.y < 10) {
                velocity.y = 0;
                controls.object.position.y = 10;
                canJump = true;
            }
        }

        prevTime = time;
        renderer.render(scene, camera);
    });

    return () => {
        renderer.setAnimationLoop(null);
        controls.unlock();
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
        renderer.dispose();
        container.innerHTML = '';
    };
}