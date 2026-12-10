/**
 * Validates src/data/scenes.js so broken tour data fails CI instead of the live site.
 *
 * Checks: unique ids, start scene, panorama + thumbnail files resolve, arrival view,
 * every "Walk to" link targets a real scene and has a link back, arrows sit near the
 * ground (not up on walls or trees), angles parse, and map paths use real scenes.
 *
 * Run: npm run validate
 */
import { createServer } from 'vite';

const errors = [];
const fail = (msg) => errors.push(msg);

const deg = (v) => {
    const m = /^(-?\d+(?:\.\d+)?)deg$/.exec(String(v));
    return m ? Number(m[1]) : NaN;
};

// Load the module through Vite so import.meta.glob resolves the image files.
const server = await createServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, entries: [] }, // no dependency pre-scan: only one data module is loaded
    appType: 'custom'
});

try {
    const { SCENES, SCENE_BY_ID, START_SCENE, MAP_PATHS } = await server.ssrLoadModule('/src/data/scenes.js');

    if (!Array.isArray(SCENES) || SCENES.length === 0) fail('SCENES is empty.');
    if (!SCENE_BY_ID[START_SCENE]) fail(`START_SCENE "${START_SCENE}" is not a scene id.`);

    const ids = new Set();
    for (const s of SCENES) {
        const where = `Scene "${s.id}"`;
        if (ids.has(s.id)) fail(`${where}: duplicate id.`);
        ids.add(s.id);

        for (const key of ['name', 'area', 'description']) if (!s[key]) fail(`${where}: missing ${key}.`);
        if (!s.panorama) fail(`${where}: panorama image not found in src/assets/panos/.`);
        if (!s.thumbnail) fail(`${where}: thumbnail image not found in src/assets/thumbs/.`);
        if (!s.map || !Number.isFinite(s.map.x) || !Number.isFinite(s.map.y)) fail(`${where}: missing map position.`);

        if (!s.view) fail(`${where}: missing arrival view { yaw, pitch }.`);
        else if (Number.isNaN(deg(s.view.yaw)) || Number.isNaN(deg(s.view.pitch))) fail(`${where}: view angles must look like '12deg'.`);

        if (!s.links?.length) fail(`${where}: has no "Walk to" links.`);
        const seen = new Set();
        for (const l of s.links ?? []) {
            const lw = `${where} → "${l.to}"`;
            if (seen.has(l.to)) fail(`${lw}: duplicate link.`);
            seen.add(l.to);
            if (l.to === s.id) fail(`${lw}: links to itself.`);
            if (!SCENE_BY_ID[l.to]) { fail(`${lw}: target scene does not exist.`); continue; }
            if (!SCENE_BY_ID[l.to].links?.some((b) => b.to === s.id)) fail(`${lw}: no link back from "${l.to}".`);
            const yaw = deg(l.yaw), pitch = deg(l.pitch);
            if (Number.isNaN(yaw) || Number.isNaN(pitch)) fail(`${lw}: angles must look like '12deg'.`);
            else if (pitch > 5 || pitch < -20) fail(`${lw}: pitch ${pitch}° is off the ground; keep walk arrows between -20° and 5°.`);
        }

        for (const [i, h] of (s.highlights ?? []).entries()) {
            const hw = `${where} highlight ${i + 1}`;
            if (!h.title || !h.text) fail(`${hw}: needs a title and text.`);
            if (Number.isNaN(deg(h.yaw)) || Number.isNaN(deg(h.pitch))) fail(`${hw}: angles must look like '12deg'.`);
        }
    }

    for (const [a, b] of MAP_PATHS ?? []) {
        if (!SCENE_BY_ID[a] || !SCENE_BY_ID[b]) fail(`MAP_PATHS: [${a}, ${b}] uses an unknown scene.`);
    }

    if (errors.length) {
        console.error(`✖ Scene data has ${errors.length} problem(s):\n  - ${errors.join('\n  - ')}`);
        process.exitCode = 1;
    } else {
        const links = SCENES.reduce((n, s) => n + s.links.length, 0);
        console.log(`✔ Scene data OK: ${SCENES.length} scenes, ${links} walk links, start "${START_SCENE}".`);
    }
} finally {
    await server.close();
}
