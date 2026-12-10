/**
 * NUTECH Campus Tour — application entry.
 *
 * Motion rules (kept deliberately small and consistent):
 *  • Walking between places: the camera turns toward the destination (≈650 ms),
 *    then the next panorama cross-fades in (≈900 ms) facing the direction of travel.
 *  • Interface surfaces use one easing curve and three durations (see styles.css).
 *  • No autorotation unless the visitor presses Play. No looping or pulsing effects.
 *  • prefers-reduced-motion: camera moves and fades are removed entirely.
 */

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import './styles.css';

import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';
import { SCENES, SCENE_BY_ID, START_SCENE, MAP_PATHS } from './data/scenes.js';

/* ── Constants ─────────────────────────────────────────────────────────── */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isMobile = () => window.matchMedia('(max-width: 720px)').matches;
const DEFAULT_ZOOM = 20;
const LOOK_MS = 650;
const FADE_MS = 900;
const AUTOPLAY_DWELL_MS = 14000;
const pad = (n) => String(n).padStart(2, '0');
const toRad = (v) => (typeof v === 'number' ? v : (parseFloat(v) * Math.PI) / 180);
const $ = (sel) => document.querySelector(sel);

/* ── State ─────────────────────────────────────────────────────────────── */
const hashScene = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
let currentId = SCENE_BY_ID[hashScene] ? hashScene : START_SCENE;
let busy = false;
let firstLoadDone = false;
let failedTarget = null;
let autoplay = false;
let autoplayTimer = null;
let activeInfo = null;
const visited = new Set([currentId]);

/* ── Viewer ────────────────────────────────────────────────────────────── */
const initialScene = SCENE_BY_ID[currentId];
function initialSceneView() { return sceneView(initialScene); }
/** Where the camera faces on arrival: the stop's main subject (falls back to straight ahead). */
function sceneView(scene) {
    return { yaw: toRad(scene.view?.yaw ?? 0), pitch: toRad(scene.view?.pitch ?? 0) };
}
const viewer = new Viewer({
    container: '#viewer',
    panorama: initialScene.panorama,
    navbar: false,
    loadingImg: null,
    loadingTxt: '',
    defaultYaw: toRad(initialSceneView().yaw),
    defaultPitch: toRad(initialSceneView().pitch),
    defaultZoomLvl: DEFAULT_ZOOM,
    minFov: 30,
    maxFov: 95,
    mousewheelCtrlKey: false,
    touchmoveTwoFingers: false,
    moveInertia: 0.85,
    keyboard: 'always',
    keyboardActions: {
        ArrowUp: 'ROTATE_UP',
        ArrowDown: 'ROTATE_DOWN',
        ArrowLeft: 'ROTATE_LEFT',
        ArrowRight: 'ROTATE_RIGHT',
        '+': 'ZOOM_IN',
        '=': 'ZOOM_IN',
        '-': 'ZOOM_OUT'
    },
    plugins: [
        MarkersPlugin.withConfig({ defaultHoverScale: false }),
        AutorotatePlugin.withConfig({
            autostartDelay: null,
            autostartOnIdle: false,
            autorotateSpeed: '1rpm',
            autorotatePitch: '0deg',
            autorotateZoomLvl: null
        })
    ]
});
const markers = viewer.getPlugin(MarkersPlugin);
const autorotate = viewer.getPlugin(AutorotatePlugin);

/* ── Markers ───────────────────────────────────────────────────────────── */
const ARROW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V6M6.5 11.5 12 6l5.5 5.5"/></svg>';
const WALKER_SVG = '<svg class="walk-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"/></svg>';

