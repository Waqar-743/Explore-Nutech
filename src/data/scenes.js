/**
 * NUTECH Campus Tour — scene data.
 *
 * Order of this array = order of the guided tour (Stop 01 → Stop 08).
 *
 * Angles follow Photo Sphere Viewer: yaw 0° is the centre of the panorama image,
 * positive yaw turns right, positive pitch looks up.
 *
 *  • view       — where the camera faces when you arrive at the stop (its main subject).
 *  • links      — "Walk to" arrows. Each one sits on the ground (negative pitch) on the
 *                 path or doorway that actually leads to that place in the photo.
 *  • highlights — red "i" markers, placed on the object they describe.
 *
 * Positions were checked against the panoramas with a yaw/pitch grid overlay and
 * cross-checked between stops (e.g. the courtyard is visible straight ahead from
 * Khalid Block, the main gate is directly behind the camera at the Admin Block).
 */

const panos = import.meta.glob('../assets/panos/*.jpg', { eager: true, import: 'default' });
const thumbs = import.meta.glob('../assets/thumbs/*.jpg', { eager: true, import: 'default' });
const pano = (file) => panos[`../assets/panos/${file}.jpg`];
const thumb = (file) => thumbs[`../assets/thumbs/${file}.jpg`];

export const START_SCENE = 'main-gate';

