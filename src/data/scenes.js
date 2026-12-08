/**
 * NUTECH Campus Tour — scene data.
 *
 * Order of this array = order of the guided tour (Stop 01 → Stop 08).
 * Hotspot yaw/pitch values are the calibrated positions from the original tour.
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
        links: [
            { to: 'main-gate', yaw: '-40.9deg', pitch: '3.2deg' }
        ],
        highlights: [
            { title: 'Public transport', yaw: '90deg', pitch: '5deg', text: 'A public transport stop sits nearby. City buses and vans connect the campus to Rawalpindi and Islamabad.' },
            { title: 'Campus power supply', yaw: '-100deg', pitch: '10deg', text: 'Power distribution infrastructure serving the NUTECH campus area.' }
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
        links: [
            { to: 'approach-road', yaw: '-60.0deg', pitch: '2.1deg' },
            { to: 'admin-block', yaw: '25.9deg', pitch: '5.9deg' }
        ],
        highlights: [
            { title: 'NUTECH CTTI gate', yaw: '47deg', pitch: '12deg', text: 'The main gate of NUTECH CTTI — National University of Technology, established for excellence in engineering and technology.' },
            { title: 'Visitor parking', yaw: '120deg', pitch: '3deg', text: 'Visitor parking area. The campus security office is to the right of the gate.' }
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
        links: [
            { to: 'main-gate', yaw: '-145.9deg', pitch: '10.5deg' },
            { to: 'auditorium', yaw: '-71.6deg', pitch: '5.2deg' },
            { to: 'green-lawn', yaw: '20.4deg', pitch: '6.2deg' }
        ],
        highlights: [
            { title: 'Administration offices', yaw: '50deg', pitch: '10deg', text: 'Administration and faculty offices. The brick facade is a signature of NUTECH campus design.' },
            { title: 'Campus signage', yaw: '-40deg', pitch: '5deg', text: 'Directional signage for campus facilities, including labs, the library and the cafeteria.' }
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
        links: [
            { to: 'courtyard', yaw: '3.0deg', pitch: '10.5deg' },
            { to: 'admin-block', yaw: '110.5deg', pitch: '5.7deg' }
        ],
        highlights: [
            { title: 'Main auditorium', yaw: '20deg', pitch: '15deg', text: 'The main auditorium hosts university events, convocations and guest lectures.' },
            { title: 'Academic block', yaw: '-40deg', pitch: '10deg', text: 'A multi-storey academic building housing lecture halls and computer labs.' }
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
        links: [
            { to: 'auditorium', yaw: '15.92deg', pitch: '7.56deg' },
            { to: 'khalid-block', yaw: '205.27deg', pitch: '8.69deg' }
        ],
        highlights: [
            { title: 'Meeting point', yaw: '0deg', pitch: '15deg', text: 'The central courtyard links the academic blocks and is a popular meeting point between classes.' },
            { title: 'Covered walkway', yaw: '150deg', pitch: '10deg', text: 'A covered walkway gives sheltered access between campus buildings.' }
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
        links: [
            { to: 'courtyard', yaw: '-140.5deg', pitch: '2.9deg' },
            { to: 'main-building', yaw: '58.6deg', pitch: '14.7deg' }
        ],
        highlights: [
            { title: 'Khalid Block', yaw: '5deg', pitch: '15deg', text: 'Khalid Block houses engineering departments and research labs.' },
            { title: 'Outdoor seating', yaw: '-120deg', pitch: '-10deg', text: 'Outdoor seating and courtyard space — a popular spot for students between classes.' }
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
        links: [
            { to: 'khalid-block', yaw: '-65.5deg', pitch: '4.0deg' },
            { to: 'green-lawn', yaw: '145.8deg', pitch: '1.5deg' }
        ],
        highlights: [
            { title: 'Main Building', yaw: '-120deg', pitch: '10deg', text: 'The NUTECH Main Building — administrative headquarters and the Vice Chancellor’s office.' },
            { title: 'Clock tower', yaw: '80deg', pitch: '28deg', text: 'The brick clock tower is a campus landmark, visible from the main road.' }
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
        links: [
            { to: 'admin-block', yaw: '120deg', pitch: '7.0deg' },
            { to: 'main-building', yaw: '-110.2deg', pitch: '1.8deg' }
        ],
        highlights: [
            { title: 'Main academic block', yaw: '-20deg', pitch: '12deg', text: 'The main academic block, home to programmes in Engineering, IT and Management.' },
            { title: 'Recreation ground', yaw: '-160deg', pitch: '-5deg', text: 'Green space used for sports, outdoor activities and annual festivals.' }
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
