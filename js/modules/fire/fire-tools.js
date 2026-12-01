// ============================================================================
// Fire Protection Modules 18–20: Building Sprinkler Designer, ESFR & Fire Water
// File: js/modules/fire/fire-tools.js
// Standards: EIT 3002-51 (Thailand) & NFPA 13 / 14 / 20 / 22
// ============================================================================

const SPRINKLER_STORAGE_KEY = 'magic_sprinkler_project_v1';

const SPRINKLER_PIPE_SCH40 = [
    { dn: 25,  inch: '1"',     idMm: 26.6 },
    { dn: 32,  inch: '1-1/4"', idMm: 35.1 },
    { dn: 40,  inch: '1-1/2"', idMm: 40.9 },
    { dn: 50,  inch: '2"',     idMm: 52.5 },
    { dn: 65,  inch: '2-1/2"', idMm: 62.7 },
    { dn: 80,  inch: '3"',     idMm: 77.9 },
    { dn: 100, inch: '4"',     idMm: 102.3 },
    { dn: 125, inch: '5"',     idMm: 128.2 },
    { dn: 150, inch: '6"',     idMm: 154.1 },
    { dn: 200, inch: '8"',     idMm: 202.7 },
    { dn: 250, inch: '10"',    idMm: 254.5 }
];

const SPRINKLER_HAZARDS = {
    LH: {
        code: 'LH',
        label: 'Light Hazard (LH)',
        shortLabel: 'Light',
        color: '#3b82f6',
        badgeCls: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
        examples: 'Offices, Classrooms, Hotel Guest Rooms, Corridors, Hospitals',
        densityGpmFt2: 0.10,
        densityMmMin: 4.1,
        areaFt2: 1500,
        areaM2: 139.4,
        maxAreaHeadM2: 18.6,
        maxAreaHeadFt2: 200,
        maxSpacingM: 4.6,
        eitPracticalSpacingM: 4.5,
        minSpacingM: 1.8,
        defaultK: 5.6,
        eitHoseGpm: 100,
        nfpaHoseGpm: 100,
        eitDurationMin: 30,
        nfpaDurationMin: 30,
        eitHeadNote: 'EIT 3002-51: Max 18.6 m²/head (unobstructed) or 12.1 m² (obstructed); practical metric grid 4.5 m',
        nfpaHeadNote: 'NFPA 13 §10.2: Max 200 ft²/head (18.6 m²) standard, 225 ft² (20.9 m²) hydraulically calc.; max 15 ft (4.6 m)'
    },
    OH1: {
        code: 'OH1',
        label: 'Ordinary Hazard Gr. 1 (OH1)',
        shortLabel: 'Ord 1',
        color: '#10b981',
        badgeCls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
        examples: 'Parking Garages, Restaurants, Utility/Mech Rooms, Bakeries',
        densityGpmFt2: 0.15,
        densityMmMin: 6.1,
        areaFt2: 1500,
        areaM2: 139.4,
        maxAreaHeadM2: 12.1,
        maxAreaHeadFt2: 130,
        maxSpacingM: 4.6,
        eitPracticalSpacingM: 4.5,
        minSpacingM: 1.8,
        defaultK: 5.6,
        eitHoseGpm: 250,
        nfpaHoseGpm: 250,
        eitDurationMin: 60,
        nfpaDurationMin: 60,
        eitHeadNote: 'EIT 3002-51: Max 12.1 m²/head, max spacing 4.5–4.6 m',
        nfpaHeadNote: 'NFPA 13 Table 10.2.4.2.1(b): Max 130 ft²/head (12.1 m²), max spacing 15 ft (4.6 m)'
    },
    OH2: {
        code: 'OH2',
        label: 'Ordinary Hazard Gr. 2 (OH2)',
        shortLabel: 'Ord 2',
        color: '#f59e0b',
        badgeCls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
        examples: 'Retail Shops, Commercial Kitchens, Libraries, Workshops',
        densityGpmFt2: 0.20,
        densityMmMin: 8.1,
        areaFt2: 1500,
        areaM2: 139.4,
        maxAreaHeadM2: 12.1,
        maxAreaHeadFt2: 130,
        maxSpacingM: 4.6,
        eitPracticalSpacingM: 4.5,
        minSpacingM: 1.8,
        defaultK: 8.0,
        eitHoseGpm: 250,
        nfpaHoseGpm: 250,
        eitDurationMin: 60,
        nfpaDurationMin: 90,
        eitHeadNote: 'EIT 3002-51: Max 12.1 m²/head; typical OH baseline tank duration 60 min (1.0 hr)',
        nfpaHeadNote: 'NFPA 13 Table 19.3.3.1.2: 60–90 min range (90 min / 1.5 hr conservative OH2 water supply)'
    },
    EH1: {
        code: 'EH1',
        label: 'Extra Hazard Gr. 1 (EH1)',
        shortLabel: 'Extra 1',
        color: '#ef4444',
        badgeCls: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
        examples: 'Storage / High-Piled Back-of-House, Printing, Upholstery',
        densityGpmFt2: 0.30,
        densityMmMin: 12.2,
        areaFt2: 2500,
        areaM2: 232.3,
        maxAreaHeadM2: 9.3,
        maxAreaHeadFt2: 100,
        maxSpacingM: 3.7,
        eitPracticalSpacingM: 3.6,
        minSpacingM: 1.8,
        defaultK: 8.0,
        eitHoseGpm: 500,
        nfpaHoseGpm: 500,
        eitDurationMin: 90,
        nfpaDurationMin: 90,
        eitHeadNote: 'EIT 3002-51: Max 9.3 m²/head, max spacing 3.6–3.7 m',
        nfpaHeadNote: 'NFPA 13 Table 10.2.4.2.1(c): Max 100 ft²/head (9.3 m²), max spacing 12 ft (3.7 m)'
    },
    EH2: {
        code: 'EH2',
        label: 'Extra Hazard Gr. 2 (EH2)',
        shortLabel: 'Extra 2',
        color: '#e11d48',
        badgeCls: 'bg-rose-600/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
        examples: 'Spray Painting, Foam/Plastics Processing, Flammable Liquids',
        densityGpmFt2: 0.40,
        densityMmMin: 16.3,
        areaFt2: 2500,
        areaM2: 232.3,
        maxAreaHeadM2: 9.3,
        maxAreaHeadFt2: 100,
        maxSpacingM: 3.7,
        eitPracticalSpacingM: 3.6,
        minSpacingM: 1.8,
        defaultK: 11.2,
        eitHoseGpm: 500,
        nfpaHoseGpm: 500,
        eitDurationMin: 120,
        nfpaDurationMin: 120,
        eitHeadNote: 'EIT 3002-51: Max 9.3 m²/head, max spacing 3.6–3.7 m; K-11.2 recommended',
        nfpaHeadNote: 'NFPA 13: Max 100 ft²/head (9.3 m²), max spacing 12 ft (3.7 m); 120 min (2.0 hr) supply'
    }
};

