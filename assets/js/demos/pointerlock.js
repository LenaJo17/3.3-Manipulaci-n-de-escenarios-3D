import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export function initPointerlock(container) {

    container.innerHTML = `
        <div id="blocker" style="
            position:absolute;
            width:100%;
            height:100%;
            background-color:rgba(0,0,0,0.5);
            display:flex;
            justify-content:center;
            align-items:center;
            cursor:pointer;
            z-index:10;
        ">
            <div style="color:white; text-align:center; font-family:sans-serif;">
                <p style="font-size:40px">Click to play</p>
                <p>Move: WASD<br>Jump: SPACE<br>Look: MOUSE</p>
            </div>
        </div>
    `;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeeeeee);
    scene.fog = new THREE.Fog(0xeeeeee, 0, 750);

    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 1, 1000);
    camera.position.y = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const controls = new PointerLockControls(camera, renderer.domElement);
    scene.add(controls.object);

    // Luces
    const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
    light.position.set(0, 200, 0);
    scene.add(light);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(100, 100, 50);
    scene.add(dirLight);

    // Suelo con relieve
    const floorGeometry = new THREE.PlaneGeometry(2000, 2000, 100, 100);
    floorGeometry.rotateX(-Math.PI / 2);

    const pos = floorGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        pos.setY(i, Math.random() * 2);
    }
    floorGeometry.computeVertexNormals();

    const floor = new THREE.Mesh(
        floorGeometry,
        new THREE.MeshStandardMaterial({ color: 0x999999 })
    );
    scene.add(floor);

    // Cubos
    const boxGeometry = new THREE.BoxGeometry(20, 20, 20);
    for (let i = 0; i < 500; i++) {
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.7, 0.5),
            flatShading: true
        });

        const box = new THREE.Mesh(boxGeometry, material);
        box.position.set(
            Math.random() * 1600 - 800,
            10,
            Math.random() * 1600 - 800
        );
        scene.add(box);
    }

    // Movimiento
    let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
    let canJump = false;

    const velocity = new THREE.Vector3();
    const direction = new THREE.Vector3();

    const onKeyDown = (e) => {
        switch (e.code) {
            case 'KeyW':
            case 'ArrowUp': moveForward = true; break;
            case 'KeyA':
            case 'ArrowLeft': moveLeft = true; break;
            case 'KeyS':
            case 'ArrowDown': moveBackward = true; break;
            case 'KeyD':
            case 'ArrowRight': moveRight = true; break;
            case 'Space':
                if (canJump) velocity.y += 350;
                canJump = false;
                break;
        }
    };

    const onKeyUp = (e) => {
        switch (e.code) {
            case 'KeyW':
            case 'ArrowUp': moveForward = false; break;
            case 'KeyA':
            case 'ArrowLeft': moveLeft = false; break;
            case 'KeyS':
            case 'ArrowDown': moveBackward = false; break;
            case 'KeyD':
            case 'ArrowRight': moveRight = false; break;
        }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Bloqueo
    const blocker = container.querySelector('#blocker');

    blocker.addEventListener('click', () => controls.lock());

    controls.addEventListener('lock', () => blocker.style.display = 'none');
    controls.addEventListener('unlock', () => blocker.style.display = 'flex');

    let prevTime = performance.now();

    renderer.setAnimationLoop((time) => {

        if (controls.isLocked) {

            const delta = (time - prevTime) / 1000;

            velocity.x -= velocity.x * 10.0 * delta;
            velocity.z -= velocity.z * 10.0 * delta;
            velocity.y -= 9.8 * 100.0 * delta;

            direction.z = Number(moveForward) - Number(moveBackward);
            direction.x = Number(moveRight) - Number(moveLeft);
            direction.normalize();

            if (moveForward || moveBackward) velocity.z -= direction.z * 400.0 * delta;
            if (moveLeft || moveRight) velocity.x -= direction.x * 400.0 * delta;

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
        scene.clear();
    };
}