function sceneMarkers(scene) {
    const nav = scene.links.map((link) => {
        const target = SCENE_BY_ID[link.to];
        return {
            id: `nav:${link.to}`,
            position: { yaw: link.yaw, pitch: link.pitch },
            html: `<div class="hs-nav" role="button" aria-label="Walk to ${target.name}"><span class="ring">${ARROW_SVG}${WALKER_SVG}</span><span class="label"><small>Walk to</small>${target.name}</span></div>`,
            size: { width: 52, height: 52 },
            anchor: 'center center',
            zIndex: 20,
            data: { type: 'nav', to: link.to, yaw: toRad(link.yaw), pitch: toRad(link.pitch) }
        };
    });
    const info = scene.highlights.map((h, i) => ({
        id: `info:${i}`,
        position: { yaw: h.yaw, pitch: h.pitch },
        html: `<div class="hs-info" data-i="${i}" role="button" aria-label="${h.title}">i</div>`,
        size: { width: 30, height: 30 },
        anchor: 'center center',
        zIndex: 10,
        data: { type: 'info', index: i }
    }));
    return [...nav, ...info];
}

markers.addEventListener('select-marker', ({ marker }) => {
    const data = marker.config.data;
    if (!data) return;
    stopAutoplay();
    if (data.type === 'nav') {
        marker.domElement?.querySelector('.hs-nav')?.classList.add('is-going');
        goTo(data.to, { lookAt: data });
    }
    else openInfo(data.index, { rotate: false });
});

/* ── Navigation core ───────────────────────────────────────────────────── */

async function goTo(id, { lookAt = null, keepAutoplay = false } = {}) {
    if (busy || !SCENE_BY_ID[id] || (id === currentId && !failedTarget)) return;
    if (!keepAutoplay) stopAutoplay();
    busy = true;

    const from = SCENE_BY_ID[currentId];
    const target = SCENE_BY_ID[id];
    const reduce = reducedMotion.matches;

    // If the destination is linked from here, turn toward it even when chosen from the dock or map.
    if (!lookAt) {
        const link = from.links.find((l) => l.to === id);
        if (link) lookAt = { yaw: toRad(link.yaw), pitch: toRad(link.pitch) };
    }

    closeInfo();
    hideHint();
    closePlaces();
    autorotate.stop();
    renderScene(target); // UI updates immediately so feedback is instant
    showLoader(target.name);

    if (lookAt && !reduce) {
        try {
            await viewer.animate({ yaw: lookAt.yaw, pitch: Math.max(-0.1, Math.min(0.15, lookAt.pitch)), speed: LOOK_MS });
        } catch { /* interrupted by the user — carry on */ }
    }

    markers.clearMarkers();

    try {
        await viewer.setPanorama(target.panorama, {
            position: sceneView(target),
            zoom: DEFAULT_ZOOM,
            showLoader: false,
            transition: reduce ? false : { effect: 'fade', speed: FADE_MS, rotation: false }
        });
    } catch (err) {
        hideLoader();
        busy = false;
        if (err?.name === 'AbortError' || err?.type === 'abort') return;
        failedTarget = id;
        renderScene(from);
        markers.setMarkers(sceneMarkers(from));
        showStatus(`Couldn’t load ${target.name}. Check your connection.`, { error: true });
        return;
    }

    hideLoader();
    hideStatus();
    failedTarget = null;
    currentId = id;
    visited.add(id);
    markers.setMarkers(sceneMarkers(target));
    renderProgress();
    history.replaceState(null, '', `#${id}`);
    preloadNeighbours(target);
    busy = false;

    if (autoplay) scheduleAutoplay();
}

function step(delta) {
    const i = SCENE_BY_ID[currentId].index + delta;
    if (i < 0 || i >= SCENES.length) return;
    goTo(SCENES[i].id);
}

function preloadNeighbours(scene) {
    const conn = navigator.connection;
    if (conn?.saveData || ['slow-2g', '2g'].includes(conn?.effectiveType)) return;
    const next = SCENES[scene.index + 1];
    const ids = new Set([...scene.links.map((l) => l.to), next?.id].filter(Boolean));
    let delay = 600;
    ids.forEach((id) => {
        setTimeout(() => fetch(SCENE_BY_ID[id].panorama, { priority: 'low' }).catch(() => {}), delay);
        delay += 900;
    });
}

