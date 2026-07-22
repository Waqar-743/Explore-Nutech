/**
 * Shared panorama loading and recovery feedback.
 */
import { SCENES } from '../data/scenes.js';

export function initSceneStatus(viewer, virtualTour) {
    const status = document.getElementById('scene-status');
    const title = document.getElementById('scene-status-title');
    const message = document.getElementById('scene-status-message');
    const retryButton = document.getElementById('scene-retry-btn');
    let revealTimer = null;
    let failedSceneId = null;

    function setLoading(sceneName = 'Campus view', immediate = false) {
        clearTimeout(revealTimer);
        failedSceneId = null;
        status.dataset.state = 'loading';
        title.textContent = `Loading ${sceneName}`;
        message.textContent = 'Preparing the panorama for a smooth transition…';
        retryButton.hidden = true;

        revealTimer = setTimeout(() => status.classList.add('active'), immediate ? 0 : 220);
    }

    function clear() {
        clearTimeout(revealTimer);
        status.classList.remove('active');
        delete status.dataset.state;
    }

    function showError(sceneId) {
        clearTimeout(revealTimer);
        failedSceneId = sceneId;
        const scene = SCENES.find(item => item.id === sceneId);
        status.dataset.state = 'error';
        title.textContent = 'Panorama unavailable';
        message.textContent = scene
            ? `We couldn’t load ${scene.name}. Check your connection and try again.`
            : 'We couldn’t load this campus view. Check your connection and try again.';
        retryButton.hidden = false;
        status.classList.add('active');
    }

    viewer.addEventListener('panorama-load', ({ panorama }) => {
        const scene = SCENES.find(item => item.panorama === panorama);
        setLoading(scene?.name);
    });

    viewer.addEventListener('panorama-loaded', clear);

    viewer.addEventListener('panorama-error', ({ panorama }) => {
        const scene = SCENES.find(item => item.panorama === panorama);
        showError(scene?.id);
    });

    retryButton.addEventListener('click', async () => {
        if (!failedSceneId) return;
        const targetId = failedSceneId;
        const scene = SCENES.find(item => item.id === targetId);
        setLoading(scene?.name, true);
        try {
            await virtualTour.setCurrentNode(targetId, { forceUpdate: true });
        } catch (error) {
            if (error?.name !== 'AbortError') showError(targetId);
        }
    });

    return { setLoading, clear, showError };
}