export const SCENES = [
    {
        id: 'approach-road',
        name: 'Approach Road',
        area: 'Arrival',
        panorama: pano('0'),
        thumbnail: thumb('0'),
        description: 'The main approach road leading to the NUTECH campus entrance, with public transport connections to Rawalpindi and Islamabad.',
        map: { x: 30, y: 116 },
        view: { yaw: '-35deg', pitch: '2deg' },
        links: [
            { to: 'main-gate', yaw: '-33deg', pitch: '-4deg' }
        ],
        highlights: [
            { title: 'NUTECH admissions board', yaw: '-122deg', pitch: '4deg', text: 'The roadside board announces the National University of Technology and its current programmes and admissions.' },
            { title: 'Public transport', yaw: '135deg', pitch: '0deg', text: 'Vans and buses stop along this road, connecting the campus to Rawalpindi and Islamabad.' },
            { title: 'Power transmission line', yaw: '-78deg', pitch: '22deg', text: 'High-voltage transmission lines run alongside the approach road to the campus.' }
        ]
    },
    {
        id: 'main-gate',
        name: 'Main Gate',
        area: 'Arrival',
        panorama: pano('1'),
        thumbnail: thumb('1'),
        description: 'The main entrance of NUTECH CTTI, the first stop for every visitor to the campus.',
        map: { x: 72, y: 116 },
        view: { yaw: '0deg', pitch: '4deg' },
        links: [
            { to: 'approach-road', yaw: '-88deg', pitch: '-4deg' },
            { to: 'admin-block', yaw: '0deg', pitch: '-3deg' }
        ],
        highlights: [
            { title: 'NUTECH CTTI gate', yaw: '-6deg', pitch: '15deg', text: 'The main gate of NUTECH CTTI — National University of Technology, established for excellence in engineering and technology.' },
            { title: 'Visitor parking', yaw: '146deg', pitch: '-2deg', text: 'Visitor parking along the road outside the gate. The campus security office is beside the gate.' }
        ]
    },
    {
        id: 'admin-block',
        name: 'Admin Block',
        area: 'Administration',
        panorama: pano('2'),
        thumbnail: thumb('2'),
        description: 'The administrative block, with red-brick architecture and paved walkways leading into campus.',
        map: { x: 116, y: 98 },
        view: { yaw: '10deg', pitch: '4deg' },
        links: [
            { to: 'main-gate', yaw: '172deg', pitch: '-3deg' },
            { to: 'auditorium', yaw: '-96deg', pitch: '-4deg' },
            { to: 'green-lawn', yaw: '6deg', pitch: '-4deg' }
        ],
        highlights: [
            { title: 'Administration offices', yaw: '50deg', pitch: '10deg', text: 'Administration and faculty offices. The brick facade is a signature of NUTECH campus design.' },
            { title: 'Campus signage', yaw: '1deg', pitch: '14deg', text: 'Directional signs: the Rector Office, Admin Block and hostels straight ahead; the Academic Block, Auditorium and bank to the left.' },
            { title: 'Auditorium canopy', yaw: '-62deg', pitch: '12deg', text: 'The steel canopy of the auditorium is visible from here. Follow the road on the left to reach it.' }
        ]
    },
    {
        id: 'auditorium',
        name: 'Auditorium',
        area: 'Central Campus',
        panorama: pano('3'),
        thumbnail: thumb('3'),
        description: 'The central campus area, featuring the large covered auditorium and a multi-storey academic block.',
        map: { x: 152, y: 68 },
        view: { yaw: '0deg', pitch: '5deg' },
        links: [
            { to: 'courtyard', yaw: '2deg', pitch: '-1deg' },
            { to: 'admin-block', yaw: '86deg', pitch: '-4deg' }
        ],
        highlights: [
            { title: 'Main auditorium', yaw: '10deg', pitch: '13deg', text: 'The main auditorium, under its signature steel canopy, hosts university events, convocations and guest lectures.' },
            { title: 'Labs Block', yaw: '-74deg', pitch: '12deg', text: 'The Labs Block houses teaching and computer laboratories.' }
        ]
    },
    {
        id: 'courtyard',
        name: 'Central Courtyard',
        area: 'Central Campus',
        panorama: pano('3-5'),
        thumbnail: thumb('3-5'),
        description: 'The courtyard connecting the auditorium to the Khalid Block academic wing.',
        map: { x: 172, y: 50 },
        view: { yaw: '0deg', pitch: '8deg' },
        links: [
            { to: 'auditorium', yaw: '-143deg', pitch: '-3deg' },
            { to: 'khalid-block', yaw: '80deg', pitch: '-2deg' }
        ],
        highlights: [
            { title: 'Academic Block', yaw: '-8deg', pitch: '16deg', text: 'The multi-storey Academic Block, with lecture halls and faculty offices, faces the courtyard.' },
            { title: 'Meeting point', yaw: '38deg', pitch: '-4deg', text: 'The central courtyard links the academic blocks and is a popular meeting point between classes.' },
            { title: 'Covered walkway', yaw: '150deg', pitch: '6deg', text: 'A covered walkway gives sheltered access between campus buildings.' }
        ]
    },
    {
        id: 'khalid-block',
        name: 'Khalid Block',
        area: 'Academic',
        panorama: pano('4'),
        thumbnail: thumb('4'),
        description: 'A modern academic building with distinctive curved architecture.',
        map: { x: 194, y: 34 },
        view: { yaw: '95deg', pitch: '6deg' },
        links: [
            { to: 'courtyard', yaw: '-4deg', pitch: '-8deg' },
            { to: 'main-building', yaw: '174deg', pitch: '-1deg' }
        ],
        highlights: [
            { title: 'Khalid Block', yaw: '96deg', pitch: '20deg', text: 'Khalid Block houses engineering departments and research labs.' },
            { title: 'Outdoor seating', yaw: '141deg', pitch: '-4deg', text: 'Benches and landscaped terraces — a popular spot for students between classes.' },
            { title: 'View over the courtyard', yaw: '-25deg', pitch: '-4deg', text: 'From here you look down on the central courtyard, with the auditorium canopy on the left.' }
        ]
    },
    {
        id: 'main-building',
        name: 'Main Building',
        area: 'Academic',
        panorama: pano('5'),
        thumbnail: thumb('5'),
        description: 'The main building entrance, framed by landscaped gardens and the brick clock tower.',
        map: { x: 204, y: 112 },
        view: { yaw: '0deg', pitch: '5deg' },
        links: [
            { to: 'khalid-block', yaw: '-86deg', pitch: '-4deg' },
            { to: 'green-lawn', yaw: '152deg', pitch: '-4deg' }
        ],
        highlights: [
            { title: 'Main Building', yaw: '6deg', pitch: '10deg', text: 'The NUTECH Main Building — administrative headquarters and the Vice Chancellor’s office.' },
            { title: 'Clock tower', yaw: '-150deg', pitch: '28deg', text: 'The brick clock tower is a campus landmark, visible from the main road.' }
        ]
    },
    {
        id: 'green-lawn',
        name: 'Green Lawn',
        area: 'Campus Life',
        panorama: pano('6'),
        thumbnail: thumb('6'),
        description: 'An expansive green lawn, with the academic block and clock tower in the background.',
        map: { x: 166, y: 160 },
        view: { yaw: '0deg', pitch: '4deg' },
        links: [
            { to: 'admin-block', yaw: '126deg', pitch: '-3deg' },
            { to: 'main-building', yaw: '-113deg', pitch: '-3deg' }
        ],
        highlights: [
            { title: 'Main academic block', yaw: '0deg', pitch: '12deg', text: 'The main academic block, home to programmes in Engineering, IT and Management.' },
            { title: 'Clock tower', yaw: '97deg', pitch: '20deg', text: 'The brick NUTECH CTTI clock tower stands at the edge of the lawn.' },
            { title: 'Recreation ground', yaw: '-160deg', pitch: '-6deg', text: 'Green space used for sports, outdoor activities and annual festivals.' }
        ]
    }
];

export const SCENE_BY_ID = Object.fromEntries(SCENES.map((s, i) => [s.id, { ...s, index: i }]));

/** Paths drawn on the campus map */
export const MAP_PATHS = [
    ['approach-road', 'main-gate'],
    ['main-gate', 'admin-block'],
    ['admin-block', 'auditorium'],
    ['auditorium', 'courtyard'],
    ['courtyard', 'khalid-block'],
    ['khalid-block', 'main-building'],
    ['main-building', 'green-lawn'],
    ['admin-block', 'green-lawn']
];