viewer.addEventListener('panorama-loaded', () => {
    if (firstLoadDone) return;
    firstLoadDone = true;
    viewer.rotate(sceneView(SCENE_BY_ID[currentId]));
    hideLoader();
    markers.setMarkers(sceneMarkers(SCENE_BY_ID[currentId]));
    if (ui.classList.contains('is-ready')) hideStatus();
    preloadNeighbours(SCENE_BY_ID[currentId]);
});

viewer.addEventListener('panorama-error', () => {
    if (firstLoadDone) return;
    failedTarget = currentId;
    hideLoader();
    showStatus('Couldn’t load the panorama. Check your connection.', { error: true });
});

/* ── UI: scene card (collapsible), dock, progress ──────────────────────── */
const ui = $('#ui');
const sceneCard = $('#scene-card');
const scenePill = $('#scene-pill');
let sceneCardHidden = isMobile();
let cardTimer = null;

function setSceneCardHidden(hidden, { focus = false } = {}) {
    sceneCardHidden = hidden;
    sceneCard.hidden = hidden;
    scenePill.hidden = !hidden;
    scenePill.setAttribute('aria-expanded', String(!hidden));
    if (focus) {
        if (hidden) scenePill.focus({ preventScroll: true });
        else sceneCard.querySelector('[data-action="hide-scene-card"]')?.focus({ preventScroll: true });
    }
}

function renderScene(scene) {
    const apply = () => {
        $('#scene-stop').textContent = `Stop ${pad(scene.index + 1)}`;
        $('#scene-area').textContent = scene.area;
        $('#scene-name').textContent = scene.name;
        $('#scene-desc').textContent = scene.description;
        const list = $('#highlights');
        list.innerHTML = '';
        scene.highlights.forEach((h, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'highlight-btn';
            b.dataset.index = i;
            b.innerHTML = `<span class="pin" aria-hidden="true">i</span><span>${h.title}</span><svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>`;
            b.addEventListener('click', () => { stopAutoplay(); openInfo(i, { rotate: true }); });
            list.appendChild(b);
        });
        sceneCard.classList.remove('is-changing');
    };

    // Collapsed corner pill stays in sync with current stop
    $('#pill-stop').textContent = pad(scene.index + 1);
    $('#pill-name').textContent = scene.name;
    scenePill.setAttribute('aria-label', `Stop ${scene.index + 1}: ${scene.name}. Show location details`);

    // Dock
    const prev = SCENES[scene.index - 1];
    const next = SCENES[scene.index + 1];
    $('#dock-index').textContent = pad(scene.index + 1);
    $('#dock-name').textContent = scene.name;
    $('#prev-label').textContent = prev ? prev.name : 'Start';
    $('#next-label').textContent = next ? next.name : 'End of tour';
    const prevBtn = $('[data-action="prev"]');
    const nextBtn = $('[data-action="next"]');
    prevBtn.disabled = !prev;
    nextBtn.disabled = !next;
    prevBtn.setAttribute('aria-label', prev ? `Previous stop: ${prev.name}` : 'Previous stop');
    nextBtn.setAttribute('aria-label', next ? `Next stop: ${next.name}` : 'Next stop');
    $('.dock-current').setAttribute('aria-label', `Stop ${scene.index + 1} of ${SCENES.length}: ${scene.name}. Open campus map`);

    // Map + list
    document.querySelectorAll('.map .node').forEach((n) => n.classList.toggle('is-current', n.dataset.id === scene.id));
    document.querySelectorAll('.map .path').forEach((p) => p.classList.toggle('is-near', p.dataset.a === scene.id || p.dataset.b === scene.id));
    document.querySelectorAll('.place-btn').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === scene.id)));

    document.title = `${scene.name} · NUTECH Campus Tour`;

    // Card: a single short settle, skipped when hidden or on first paint
    clearTimeout(cardTimer);
    if (!sceneCardHidden && $('#scene-name').textContent && !reducedMotion.matches) {
        sceneCard.classList.add('is-changing');
        cardTimer = setTimeout(apply, 180);
    } else apply();
}