const SPRINKLER_QUICK_ROOMS = {
    office:   { name: 'Open Office',         floor: '2F', lengthM: 16, widthM: 12, ceilingM: 3.0, qty: 1, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
    parking:  { name: 'Basement Car Park',   floor: 'B1', lengthM: 28, widthM: 18, ceilingM: 3.2, qty: 1, hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 68, orientation: 'Upright' },
    retail:   { name: 'Retail Sales Floor',  floor: '1F', lengthM: 20, widthM: 14, ceilingM: 4.0, qty: 1, hazard: 'OH2', kFactor: 8.0, response: 'QR', tempC: 68, orientation: 'Pendent' },
    corridor: { name: 'Main Corridor',       floor: '2F', lengthM: 22, widthM: 3.0, ceilingM: 2.8, qty: 1, hazard: 'LH', kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
    kitchen:  { name: 'Commercial Kitchen',  floor: '1F', lengthM: 12, widthM: 8.0, ceilingM: 3.2, qty: 1, hazard: 'OH2', kFactor: 8.0, response: 'SR', tempC: 93, orientation: 'Pendent' },
    storage:  { name: 'Bulk Storage / BOH',  floor: '1F', lengthM: 15, widthM: 10, ceilingM: 4.5, qty: 1, hazard: 'EH1', kFactor: 8.0, response: 'SR', tempC: 79, orientation: 'Upright' }
};

const SPRINKLER_BUILDING_PRESETS = {
    office: {
        label: 'Small Office (3 Floors)',
        desc: 'Typical low-rise commercial office with ground lobby, office floors, and basement parking.',
        buildingName: 'Small Office Building (3F)',
        floors: 3,
        floorHeightM: 3.6,
        pumpElevM: 0,
        standpipeMode: 'auto',
        rooms: [
            { id: 'rm_1', name: 'Main Entrance Lobby',   floor: '1F', lengthM: 12, widthM: 9,  ceilingM: 3.6, qty: 1, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_2', name: 'Open Office Zone',      floor: '2F-3F', lengthM: 20, widthM: 12, ceilingM: 3.0, qty: 2, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_3', name: 'Meeting & Server Prep', floor: '2F', lengthM: 10, widthM: 8,  ceilingM: 3.0, qty: 1, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_4', name: 'Electrical / Mech Room',floor: '1F', lengthM: 9,  widthM: 6,  ceilingM: 3.4, qty: 1, hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 79, orientation: 'Upright' },
            { id: 'rm_5', name: 'Basement Car Park',     floor: 'B1', lengthM: 24, widthM: 16, ceilingM: 3.2, qty: 1, hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 68, orientation: 'Upright' }
        ]
    },
    hotel: {
        label: 'Hotel / Condo (8 Floors)',
        desc: 'High-rise (>23 m) residential/hospitality building with OH2 kitchen and basement parking.',
        buildingName: 'City Hotel Tower (8F)',
        floors: 8,
        floorHeightM: 3.4,
        pumpElevM: -3.5,
        standpipeMode: 'auto',
        rooms: [
            { id: 'rm_1', name: 'Standard Guest Rooms',  floor: '2F-8F', lengthM: 8,  widthM: 4.5, ceilingM: 2.8, qty: 16, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Sidewall' },
            { id: 'rm_2', name: 'Guest Floor Corridors', floor: '2F-8F', lengthM: 28, widthM: 2.4, ceilingM: 2.7, qty: 7,  hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_3', name: 'All-Day Dining',        floor: '1F',    lengthM: 18, widthM: 12,  ceilingM: 3.6, qty: 1,  hazard: 'OH1', kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_4', name: 'Main Hotel Kitchen',    floor: '1F',    lengthM: 12, widthM: 8,   ceilingM: 3.2, qty: 1,  hazard: 'OH2', kFactor: 8.0, response: 'SR', tempC: 93, orientation: 'Pendent' },
            { id: 'rm_5', name: 'Basement Parking Deck', floor: 'B1',    lengthM: 30, widthM: 18,  ceilingM: 3.0, qty: 1,  hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 68, orientation: 'Upright' }
        ]
    },
    mall: {
        label: 'Community Mall (3 Floors)',
        desc: 'Retail shops (OH2), food court (OH1), and high-load back-of-house storage (EH1).',
        buildingName: 'Community Retail Mall (3F)',
        floors: 3,
        floorHeightM: 4.5,
        pumpElevM: 0,
        standpipeMode: 'auto',
        rooms: [
            { id: 'rm_1', name: 'Anchor Retail Shops',   floor: '1F-2F', lengthM: 20, widthM: 15, ceilingM: 4.0, qty: 4, hazard: 'OH2', kFactor: 8.0, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_2', name: 'Food Court Seating',    floor: '3F',    lengthM: 22, widthM: 14, ceilingM: 4.2, qty: 1, hazard: 'OH1', kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_3', name: 'Logistics & BOH Stock', floor: '1F',    lengthM: 16, widthM: 12, ceilingM: 4.5, qty: 1, hazard: 'EH1', kFactor: 8.0, response: 'SR', tempC: 79, orientation: 'Upright' },
            { id: 'rm_4', name: 'Covered Car Park',      floor: 'B1',    lengthM: 32, widthM: 20, ceilingM: 3.2, qty: 1, hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 68, orientation: 'Upright' }
        ]
    },
    school: {
        label: 'School Building (4 Floors)',
        desc: 'Classrooms & auditorium (LH), library/archive stacks (OH2), and science prep room (OH1).',
        buildingName: 'Academic Classroom Building (4F)',
        floors: 4,
        floorHeightM: 3.6,
        pumpElevM: 0,
        standpipeMode: 'auto',
        rooms: [
            { id: 'rm_1', name: 'Standard Classrooms',   floor: '1F-4F', lengthM: 9,  widthM: 8,  ceilingM: 3.2, qty: 12, hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_2', name: 'Library & Book Stacks', floor: '2F',    lengthM: 18, widthM: 12, ceilingM: 3.5, qty: 1,  hazard: 'OH2', kFactor: 8.0, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_3', name: 'Multipurpose Hall',     floor: '4F',    lengthM: 24, widthM: 16, ceilingM: 5.0, qty: 1,  hazard: 'LH',  kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' },
            { id: 'rm_4', name: 'Science Lab & Prep',    floor: '3F',    lengthM: 12, widthM: 9,  ceilingM: 3.4, qty: 1,  hazard: 'OH1', kFactor: 5.6, response: 'SR', tempC: 79, orientation: 'Pendent' }
        ]
    },
    custom: {
        label: 'Blank Custom Building',
        desc: 'Start with a single clean room and design your building from scratch.',
        buildingName: 'Custom Building Project',
        floors: 2,
        floorHeightM: 3.5,
        pumpElevM: 0,
        standpipeMode: 'auto',
        rooms: [
            { id: 'rm_1', name: 'Main Protected Room', floor: '1F', lengthM: 12, widthM: 10, ceilingM: 3.2, qty: 1, hazard: 'LH', kFactor: 5.6, response: 'QR', tempC: 68, orientation: 'Pendent' }
        ]
    }
};

function createDefaultSprinklerProject(presetId = 'office') {
    const p = SPRINKLER_BUILDING_PRESETS[presetId] || SPRINKLER_BUILDING_PRESETS.office;
    const rooms = p.rooms.map((r, i) => Object.assign({}, r, { id: r.id || `rm_${i + 1}` }));
    return {
        standard: 'EIT_NFPA',
        durationBasis: 'EIT',
        hoseBasis: 'EIT',
        activeStep: 1,
        presetId,
        buildingName: p.buildingName,
        floors: p.floors,
        floorHeightM: p.floorHeightM,
        pumpElevM: p.pumpElevM,
        standpipeMode: p.standpipeMode || 'auto',
        cFactor: 120,
        branchDn: 32,
        branchLenM: 18,
        crossDn: 65,
        crossLenM: 24,
        mainDn: 100,
        mainLenM: 35,
        fittingFactorPct: 20,
        valveLossPsi: 8,
        safetyCushionPsi: 10,
        hydImbalancePct: 15,
        tankMarginPct: 15,
        pumpEffPct: 68,
        customDurationMin: 60,
        tankDepthM: 3.0,
        selectedRoomId: rooms[0] ? rooms[0].id : '',
        governingOverrideId: 'auto',
        rooms
    };
}

function normalizeSprinklerRoom(raw, idx = 0) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const hazard = SPRINKLER_HAZARDS[r.hazard] ? r.hazard : 'LH';
    return {
        id: String(r.id || `rm_${idx + 1}`).replace(/[^A-Za-z0-9_-]/g, '_'),
        name: String(r.name || `Room ${idx + 1}`).slice(0, 60),
        floor: String(r.floor || '1F').slice(0, 20),
        lengthM: Math.max(1.5, Math.min(200, Number(r.lengthM) || 10)),
        widthM: Math.max(1.5, Math.min(200, Number(r.widthM) || 8)),
        ceilingM: Math.max(2.0, Math.min(20, Number(r.ceilingM) || 3.2)),
        qty: Math.max(1, Math.min(200, Math.round(Number(r.qty) || 1))),
        hazard,
        kFactor: Number(r.kFactor) || SPRINKLER_HAZARDS[hazard].defaultK,
        response: r.response === 'SR' ? 'SR' : 'QR',
        tempC: [57, 68, 79, 93, 141].includes(Number(r.tempC)) ? Number(r.tempC) : 68,
        orientation: ['Pendent', 'Upright', 'Sidewall'].includes(r.orientation) ? r.orientation : 'Pendent'
    };
}

function normalizeSprinklerProject(raw) {
    const base = createDefaultSprinklerProject('office');
    if (!raw || typeof raw !== 'object') return base;
    const rooms = Array.isArray(raw.rooms) && raw.rooms.length > 0
        ? raw.rooms.slice(0, 60).map((r, i) => normalizeSprinklerRoom(r, i))
        : base.rooms;
    const out = {
        standard: raw.standard === 'NFPA_US' ? 'NFPA_US' : 'EIT_NFPA',
        durationBasis: ['EIT', 'NFPA', 'CUSTOM'].includes(raw.durationBasis) ? raw.durationBasis : 'EIT',
        hoseBasis: ['EIT', 'NFPA'].includes(raw.hoseBasis) ? raw.hoseBasis : 'EIT',
        activeStep: Math.max(1, Math.min(5, Math.round(Number(raw.activeStep) || 1))),
        presetId: SPRINKLER_BUILDING_PRESETS[raw.presetId] ? raw.presetId : 'custom',
        buildingName: String(raw.buildingName || base.buildingName).slice(0, 80),
        floors: Math.max(1, Math.min(120, Math.round(Number(raw.floors) || base.floors))),
        floorHeightM: Math.max(2.4, Math.min(12, Number(raw.floorHeightM) || base.floorHeightM)),
        pumpElevM: Math.max(-30, Math.min(50, Number(raw.pumpElevM ?? base.pumpElevM))),
        standpipeMode: ['auto', 'none', 'class2', 'class1_single', 'highrise_multi'].includes(raw.standpipeMode) ? raw.standpipeMode : 'auto',
        cFactor: [100, 120, 150].includes(Number(raw.cFactor)) ? Number(raw.cFactor) : 120,
        branchDn: Number(raw.branchDn) || 32,
        branchLenM: Math.max(1, Math.min(500, Number(raw.branchLenM) || 18)),
        crossDn: Number(raw.crossDn) || 65,
        crossLenM: Math.max(1, Math.min(500, Number(raw.crossLenM) || 24)),
        mainDn: Number(raw.mainDn) || 100,
        mainLenM: Math.max(1, Math.min(1000, Number(raw.mainLenM) || 35)),
        fittingFactorPct: Math.max(0, Math.min(100, Number(raw.fittingFactorPct ?? 20))),
        valveLossPsi: Math.max(0, Math.min(40, Number(raw.valveLossPsi ?? 8))),
        safetyCushionPsi: Math.max(0, Math.min(40, Number(raw.safetyCushionPsi ?? 10))),
        hydImbalancePct: Math.max(0, Math.min(50, Number(raw.hydImbalancePct ?? 15))),
        tankMarginPct: Math.max(0, Math.min(50, Number(raw.tankMarginPct ?? 15))),
        pumpEffPct: Math.max(40, Math.min(88, Number(raw.pumpEffPct ?? 68))),
        customDurationMin: Math.max(15, Math.min(240, Number(raw.customDurationMin ?? 60))),
        tankDepthM: Math.max(1.5, Math.min(8.0, Number(raw.tankDepthM ?? 3.0))),
        selectedRoomId: rooms.some(r => r.id === raw.selectedRoomId) ? raw.selectedRoomId : rooms[0].id,
        governingOverrideId: raw.governingOverrideId || 'auto',
        rooms
    };
    return out;
}

function loadSprinklerProject() {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(SPRINKLER_STORAGE_KEY);
            if (saved) return normalizeSprinklerProject(JSON.parse(saved));
        }
    } catch { }
    return createDefaultSprinklerProject('office');
}

function saveSprinklerProject() {
    try {
        if (typeof localStorage !== 'undefined' && window.sprinklerProject) {
            localStorage.setItem(SPRINKLER_STORAGE_KEY, JSON.stringify(window.sprinklerProject));
        }
    } catch { }
}

window.sprinklerProject = loadSprinklerProject();

function getSprinklerPipeSpec(dn) {
    const table = (typeof standardCommercialPipes !== 'undefined' && Array.isArray(standardCommercialPipes))
        ? standardCommercialPipes.map(p => ({ dn: p.dn, inch: p.inch, idMm: p.id_mm }))
        : SPRINKLER_PIPE_SCH40;
    return table.find(p => Number(p.dn) === Number(dn)) || SPRINKLER_PIPE_SCH40.find(p => p.dn === Number(dn)) || { dn: Number(dn) || 50, inch: '2"', idMm: 52.5 };
}

function calcHazenWilliamsSegment(flowGpm, dn, lengthM, fittingPct, cFactor) {
    const spec = getSprinklerPipeSpec(dn);
    const idIn = spec.idMm / 25.4;
    const eqLenFt = lengthM * 3.28084 * (1 + (fittingPct || 0) / 100);
    const Q = Math.max(0, Number(flowGpm) || 0);
    const C = Math.max(60, Number(cFactor) || 120);
    const psiPerFt = Q > 0 ? (4.52 * Math.pow(Q, 1.85)) / (Math.pow(C, 1.85) * Math.pow(idIn, 4.87)) : 0;
    const lossPsi = psiPerFt * eqLenFt;
    const areaFt2 = Math.PI * Math.pow(idIn / 12, 2) / 4;
    const cfs = Q / 448.831;
    const velFps = areaFt2 > 0 ? cfs / areaFt2 : 0;
    return {
        dn: spec.dn,
        inch: spec.inch,
        idMm: spec.idMm,
        idIn,
        lengthM,
        eqLenM: lengthM * (1 + (fittingPct || 0) / 100),
        flowGpm: Q,
        flowLpm: Q * 3.78541,
        velFps,
        velMs: velFps * 0.3048,
        velWarn: velFps > 20,
        lossPsi,
        lossBar: lossPsi * 0.0689476
    };
}

function solveRoomSprinklers(room, project) {
    const r = normalizeSprinklerRoom(room);
    const hz = SPRINKLER_HAZARDS[r.hazard] || SPRINKLER_HAZARDS.LH;
    const maxS = project && project.standard === 'EIT_NFPA' ? hz.maxSpacingM : hz.maxSpacingM;

    const areaM2 = r.lengthM * r.widthM;
    const areaFt2 = areaM2 / 0.092903;

    let best = null;
    const minCols = Math.max(1, Math.ceil(r.lengthM / maxS));
    const minRows = Math.max(1, Math.ceil(r.widthM / maxS));

    for (let cols = minCols; cols <= minCols + 12; cols++) {
        const sx = r.lengthM / cols;
        if (sx > maxS + 1e-6) continue;
        for (let rows = minRows; rows <= minRows + 12; rows++) {
            const sy = r.widthM / rows;
            if (sy > maxS + 1e-6) continue;
            const aHead = sx * sy;
            if (aHead <= hz.maxAreaHeadM2 + 1e-6) {
                const count = cols * rows;
                const aspectPenalty = Math.abs(sx - sy) * 0.01;
                const score = count + aspectPenalty;
                if (!best || score < best.score) {
                    best = { cols, rows, sx, sy, aHeadM2: aHead, count, score };
                }
                break;
            }
        }
    }

    if (!best) {
        const cols = Math.max(1, Math.ceil(r.lengthM / Math.sqrt(hz.maxAreaHeadM2)));
        const rows = Math.max(1, Math.ceil(r.widthM / Math.sqrt(hz.maxAreaHeadM2)));
        const sx = r.lengthM / cols;
        const sy = r.widthM / rows;
        best = { cols, rows, sx, sy, aHeadM2: sx * sy, count: cols * rows, score: cols * rows };
    }

    const headsPerRoom = best.count;
    const totalHeads = headsPerRoom * r.qty;
    const aHeadFt2 = best.aHeadM2 / 0.092903;
    const edgeXM = best.sx / 2;
    const edgeYM = best.sy / 2;

    const minSpacingViolation = (best.cols > 1 && best.sx < hz.minSpacingM - 0.05) || (best.rows > 1 && best.sy < hz.minSpacingM - 0.05);
    const maxSpacingOk = best.sx <= hz.maxSpacingM + 0.02 && best.sy <= hz.maxSpacingM + 0.02 && best.aHeadM2 <= hz.maxAreaHeadM2 + 0.05;
    const eitSpacingDiff = best.sx > hz.eitPracticalSpacingM || best.sy > hz.eitPracticalSpacingM;

    const minHeadFlowGpm = r.kFactor * Math.sqrt(7);
    const densityHeadFlowGpm = hz.densityGpmFt2 * aHeadFt2;
    const qHeadGpm = Math.max(minHeadFlowGpm, densityHeadFlowGpm);
    const qHeadLpm = qHeadGpm * 3.78541;
    const pHeadPsi = Math.max(7, Math.pow(qHeadGpm / r.kFactor, 2));
    const pHeadBar = pHeadPsi * 0.0689476;

    const designHeadsRemote = Math.max(1, Math.ceil(hz.areaM2 / Math.max(0.5, best.aHeadM2)));
    const designHeadsRoomCap = Math.min(headsPerRoom, designHeadsRemote);
    const roomRemoteGpm = designHeadsRemote * qHeadGpm;
    const roomActualGpm = designHeadsRoomCap * qHeadGpm;

    let statusText = 'PASS';
    let statusReason = 'Compliant with EIT 3002-51 & NFPA 13 §10.2';
    if (!maxSpacingOk) {
        statusText = 'CHECK';
        statusReason = 'Exceeds max coverage/spacing limit';
    } else if (minSpacingViolation) {
        statusText = 'NEAR';
        statusReason = 'Heads < 1.8 m apart (check cold-soldering baffle requirement)';
    } else if (eitSpacingDiff) {
        statusText = 'EIT NOTE';
        statusReason = `Spacing ${Math.max(best.sx, best.sy).toFixed(2)} m exceeds typical EIT 4.5 m grid (within NFPA 4.6 m)`;
    }

    return {
        room: r,
        hazard: hz,
        areaM2,
        totalAreaM2: areaM2 * r.qty,
        areaFt2,
        cols: best.cols,
        rows: best.rows,
        sx: best.sx,
        sy: best.sy,
        edgeXM,
        edgeYM,
        aHeadM2: best.aHeadM2,
        aHeadFt2,
        headsPerRoom,
        totalHeads,
        designHeadsRemote,
        designHeadsRoomCap,
        qHeadGpm,
        qHeadLpm,
        pHeadPsi,
        pHeadBar,
        roomRemoteGpm,
        roomRemoteLpm: roomRemoteGpm * 3.78541,
        roomActualGpm,
        roomActualLpm: roomActualGpm * 3.78541,
        statusText,
        statusReason,
        maxSpacingOk,
        minSpacingViolation
    };
}

function renderSprinklerRoomSvg(room, solved) {
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const W_VIEW = 640;
    const H_VIEW = 360;
    const pad = { left: 66, right: 34, top: 54, bottom: 52 };
    const availW = W_VIEW - pad.left - pad.right;
    const availH = H_VIEW - pad.top - pad.bottom;

    const L = solved.room.lengthM;
    const W = solved.room.widthM;
    const scale = Math.min(availW / L, availH / W);
    const rw = L * scale;
    const rh = W * scale;
    const ox = pad.left + (availW - rw) / 2;
    const oy = pad.top + (availH - rh) / 2;

    const sxPx = solved.sx * scale;
    const syPx = solved.sy * scale;
    const covRad = Math.min(sxPx, syPx) * 0.46;

    const crossMainX = ox + Math.max(8, Math.min(18, sxPx * 0.2));
    const firstHeadY = oy + syPx * 0.5;
    const lastHeadY = oy + (solved.rows - 0.5) * syPx;

    let coverageRects = '';
    let branchPipes = '';
    let headNodes = '';
    const tooManyHeads = solved.headsPerRoom > 96;

    for (let rIdx = 0; rIdx < solved.rows; rIdx++) {
        const cy = oy + (rIdx + 0.5) * syPx;
        const xStart = crossMainX;
        const xEnd = ox + (solved.cols - 0.5) * sxPx;
        branchPipes += `<line x1="${xStart.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${xEnd.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="2" stroke-opacity="0.85" />`;

        for (let cIdx = 0; cIdx < solved.cols; cIdx++) {
            const cx = ox + (cIdx + 0.5) * sxPx;
            if (!tooManyHeads) {
                coverageRects += `<rect x="${(cx - sxPx / 2 + 1).toFixed(1)}" y="${(cy - syPx / 2 + 1).toFixed(1)}" width="${Math.max(4, sxPx - 2).toFixed(1)}" height="${Math.max(4, syPx - 2).toFixed(1)}" rx="3" fill="${solved.hazard.color}" fill-opacity="0.08" stroke="${solved.hazard.color}" stroke-opacity="0.22" stroke-width="0.8" stroke-dasharray="3 3" />`;
                coverageRects += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${covRad.toFixed(1)}" fill="none" stroke="${solved.hazard.color}" stroke-opacity="0.18" stroke-width="0.9" />`;
            }
            const dotR = tooManyHeads ? 3.2 : 5.2;
            headNodes += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${dotR}" fill="#ffffff" stroke="#dc2626" stroke-width="2" />`;
            if (!tooManyHeads) {
                headNodes += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="#dc2626" />`;
            }
        }
    }

    let spacingCallout = '';
    if (solved.cols >= 2) {
        const x1 = ox + 0.5 * sxPx;
        const x2 = ox + 1.5 * sxPx;
        const yDim = oy + rh + 18;
        spacingCallout += `
            <line x1="${x1.toFixed(1)}" y1="${yDim}" x2="${x2.toFixed(1)}" y2="${yDim}" stroke="#0284c7" stroke-width="1.5" />
            <circle cx="${x1.toFixed(1)}" cy="${yDim}" r="2.2" fill="#0284c7" />
            <circle cx="${x2.toFixed(1)}" cy="${yDim}" r="2.2" fill="#0284c7" />
            <text x="${((x1 + x2) / 2).toFixed(1)}" y="${yDim + 13}" text-anchor="middle" font-size="10" font-weight="700" fill="#0284c7">Sx = ${solved.sx.toFixed(2)} m</text>`;
    } else {
        spacingCallout += `<text x="${(ox + rw / 2).toFixed(1)}" y="${(oy + rh + 28).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#0284c7">Wall clearance = ${solved.edgeXM.toFixed(2)} m (&le; ${(solved.hazard.maxSpacingM / 2).toFixed(2)} m)</text>`;
    }

    if (solved.rows >= 2) {
        const y1 = oy + 0.5 * syPx;
        const y2 = oy + 1.5 * syPx;
        const xDim = ox + rw + 14;
        spacingCallout += `
            <line x1="${xDim.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${xDim.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0284c7" stroke-width="1.5" />
            <circle cx="${xDim.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.2" fill="#0284c7" />
            <circle cx="${xDim.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.2" fill="#0284c7" />`;
    }

    const statusBadgeFill = solved.statusText === 'PASS' ? '#10b981' : (solved.statusText === 'CHECK' ? '#ef4444' : '#f59e0b');

    return `
        <svg viewBox="0 0 ${W_VIEW} ${H_VIEW}" class="w-full h-auto block select-none rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" role="img" aria-label="Scaled Sprinkler Head Layout for ${esc(solved.room.name)}">
            <!-- Header bar inside blueprint -->
            <text x="14" y="20" font-size="11.5" font-weight="800" fill="currentColor" class="text-slate-800 dark:text-slate-100">${esc(solved.room.name)} (${esc(solved.room.floor)}) — ${solved.cols} &times; ${solved.rows} = ${solved.headsPerRoom} heads${solved.room.qty > 1 ? ` (&times;${solved.room.qty} = ${solved.totalHeads} total)` : ''}</text>
            <rect x="${W_VIEW - 92}" y="7" width="78" height="20" rx="10" fill="${statusBadgeFill}" fill-opacity="0.15" stroke="${statusBadgeFill}" stroke-width="1" />
            <text x="${W_VIEW - 53}" y="20.5" text-anchor="middle" font-size="10" font-weight="800" fill="${statusBadgeFill}">${esc(solved.statusText)}</text>

            <!-- Outer room dimensions -->
            <line x1="${ox.toFixed(1)}" y1="${(oy - 14).toFixed(1)}" x2="${(ox + rw).toFixed(1)}" y2="${(oy - 14).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <line x1="${ox.toFixed(1)}" y1="${(oy - 19).toFixed(1)}" x2="${ox.toFixed(1)}" y2="${(oy - 9).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <line x1="${(ox + rw).toFixed(1)}" y1="${(oy - 19).toFixed(1)}" x2="${(ox + rw).toFixed(1)}" y2="${(oy - 9).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <text x="${(ox + rw / 2).toFixed(1)}" y="${(oy - 19).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">L = ${L.toFixed(1)} m</text>

            <line x1="${(ox - 16).toFixed(1)}" y1="${oy.toFixed(1)}" x2="${(ox - 16).toFixed(1)}" y2="${(oy + rh).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <line x1="${(ox - 21).toFixed(1)}" y1="${oy.toFixed(1)}" x2="${(ox - 11).toFixed(1)}" y2="${oy.toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <line x1="${(ox - 21).toFixed(1)}" y1="${(oy + rh).toFixed(1)}" x2="${(ox - 11).toFixed(1)}" y2="${(oy + rh).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <text x="${(ox - 22).toFixed(1)}" y="${(oy + rh / 2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569" transform="rotate(-90 ${(ox - 22).toFixed(1)} ${(oy + rh / 2).toFixed(1)})">W = ${W.toFixed(1)} m</text>

            <!-- Room envelope -->
            <rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="none" stroke="#334155" stroke-width="2" />

            <!-- Coverage zones -->
            ${coverageRects}

            <!-- Cross Main & Feed Point -->
            <line x1="${crossMainX.toFixed(1)}" y1="${Math.min(firstHeadY, oy + rh - 10).toFixed(1)}" x2="${crossMainX.toFixed(1)}" y2="${Math.max(lastHeadY, firstHeadY).toFixed(1)}" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" />
            <circle cx="${crossMainX.toFixed(1)}" cy="${lastHeadY.toFixed(1)}" r="4.5" fill="#991b1b" />
            <text x="${(crossMainX + 6).toFixed(1)}" y="${(oy + rh - 5).toFixed(1)}" font-size="9" font-weight="700" fill="#991b1b">Cross Main</text>

            <!-- Branch Lines -->
            ${branchPipes}

            <!-- Sprinkler Heads -->
            ${headNodes}

            <!-- Spacing Callouts -->
            ${spacingCallout}

            <!-- Bottom Legend -->
            <text x="14" y="${H_VIEW - 10}" font-size="9.5" fill="#64748b">Area/Head: ${solved.aHeadM2.toFixed(1)} m&sup2; (Max ${solved.hazard.maxAreaHeadM2} m&sup2;) &bull; Sy: ${solved.sy.toFixed(2)} m &bull; Head Flow: ${solved.qHeadGpm.toFixed(1)} GPM (${solved.qHeadLpm.toFixed(0)} LPM) @ ${solved.pHeadPsi.toFixed(1)} psi</text>
        </svg>
    `;
}

function solveSprinklerBuilding(projectInput) {
    const p = normalizeSprinklerProject(projectInput || window.sprinklerProject);
    const roomSolutions = p.rooms.map(rm => solveRoomSprinklers(rm, p));

    const hazardRank = { LH: 1, OH1: 2, OH2: 3, EH1: 4, EH2: 5 };
    let maxHazardKey = 'LH';
    let totalHeads = 0;
    let totalProtectedAreaM2 = 0;

    roomSolutions.forEach(s => {
        totalHeads += s.totalHeads;
        totalProtectedAreaM2 += s.totalAreaM2;
        if (hazardRank[s.hazard.code] > hazardRank[maxHazardKey]) {
            maxHazardKey = s.hazard.code;
        }
    });

    const maxHazard = SPRINKLER_HAZARDS[maxHazardKey];
    const buildingHeightM = p.floors * p.floorHeightM;
    const isHighRise = buildingHeightM >= 23.0 || p.floors >= 7;

    // Governing zone selection (highest remote area flow, tie-breaker higher pressure)
    let governing = roomSolutions.reduce((best, cur) => {
        if (!best) return cur;
        if (cur.roomRemoteGpm > best.roomRemoteGpm + 0.5) return cur;
        if (Math.abs(cur.roomRemoteGpm - best.roomRemoteGpm) <= 0.5 && cur.pHeadPsi > best.pHeadPsi) return cur;
        return best;
    }, null);

    if (p.governingOverrideId && p.governingOverrideId !== 'auto') {
        const manual = roomSolutions.find(s => s.room.id === p.governingOverrideId);
        if (manual) governing = manual;
    }

    // Elevation static head (pump discharge center to highest sprinkler head)
    const topSprinklerElevM = Math.max(2.5, (p.floors - 1) * p.floorHeightM + Math.min(p.floorHeightM - 0.3, governing.room.ceilingM));
    const headElevationM = Math.max(0, topSprinklerElevM - p.pumpElevM);
    const elevPsi = headElevationM * 3.28084 * 0.433;
    const elevBar = headElevationM * 0.0980665;

    // 3-Segment Hazen-Williams Hydraulic Path
    const branchHeads = Math.min(governing.designHeadsRemote, Math.max(2, Math.min(5, governing.cols)));
    const qBranchGpm = branchHeads * governing.qHeadGpm;
    const qSprBaseGpm = governing.roomRemoteGpm;
    const qSprImbGpm = qSprBaseGpm * (1 + p.hydImbalancePct / 100);

    const segBranch = calcHazenWilliamsSegment(qBranchGpm, p.branchDn, p.branchLenM, p.fittingFactorPct, p.cFactor);
    const segCross = calcHazenWilliamsSegment(qSprBaseGpm, p.crossDn, p.crossLenM, p.fittingFactorPct, p.cFactor);
    const segMain = calcHazenWilliamsSegment(qSprImbGpm, p.mainDn, p.mainLenM + headElevationM, p.fittingFactorPct, p.cFactor);

    const frictionPsi = segBranch.lossPsi + segCross.lossPsi + segMain.lossPsi;
    const frictionBar = frictionPsi * 0.0689476;
    const requiredPressurePsi = governing.pHeadPsi + frictionPsi + elevPsi + p.valveLossPsi + p.safetyCushionPsi;
    const requiredPressureBar = requiredPressurePsi * 0.0689476;
    const requiredPressureM = requiredPressurePsi * 0.70307;

    // EIT 3002-51 vs NFPA 13/14/20/22 Conflict Evaluation
    // 1. Storage duration (min & hr)
    let eitDurationMin = maxHazard.eitDurationMin;
    if (isHighRise && eitDurationMin < 60) eitDurationMin = 60; // Thai BMA / Ministerial Reg 33 high-rise floor
    const nfpaDurationMin = maxHazard.nfpaDurationMin;
    const durationConflict = eitDurationMin !== nfpaDurationMin;

    // 2. Hose / Standpipe demand (GPM)
    let eitHoseGpm = maxHazard.eitHoseGpm;
    let nfpaHoseGpm = maxHazard.nfpaHoseGpm;
    let eitStandpipeGpm = 0;
    let nfpaStandpipeGpm = 0;

    if (p.standpipeMode === 'none') {
        eitStandpipeGpm = 0; nfpaStandpipeGpm = 0;
    } else if (p.standpipeMode === 'class2') {
        eitHoseGpm = Math.max(eitHoseGpm, 100);
        nfpaHoseGpm = Math.max(nfpaHoseGpm, 100);
    } else if (p.standpipeMode === 'class1_single') {
        eitStandpipeGpm = 500;
        nfpaStandpipeGpm = 500;
    } else if (p.standpipeMode === 'highrise_multi') {
        eitStandpipeGpm = 750;
        nfpaStandpipeGpm = 750;
    } else {
        // Auto based on building height & floors
        if (isHighRise) {
            eitStandpipeGpm = p.floors >= 10 ? 750 : 500;
            nfpaStandpipeGpm = p.floors >= 10 ? 750 : 500;
            // Under NFPA 14 §7.10.1.1.5, standpipe allowance covers inside/outside hose in fully sprinklered high-rise, whereas EIT often keeps combined check; flag difference cleanly
            eitHoseGpm = Math.max(100, maxHazard.eitHoseGpm);
            nfpaHoseGpm = 0; // NFPA 14 Class I/III standpipe allowance replaces separate sprinkler inside-hose addition when larger
        }
    }

    const activeDurationMin = p.durationBasis === 'NFPA'
        ? nfpaDurationMin
        : (p.durationBasis === 'CUSTOM' ? p.customDurationMin : eitDurationMin);
    const activeDurationHr = activeDurationMin / 60;

    const activeHoseCombinedGpm = p.hoseBasis === 'NFPA'
        ? Math.max(nfpaHoseGpm, nfpaStandpipeGpm)
        : Math.max(eitHoseGpm, eitStandpipeGpm > 0 ? eitStandpipeGpm : eitHoseGpm);

    // Note: allow both sprinkler + hose/standpipe clarity: show hose vs standpipe separately cleanly
    const eitCombinedHoseSpGpm = isHighRise && p.standpipeMode === 'auto'
        ? eitStandpipeGpm
        : (eitStandpipeGpm > 0 ? Math.max(eitStandpipeGpm, eitHoseGpm) : eitHoseGpm);
    const nfpaCombinedHoseSpGpm = isHighRise && p.standpipeMode === 'auto'
        ? Math.max(nfpaStandpipeGpm, maxHazard.nfpaHoseGpm)
        : (nfpaStandpipeGpm > 0 ? Math.max(nfpaStandpipeGpm, nfpaHoseGpm) : nfpaHoseGpm);

    // Keep hose + standpipe explicit & intuitive:
    const displayHoseGpm = p.hoseBasis === 'NFPA' ? maxHazard.nfpaHoseGpm : maxHazard.eitHoseGpm;
    const displayStandpipeGpm = p.hoseBasis === 'NFPA' ? nfpaStandpipeGpm : eitStandpipeGpm;
    // Standard engineering practice: total fire water demand uses Sprinkler + larger of (Hose Stream vs Standpipe Demand) unless high-rise extra risers are selected
    const qHoseAllowanceGpm = p.standpipeMode === 'none'
        ? 0
        : (p.hoseBasis === 'NFPA' ? nfpaCombinedHoseSpGpm : eitCombinedHoseSpGpm);

    const qTotalDemandGpm = qSprImbGpm + qHoseAllowanceGpm;
    const qTotalDemandLpm = qTotalDemandGpm * 3.78541;
    const qTotalDemandM3h = qTotalDemandGpm * 0.227125;

    // NFPA 20 Standard Fire Pump Selection
    const pumpList = (typeof nfpa20PumpRatingsGPM !== 'undefined' && Array.isArray(nfpa20PumpRatingsGPM))
        ? nfpa20PumpRatingsGPM
        : [25, 50, 100, 150, 200, 250, 300, 400, 450, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000];
    const ratedPumpGpm = pumpList.find(r => r >= qTotalDemandGpm && r >= 100) || pumpList.find(r => r >= qTotalDemandGpm) || pumpList[pumpList.length - 1];
    const minPumpPsi = isHighRise || eitStandpipeGpm > 0 ? 65 : 40;
    const ratedPumpPsi = Math.max(minPumpPsi, Math.ceil(requiredPressurePsi / 5) * 5);
    const ratedPumpBar = ratedPumpPsi * 0.0689476;
    const ratedPumpM = ratedPumpPsi * 0.70307;

    // NFPA 20 3-Point Performance Envelope
    const churnPsi = ratedPumpPsi * 1.20; // Typical centrifugal <= 140% max
    const peak150Gpm = ratedPumpGpm * 1.50;
    const peak150Psi = ratedPumpPsi * 0.68; // Must be >= 65%
    const maxChurnLimitPsi = ratedPumpPsi * 1.40;
    const flange175Warn = churnPsi > 175;
    const pumpLoadPct = (qTotalDemandGpm / ratedPumpGpm) * 100;

    // Driver Power (Electric Duty + Diesel Standby recommendation)
    const flowLps = (ratedPumpGpm * 3.78541) / 60;
    const hydKw = (flowLps * ratedPumpM * 9.81) / 1000;
    const eff = Math.max(0.4, Math.min(0.9, p.pumpEffPct / 100));
    const shaftKw100 = hydKw / eff;
    const shaftKw150 = shaftKw100 * 1.18; // Brake horsepower peak near 150% flow
    const motorCatalog = (typeof motorStepCatalog !== 'undefined' && Array.isArray(motorStepCatalog))
        ? motorStepCatalog
        : [{ kw: 15, hp: 20 }, { kw: 22, hp: 30 }, { kw: 30, hp: 40 }, { kw: 37, hp: 50 }, { kw: 45, hp: 60 }, { kw: 55, hp: 75 }, { kw: 75, hp: 100 }, { kw: 90, hp: 125 }, { kw: 110, hp: 150 }, { kw: 132, hp: 175 }, { kw: 160, hp: 215 }, { kw: 200, hp: 270 }];
    const driverRec = motorCatalog.find(m => m.kw >= shaftKw150) || motorCatalog[motorCatalog.length - 1];

    // Jockey Pump Sizing
    const jockeyGpm = Math.max(5, Math.min(25, Math.ceil(ratedPumpGpm * 0.01)));
    const jockeyPsi = ratedPumpPsi + 10;
    const jockeyBar = jockeyPsi * 0.0689476;
    const jockeyStartPsi = ratedPumpPsi + 5;
    const mainStartPsi = Math.max(20, ratedPumpPsi - 5);

    // Water Storage Tank & Duration (hr & min)
    const galToM3 = 0.00378541178;
    const volSprNetGal = qSprImbGpm * activeDurationMin;
    const volHoseNetGal = qHoseAllowanceGpm * activeDurationMin;
    const volNetGal = volSprNetGal + volHoseNetGal;
    const volMarginGal = volNetGal * (p.tankMarginPct / 100);
    const volGrossGal = volNetGal + volMarginGal;

    const volSprNetM3 = volSprNetGal * galToM3;
    const volHoseNetM3 = volHoseNetGal * galToM3;
    const volNetM3 = volNetGal * galToM3;
    const volMarginM3 = volMarginGal * galToM3;
    const volGrossM3 = volGrossGal * galToM3;
    const volGrossLiters = Math.round(volGrossM3 * 1000);

    // Dual EIT vs NFPA tank volumes so user sees conflict immediately
    const eitQTotalGpm = qSprImbGpm + (p.standpipeMode === 'none' ? 0 : eitCombinedHoseSpGpm);
    const nfpaQTotalGpm = qSprImbGpm + (p.standpipeMode === 'none' ? 0 : nfpaCombinedHoseSpGpm);
    const eitTankGrossM3 = eitQTotalGpm * eitDurationMin * galToM3 * (1 + p.tankMarginPct / 100);
    const nfpaTankGrossM3 = nfpaQTotalGpm * nfpaDurationMin * galToM3 * (1 + p.tankMarginPct / 100);

    // Suggested Tank Dimensions (L x W x H at p.tankDepthM effective water depth + 0.4 m freeboard)
    const tankFootprintM2 = Math.max(4, volGrossM3 / Math.max(1.5, p.tankDepthM));
    const tankWidthM = Math.ceil(Math.sqrt(tankFootprintM2 / 1.5) * 2) / 2;
    const tankLengthM = Math.ceil((tankFootprintM2 / tankWidthM) * 2) / 2;
    const tankHeightTotalM = p.tankDepthM + 0.4;

    // Build Explicit EIT vs NFPA Conflict Comparison Rows
    const conflicts = [
        {
            key: 'duration',
            topic: 'Water Storage Duration',
            eitVal: `${eitDurationMin} min (${(eitDurationMin / 60).toFixed(2)} hr)`,
            nfpaVal: `${nfpaDurationMin} min (${(nfpaDurationMin / 60).toFixed(2)} hr)`,
            isConflict: durationConflict,
            note: isHighRise && maxHazardKey === 'LH'
                ? 'Thai BMA / EIT 3002-51 requires ≥ 60 min (1.0 hr) for high-rise (≥ 23 m) vs NFPA 13 30 min (0.5 hr) LH baseline.'
                : (maxHazardKey === 'OH2'
                    ? 'EIT baseline is 60 min (1.0 hr) for Ordinary Hazard Gr. 2; NFPA 13 Table 19.3.3.1.2 allows 60–90 min (90 min / 1.5 hr conservative).'
                    : 'Both EIT 3002-51 and NFPA 13 agree on this hazard duration.')
        },
        {
            key: 'hose',
            topic: 'Hose / Standpipe Allowance',
            eitVal: `${eitCombinedHoseSpGpm} GPM (${(eitCombinedHoseSpGpm * 3.785).toFixed(0)} LPM)`,
            nfpaVal: `${nfpaCombinedHoseSpGpm} GPM (${(nfpaCombinedHoseSpGpm * 3.785).toFixed(0)} LPM)`,
            isConflict: Math.abs(eitCombinedHoseSpGpm - nfpaCombinedHoseSpGpm) > 1,
            note: isHighRise
                ? 'Buildings ≥ 23 m require Class I/III standpipe riser demand (500 GPM 1st riser + 250 GPM extra).'
                : `Low/Mid-rise inside+outside hose allowance per ${maxHazard.shortLabel} occupancy.`
        },
        {
            key: 'spacing',
            topic: 'Max Head Spacing Grid',
            eitVal: `${governing.hazard.eitPracticalSpacingM.toFixed(1)} m practical / ${governing.hazard.maxAreaHeadM2} m²`,
            nfpaVal: `${governing.hazard.maxSpacingM.toFixed(1)} m (15 ft) / ${governing.hazard.maxAreaHeadFt2} ft²`,
            isConflict: governing.sx > governing.hazard.eitPracticalSpacingM || governing.sy > governing.hazard.eitPracticalSpacingM,
            note: 'EIT Thai practice commonly rounds max branch/head spacing to 4.5 m metric grid; NFPA 13 permits 4.6 m (15 ft) for LH/OH.'
        },
        {
            key: 'tank',
            topic: 'Gross Fire Water Tank',
            eitVal: `${eitTankGrossM3.toFixed(1)} m³ (${(eitDurationMin / 60).toFixed(2)} hr)`,
            nfpaVal: `${nfpaTankGrossM3.toFixed(1)} m³ (${(nfpaDurationMin / 60).toFixed(2)} hr)`,
            isConflict: Math.abs(eitTankGrossM3 - nfpaTankGrossM3) > 0.5,
            note: 'Includes active supply duration plus suction dead-zone & freeboard margin.'
        }
    ];

    return {
        project: p,
        rooms: roomSolutions,
        governing,
        maxHazard,
        buildingHeightM,
        isHighRise,
        headElevationM,
        totalHeads,
        totalProtectedAreaM2,
        hydraulics: {
            branchHeads,
            qBranchGpm,
            qSprBaseGpm,
            qSprImbGpm,
            segBranch,
            segCross,
            segMain,
            frictionPsi,
            frictionBar,
            elevPsi,
            elevBar,
            valveLossPsi: p.valveLossPsi,
            safetyCushionPsi: p.safetyCushionPsi,
            requiredPressurePsi,
            requiredPressureBar,
            requiredPressureM
        },
        supply: {
            eitDurationMin,
            eitDurationHr: eitDurationMin / 60,
            nfpaDurationMin,
            nfpaDurationHr: nfpaDurationMin / 60,
            activeDurationMin,
            activeDurationHr,
            displayHoseGpm,
            displayStandpipeGpm,
            qHoseAllowanceGpm,
            qTotalDemandGpm,
            qTotalDemandLpm,
            qTotalDemandM3h
        },
        pump: {
            ratedPumpGpm,
            ratedPumpLpm: ratedPumpGpm * 3.78541,
            ratedPumpPsi,
            ratedPumpBar,
            ratedPumpM,
            pumpLoadPct,
            churnPsi,
            churnBar: churnPsi * 0.0689476,
            maxChurnLimitPsi,
            peak150Gpm,
            peak150Psi,
            peak150Bar: peak150Psi * 0.0689476,
            flange175Warn,
            hydKw,
            shaftKw100,
            shaftKw150,
            driverKw: driverRec.kw,
            driverHp: driverRec.hp,
            jockeyGpm,
            jockeyLpm: jockeyGpm * 3.78541,
            jockeyPsi,
            jockeyBar,
            jockeyStartPsi,
            mainStartPsi
        },
        tank: {
            volSprNetM3,
            volHoseNetM3,
            volNetM3,
            volMarginM3,
            volGrossM3,
            volGrossGal,
            volGrossLiters,
            eitTankGrossM3,
            nfpaTankGrossM3,
            tankWidthM,
            tankLengthM,
            tankHeightTotalM
        },
        conflicts
    };
}

// ----------------------------------------------------------------------------
// UI State Actions & DOM Rendering for #sprinklerPage
// ----------------------------------------------------------------------------
function setSprinklerStep(step) {
    const target = Math.max(1, Math.min(5, Number(step) || 1));
    window.sprinklerProject.activeStep = target;
    saveSprinklerProject();
    renderSprinklerDesigner();
    const page = document.getElementById('sprinklerPage');
    if (page && !page.classList.contains('hidden')) {
        if (target === 3 || target === 4) {
            requestAnimationFrame(() => {
                const res = window._lastSprinklerSolution;
                if (target === 3 && res && typeof drawNfpaChart === 'function') {
                    drawNfpaChart(res.governing.hazard.areaFt2, res.governing.hazard.densityGpmFt2);
                }
                if (target === 4 && res && typeof drawFirePumpCurve === 'function') {
                    drawFirePumpCurve('sprinklerPumpChart', res);
                }
            });
        }
    }
}

function applySprinklerPreset(presetId) {
    const p = SPRINKLER_BUILDING_PRESETS[presetId];
    if (!p) return;
    const prevStd = window.sprinklerProject ? window.sprinklerProject.standard : 'EIT_NFPA';
    const next = createDefaultSprinklerProject(presetId);
    next.standard = prevStd;
    next.activeStep = window.sprinklerProject ? window.sprinklerProject.activeStep : 1;
    window.sprinklerProject = next;
    saveSprinklerProject();
    renderSprinklerDesigner();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Loaded template: ${p.label}`, 'success');
}

function setSprinklerStandard(std) {
    window.sprinklerProject.standard = std === 'NFPA_US' ? 'NFPA_US' : 'EIT_NFPA';
    if (std === 'NFPA_US') {
        window.sprinklerProject.durationBasis = 'NFPA';
        window.sprinklerProject.hoseBasis = 'NFPA';
    } else {
        window.sprinklerProject.durationBasis = 'EIT';
        window.sprinklerProject.hoseBasis = 'EIT';
    }
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function applyConflictBasis(basis) {
    if (basis === 'EIT') {
        window.sprinklerProject.durationBasis = 'EIT';
        window.sprinklerProject.hoseBasis = 'EIT';
    } else if (basis === 'NFPA') {
        window.sprinklerProject.durationBasis = 'NFPA';
        window.sprinklerProject.hoseBasis = 'NFPA';
    } else if (basis === 'STRICTER') {
        const res = solveSprinklerBuilding();
        window.sprinklerProject.durationBasis = res.supply.nfpaDurationMin > res.supply.eitDurationMin ? 'NFPA' : 'EIT';
        window.sprinklerProject.hoseBasis = res.tank.nfpaTankGrossM3 > res.tank.eitTankGrossM3 ? 'NFPA' : 'EIT';
    }
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function updateSprinklerProjectField(field, value) {
    const p = window.sprinklerProject;
    if (!p) return;
    const numFields = ['floors', 'floorHeightM', 'pumpElevM', 'cFactor', 'branchDn', 'branchLenM', 'crossDn', 'crossLenM', 'mainDn', 'mainLenM', 'fittingFactorPct', 'valveLossPsi', 'safetyCushionPsi', 'hydImbalancePct', 'tankMarginPct', 'pumpEffPct', 'customDurationMin', 'tankDepthM'];
    if (numFields.includes(field)) {
        p[field] = parseFloat(value);
    } else {
        p[field] = value;
    }
    if (field === 'customDurationMin') p.durationBasis = 'CUSTOM';
    window.sprinklerProject = normalizeSprinklerProject(p);
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function setSprinklerDurationHours(hoursVal) {
    const hrs = Math.max(0.25, Math.min(4.0, parseFloat(hoursVal) || 1.0));
    window.sprinklerProject.customDurationMin = Math.round(hrs * 60);
    window.sprinklerProject.durationBasis = 'CUSTOM';
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function addSprinklerRoom(quickType = 'office') {
    const tpl = SPRINKLER_QUICK_ROOMS[quickType] || SPRINKLER_QUICK_ROOMS.office;
    const p = window.sprinklerProject;
    let idx = p.rooms.length + 1;
    while (p.rooms.some(r => r.id === `rm_${idx}`)) idx++;
    const newRoom = normalizeSprinklerRoom(Object.assign({}, tpl, { id: `rm_${idx}` }), idx - 1);
    p.rooms.push(newRoom);
    p.selectedRoomId = newRoom.id;
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function duplicateSprinklerRoom(id) {
    const p = window.sprinklerProject;
    const src = p.rooms.find(r => r.id === id);
    if (!src) return;
    let idx = p.rooms.length + 1;
    while (p.rooms.some(r => r.id === `rm_${idx}`)) idx++;
    const copy = normalizeSprinklerRoom(Object.assign({}, src, { id: `rm_${idx}`, name: `${src.name} (Copy)` }), idx - 1);
    p.rooms.splice(p.rooms.indexOf(src) + 1, 0, copy);
    p.selectedRoomId = copy.id;
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function deleteSprinklerRoom(id) {
    const p = window.sprinklerProject;
    if (p.rooms.length <= 1) {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Keep at least 1 room in your building.', 'warning');
        return;
    }
    p.rooms = p.rooms.filter(r => r.id !== id);
    if (p.selectedRoomId === id) p.selectedRoomId = p.rooms[0].id;
    if (p.governingOverrideId === id) p.governingOverrideId = 'auto';
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function selectSprinklerRoom(id) {
    window.sprinklerProject.selectedRoomId = id;
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function updateSelectedRoomField(field, value) {
    const p = window.sprinklerProject;
    const idx = p.rooms.findIndex(r => r.id === p.selectedRoomId);
    if (idx === -1) return;
    const cur = Object.assign({}, p.rooms[idx]);
    if (['lengthM', 'widthM', 'ceilingM', 'qty', 'kFactor', 'tempC'].includes(field)) {
        cur[field] = parseFloat(value);
    } else {
        cur[field] = value;
    }
    if (field === 'hazard' && SPRINKLER_HAZARDS[value]) {
        cur.kFactor = SPRINKLER_HAZARDS[value].defaultK;
    }
    p.rooms[idx] = normalizeSprinklerRoom(cur, idx);
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function renderSprinklerDesigner() {
    const page = document.getElementById('sprinklerPage');
    if (!page) {
        calcFire();
        return;
    }

    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const res = solveSprinklerBuilding();
    window._lastSprinklerSolution = res;
    const p = res.project;

    // 1. Update Stepper Tabs & Panels
    for (let s = 1; s <= 5; s++) {
        const btn = document.getElementById(`spr_step_btn_${s}`);
        const panel = document.getElementById(`spr_step_${s}`);
        const active = p.activeStep === s;
        if (panel) panel.classList.toggle('hidden', !active);
        if (btn) {
            btn.className = active
                ? 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-red-600 text-white shadow-xs transition cursor-pointer whitespace-nowrap'
                : 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap';
        }
    }

    // 2. Top Persistent KPI Strip
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setTxt('spr_kpi_heads', `${res.totalHeads.toLocaleString()} Heads`);
    setTxt('spr_kpi_heads_sub', `${res.rooms.length} room(s) • ${Math.round(res.totalProtectedAreaM2).toLocaleString()} m²`);
    setTxt('spr_kpi_demand', `${Math.round(res.supply.qTotalDemandGpm)} GPM`);
    setTxt('spr_kpi_demand_sub', `${Math.round(res.supply.qTotalDemandLpm).toLocaleString()} LPM (Spr + Hose/SP)`);
    setTxt('spr_kpi_pump', `${res.pump.ratedPumpGpm} GPM`);
    setTxt('spr_kpi_pump_sub', `@ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(1)} bar) • ${res.pump.driverKw} kW`);
    setTxt('spr_kpi_tank', `${res.tank.volGrossM3.toFixed(1)} m³`);
    setTxt('spr_kpi_tank_sub', `${res.tank.volGrossLiters.toLocaleString()} L (${Math.round(res.tank.volGrossGal).toLocaleString()} gal)`);
    setTxt('spr_kpi_time', `${res.supply.activeDurationHr.toFixed(2)} hr`);
    setTxt('spr_kpi_time_sub', `${res.supply.activeDurationMin} min (${p.durationBasis} basis)`);

    // 3. Step 1 Inputs Sync
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };
    setVal('spr_bldg_name', p.buildingName);
    setVal('spr_floors', p.floors);
    setVal('spr_floor_h', p.floorHeightM);
    setVal('spr_pump_elev', p.pumpElevM);
    setVal('spr_standpipe_mode', p.standpipeMode);

    setTxt('spr_bldg_height_badge', `${res.buildingHeightM.toFixed(1)} m • ${res.isHighRise ? 'High-Rise (≥ 23 m EIT)' : 'Low / Mid-Rise (< 23 m)'}`);
    setTxt('spr_max_head_elev', `${res.headElevationM.toFixed(1)} m (${res.hydraulics.elevBar.toFixed(2)} bar static)`);

    document.querySelectorAll('.spr-preset-card').forEach(btn => {
        const isSel = btn.dataset.preset === p.presetId;
        btn.classList.toggle('border-red-500', isSel);
        btn.classList.toggle('bg-red-500/5', isSel);
    });
    const stdEitBtn = document.getElementById('spr_std_eit_btn');
    const stdNfpaBtn = document.getElementById('spr_std_nfpa_btn');
    if (stdEitBtn && stdNfpaBtn) {
        const isEit = p.standard === 'EIT_NFPA';
        stdEitBtn.className = `px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${isEit ? 'bg-red-600 text-white border-red-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
        stdNfpaBtn.className = `px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${!isEit ? 'bg-red-600 text-white border-red-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
    }

    // 4. Step 2: Room List, Selected Room Editor & SVG Blueprint
    const roomListEl = document.getElementById('spr_room_list');
    if (roomListEl) {
        roomListEl.innerHTML = res.rooms.map(s => {
            const isSel = s.room.id === p.selectedRoomId;
            const isGov = s.room.id === res.governing.room.id;
            return `
                <div onclick="selectSprinklerRoom('${esc(s.room.id)}')"
                    class="p-3 rounded-xl border cursor-pointer transition ${isSel ? 'border-red-500 bg-red-500/5 shadow-xs' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400'}">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="font-bold text-xs text-slate-900 dark:text-white truncate">${esc(s.room.name)}</span>
                                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${s.hazard.badgeCls}">${esc(s.hazard.code)}</span>
                                ${isGov ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white">Governing</span>' : ''}
                            </div>
                            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                                ${esc(s.room.floor)} &bull; ${s.room.lengthM}&times;${s.room.widthM} m${s.room.qty > 1 ? ` &times;${s.room.qty}` : ''} &bull; <strong>${s.totalHeads} heads</strong> &bull; ${Math.round(s.roomRemoteGpm)} GPM zone
                            </div>
                        </div>
                        <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
                            <button type="button" onclick="duplicateSprinklerRoom('${esc(s.room.id)}')" title="Duplicate room" class="px-1.5 py-1 rounded text-xs text-slate-400 hover:text-blue-500 cursor-pointer">Copy</button>
                            <button type="button" onclick="deleteSprinklerRoom('${esc(s.room.id)}')" title="Delete room" class="px-1.5 py-1 rounded text-xs text-slate-400 hover:text-rose-500 cursor-pointer">&times;</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const selSolved = res.rooms.find(s => s.room.id === p.selectedRoomId) || res.rooms[0];
    if (selSolved) {
        const rm = selSolved.room;
        setVal('spr_rm_name', rm.name);
        setVal('spr_rm_floor', rm.floor);
        setVal('spr_rm_l', rm.lengthM);
        setVal('spr_rm_w', rm.widthM);
        setVal('spr_rm_ceil', rm.ceilingM);
        setVal('spr_rm_qty', rm.qty);
        setVal('spr_rm_k', rm.kFactor);
        setVal('spr_rm_resp', rm.response);
        setVal('spr_rm_temp', rm.tempC);
        setVal('spr_rm_orient', rm.orientation);

        document.querySelectorAll('.spr-hz-btn').forEach(btn => {
            const hz = btn.dataset.hazard;
            const active = hz === rm.hazard;
            btn.className = `spr-hz-btn text-left p-2.5 rounded-xl border transition cursor-pointer ${active ? 'border-red-500 bg-red-500/10 ring-1 ring-red-500' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-400'}`;
        });

        const svgWrap = document.getElementById('spr_room_svg_wrap');
        if (svgWrap) svgWrap.innerHTML = renderSprinklerRoomSvg(rm, selSolved);

        setTxt('spr_rm_heads_out', `${selSolved.cols} × ${selSolved.rows} = ${selSolved.headsPerRoom} / room (${selSolved.totalHeads} total)`);
        setTxt('spr_rm_spacing_out', `Sx ${selSolved.sx.toFixed(2)} m × Sy ${selSolved.sy.toFixed(2)} m (${selSolved.aHeadM2.toFixed(1)} m²/hd)`);
        setTxt('spr_rm_flow_out', `${selSolved.roomRemoteGpm.toFixed(0)} GPM (${selSolved.roomRemoteLpm.toFixed(0)} LPM)`);
        setTxt('spr_rm_note_out', `${selSolved.statusText}: ${selSolved.statusReason}`);
    }

    // 5. Step 3: Governing Zone & 3-Segment Hydraulics
    const govSel = document.getElementById('spr_gov_override');
    if (govSel) {
        const optsHtml = `<option value="auto">Auto-Detect Most Demanding Zone</option>` +
            res.rooms.map(s => `<option value="${esc(s.room.id)}">${esc(s.room.name)} (${esc(s.room.floor)} • ${esc(s.hazard.code)} • ${Math.round(s.roomRemoteGpm)} GPM)</option>`).join('');
        if (govSel.innerHTML !== optsHtml) govSel.innerHTML = optsHtml;
        govSel.value = p.governingOverrideId || 'auto';
    }
    setTxt('spr_gov_banner', `${res.governing.room.name} (${res.governing.room.floor}) — ${res.governing.hazard.label}`);

    setVal('spr_c_factor', p.cFactor);
    setVal('spr_branch_dn', p.branchDn);
    setVal('spr_branch_len', p.branchLenM);
    setVal('spr_cross_dn', p.crossDn);
    setVal('spr_cross_len', p.crossLenM);
    setVal('spr_main_dn', p.mainDn);
    setVal('spr_main_len', p.mainLenM);
    setVal('spr_fitting_pct', p.fittingFactorPct);
    setVal('spr_valve_loss', p.valveLossPsi);
    setVal('spr_safety_psi', p.safetyCushionPsi);

    const hydBody = document.getElementById('spr_hyd_segments_body');
    if (hydBody) {
        const segRows = [
            ['1. Worst Branch Line', res.hydraulics.segBranch],
            ['2. Cross Main', res.hydraulics.segCross],
            ['3. Feed Main & Riser', res.hydraulics.segMain]
        ];
        hydBody.innerHTML = segRows.map(([lbl, seg]) => `
            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                <td class="py-2 pr-2 font-semibold text-slate-800 dark:text-slate-100">${lbl}</td>
                <td class="py-2 px-2 font-mono">DN${seg.dn} (${seg.inch})</td>
                <td class="py-2 px-2 font-mono text-right">${seg.eqLenM.toFixed(1)} m</td>
                <td class="py-2 px-2 font-mono text-right">${seg.flowGpm.toFixed(1)} GPM</td>
                <td class="py-2 px-2 font-mono text-right ${seg.velWarn ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400'}">${seg.velMs.toFixed(2)} m/s (${seg.velFps.toFixed(1)} fps)</td>
                <td class="py-2 pl-2 font-mono text-right font-bold">${seg.lossPsi.toFixed(1)} psi (${seg.lossBar.toFixed(2)} bar)</td>
            </tr>
        `).join('');
    }
    setTxt('spr_req_pressure_out', `${res.hydraulics.requiredPressurePsi.toFixed(1)} psi (${res.hydraulics.requiredPressureBar.toFixed(2)} bar / ${res.hydraulics.requiredPressureM.toFixed(1)} m H₂O)`);
    setTxt('spr_pressure_breakdown', `End Head ${res.governing.pHeadPsi.toFixed(1)} + Pipe Friction ${res.hydraulics.frictionPsi.toFixed(1)} + Elevation ${res.hydraulics.elevPsi.toFixed(1)} + Valve ${res.hydraulics.valveLossPsi.toFixed(1)} + Safety ${res.hydraulics.safetyCushionPsi.toFixed(1)} psi`);

    // Sync Legacy Single-Head IDs & call legacy chart sync cleanly
    const fireK = document.getElementById('fire_k');
    const firePMin = document.getElementById('fire_p_min');
    const fireArea = document.getElementById('fire_area');
    const fireDensity = document.getElementById('fire_density');
    const firePipeD = document.getElementById('fire_pipe_d');
    const firePipeL = document.getElementById('fire_pipe_l');
    const fireC = document.getElementById('fire_c');
    if (!window._sprinklerLegacyUserEdit) {
        if (fireK) fireK.value = String(res.governing.room.kFactor);
        if (firePMin) firePMin.value = res.governing.pHeadPsi.toFixed(1);
        if (fireArea) fireArea.value = Math.round(res.governing.hazard.areaFt2);
        if (fireDensity) fireDensity.value = res.governing.hazard.densityGpmFt2.toFixed(2);
        if (firePipeD) firePipeD.value = String(p.branchDn);
        if (firePipeL) firePipeL.value = String(p.branchLenM);
        if (fireC) fireC.value = String(p.cFactor);
    }

    // 6. Step 4: EIT vs NFPA Conflicts, Fire Pump, Jockey Pump, Tank & Storage Time
    setVal('spr_hyd_imbalance', p.hydImbalancePct);
    setVal('spr_tank_margin', p.tankMarginPct);
    setVal('spr_pump_eff', p.pumpEffPct);
    setVal('spr_tank_depth', p.tankDepthM);
    setVal('spr_duration_hr', res.supply.activeDurationHr.toFixed(2));
    setTxt('spr_duration_min_lbl', `${res.supply.activeDurationMin} min (${p.durationBasis} basis)`);

    const conflictBox = document.getElementById('spr_conflict_box');
    if (conflictBox) {
        const hasAnyConflict = res.conflicts.some(c => c.isConflict);
        conflictBox.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                    <div class="text-xs font-extrabold uppercase tracking-wider ${hasAnyConflict ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}">
                        ${hasAnyConflict ? 'EIT 3002-51 vs. NFPA 13/14/20/22 Standard Comparison (Differences Found)' : 'EIT 3002-51 & NFPA 13/14/20/22 Aligned'}
                    </div>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400">Both standards are shown side-by-side so you can inspect conflicts and choose your design basis in 1 click.</p>
                </div>
                <div class="flex flex-wrap gap-1.5">
                    <button type="button" onclick="applyConflictBasis('EIT')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${p.durationBasis === 'EIT' ? 'bg-red-600 text-white border-red-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply EIT</button>
                    <button type="button" onclick="applyConflictBasis('NFPA')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${p.durationBasis === 'NFPA' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply NFPA</button>
                    <button type="button" onclick="applyConflictBasis('STRICTER')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer">Use Conservative Max</button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-xs border-collapse">
                    <thead>
                        <tr class="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-500">
                            <th class="py-1.5 pr-2 text-left">Parameter</th>
                            <th class="py-1.5 px-2 text-left">EIT 3002-51 (Thailand)</th>
                            <th class="py-1.5 px-2 text-left">NFPA 13 / 14 / 20 / 22</th>
                            <th class="py-1.5 pl-2 text-left">Status &amp; Engineering Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.conflicts.map(c => `
                            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                                <td class="py-2 pr-2 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">${esc(c.topic)}</td>
                                <td class="py-2 px-2 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${esc(c.eitVal)}</td>
                                <td class="py-2 px-2 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${esc(c.nfpaVal)}</td>
                                <td class="py-2 pl-2">
                                    <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-1 ${c.isConflict ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}">${c.isConflict ? 'DIFFERENCE' : 'MATCH'}</span>
                                    <span class="text-[11px] text-slate-600 dark:text-slate-400">${esc(c.note)}</span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // Step 4 Pump & Tank details
    setTxt('spr_pump_rated_out', `${res.pump.ratedPumpGpm} GPM (${Math.round(res.pump.ratedPumpLpm).toLocaleString()} LPM)`);
    setTxt('spr_pump_head_out', `${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar / ${res.pump.ratedPumpM.toFixed(1)} m)`);
    setTxt('spr_pump_driver_out', `${res.pump.driverKw} kW (${res.pump.driverHp} HP) • Electric Duty + Diesel Standby`);
    setTxt('spr_pump_checks_out', `Load: ${res.pump.pumpLoadPct.toFixed(0)}% • Churn: ${res.pump.churnPsi.toFixed(0)} psi (≤ ${res.pump.maxChurnLimitPsi.toFixed(0)} limit) • 150%: ${res.pump.peak150Gpm.toFixed(0)} GPM @ ${res.pump.peak150Psi.toFixed(0)} psi${res.pump.flange175Warn ? ' • Check Class 250 flanges (>175 psi)' : ''}`);
    setTxt('spr_jockey_out', `${res.pump.jockeyGpm} GPM @ ${res.pump.jockeyPsi} psi (${res.pump.jockeyBar.toFixed(2)} bar) • Start ${res.pump.jockeyStartPsi} / Stop ${res.pump.jockeyPsi} psi (Main Start ${res.pump.mainStartPsi} psi)`);

    setTxt('spr_tank_net_out', `${res.tank.volNetM3.toFixed(1)} m³ (Sprinkler ${res.tank.volSprNetM3.toFixed(1)} + Hose/SP ${res.tank.volHoseNetM3.toFixed(1)} m³)`);
    setTxt('spr_tank_gross_out', `${res.tank.volGrossM3.toFixed(1)} m³ (${res.tank.volGrossLiters.toLocaleString()} L / ${Math.round(res.tank.volGrossGal).toLocaleString()} US Gal)`);
    setTxt('spr_tank_dim_out', `Suggested Tank: ${res.tank.tankLengthM.toFixed(1)} m L × ${res.tank.tankWidthM.toFixed(1)} m W × ${res.tank.tankHeightTotalM.toFixed(1)} m H (incl. 0.4 m freeboard)`);

    // 7. Step 5: Complete Room-by-Room Schedule Table & Totals
    const schedBody = document.getElementById('spr_report_rooms_body');
    if (schedBody) {
        schedBody.innerHTML = res.rooms.map(s => {
            const isGov = s.room.id === res.governing.room.id;
            return `
                <tr class="border-b border-slate-100 dark:border-slate-700/60 ${isGov ? 'bg-red-500/5' : ''}">
                    <td class="py-2 pr-2 font-mono text-slate-500">${esc(s.room.floor)}</td>
                    <td class="py-2 px-2 font-bold text-slate-900 dark:text-white">${esc(s.room.name)}${s.room.qty > 1 ? ` <span class="text-[10px] font-mono text-slate-400">(&times;${s.room.qty})</span>` : ''}</td>
                    <td class="py-2 px-2"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${s.hazard.badgeCls}">${esc(s.hazard.code)}</span></td>
                    <td class="py-2 px-2 font-mono text-right">${s.totalAreaM2.toFixed(1)}</td>
                    <td class="py-2 px-2 font-mono text-center">K-${s.room.kFactor} (${esc(s.room.response)})</td>
                    <td class="py-2 px-2 font-mono text-center">${s.cols}&times;${s.rows}</td>
                    <td class="py-2 px-2 font-mono text-right">${s.sx.toFixed(2)}&times;${s.sy.toFixed(2)}</td>
                    <td class="py-2 px-2 font-mono text-right font-bold">${s.totalHeads}</td>
                    <td class="py-2 px-2 font-mono text-right">${s.hazard.densityMmMin.toFixed(1)} (${s.hazard.densityGpmFt2.toFixed(2)})</td>
                    <td class="py-2 px-2 font-mono text-right">${Math.round(s.roomRemoteGpm)} GPM (${Math.round(s.roomRemoteLpm)} LPM)</td>
                    <td class="py-2 pl-2 text-center">${isGov ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-600 text-white">Governing</span>' : `<span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">${esc(s.statusText)}</span>`}</td>
                </tr>
            `;
        }).join('');
    }
    setTxt('spr_rep_tot_area', `${res.totalProtectedAreaM2.toFixed(1)} m²`);
    setTxt('spr_rep_tot_heads', `${res.totalHeads} Heads`);
    setTxt('spr_rep_gov_zone', `${res.governing.room.name} (${Math.round(res.governing.roomRemoteGpm)} GPM)`);
    setTxt('spr_rep_pump_summary', `${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar) • ${res.pump.driverKw} kW (${res.pump.driverHp} HP)`);
    setTxt('spr_rep_jockey_summary', `${res.pump.jockeyGpm} GPM @ ${res.pump.jockeyPsi} psi`);
    setTxt('spr_rep_tank_summary', `${res.tank.volGrossM3.toFixed(1)} m³ (${res.tank.volGrossLiters.toLocaleString()} L) • Storage Time: ${res.supply.activeDurationHr.toFixed(2)} hr (${res.supply.activeDurationMin} min)`);
    setTxt('spr_rep_conflict_summary', `EIT 3002-51: ${res.tank.eitTankGrossM3.toFixed(1)} m³ (${res.supply.eitDurationHr.toFixed(2)} hr) | NFPA 13/14/22: ${res.tank.nfpaTankGrossM3.toFixed(1)} m³ (${res.supply.nfpaDurationHr.toFixed(2)} hr)`);

    // 8. Charts (drawn only if visible; Step 3 & Step 4 re-draw on step change)
    if (typeof drawNfpaChart === 'function') {
        const aVal = parseFloat(fireArea?.value) || res.governing.hazard.areaFt2;
        const dVal = parseFloat(fireDensity?.value) || res.governing.hazard.densityGpmFt2;
        drawNfpaChart(aVal, dVal);
    }
    if (typeof drawFirePumpCurve === 'function') {
        drawFirePumpCurve('sprinklerPumpChart', res);
    }

    // 9. Update legacy outputs cleanly without recursion
    _updateLegacyFireOutputsOnly();

    // 10. Publish SSOT values
    if (window.MagicStore) {
        window.MagicStore.publish({
            sprinklerHeadGpm: Number(res.governing.qHeadGpm.toFixed(1)),
            sprinklerDensity: res.governing.hazard.densityGpmFt2,
            sprinklerAreaFt2: res.governing.hazard.areaFt2,
            sprinklerDemandGpm: Math.round(res.supply.qTotalDemandGpm),
            sprinklerTotalHeads: res.totalHeads,
            sprinklerPumpGpm: res.pump.ratedPumpGpm,
            sprinklerPumpBar: Number(res.pump.ratedPumpBar.toFixed(2)),
            sprinklerTankM3: Number(res.tank.volGrossM3.toFixed(1)),
            sprinklerStorageHr: Number(res.supply.activeDurationHr.toFixed(2))
        }, 'sprinklerPage');
    }
}

function _updateLegacyFireOutputsOnly() {
    const kEl = document.getElementById('fire_k');
    const pEl = document.getElementById('fire_p_min');
    const aEl = document.getElementById('fire_area');
    const dEl = document.getElementById('fire_density');
    const pdEl = document.getElementById('fire_pipe_d');
    const plEl = document.getElementById('fire_pipe_l');
    const cEl = document.getElementById('fire_c');
    if (!kEl || !pEl) return;

    const k = parseFloat(kEl.value) || 5.6;
    const p = parseFloat(pEl.value) || 7;
    const q = k * Math.sqrt(p);

    const resQ = document.getElementById('fire_res_q');
    const resQLpm = document.getElementById('fire_res_q_lpm');
    if (resQ) resQ.innerText = `${q.toFixed(1)} GPM`;
    if (resQLpm) resQLpm.innerText = `${(q * 3.785).toFixed(1)} LPM`;

    const area = parseFloat(aEl?.value) || 1500;
    const density = parseFloat(dEl?.value) || 0.1;
    const totalQ = area * density * 1.15;

    const resTot = document.getElementById('fire_res_total_q');
    if (resTot) resTot.innerText = `${totalQ.toFixed(0)} GPM`;

    const d = (parseFloat(pdEl?.value) || 25) / 25.4;
    const C = parseFloat(cEl?.value) || 120;
    const loss_psi_ft = (4.52 * Math.pow(q, 1.85)) / (Math.pow(C, 1.85) * Math.pow(d, 4.87));
    const total_loss = loss_psi_ft * ((parseFloat(plEl?.value) || 10) * 3.28);

    const resLoss = document.getElementById('fire_res_loss');
    const resLossBar = document.getElementById('fire_res_loss_bar');
    if (resLoss) resLoss.innerText = `${total_loss.toFixed(2)} psi`;
    if (resLossBar) resLossBar.innerText = `${(total_loss * 0.0689).toFixed(3)} bar`;
}

function calcFire(fromLegacyInput = false) {
    if (fromLegacyInput) {
        window._sprinklerLegacyUserEdit = true;
        _updateLegacyFireOutputsOnly();
        const area = parseFloat(document.getElementById('fire_area')?.value) || 1500;
        const density = parseFloat(document.getElementById('fire_density')?.value) || 0.10;
        if (typeof drawNfpaChart === 'function') drawNfpaChart(area, density);
        if (window.MagicStore) {
            const qHead = parseFloat(document.getElementById('fire_res_q')?.innerText) || 0;
            const totQ = parseFloat(document.getElementById('fire_res_total_q')?.innerText) || 0;
            window.MagicStore.publish({
                sprinklerHeadGpm: qHead,
                sprinklerDensity: density,
                sprinklerAreaFt2: area,
                sprinklerDemandGpm: totQ
            }, 'sprinklerPage');
        }
        return;
    }
    window._sprinklerLegacyUserEdit = false;
    if (document.getElementById('spr_step_1')) {
        renderSprinklerDesigner();
    } else {
        _updateLegacyFireOutputsOnly();
    }
}

function syncSprinklerToFireWater(navigateAfter = false) {
    const res = window._lastSprinklerSolution || solveSprinklerBuilding();
    const p = res.project;
    const hazMap = { LH: 'light', OH1: 'ord1', OH2: 'ord2', EH1: 'extra1', EH2: 'extra2' };
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set('fw_hazard', hazMap[res.governing.hazard.code] || 'custom');
    set('fw_density', res.governing.hazard.densityGpmFt2.toFixed(2));
    set('fw_area', Math.round(res.governing.hazard.areaFt2));
    set('fw_hyd_margin', p.hydImbalancePct);
    set('fw_hose', Math.round(res.supply.displayHoseGpm));
    set('fw_standpipe', Math.round(res.supply.displayStandpipeGpm));
    set('fw_duration', res.supply.activeDurationMin);
    set('fw_tank_margin', p.tankMarginPct);

    if (typeof calcFireWater === 'function') calcFireWater();
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast(`Synced to Fire Water Tank (${res.tank.volGrossM3.toFixed(1)} m³, ${res.supply.activeDurationHr.toFixed(2)} hr)`, 'success');
    }
    if (navigateAfter && typeof switchView === 'function') {
        switchView('fireWaterPage');
    }
}

function pushSprinklerToEquipment() {
    if (!window.MagicEquipment || typeof window.MagicEquipment.add !== 'function') return;
    const res = window._lastSprinklerSolution || solveSprinklerBuilding();
    const flowLps = Number(((res.pump.ratedPumpGpm * 3.78541) / 60).toFixed(1));
    const headKpa = Math.round(res.pump.ratedPumpBar * 100);
    const itemsToAdd = [
        {
            tag: 'FP-01',
            description: `Electric Duty Fire Pump (${res.project.buildingName})`,
            discipline: 'fire',
            type: 'Fire Pump (Electric)',
            loadType: 'FirePump',
            demandFactor: 0.0,
            floor: 'Pump Room',
            zone: res.project.buildingName,
            qty: 1,
            capacity: res.pump.ratedPumpGpm,
            capUnit: 'GPM',
            powerKw: res.pump.driverKw,
            voltage: 400,
            phase: 3,
            pf: 0.88,
            eff: 0.94,
            starter: 'SD',
            waterFlowLps: flowLps,
            headKpa,
            notes: `NFPA 20 @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar)`
        },
        {
            tag: 'DFP-01',
            description: `Diesel Standby Fire Pump (${res.project.buildingName})`,
            discipline: 'fire',
            type: 'Fire Pump (Diesel)',
            loadType: 'FirePump',
            demandFactor: 0.0,
            floor: 'Pump Room',
            zone: res.project.buildingName,
            qty: 1,
            capacity: res.pump.ratedPumpGpm,
            capUnit: 'GPM',
            powerKw: 0,
            waterFlowLps: flowLps,
            headKpa,
            notes: `${res.pump.driverHp} HP Diesel Engine Standby`
        },
        {
            tag: 'JP-01',
            description: 'Jockey Pressure Maintenance Pump',
            discipline: 'fire',
            type: 'Jockey Pump',
            loadType: 'FirePump',
            demandFactor: 0.0,
            floor: 'Pump Room',
            zone: res.project.buildingName,
            qty: 1,
            capacity: res.pump.jockeyGpm,
            capUnit: 'GPM',
            powerKw: 2.2,
            voltage: 400,
            phase: 3,
            waterFlowLps: Number(((res.pump.jockeyGpm * 3.78541) / 60).toFixed(2)),
            headKpa: Math.round(res.pump.jockeyBar * 100),
            notes: `Start ${res.pump.jockeyStartPsi} / Stop ${res.pump.jockeyPsi} psi`
        },
        {
            tag: 'FWT-01',
            description: 'Fire Protection Water Storage Tank',
            discipline: 'fire',
            type: 'Fire Water Tank',
            loadType: 'Other',
            demandFactor: 0.0,
            floor: 'Tank Room',
            zone: res.project.buildingName,
            qty: 1,
            capacity: Number(res.tank.volGrossM3.toFixed(1)),
            capUnit: 'm³',
            powerKw: 0,
            notes: `${res.supply.activeDurationHr.toFixed(2)} hr (${res.supply.activeDurationMin} min) • ${res.tank.tankLengthM}x${res.tank.tankWidthM}x${res.tank.tankHeightTotalM} m`
        }
    ];
    itemsToAdd.forEach(item => window.MagicEquipment.add(item));
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast('Added Fire Pumps & Water Tank to Global Equipment Schedule', 'success');
    }
}

function buildSprinklerExportSheetsData(resInput) {
    const res = resInput || window._lastSprinklerSolution || solveSprinklerBuilding();
    const safe = window.sanitizeSpreadsheetCell || (v => v);
    const p = res.project;

    const summaryRows = [
        ['M.A.G.I.C. BUILDING SPRINKLER HYDRAULIC DESIGN REPORT'],
        ['Building Name', safe(p.buildingName), 'Standard Basis', safe(p.standard === 'EIT_NFPA' ? 'EIT 3002-51 + NFPA 13/14/20/22' : 'NFPA 13/14/20/22 (US)')],
        ['Floors / Height', safe(`${p.floors} Floors / ${res.buildingHeightM.toFixed(1)} m`), 'Classification', safe(res.isHighRise ? 'High-Rise (>= 23 m)' : 'Low / Mid-Rise (< 23 m)')],
        ['Total Protected Area (m²)', Number(res.totalProtectedAreaM2.toFixed(1)), 'Total Sprinkler Heads', res.totalHeads],
        ['Governing Hazard Zone', safe(`${res.governing.room.name} (${res.governing.hazard.label})`), 'Required System Pressure', safe(`${res.hydraulics.requiredPressurePsi.toFixed(1)} psi (${res.hydraulics.requiredPressureBar.toFixed(2)} bar)`)],
        [],
        ['FUNDAMENTAL FIRE PUMP & WATER TANK SUMMARY'],
        ['Main Fire Pump (NFPA 20)', safe(`${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar)`), 'Driver Rating', safe(`${res.pump.driverKw} kW (${res.pump.driverHp} HP) Electric + Diesel Standby`)],
        ['Jockey Pump', safe(`${res.pump.jockeyGpm} GPM @ ${res.pump.jockeyPsi} psi`), 'Jockey Setpoints', safe(`Start ${res.pump.jockeyStartPsi} / Stop ${res.pump.jockeyPsi} psi`)],
        ['Active Storage Time (hr)', Number(res.supply.activeDurationHr.toFixed(2)), 'Active Storage Time (min)', res.supply.activeDurationMin],
        ['Effective Net Tank (m³)', Number(res.tank.volNetM3.toFixed(1)), 'Gross Tank w/ Margin (m³)', Number(res.tank.volGrossM3.toFixed(1))],
        ['Gross Tank (Liters)', res.tank.volGrossLiters, 'Suggested Tank Footprint', safe(`${res.tank.tankLengthM} x ${res.tank.tankWidthM} x ${res.tank.tankHeightTotalM} m`)],
        [],
        ['EIT 3002-51 vs. NFPA 13/14/20/22 STANDARD COMPARISON & CONFLICTS'],
        ['PARAMETER', 'EIT 3002-51 (THAILAND)', 'NFPA 13/14/20/22', 'STATUS', 'ENGINEERING NOTE'],
        ...res.conflicts.map(c => [safe(c.topic), safe(c.eitVal), safe(c.nfpaVal), safe(c.isConflict ? 'DIFFERENCE' : 'MATCH'), safe(c.note)])
    ];

    const roomRows = [
        ['BUILDING ROOM-BY-ROOM SPRINKLER SCHEDULE'],
        ['Floor', 'Room Name', 'Qty', 'Hazard', 'L (m)', 'W (m)', 'Total Area (m²)', 'K-Factor', 'Response', 'Grid (Cols x Rows)', 'Spacing Sx x Sy (m)', 'Area/Head (m²)', 'Heads Total', 'Density (mm/min)', 'Density (gpm/ft²)', 'Head Flow (GPM)', 'Zone Demand (GPM)', 'Zone Demand (LPM)', 'Status'],
        ...res.rooms.map(s => [
            safe(s.room.floor),
            safe(s.room.name),
            s.room.qty,
            safe(s.hazard.code),
            s.room.lengthM,
            s.room.widthM,
            Number(s.totalAreaM2.toFixed(1)),
            s.room.kFactor,
            safe(s.room.response),
            safe(`${s.cols} x ${s.rows}`),
            safe(`${s.sx.toFixed(2)} x ${s.sy.toFixed(2)}`),
            Number(s.aHeadM2.toFixed(2)),
            s.totalHeads,
            s.hazard.densityMmMin,
            s.hazard.densityGpmFt2,
            Number(s.qHeadGpm.toFixed(1)),
            Math.round(s.roomRemoteGpm),
            Math.round(s.roomRemoteLpm),
            safe(s.room.id === res.governing.room.id ? 'GOVERNING' : s.statusText)
        ]),
        ['TOTAL', `${res.rooms.length} Room Types`, '', '', '', '', Number(res.totalProtectedAreaM2.toFixed(1)), '', '', '', '', '', res.totalHeads, '', '', '', Math.round(res.supply.qTotalDemandGpm), Math.round(res.supply.qTotalDemandLpm), 'TOTAL DEMAND (SPR+HOSE)']
    ];

    const hydRows = [
        ['GOVERNING HYDRAULIC PATH (HAZEN-WILLIAMS C=' + p.cFactor + ') & NFPA 20 PUMP CURVE'],
        ['Segment', 'Pipe DN', 'Actual ID (mm)', 'Eq. Length (m)', 'Flow (GPM)', 'Velocity (m/s)', 'Velocity (fps)', 'Friction Loss (psi)', 'Friction Loss (bar)'],
        ['1. Branch Line', res.hydraulics.segBranch.dn, res.hydraulics.segBranch.idMm, Number(res.hydraulics.segBranch.eqLenM.toFixed(1)), Number(res.hydraulics.segBranch.flowGpm.toFixed(1)), Number(res.hydraulics.segBranch.velMs.toFixed(2)), Number(res.hydraulics.segBranch.velFps.toFixed(2)), Number(res.hydraulics.segBranch.lossPsi.toFixed(2)), Number(res.hydraulics.segBranch.lossBar.toFixed(3))],
        ['2. Cross Main', res.hydraulics.segCross.dn, res.hydraulics.segCross.idMm, Number(res.hydraulics.segCross.eqLenM.toFixed(1)), Number(res.hydraulics.segCross.flowGpm.toFixed(1)), Number(res.hydraulics.segCross.velMs.toFixed(2)), Number(res.hydraulics.segCross.velFps.toFixed(2)), Number(res.hydraulics.segCross.lossPsi.toFixed(2)), Number(res.hydraulics.segCross.lossBar.toFixed(3))],
        ['3. Feed Main & Riser', res.hydraulics.segMain.dn, res.hydraulics.segMain.idMm, Number(res.hydraulics.segMain.eqLenM.toFixed(1)), Number(res.hydraulics.segMain.flowGpm.toFixed(1)), Number(res.hydraulics.segMain.velMs.toFixed(2)), Number(res.hydraulics.segMain.velFps.toFixed(2)), Number(res.hydraulics.segMain.lossPsi.toFixed(2)), Number(res.hydraulics.segMain.lossBar.toFixed(3))],
        [],
        ['NFPA 20 Pump Test Points', 'Flow (GPM)', 'Flow (LPM)', 'Pressure (psi)', 'Pressure (bar)'],
        ['0% Churn (Shutoff <= 140%)', 0, 0, Number(res.pump.churnPsi.toFixed(1)), Number(res.pump.churnBar.toFixed(2))],
        ['100% Rated Duty Point', res.pump.ratedPumpGpm, Math.round(res.pump.ratedPumpLpm), res.pump.ratedPumpPsi, Number(res.pump.ratedPumpBar.toFixed(2))],
        ['150% Peak Flow (>= 65%)', Math.round(res.pump.peak150Gpm), Math.round(res.pump.peak150Gpm * 3.78541), Number(res.pump.peak150Psi.toFixed(1)), Number(res.pump.peak150Bar.toFixed(2))]
    ];

    return { summaryRows, roomRows, hydRows };
}

function exportSprinklerExcel() {
    if (typeof XLSX === 'undefined') {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Excel library is still loading; please retry.', 'warning');
        return;
    }
    const res = window._lastSprinklerSolution || solveSprinklerBuilding();
    const { summaryRows, roomRows, hydRows } = buildSprinklerExportSheetsData(res);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), '01_Building_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(roomRows), '02_Room_Schedule');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(hydRows), '03_Hydraulics_Pump');
    const safeCode = (res.project.buildingName || 'Sprinkler').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, `MAGIC_Sprinkler_${safeCode}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported 3-sheet Sprinkler Workbook (.xlsx)', 'success');
}

function buildSprinklerReportExtraHtml() {
    const res = window._lastSprinklerSolution || solveSprinklerBuilding();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    let pumpChartImg = '';
    try {
        const pc = document.getElementById('sprinklerPumpChart');
        if (pc) pumpChartImg = pc.toDataURL('image/png');
    } catch { }

    return `
        <div class="mt-6 space-y-5">
            <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-300 pb-1 mb-2">Building Sprinkler Room-by-Room Schedule (${esc(res.project.buildingName)})</h3>
                <table class="w-full text-[11px] border-collapse">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 border-b border-slate-300">
                            <th class="p-1.5 text-left">Floor</th>
                            <th class="p-1.5 text-left">Room</th>
                            <th class="p-1.5 text-left">Hazard</th>
                            <th class="p-1.5 text-right">Area (m&sup2;)</th>
                            <th class="p-1.5 text-center">Grid</th>
                            <th class="p-1.5 text-right">Heads</th>
                            <th class="p-1.5 text-right">Zone Demand</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.rooms.map(s => `
                            <tr class="border-b border-slate-200">
                                <td class="p-1.5 font-mono">${esc(s.room.floor)}</td>
                                <td class="p-1.5 font-bold">${esc(s.room.name)}${s.room.qty > 1 ? ` (&times;${s.room.qty})` : ''}</td>
                                <td class="p-1.5">${esc(s.hazard.code)}</td>
                                <td class="p-1.5 text-right font-mono">${s.totalAreaM2.toFixed(1)}</td>
                                <td class="p-1.5 text-center font-mono">${s.cols}&times;${s.rows} (${s.sx.toFixed(2)}&times;${s.sy.toFixed(2)} m)</td>
                                <td class="p-1.5 text-right font-mono font-bold">${s.totalHeads}</td>
                                <td class="p-1.5 text-right font-mono">${Math.round(s.roomRemoteGpm)} GPM (${Math.round(s.roomRemoteLpm)} LPM)</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">Fundamental Fire Pump &amp; Tank Sizing</div>
                    <div><strong>Main Fire Pump:</strong> ${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar) • ${res.pump.driverKw} kW (${res.pump.driverHp} HP)</div>
                    <div><strong>Jockey Pump:</strong> ${res.pump.jockeyGpm} GPM @ ${res.pump.jockeyPsi} psi (Start ${res.pump.jockeyStartPsi} psi)</div>
                    <div><strong>Storage Time:</strong> ${res.supply.activeDurationHr.toFixed(2)} hr (${res.supply.activeDurationMin} min)</div>
                    <div><strong>Gross Water Tank:</strong> ${res.tank.volGrossM3.toFixed(1)} m&sup3; (${res.tank.volGrossLiters.toLocaleString()} L) • ${res.tank.tankLengthM}&times;${res.tank.tankWidthM}&times;${res.tank.tankHeightTotalM} m</div>
                </div>
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">EIT 3002-51 vs. NFPA 13/14/20/22 Comparison</div>
                    ${res.conflicts.map(c => `<div class="mb-1"><strong>${esc(c.topic)}:</strong> EIT ${esc(c.eitVal)} | NFPA ${esc(c.nfpaVal)}</div>`).join('')}
                </div>
            </div>
            ${pumpChartImg ? `<div><h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1 mb-2">NFPA 20 Fire Pump Performance Curve</h3><img src="${pumpChartImg}" class="w-full max-h-[300px] object-contain border border-slate-200 rounded-lg" /></div>` : ''}
        </div>
    `;
}

function printSprinklerReport() {
    if (window.MagicIO && typeof window.MagicIO.exportSeparationReport === 'function') {
        window.MagicIO.exportSeparationReport('sprinklerPage', 'print');
    } else {
        window.print();
    }
}

function getSprinklerProjectData() {
    return JSON.parse(JSON.stringify(window.sprinklerProject || createDefaultSprinklerProject('office')));
}

function setSprinklerProjectData(data) {
    window.sprinklerProject = normalizeSprinklerProject(data);
    saveSprinklerProject();
    if (document.getElementById('spr_step_1')) renderSprinklerDesigner();
}

// ----------------------------------------------------------------------------
// Modules 19 & 20: Warehouse ESFR & Standalone Fire Water Consumption
// ----------------------------------------------------------------------------
function applyFireWaterPreset(preset) {
    const presets = {
        light:  { density: 0.10, area: 1500, hose: 100, duration: 30 },
        ord1:   { density: 0.15, area: 1500, hose: 250, duration: 60 },
        ord2:   { density: 0.20, area: 1500, hose: 250, duration: 90 },
        extra1: { density: 0.30, area: 2500, hose: 500, duration: 90 },
        extra2: { density: 0.40, area: 2500, hose: 500, duration: 120 }
    };
    const sel = document.getElementById('fw_hazard');
    if (sel && sel.value !== preset && presets[preset]) {
        sel.value = preset;
    }
    if (presets[preset]) {
        document.getElementById('fw_density').value = presets[preset].density.toFixed(2);
        document.getElementById('fw_area').value = presets[preset].area;
        document.getElementById('fw_hose').value = presets[preset].hose;
        document.getElementById('fw_duration').value = presets[preset].duration;
    }
    calcFireWater();
}

function calcFireWater() {
    const density = parseFloat(document.getElementById('fw_density')?.value) || 0.15;
    const area = parseFloat(document.getElementById('fw_area')?.value) || 1500;
    const hydMargin = parseFloat(document.getElementById('fw_hyd_margin')?.value) || 0;
    const hoseGpm = parseFloat(document.getElementById('fw_hose')?.value) || 0;
    const standpipeGpm = parseFloat(document.getElementById('fw_standpipe')?.value) || 0;
    const duration = parseFloat(document.getElementById('fw_duration')?.value) || 60;
    const tankMargin = parseFloat(document.getElementById('fw_tank_margin')?.value) || 0;

    const densSiEl = document.getElementById('fw_density_si');
    const areaSiEl = document.getElementById('fw_area_si');
    if (densSiEl) densSiEl.innerText = `${(density * 40.746).toFixed(1)} mm/min`;
    if (areaSiEl) areaSiEl.innerText = `${(area * 0.092903).toFixed(1)} m²`;

    const qSprinklerBase = density * area;
    const qSprinkler = qSprinklerBase * (1 + hydMargin / 100);
    const qTotal = qSprinkler + hoseGpm + standpipeGpm;

    const nfpa20Pumps = [25, 50, 100, 150, 200, 250, 300, 400, 450, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000];
    const selectedPump = nfpa20Pumps.find(r => r >= qTotal / 1.40 && r >= qSprinkler) || nfpa20Pumps[nfpa20Pumps.length - 1];
    const nominalPump = nfpa20Pumps.find(r => r >= qTotal) || selectedPump;
    const pumpLoadPct = (qTotal / nominalPump) * 100;

    const volSprGal = qSprinkler * duration;
    const volHoseGal = hoseGpm * duration;
    const volSpGal = standpipeGpm * duration;
    const volNetGal = volSprGal + volHoseGal + volSpGal;
    const volMarginGal = volNetGal * (tankMargin / 100);
    const volTotalGal = volNetGal + volMarginGal;

    const galToM3 = 0.00378541178;
    const volSprM3 = volSprGal * galToM3;
    const volHoseM3 = volHoseGal * galToM3;
    const volSpM3 = volSpGal * galToM3;
    const volMarginM3 = volMarginGal * galToM3;
    const volTotalM3 = volTotalGal * galToM3;

    const elQSpr = document.getElementById('fw_res_q_spr');
    if (elQSpr) {
        elQSpr.innerText = `${qSprinkler.toFixed(1)} GPM`;
        document.getElementById('fw_res_q_spr_si').innerText = `${(qSprinkler * 3.78541).toFixed(0)} LPM (Base: ${qSprinklerBase.toFixed(0)} GPM)`;
        document.getElementById('fw_res_q_tot').innerText = `${qTotal.toFixed(1)} GPM`;
        document.getElementById('fw_res_q_tot_si').innerText = `${(qTotal * 3.78541).toFixed(0)} LPM (${(qTotal * 0.227125).toFixed(1)} m³/hr)`;
        document.getElementById('fw_res_pump').innerText = `${nominalPump} GPM`;
        document.getElementById('fw_res_pump_load').innerText = `${pumpLoadPct.toFixed(0)}% of Rated (${(nominalPump * 3.78541).toFixed(0)} LPM)`;
        document.getElementById('fw_res_vol_m3').innerText = `${volTotalM3.toFixed(1)} m³`;
        document.getElementById('fw_res_vol_gal').innerText = `${Math.round(volTotalGal).toLocaleString()} US Gal`;

        document.getElementById('fw_duration_badge').innerText = `${duration} Min (${(duration / 60).toFixed(2)} hr) Supply`;
        document.getElementById('fw_brk_spr').innerText = `${volSprM3.toFixed(1)} m³ (${Math.round(volSprGal).toLocaleString()} gal)`;
        document.getElementById('fw_brk_hose').innerText = `${volHoseM3.toFixed(1)} m³ (${Math.round(volHoseGal).toLocaleString()} gal)`;
        document.getElementById('fw_brk_sp').innerText = `${volSpM3.toFixed(1)} m³ (${Math.round(volSpGal).toLocaleString()} gal)`;
        document.getElementById('fw_brk_margin').innerText = `${volMarginM3.toFixed(1)} m³ (${Math.round(volMarginGal).toLocaleString()} gal)`;
        document.getElementById('fw_brk_total').innerText = `${volTotalM3.toFixed(1)} m³ (${Math.round(volTotalM3 * 1000).toLocaleString()} L)`;
    }

    if (typeof drawFireWaterChart === 'function') {
        drawFireWaterChart(duration, volSprM3, volHoseM3, volSpM3, volMarginM3, volTotalM3, volTotalGal);
    }
    if (window.MagicStore) {
        window.MagicStore.publish({
            fireWaterTotalGpm: qTotal,
            fireWaterPumpGpm: nominalPump,
            fireWaterTankM3: volTotalM3
        }, 'fireWaterPage');
    }
}

function calcESFR() {
    const h = parseFloat(document.getElementById('esfr_ceiling')?.value) || 0;
    let res = "N/A";
    let p = "--";
    let heads = 12;
    if (h <= 9.1) { res = "K-14.0 ESFR"; p = "50"; }
    else if (h <= 10.7) { res = "K-16.8 ESFR"; p = "52"; }
    else if (h <= 12.2) { res = "K-25.2 ESFR"; p = "40"; }
    else if (h <= 13.7) { res = "K-25.2 ESFR"; p = "50"; }
    else if (h <= 14.6) { res = "K-25.2 ESFR"; p = "60"; }
    else { res = "Special Design Req."; heads = "--"; }

    const headEl = document.getElementById('esfr_res_head');
    const pEl = document.getElementById('esfr_res_pressure');
    if (headEl) headEl.innerText = res;
    if (pEl) pEl.innerText = `${p} psi @ ${heads} heads`;
    if (window.MagicStore) {
        window.MagicStore.publish({ esfrHeadSpec: res }, 'warehouseSprinklerPage');
    }
}
