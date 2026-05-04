import { initMinecraft } from './demos/minecraft.js';
import { initMap } from './demos/map.js';
import { initOrbit } from './demos/orbit.js';
import { initPointerlock } from './demos/pointerlock.js'; 
import { initTransform } from './demos/transform.js'; 

const container = document.getElementById('canvas-container');
let currentCleanup = null;

function cargarDemo(initFunction) {
    if (currentCleanup) currentCleanup(); 
    container.innerHTML = '';
    currentCleanup = initFunction(container);
}

document.getElementById('btn-minecraft').addEventListener('click', () => cargarDemo(initMinecraft));
document.getElementById('btn-map').addEventListener('click', () => cargarDemo(initMap));
document.getElementById('btn-orbit').addEventListener('click', () => cargarDemo(initOrbit)); 
document.getElementById('btn-pointerlock').addEventListener('click', () => cargarDemo(initPointerlock));
document.getElementById('btn-transform').addEventListener('click', () => cargarDemo(initTransform));