function renderProgress() {
    const ol = $('#progress');
    if (!ol.children.length) SCENES.forEach(() => ol.appendChild(document.createElement('li')));
    [...ol.children].forEach((li, i) => {
        const id = SCENES[i].id;
        li.classList.toggle('is-current', id === currentId);
        li.classList.toggle('is-visited', visited.has(id) && id !== currentId);
    });
}

/* ── UI: highlight info card ───────────────────────────────────────────── */
const infoCard = $('#info-card');

function openInfo(index, { rotate }) {
    const scene = SCENE_BY_ID[currentId];
    const h = scene.highlights[index];
    if (!h) return;
    activeInfo = index;
    $('#info-title').textContent = h.title;
    $('#info-text').textContent = h.text;
    infoCard.hidden = false;
    // restart entrance animation for a fresh card
    infoCard.style.animation = 'none'; void infoCard.offsetWidth; infoCard.style.animation = '';
    infoCard.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
    document.querySelectorAll('.hs-info').forEach((el) => el.classList.toggle('is-active', el.dataset.i === String(index)));
    document.querySelectorAll('.highlight-btn').forEach((b) => b.setAttribute('aria-current', String(b.dataset.index === String(index))));
    if (rotate) {
        const pos = { yaw: toRad(h.yaw), pitch: toRad(h.pitch) };
        if (reducedMotion.matches) viewer.rotate(pos);
        else viewer.animate({ ...pos, speed: 800 });
    }
}

function closeInfo() {
    if (activeInfo === null) return;
    activeInfo = null;
    infoCard.hidden = true;
    document.querySelectorAll('.hs-info.is-active').forEach((el) => el.classList.remove('is-active'));
    document.querySelectorAll('.highlight-btn[aria-current="true"]').forEach((b) => b.setAttribute('aria-current', 'false'));
}

/* ── UI: places sheet (map + list) ─────────────────────────────────────── */
const places = $('#places');
const sheetScrim = $('#sheet-scrim');
const placesToggles = document.querySelectorAll('[data-action="places"]');

function buildMap() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 236 190');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Schematic campus map');

    const grid = document.createElementNS(NS, 'g');
    grid.setAttribute('class', 'grid');
    for (let x = 0; x <= 236; x += 20) grid.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="0" x2="${x}" y2="190"/>`);
    for (let y = 0; y <= 190; y += 20) grid.insertAdjacentHTML('beforeend', `<line x1="0" y1="${y}" x2="236" y2="${y}"/>`);
    svg.appendChild(grid);

    MAP_PATHS.forEach(([a, b]) => {
        const A = SCENE_BY_ID[a].map, B = SCENE_BY_ID[b].map;
        svg.insertAdjacentHTML('beforeend', `<line class="path" data-a="${a}" data-b="${b}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`);
    });

    SCENES.forEach((s, i) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'node');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Stop ${i + 1}: ${s.name}`);
        g.dataset.id = s.id;
        g.innerHTML = `<title>${s.name}</title><circle class="hit" cx="${s.map.x}" cy="${s.map.y}" r="15"/><circle class="halo" cx="${s.map.x}" cy="${s.map.y}" r="14.5"/><circle class="ring" cx="${s.map.x}" cy="${s.map.y}" r="9.5"/><text x="${s.map.x}" y="${s.map.y}">${pad(i + 1)}</text>`;
        const activate = () => goTo(s.id);
        g.addEventListener('click', activate);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
        svg.appendChild(g);
    });
    $('#map').appendChild(svg);
}

function buildPlaceList() {
    const ol = $('#place-list');
    SCENES.forEach((s, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<button class="place-btn" type="button" data-id="${s.id}"><img src="${s.thumbnail}" alt="" loading="lazy" width="80" height="50"/><span class="place-meta"><span class="place-num">Stop ${pad(i + 1)} · ${s.area}</span><span class="place-name">${s.name}</span></span></button>`;
        li.querySelector('button').addEventListener('click', () => goTo(s.id));
        ol.appendChild(li);
    });
}

