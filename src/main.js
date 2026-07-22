/**
 * NUTECH 360° Virtual Tour — application entry point.
 */

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import '@photo-sphere-viewer/virtual-tour-plugin/index.css';
import './styles/base.css';
import './styles/welcome.css';
import './styles/tutorial.css';
import './styles/minimap.css';
import './styles/gallery.css';
import './styles/hotspots.css';
import './styles/loader.css';
import './styles/responsive.css';

import { SCENES, START_NODE_ID } from './data/scenes.js';
import { initViewer } from './modules/viewer.js';
import { initWelcome } from './modules/welcome.js';
import { initTutorial } from './modules/tutorial.js';
import { initMinimap, updateMinimapNode } from './modules/minimap.js';
import {
    initGallery,
    updateGalleryHighlight,
    closeGallery,
    isGalleryOpen,
    galleryPanel,
    galleryToggle
} from './modules/gallery.js';
import { initAutorotate } from './modules/autorotate.js';
import { initSceneStatus } from './modules/sceneStatus.js';

let currentNodeId = START_NODE_ID;

function getCurrentSceneData() {
    return SCENES.find(scene => scene.id === currentNodeId);
}

const { viewer, virtualTour, autorotate } = initViewer();
initSceneStatus(viewer, virtualTour);

const sceneLabel = document.getElementById('scene-label');
function updateSceneLabel(scene) {
    if (!scene) return;
    sceneLabel.textContent = scene.name;
    sceneLabel.classList.add('changing');
    setTimeout(() => sceneLabel.classList.remove('changing'), 400);
}

let autorotateCtrl;
function activateUI() {
    document.getElementById('minimap-toggle').classList.add('active');
    document.getElementById('gallery-toggle').classList.add('active');
    sceneLabel.classList.add('active');
    updateSceneLabel(getCurrentSceneData());
    autorotateCtrl.enable();
}

const tutorial = initTutorial(activateUI);
initWelcome(() => tutorial.show());
initMinimap(viewer, virtualTour);
initGallery(virtualTour);
autorotateCtrl = initAutorotate(viewer, autorotate);

virtualTour.addEventListener('node-changed', ({ node }) => {
    currentNodeId = node.id;
    const scene = getCurrentSceneData();
    updateSceneLabel(scene);
    updateGalleryHighlight(node.id);
    updateMinimapNode(node.id);
    autorotateCtrl.onSceneChange();
});

const minimapPanel = document.getElementById('minimap');
const minimapToggle = document.getElementById('minimap-toggle');

document.addEventListener('click', event => {
    if (isGalleryOpen() && !galleryPanel.contains(event.target) && !galleryToggle.contains(event.target)) {
        closeGallery();
    }
    if (minimapPanel.classList.contains('active')
        && !minimapPanel.contains(event.target)
        && !minimapToggle.contains(event.target)) {
        minimapPanel.classList.remove('active');
        minimapToggle.classList.remove('map-open');
        minimapPanel.setAttribute('aria-hidden', 'true');
        minimapToggle.setAttribute('aria-expanded', 'false');
        minimapToggle.setAttribute('aria-label', 'Open campus map');
    }
});
