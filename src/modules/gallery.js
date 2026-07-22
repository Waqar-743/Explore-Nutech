/**
 * Accessible thumbnail gallery panel.
 */
import { SCENES, START_NODE_ID } from '../data/scenes.js';

const galleryToggle = document.getElementById('gallery-toggle');
const galleryPanel = document.getElementById('gallery-panel');
const galleryGrid = document.getElementById('gallery-grid');
const galleryCount = document.getElementById('gallery-count');

function setOpen(open) {
    galleryPanel.classList.toggle('active', open);
    galleryToggle.classList.toggle('panel-open', open);
    galleryToggle.setAttribute('aria-expanded', String(open));
    galleryToggle.setAttribute('aria-label', open ? 'Close scene gallery' : 'Open scene gallery');
    galleryPanel.setAttribute('aria-hidden', String(!open));

    if (open) {
        galleryPanel.querySelector('[aria-current="location"]')?.focus({ preventScroll: true });
    }
}

export function initGallery(virtualTour) {
    galleryCount.textContent = `${SCENES.length} locations`;

    SCENES.forEach((scene, index) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'gallery-item';
        item.dataset.id = scene.id;
        item.setAttribute('aria-label', `View ${scene.name}`);
        item.innerHTML = `
            <span class="gallery-index">${String(index + 1).padStart(2, '0')}</span>
            <img src="${scene.thumbnail}" alt="" loading="lazy" decoding="async" />
            <span class="gallery-label">${scene.name}</span>
            <span class="gallery-progress" aria-hidden="true"></span>
        `;

        item.addEventListener('click', async () => {
            if (item.getAttribute('aria-current') === 'location') {
                setOpen(false);
                galleryToggle.focus();
                return;
            }

            item.classList.add('loading');
            item.setAttribute('aria-busy', 'true');
            galleryGrid.querySelectorAll('.gallery-item').forEach(button => {
                button.disabled = button !== item;
            });

            try {
                await virtualTour.setCurrentNode(scene.id);
                setOpen(false);
            } catch (error) {
                // Panorama errors are presented by the shared scene status surface.
                if (error?.name === 'AbortError') return;
            } finally {
                item.classList.remove('loading');
                item.removeAttribute('aria-busy');
                galleryGrid.querySelectorAll('.gallery-item').forEach(button => {
                    button.disabled = false;
                });
            }
        });

        galleryGrid.appendChild(item);
    });

    updateGalleryHighlight(START_NODE_ID);

    galleryToggle.addEventListener('click', () => setOpen(!isGalleryOpen()));

    galleryPanel.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setOpen(false);
            galleryToggle.focus();
        }
    });
}

export function updateGalleryHighlight(nodeId) {
    document.querySelectorAll('.gallery-item').forEach(item => {
        const current = item.dataset.id === nodeId;
        item.classList.toggle('current', current);
        if (current) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
    });
}

export function closeGallery() {
    setOpen(false);
}

export function isGalleryOpen() {
    return galleryPanel.classList.contains('active');
}

export { galleryPanel, galleryToggle };