function openPlaces() {
    places.hidden = false;
    sheetScrim.hidden = false;
    places.classList.remove('is-closing');
    ui.classList.add('has-places');
    placesToggles.forEach((b) => {
        b.setAttribute('aria-expanded', 'true');
        if (document.activeElement === b) b.blur();
    });
    closeInfo();
    const body = places.querySelector('.sheet-body');
    if (body) body.scrollTop = 0;
}

function closePlaces() {
    if (places.hidden || places.classList.contains('is-closing')) return;
    placesToggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    ui.classList.remove('has-places');
    sheetScrim.hidden = true;
    if (reducedMotion.matches) {
        places.hidden = true;
        return;
    }
    places.classList.add('is-closing');
    const finish = () => {
        places.hidden = true;
        places.classList.remove('is-closing');
    };
    places.addEventListener('animationend', finish, { once: true });
    setTimeout(() => { if (!places.hidden && places.classList.contains('is-closing')) finish(); }, 220);
}

const togglePlaces = () => (places.hidden ? openPlaces() : closePlaces());

/* ── Guided tour (autoplay) ────────────────────────────────────────────── */
const autoplayBtn = $('[data-action="autoplay"]');

function startAutoplay() {
    autoplay = true;
    autoplayBtn.setAttribute('aria-pressed', 'true');
    autoplayBtn.setAttribute('aria-label', 'Pause guided tour');
    closePlaces();
    hideHint();
    scheduleAutoplay();
}

function scheduleAutoplay() {
    clearTimeout(autoplayTimer);
    if (!reducedMotion.matches) autorotate.start();
    autoplayTimer = setTimeout(() => {
        const next = SCENES[SCENE_BY_ID[currentId].index + 1] ?? SCENES[0];
        goTo(next.id, { keepAutoplay: true });
    }, AUTOPLAY_DWELL_MS);
}

function stopAutoplay() {
    if (!autoplay) return;
    autoplay = false;
    clearTimeout(autoplayTimer);
    autorotate.stop();
    autoplayBtn.setAttribute('aria-pressed', 'false');
    autoplayBtn.setAttribute('aria-label', 'Play guided tour');
}

// Any direct manipulation of the view hands control back to the visitor.
['pointerdown', 'wheel'].forEach((evt) => $('#viewer').addEventListener(evt, () => { stopAutoplay(); hideHint(); }, { passive: true }));

/* ── Status, hint, help, fullscreen ────────────────────────────────────── */
const status = $('#status');
function showStatus(text, { error = false } = {}) {
    $('#status-text').textContent = text;
    status.classList.toggle('is-error', error);
    status.querySelector('.status-retry').hidden = !error;
    status.classList.add('is-visible');
}
function hideStatus() { status.classList.remove('is-visible', 'is-error'); }

/* Walking loader: shown while the next panorama is on its way. */
const loader = $('#loader');
function showLoader(name) {
    $('#loader-text').textContent = name ? `Walking to ${name}…` : 'Loading…';
    loader.classList.add('is-visible');
}
function hideLoader() { loader.classList.remove('is-visible'); }

function retry() {
    const target = failedTarget;
    hideStatus();
    if (!firstLoadDone) {
        showLoader(SCENE_BY_ID[currentId].name);
        viewer.setPanorama(SCENE_BY_ID[currentId].panorama, { transition: false, showLoader: false, position: sceneView(SCENE_BY_ID[currentId]) })
            .then(hideLoader) // the panorama-loaded handler places the markers
            .catch(() => { hideLoader(); showStatus('Couldn’t load the panorama. Check your connection.', { error: true }); });
        return;
    }
    if (target) goTo(target);
}

const hint = $('#hint');
let hintTimer = null;
function showHint() {
    if (localStorage.getItem('nutech-tour-hint')) return;
    hint.classList.add('is-visible');
    hintTimer = setTimeout(hideHint, 7000);
}
function hideHint() {
    if (!hint.classList.contains('is-visible')) return;
    clearTimeout(hintTimer);
    hint.classList.remove('is-visible');
    localStorage.setItem('nutech-tour-hint', '1');
}

