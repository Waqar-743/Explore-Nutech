/**
 * Custom autorotate logic
 * - On scene load: auto-rotate right, stop after 20s
 * - On user interaction: stop, track direction
 * - After 8s idle: resume in user's last direction, stop after 20s
 */

let autoStopTimer = null;
let idleTimer = null;
let lastYaw = null;
let lastDirection = 1; // 1 = right, -1 = left
let userInteracting = false;
let enabled = false;

export function initAutorotate(viewer, autorotate) {
    function startWithStop(direction) {
        clearTimeout(autoStopTimer);
        if (!enabled || userInteracting || document.hidden) return;
        const speed = direction > 0 ? '0.5rpm' : '-0.5rpm';
        autorotate.setOptions({ autorotateSpeed: speed });
        autorotate.start();
        autoStopTimer = setTimeout(() => autorotate.stop(), 20000);
    }

    function resetIdleTimer() {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            if (enabled && !userInteracting) startWithStop(lastDirection);
        }, 8000);
    }

    viewer.addEventListener('position-updated', ({ position }) => {
        if (userInteracting && lastYaw !== null) {
            const delta = position.yaw - lastYaw;
            if (Math.abs(delta) > 0.001 && Math.abs(delta) < Math.PI) {
                lastDirection = delta > 0 ? 1 : -1;
            }
        }
        lastYaw = position.yaw;
    });

    function beginInteraction() {
        if (!enabled) return;
        userInteracting = true;
        autorotate.stop();
        clearTimeout(autoStopTimer);
        clearTimeout(idleTimer);
    }

    function endInteraction() {
        if (!enabled || !userInteracting) return;
        userInteracting = false;
        resetIdleTimer();
    }

    let wheelEndTimer = null;
    const movementKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', 'PageUp', 'PageDown']);

    viewer.container.addEventListener('pointerdown', beginInteraction, { passive: true });
    window.addEventListener('pointerup', endInteraction, { passive: true });
    window.addEventListener('pointercancel', endInteraction, { passive: true });
    window.addEventListener('blur', endInteraction);

    viewer.container.addEventListener('wheel', () => {
        beginInteraction();
        clearTimeout(wheelEndTimer);
        wheelEndTimer = setTimeout(endInteraction, 180);
    }, { passive: true });

    window.addEventListener('keydown', (event) => {
        if (movementKeys.has(event.key)) beginInteraction();
    });
    window.addEventListener('keyup', (event) => {
        if (movementKeys.has(event.key)) endInteraction();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            autorotate.stop();
            clearTimeout(autoStopTimer);
            clearTimeout(idleTimer);
        } else if (enabled) {
            userInteracting = false;
            resetIdleTimer();
        }
    });

    // Return a function to start autorotate on scene change
    return {
        enable() {
            enabled = true;
            userInteracting = false;
            startWithStop(1);
        },
        onSceneChange() {
            lastYaw = null;
            lastDirection = 1;
            if (enabled) startWithStop(1);
        }
    };
}
