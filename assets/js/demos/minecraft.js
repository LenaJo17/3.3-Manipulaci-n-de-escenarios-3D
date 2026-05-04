import * as THREE from 'three';
import { FirstPersonControls } from 'three/addons/controls/FirstPersonControls.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

export function initMinecraft(container) {
    const worldWidth = 128, worldDepth = 128;
    const worldHalfWidth = worldWidth / 2, worldHalfDepth = worldDepth / 2;
    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbfd1e5);
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 20000);
    
    const data = generateHeight(worldWidth, worldDepth);
    camera.position.y = getY(worldWidth, data, worldHalfWidth, worldHalfDepth) * 100 + 100;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const geometries = [];
    const matrix = new THREE.Matrix4();

    // --- DEFINICIÓN DE LAS 6 CARAS CON SUS MAPPINGS UV ---
    const pxGeometry = new THREE.PlaneGeometry(100, 100);
    pxGeometry.attributes.uv.array[1] = 0.5; pxGeometry.attributes.uv.array[3] = 0.5;
    pxGeometry.rotateY(Math.PI / 2); pxGeometry.translate(50, 0, 0);

    const nxGeometry = new THREE.PlaneGeometry(100, 100);
    nxGeometry.attributes.uv.array[1] = 0.5; nxGeometry.attributes.uv.array[3] = 0.5;
    nxGeometry.rotateY(-Math.PI / 2); nxGeometry.translate(-50, 0, 0);

    const pyGeometry = new THREE.PlaneGeometry(100, 100);
    pyGeometry.attributes.uv.array[5] = 0.5; pyGeometry.attributes.uv.array[7] = 0.5;
    pyGeometry.rotateX(-Math.PI / 2); pyGeometry.translate(0, 50, 0);

    const nyGeometry = new THREE.PlaneGeometry(100, 100);
    nyGeometry.attributes.uv.array[1] = 0.5; nyGeometry.attributes.uv.array[3] = 0.5;
    nyGeometry.rotateX(Math.PI / 2); nyGeometry.translate(0, -50, 0);

    const pzGeometry = new THREE.PlaneGeometry(100, 100);
    pzGeometry.attributes.uv.array[1] = 0.5; pzGeometry.attributes.uv.array[3] = 0.5;
    pzGeometry.translate(0, 0, 50);

    const nzGeometry = new THREE.PlaneGeometry(100, 100);
    nzGeometry.attributes.uv.array[1] = 0.5; nzGeometry.attributes.uv.array[3] = 0.5;
    nzGeometry.rotateY(Math.PI); nzGeometry.translate(0, 0, -50);

    // --- CONSTRUCCIÓN DEL MUNDO 3D ---
    for (let z = 0; z < worldDepth; z++) {
        for (let x = 0; x < worldWidth; x++) {
            const h = getY(worldWidth, data, x, z);
            matrix.makeTranslation(x * 100 - worldHalfWidth * 100, h * 100, z * 100 - worldHalfDepth * 100);
            
            // Añadimos todas las caras del bloque al array de geometrías
            geometries.push(pxGeometry.clone().applyMatrix4(matrix));
            geometries.push(nxGeometry.clone().applyMatrix4(matrix));
            geometries.push(pyGeometry.clone().applyMatrix4(matrix));
            geometries.push(nyGeometry.clone().applyMatrix4(matrix));
            geometries.push(pzGeometry.clone().applyMatrix4(matrix));
            geometries.push(nzGeometry.clone().applyMatrix4(matrix));
        }
    }

    const geometry = BufferGeometryUtils.mergeGeometries(geometries);
    
    // CARGA DE LA TEXTURA
    const texture = new THREE.TextureLoader().load('assets/textures/atlas.png');
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map: texture, side: THREE.DoubleSide }));
    scene.add(mesh);

    scene.add(new THREE.AmbientLight(0xeeeeee, 3));
    const light = new THREE.DirectionalLight(0xffffff, 12);
    light.position.set(1, 1, 0.5).normalize();
    scene.add(light);

    const controls = new FirstPersonControls(camera, renderer.domElement);
    controls.movementSpeed = 1000;
    controls.lookSpeed = 0.125;

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        controls.update(clock.getDelta());
        renderer.render(scene, camera);
    }
    animate();
}

function generateHeight(width, height) {
    const data = [], perlin = new ImprovedNoise(), size = width * height, z = Math.random() * 100;
    let quality = 2;
    for (let j = 0; j < 4; j++) {
        if (j === 0) for (let i = 0; i < size; i++) data[i] = 0;
        for (let i = 0; i < size; i++) {
            const x = i % width, y = (i / width) | 0;
            data[i] += perlin.noise(x / quality, y / quality, z) * quality;
        }
        quality *= 4;
    }
    return data;
}

function getY(width, data, x, z) {
    return (data[x + z * width] * 0.15) | 0;
}