const help = $('#help');
let helpReturnFocus = null;
function openHelp() {
    helpReturnFocus = document.activeElement;
    help.hidden = false;
    ui.inert = true;
    help.querySelector('.close-btn').focus();
}
function closeHelp() {
    help.hidden = true;
    ui.inert = false;
    helpReturnFocus?.focus?.();
}

const fsBtn = $('[data-action="fullscreen"]');
if (!document.fullscreenEnabled) fsBtn.hidden = true;
function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
}
document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    document.body.classList.toggle('is-fullscreen', on);
    fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
});

/* ── Intro ─────────────────────────────────────────────────────────────── */
const intro = $('#intro');

function enterTour({ withPlaces = false } = {}) {
    intro.classList.add('is-leaving');
    ui.inert = false;
    ui.classList.add('is-ready');
    setTimeout(() => { intro.hidden = true; }, reducedMotion.matches ? 0 : 500);
    if (!firstLoadDone && !failedTarget) showLoader(SCENE_BY_ID[currentId].name);
    if (withPlaces) openPlaces();
    else setTimeout(showHint, 900);
    $('[data-action="next"]').focus({ preventScroll: true });
}

function showIntro() {
    stopAutoplay();
    closePlaces();
    closeInfo();
    intro.hidden = false;
    void intro.offsetWidth;
    intro.classList.remove('is-leaving');
    ui.inert = true;
    ui.classList.remove('is-ready');
    intro.querySelector('[data-action="start"]').focus();
}

/* ── Actions + keyboard ────────────────────────────────────────────────── */
const actions = {
    start: () => enterTour(),
    'start-places': () => enterTour({ withPlaces: true }),
    intro: showIntro,
    prev: () => step(-1),
    next: () => step(1),
    places: togglePlaces,
    'close-places': closePlaces,
    'hide-scene-card': () => setSceneCardHidden(true, { focus: true }),
    'show-scene-card': () => setSceneCardHidden(false, { focus: true }),
    'close-info': closeInfo,
    help: openHelp,
    'close-help': closeHelp,
    fullscreen: toggleFullscreen,
    autoplay: () => (autoplay ? stopAutoplay() : startAutoplay()),
    retry
};

document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !actions[el.dataset.action]) return;
    e.preventDefault();
    actions[el.dataset.action]();
});

// Close the map sheet when tapping the panorama on small screens
$('#viewer').addEventListener('click', () => { if (isMobile()) closePlaces(); });

window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!help.hidden) { if (e.key === 'Escape') closeHelp(); return; }
    if (!intro.hidden && !intro.classList.contains('is-leaving')) return;

    const k = e.key.toLowerCase();
    if (k === 'escape') {
        if (activeInfo !== null) closeInfo();
        else if (!places.hidden) closePlaces();
        else stopAutoplay();
        return;
    }
    if (k === 'n' || k === 'pagedown') { stopAutoplay(); step(1); }
    else if (k === 'p' || k === 'pageup') { stopAutoplay(); step(-1); }
    else if (k === 'm') togglePlaces();
    else if (k === 'i') setSceneCardHidden(!sceneCardHidden, { focus: true });
    else if (k === 'g') actions.autoplay();
    else if (k === 'f') toggleFullscreen();
    else if (k === '?' || k === 'h') openHelp();
    else if (/^[1-9]$/.test(k) && SCENES[+k - 1]) goTo(SCENES[+k - 1].id);
    else if (k.startsWith('arrow') || k === '+' || k === '-' || k === '=') { stopAutoplay(); hideHint(); return; }
    else return;
    e.preventDefault();
});

/* ── Boot ──────────────────────────────────────────────────────────────── */
buildMap();
buildPlaceList();
setSceneCardHidden(sceneCardHidden);
renderScene(initialScene);
renderProgress();

// Deep link (#scene-id) skips the intro and opens that location directly.
if (SCENE_BY_ID[hashScene]) {
    intro.hidden = true;
    enterTour();
}
