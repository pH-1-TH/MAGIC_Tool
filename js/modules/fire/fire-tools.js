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
        nfpaHeadNote: 'NFPA 13 (2022) Table 10.2.4.2.1(a): Max 200 ft²/head (18 m²) pipe schedule, 225 ft² (20 m²) hyd. calc.; max 15 ft (4.6 m)'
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
        nfpaHeadNote: 'NFPA 13 (2022) Table 10.2.4.2.1(b): Max 130 ft²/head (12 m²), max spacing 15 ft (4.6 m)'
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
        nfpaHeadNote: 'NFPA 13 (2022) Table 19.2.3.1.2: 60–90 min range (90 min / 1.5 hr conservative OH2 water supply); Table 10.2.4.2.1(b) 130 ft² (12 m²)'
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
        nfpaHeadNote: 'NFPA 13 (2022) Table 10.2.4.2.1(c): Max 100 ft²/head (9 m²), max spacing 12 ft* (3.7 m*) for density > 0.25 gpm/ft²'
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
        nfpaHeadNote: 'NFPA 13 (2022) Table 10.2.4.2.1(c) & Table 19.2.3.1.2: Max 100 ft²/head (9 m²), max 12 ft* (3.7 m*); 120 min (2.0 hr) supply'
    }
};

const SPRINKLER_PIPING_LAYOUTS = {
    central_feed: {
        id: 'central_feed',
        code: 'ก',
        label: 'Central Feed',
        shortLabel: 'Central Feed (ก)',
        branchSplit: true,
        crossSplit: true,
        branchLenFactor: 0.5,
        crossLenFactor: 0.5,
        crossFlowFactor: 0.5,
        summary: 'Center cross main fed at midpoint; balanced 2-sided branches (lowest ΔP)',
        hydNote: 'Branch 50% run • Cross Main 50% split'
    },
    side_central_feed: {
        id: 'side_central_feed',
        code: 'ข',
        label: 'Side Central Feed',
        shortLabel: 'Side Central Feed (ข)',
        branchSplit: false,
        crossSplit: true,
        branchLenFactor: 1.0,
        crossLenFactor: 0.5,
        crossFlowFactor: 0.5,
        summary: 'Side cross main fed at midpoint; full-width single-sided branches',
        hydNote: 'Full branch run • Cross Main 50% split'
    },
    central_end_feed: {
        id: 'central_end_feed',
        code: 'ค',
        label: 'Central End Feed',
        shortLabel: 'Central End Feed (ค)',
        branchSplit: true,
        crossSplit: false,
        branchLenFactor: 0.5,
        crossLenFactor: 1.0,
        crossFlowFactor: 1.0,
        summary: 'Center cross main fed from end; balanced 2-sided short branches',
        hydNote: 'Branch 50% run • Full Cross Main flow'
    },
    side_end_feed: {
        id: 'side_end_feed',
        code: 'ง',
        label: 'Side End Feed',
        shortLabel: 'Side End Feed (ง)',
        branchSplit: false,
        crossSplit: false,
        branchLenFactor: 1.0,
        crossLenFactor: 1.0,
        crossFlowFactor: 1.0,
        summary: 'Side cross main fed from corner end; full-width branches (highest ΔP)',
        hydNote: 'Full branch run • Full Cross Main flow'
    }
};
window.SPRINKLER_PIPING_LAYOUTS = SPRINKLER_PIPING_LAYOUTS;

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
        pipingLayout: 'central_feed',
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
        standard: ['EIT_NFPA', 'NFPA_US', 'FM_2_0'].includes(raw.standard) ? raw.standard : 'EIT_NFPA',
        durationBasis: ['EIT', 'NFPA', 'FM', 'CUSTOM'].includes(raw.durationBasis) ? raw.durationBasis : 'EIT',
        hoseBasis: ['EIT', 'NFPA', 'FM'].includes(raw.hoseBasis) ? raw.hoseBasis : 'EIT',
        activeStep: Math.max(1, Math.min(5, Math.round(Number(raw.activeStep) || 1))),
        presetId: SPRINKLER_BUILDING_PRESETS[raw.presetId] ? raw.presetId : 'custom',
        buildingName: String(raw.buildingName || base.buildingName).slice(0, 80),
        floors: Math.max(1, Math.min(120, Math.round(Number(raw.floors) || base.floors))),
        floorHeightM: Math.max(2.4, Math.min(12, Number(raw.floorHeightM) || base.floorHeightM)),
        pumpElevM: Math.max(-30, Math.min(50, Number(raw.pumpElevM ?? base.pumpElevM))),
        standpipeMode: ['auto', 'none', 'class2', 'class1_single', 'highrise_multi'].includes(raw.standpipeMode) ? raw.standpipeMode : 'auto',
        pipingLayout: SPRINKLER_PIPING_LAYOUTS[raw.pipingLayout] ? raw.pipingLayout : 'central_feed',
        cFactor: [100, 120, 140, 150].includes(Number(raw.cFactor)) ? Number(raw.cFactor) : 120,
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
    const fmApi = (typeof window !== 'undefined' && window.FM_SPRINKLER_DATA) ? window.FM_SPRINKLER_DATA : null;
    const fmHc = fmApi ? fmApi.hazardToFmHc(hz.code) : (hz.code === 'LH' ? 'HC-1' : (hz.code.startsWith('OH') ? 'HC-2' : 'HC-3'));
    const fmSpace = fmApi ? fmApi.lookupFm20NonstorageSpacing(fmHc, r.ceilingM) : null;
    const fmMinK = fmApi ? fmApi.lookupFm20MinK(hz.densityGpmFt2) : null;
    const fmMinPsi = fmApi ? fmApi.lookupFm20MinPressure(r.kFactor, r.orientation, r.response, false) : 7;

    const isFmMode = Boolean(project && project.standard === 'FM_2_0' && fmSpace);
    const maxS = isFmMode ? fmSpace.maxLinearM : hz.maxSpacingM;
    const maxArea = isFmMode ? fmSpace.maxAreaM2 : hz.maxAreaHeadM2;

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
            if (aHead <= maxArea + 1e-6) {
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
        const cols = Math.max(1, Math.ceil(r.lengthM / Math.sqrt(maxArea)));
        const rows = Math.max(1, Math.ceil(r.widthM / Math.sqrt(maxArea)));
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
    const maxSpacingOk = best.sx <= maxS + 0.02 && best.sy <= maxS + 0.02 && best.aHeadM2 <= maxArea + 0.05;
    const eitSpacingDiff = best.sx > hz.eitPracticalSpacingM || best.sy > hz.eitPracticalSpacingM;
    const fmKVio = Boolean(isFmMode && fmMinK && r.kFactor < fmMinK.stdK - 0.05);

    const floorMinPsi = isFmMode ? fmMinPsi : 7;
    const minHeadFlowGpm = r.kFactor * Math.sqrt(floorMinPsi);
    const densityHeadFlowGpm = hz.densityGpmFt2 * aHeadFt2;
    const qHeadGpm = Math.max(minHeadFlowGpm, densityHeadFlowGpm);
    const qHeadLpm = qHeadGpm * 3.78541;
    const pHeadPsi = Math.max(floorMinPsi, Math.pow(qHeadGpm / r.kFactor, 2));
    const pHeadBar = pHeadPsi * 0.0689476;

    const designHeadsRemote = Math.max(1, Math.ceil(hz.areaM2 / Math.max(0.5, best.aHeadM2)));
    const designHeadsRoomCap = Math.min(headsPerRoom, designHeadsRemote);
    const roomRemoteGpm = designHeadsRemote * qHeadGpm;
    const roomActualGpm = designHeadsRoomCap * qHeadGpm;

    let statusText = 'PASS';
    let statusReason = isFmMode
        ? `Compliant with FM Global DS 2-0 (${fmHc}, max ${maxS} m / ${maxArea} m²)`
        : 'Compliant with EIT 3002-51 & NFPA 13 §10.2';
    if (fmKVio) {
        statusText = 'CHECK';
        statusReason = `FM DS 2-0 Table 2.5.2.1.1(b) requires ≥ K-${fmMinK.stdK} for ${hz.densityGpmFt2.toFixed(2)} gpm/ft²`;
    } else if (!maxSpacingOk) {
        statusText = 'CHECK';
        statusReason = 'Exceeds max coverage/spacing limit';
    } else if (minSpacingViolation) {
        statusText = 'NEAR';
        statusReason = 'Heads < 1.8 m apart (check cold-soldering baffle requirement)';
    } else if (!isFmMode && eitSpacingDiff) {
        statusText = 'EIT NOTE';
        statusReason = `Spacing ${Math.max(best.sx, best.sy).toFixed(2)} m exceeds typical EIT 4.5 m grid (within NFPA 4.6 m)`;
    }

    return {
        room: r,
        hazard: hz,
        fmMeta: { hc: fmHc, spacing: fmSpace, minK: fmMinK, minPsi: fmMinPsi },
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

function renderSprinklerRoomSvg(room, solved, pipingLayout = 'central_feed') {
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const layoutSpec = SPRINKLER_PIPING_LAYOUTS[pipingLayout] || SPRINKLER_PIPING_LAYOUTS.central_feed;
    const W_VIEW = 640;
    const H_VIEW = 360;
    const pad = { left: 66, right: 38, top: 54, bottom: 52 };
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

    const firstHeadX = ox + 0.5 * sxPx;
    const lastHeadX = ox + (solved.cols - 0.5) * sxPx;
    const firstHeadY = oy + 0.5 * syPx;
    const lastHeadY = oy + (solved.rows - 0.5) * syPx;

    let coverageRects = '';
    let branchPipes = '';
    let headNodes = '';
    let crossMainSvg = '';
    let teeMarkers = '';
    const tooManyHeads = solved.headsPerRoom > 96;

    for (let rIdx = 0; rIdx < solved.rows; rIdx++) {
        const cy = oy + (rIdx + 0.5) * syPx;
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

    const drawFeedNode = (fx, fy, lblX, lblY, anchor = 'start') => `
        <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="5" fill="#ffffff" stroke="#991b1b" stroke-width="2" />
        <line x1="${(fx - 3.3).toFixed(1)}" y1="${(fy - 3.3).toFixed(1)}" x2="${(fx + 3.3).toFixed(1)}" y2="${(fy + 3.3).toFixed(1)}" stroke="#991b1b" stroke-width="1.6" />
        <line x1="${(fx - 3.3).toFixed(1)}" y1="${(fy + 3.3).toFixed(1)}" x2="${(fx + 3.3).toFixed(1)}" y2="${(fy - 3.3).toFixed(1)}" stroke="#991b1b" stroke-width="1.6" />
        <text x="${lblX.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="${anchor}" font-size="9" font-weight="800" fill="#991b1b">Feed (${esc(layoutSpec.code)})</text>`;

    if (layoutSpec.id === 'central_feed') {
        const cyMain = oy + rh / 2;
        const xSpanStart = solved.cols > 1 ? firstHeadX : Math.max(ox + 8, firstHeadX - 18);
        const xSpanEnd = solved.cols > 1 ? lastHeadX : Math.min(ox + rw - 8, firstHeadX + 18);
        const feedX = ox + rw / 2;
        const feedY = Math.min(oy + rh - 8, cyMain + 14);

        for (let cIdx = 0; cIdx < solved.cols; cIdx++) {
            const cx = ox + (cIdx + 0.5) * sxPx;
            const yTop = Math.min(firstHeadY, cyMain);
            const yBot = Math.max(lastHeadY, cyMain);
            branchPipes += `<line x1="${cx.toFixed(1)}" y1="${yTop.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yBot.toFixed(1)}" stroke="#dc2626" stroke-width="2" stroke-opacity="0.88" />`;
            teeMarkers += `<circle cx="${cx.toFixed(1)}" cy="${cyMain.toFixed(1)}" r="2.6" fill="#991b1b" />`;
        }
        crossMainSvg = `
            <line x1="${xSpanStart.toFixed(1)}" y1="${cyMain.toFixed(1)}" x2="${xSpanEnd.toFixed(1)}" y2="${cyMain.toFixed(1)}" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" />
            <line x1="${feedX.toFixed(1)}" y1="${cyMain.toFixed(1)}" x2="${feedX.toFixed(1)}" y2="${feedY.toFixed(1)}" stroke="#991b1b" stroke-width="3" />
            ${drawFeedNode(feedX, feedY, feedX + 8, feedY + 3, 'start')}`;
    } else if (layoutSpec.id === 'side_central_feed') {
        const xMain = ox + rw - Math.max(8, Math.min(16, sxPx * 0.18));
        const ySpanStart = solved.rows > 1 ? firstHeadY : Math.max(oy + 8, firstHeadY - 14);
        const ySpanEnd = solved.rows > 1 ? lastHeadY : Math.min(oy + rh - 8, firstHeadY + 14);
        const feedY = oy + rh / 2;
        const feedX = xMain + 10;

        for (let rIdx = 0; rIdx < solved.rows; rIdx++) {
            const cy = oy + (rIdx + 0.5) * syPx;
            branchPipes += `<line x1="${firstHeadX.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${xMain.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="2" stroke-opacity="0.88" />`;
            teeMarkers += `<circle cx="${xMain.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.6" fill="#991b1b" />`;
        }
        crossMainSvg = `
            <line x1="${xMain.toFixed(1)}" y1="${ySpanStart.toFixed(1)}" x2="${xMain.toFixed(1)}" y2="${ySpanEnd.toFixed(1)}" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" />
            <line x1="${xMain.toFixed(1)}" y1="${feedY.toFixed(1)}" x2="${feedX.toFixed(1)}" y2="${feedY.toFixed(1)}" stroke="#991b1b" stroke-width="3" />
            ${drawFeedNode(feedX, feedY, xMain - 8, feedY - 6, 'end')}`;
    } else if (layoutSpec.id === 'central_end_feed') {
        const xMain = ox + rw / 2;
        const feedX = xMain;
        const feedY = oy + rh - 6;

        for (let rIdx = 0; rIdx < solved.rows; rIdx++) {
            const cy = oy + (rIdx + 0.5) * syPx;
            const xStart = Math.min(firstHeadX, xMain);
            const xEnd = Math.max(lastHeadX, xMain);
            branchPipes += `<line x1="${xStart.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${xEnd.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="2" stroke-opacity="0.88" />`;
            teeMarkers += `<circle cx="${xMain.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.6" fill="#991b1b" />`;
        }
        crossMainSvg = `
            <line x1="${xMain.toFixed(1)}" y1="${firstHeadY.toFixed(1)}" x2="${xMain.toFixed(1)}" y2="${feedY.toFixed(1)}" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" />
            ${drawFeedNode(feedX, feedY, feedX + 8, feedY - 3, 'start')}`;
    } else {
        // side_end_feed (ง)
        const xMain = ox + Math.max(8, Math.min(16, sxPx * 0.18));
        const feedX = xMain;
        const feedY = oy + rh - 6;

        for (let rIdx = 0; rIdx < solved.rows; rIdx++) {
            const cy = oy + (rIdx + 0.5) * syPx;
            branchPipes += `<line x1="${xMain.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lastHeadX.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#dc2626" stroke-width="2" stroke-opacity="0.88" />`;
            teeMarkers += `<circle cx="${xMain.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.6" fill="#991b1b" />`;
        }
        crossMainSvg = `
            <line x1="${xMain.toFixed(1)}" y1="${firstHeadY.toFixed(1)}" x2="${xMain.toFixed(1)}" y2="${feedY.toFixed(1)}" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" />
            ${drawFeedNode(feedX, feedY, feedX + 8, feedY - 3, 'start')}`;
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
        const xDim = ox + rw + 18;
        spacingCallout += `
            <line x1="${xDim.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${xDim.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0284c7" stroke-width="1.5" />
            <circle cx="${xDim.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.2" fill="#0284c7" />
            <circle cx="${xDim.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.2" fill="#0284c7" />`;
    }

    const statusBadgeFill = solved.statusText === 'PASS' ? '#10b981' : (solved.statusText === 'CHECK' ? '#ef4444' : '#f59e0b');

    return `
        <svg viewBox="0 0 ${W_VIEW} ${H_VIEW}" class="w-full h-auto block select-none rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" role="img" aria-label="Scaled Sprinkler Head Layout for ${esc(solved.room.name)} (${esc(layoutSpec.shortLabel)})">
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

            <!-- Branch Lines -->
            ${branchPipes}

            <!-- Cross Main & Feed Riser -->
            ${crossMainSvg}
            ${teeMarkers}

            <!-- Sprinkler Heads -->
            ${headNodes}

            <!-- Spacing Callouts -->
            ${spacingCallout}

            <!-- Bottom Legend -->
            <text x="14" y="${H_VIEW - 10}" font-size="9.5" fill="#64748b">Layout: ${esc(layoutSpec.shortLabel)} &bull; Area/Head: ${solved.aHeadM2.toFixed(1)} m&sup2; (Max ${solved.hazard.maxAreaHeadM2} m&sup2;) &bull; Sy: ${solved.sy.toFixed(2)} m &bull; ${solved.qHeadGpm.toFixed(1)} GPM @ ${solved.pHeadPsi.toFixed(1)} psi</text>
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

    // 3-Segment Hazen-Williams Hydraulic Path (Layout-Aware Branch & Cross Main Split)
    const layoutSpec = SPRINKLER_PIPING_LAYOUTS[p.pipingLayout] || SPRINKLER_PIPING_LAYOUTS.central_feed;
    const branchAxisHeads = p.pipingLayout === 'central_feed' ? governing.rows : governing.cols;
    const fullBranchHeads = Math.min(governing.designHeadsRemote, Math.max(2, Math.min(6, branchAxisHeads)));
    const branchHeads = layoutSpec.branchSplit ? Math.max(1, Math.ceil(fullBranchHeads / 2)) : fullBranchHeads;
    const qBranchGpm = branchHeads * governing.qHeadGpm;
    const effBranchLenM = Math.max(1.5, p.branchLenM * layoutSpec.branchLenFactor);
    const qSprBaseGpm = governing.roomRemoteGpm;
    const qCrossGpm = qSprBaseGpm * layoutSpec.crossFlowFactor;
    const effCrossLenM = Math.max(2.0, p.crossLenM * layoutSpec.crossLenFactor);
    const qSprImbGpm = qSprBaseGpm * (1 + p.hydImbalancePct / 100);

    const segBranch = calcHazenWilliamsSegment(qBranchGpm, p.branchDn, effBranchLenM, p.fittingFactorPct, p.cFactor);
    const segCross = calcHazenWilliamsSegment(qCrossGpm, p.crossDn, effCrossLenM, p.fittingFactorPct, p.cFactor);
    const segMain = calcHazenWilliamsSegment(qSprImbGpm, p.mainDn, p.mainLenM + headElevationM, p.fittingFactorPct, p.cFactor);

    const frictionPsi = segBranch.lossPsi + segCross.lossPsi + segMain.lossPsi;
    const frictionBar = frictionPsi * 0.0689476;
    const requiredPressurePsi = governing.pHeadPsi + frictionPsi + elevPsi + p.valveLossPsi + p.safetyCushionPsi;
    const requiredPressureBar = requiredPressurePsi * 0.0689476;
    const requiredPressureM = requiredPressurePsi * 0.70307;

    // EIT 3002-51 vs NFPA 13/14/20/22 vs FM Global DS 2-0 Evaluation
    // 1. Storage duration (min & hr)
    let eitDurationMin = maxHazard.eitDurationMin;
    if (isHighRise && eitDurationMin < 60) eitDurationMin = 60;
    const nfpaDurationMin = maxHazard.nfpaDurationMin;
    const fmDurationMin = (maxHazardKey === 'LH') ? (isHighRise ? 60 : 30) : (maxHazardKey.startsWith('OH') ? 60 : (maxHazardKey === 'EH1' ? 90 : 120));
    const durationConflict = eitDurationMin !== nfpaDurationMin || eitDurationMin !== fmDurationMin;

    // 2. Hose / Standpipe demand (GPM)
    let eitHoseGpm = maxHazard.eitHoseGpm;
    let nfpaHoseGpm = maxHazard.nfpaHoseGpm;
    let fmHoseGpm = maxHazardKey === 'LH' ? 100 : (maxHazardKey.startsWith('OH') ? 250 : 500);
    let eitStandpipeGpm = 0;
    let nfpaStandpipeGpm = 0;
    let fmStandpipeGpm = 0;

    if (p.standpipeMode === 'none') {
        eitStandpipeGpm = 0; nfpaStandpipeGpm = 0; fmStandpipeGpm = 0;
    } else if (p.standpipeMode === 'class2') {
        eitHoseGpm = Math.max(eitHoseGpm, 100);
        nfpaHoseGpm = Math.max(nfpaHoseGpm, 100);
        fmHoseGpm = Math.max(fmHoseGpm, 100);
    } else if (p.standpipeMode === 'class1_single') {
        eitStandpipeGpm = 500;
        nfpaStandpipeGpm = 500;
        fmStandpipeGpm = 500;
    } else if (p.standpipeMode === 'highrise_multi') {
        eitStandpipeGpm = 750;
        nfpaStandpipeGpm = 750;
        fmStandpipeGpm = 750;
    } else {
        if (isHighRise) {
            eitStandpipeGpm = p.floors >= 10 ? 750 : 500;
            nfpaStandpipeGpm = p.floors >= 10 ? 750 : 500;
            fmStandpipeGpm = p.floors >= 10 ? 750 : 500;
            eitHoseGpm = Math.max(100, maxHazard.eitHoseGpm);
            nfpaHoseGpm = 0;
        }
    }

    const activeDurationMin = p.durationBasis === 'NFPA'
        ? nfpaDurationMin
        : (p.durationBasis === 'FM' ? fmDurationMin : (p.durationBasis === 'CUSTOM' ? p.customDurationMin : eitDurationMin));
    const activeDurationHr = activeDurationMin / 60;

    const eitCombinedHoseSpGpm = isHighRise && p.standpipeMode === 'auto'
        ? eitStandpipeGpm
        : (eitStandpipeGpm > 0 ? Math.max(eitStandpipeGpm, eitHoseGpm) : eitHoseGpm);
    const nfpaCombinedHoseSpGpm = isHighRise && p.standpipeMode === 'auto'
        ? Math.max(nfpaStandpipeGpm, maxHazard.nfpaHoseGpm)
        : (nfpaStandpipeGpm > 0 ? Math.max(nfpaStandpipeGpm, nfpaHoseGpm) : nfpaHoseGpm);
    const fmCombinedHoseSpGpm = isHighRise && p.standpipeMode === 'auto'
        ? Math.max(fmStandpipeGpm, fmHoseGpm)
        : (fmStandpipeGpm > 0 ? Math.max(fmStandpipeGpm, fmHoseGpm) : fmHoseGpm);

    const displayHoseGpm = p.hoseBasis === 'NFPA' ? maxHazard.nfpaHoseGpm : (p.hoseBasis === 'FM' ? fmHoseGpm : maxHazard.eitHoseGpm);
    const displayStandpipeGpm = p.hoseBasis === 'NFPA' ? nfpaStandpipeGpm : (p.hoseBasis === 'FM' ? fmStandpipeGpm : eitStandpipeGpm);
    const qHoseAllowanceGpm = p.standpipeMode === 'none'
        ? 0
        : (p.hoseBasis === 'NFPA' ? nfpaCombinedHoseSpGpm : (p.hoseBasis === 'FM' ? fmCombinedHoseSpGpm : eitCombinedHoseSpGpm));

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

    // Dual EIT vs NFPA vs FM tank volumes so user sees conflict immediately
    const eitQTotalGpm = qSprImbGpm + (p.standpipeMode === 'none' ? 0 : eitCombinedHoseSpGpm);
    const nfpaQTotalGpm = qSprImbGpm + (p.standpipeMode === 'none' ? 0 : nfpaCombinedHoseSpGpm);
    const fmQTotalGpm = qSprImbGpm + (p.standpipeMode === 'none' ? 0 : fmCombinedHoseSpGpm);
    const eitTankGrossM3 = eitQTotalGpm * eitDurationMin * galToM3 * (1 + p.tankMarginPct / 100);
    const nfpaTankGrossM3 = nfpaQTotalGpm * nfpaDurationMin * galToM3 * (1 + p.tankMarginPct / 100);
    const fmTankGrossM3 = fmQTotalGpm * fmDurationMin * galToM3 * (1 + p.tankMarginPct / 100);

    // Suggested Tank Dimensions (L x W x H at p.tankDepthM effective water depth + 0.4 m freeboard)
    const tankFootprintM2 = Math.max(4, volGrossM3 / Math.max(1.5, p.tankDepthM));
    const tankWidthM = Math.ceil(Math.sqrt(tankFootprintM2 / 1.5) * 2) / 2;
    const tankLengthM = Math.ceil((tankFootprintM2 / tankWidthM) * 2) / 2;
    const tankHeightTotalM = p.tankDepthM + 0.4;

    const govFmHc = governing.fmMeta ? governing.fmMeta.hc : 'HC-1';
    const govFmSpace = governing.fmMeta && governing.fmMeta.spacing ? governing.fmMeta.spacing : { maxLinearM: 4.6, maxAreaM2: 20.9 };

    // Build Explicit EIT vs NFPA vs FM DS 2-0 Comparison Rows
    const conflicts = [
        {
            key: 'duration',
            topic: 'Water Storage Duration',
            eitVal: `${eitDurationMin} min (${(eitDurationMin / 60).toFixed(2)} hr)`,
            nfpaVal: `${nfpaDurationMin} min (${(nfpaDurationMin / 60).toFixed(2)} hr)`,
            fmVal: `${fmDurationMin} min (${(fmDurationMin / 60).toFixed(2)} hr)`,
            isConflict: durationConflict,
            note: isHighRise && maxHazardKey === 'LH'
                ? 'Thai BMA / EIT 3002-51 requires ≥ 60 min (1.0 hr) for high-rise (≥ 23 m) vs NFPA 13 30 min (0.5 hr) LH baseline.'
                : (maxHazardKey === 'OH2'
                    ? 'EIT & FM DS 2-0/3-26 baseline is 60 min (1.0 hr) for HC-2/OH2 vs. NFPA 13 60–90 min conservative.'
                    : 'EIT 3002-51, NFPA 13, and FM DS 2-0/3-26 align on this hazard duration.')
        },
        {
            key: 'hose',
            topic: 'Hose / Standpipe Allowance',
            eitVal: `${eitCombinedHoseSpGpm} GPM (${(eitCombinedHoseSpGpm * 3.785).toFixed(0)} LPM)`,
            nfpaVal: `${nfpaCombinedHoseSpGpm} GPM (${(nfpaCombinedHoseSpGpm * 3.785).toFixed(0)} LPM)`,
            fmVal: `${fmCombinedHoseSpGpm} GPM (${(fmCombinedHoseSpGpm * 3.785).toFixed(0)} LPM)`,
            isConflict: Math.abs(eitCombinedHoseSpGpm - nfpaCombinedHoseSpGpm) > 1 || Math.abs(eitCombinedHoseSpGpm - fmCombinedHoseSpGpm) > 1,
            note: isHighRise
                ? 'Buildings ≥ 23 m require Class I/III standpipe riser demand (500 GPM 1st riser + 250 GPM extra).'
                : `Low/Mid-rise inside+outside hose allowance per ${maxHazard.shortLabel} (${govFmHc}) occupancy.`
        },
        {
            key: 'spacing',
            topic: 'Max Head Spacing Grid',
            eitVal: `${governing.hazard.eitPracticalSpacingM.toFixed(1)} m practical / ${governing.hazard.maxAreaHeadM2} m²`,
            nfpaVal: `${governing.hazard.maxSpacingM.toFixed(1)} m (15 ft) / ${governing.hazard.maxAreaHeadFt2} ft²`,
            fmVal: `DS 2-0 (${govFmHc}): ${govFmSpace.maxLinearM.toFixed(1)} m / ${govFmSpace.maxAreaM2} m²`,
            isConflict: governing.sx > governing.hazard.eitPracticalSpacingM || governing.sy > governing.hazard.eitPracticalSpacingM || governing.aHeadM2 > govFmSpace.maxAreaM2 + 0.05,
            note: 'FM DS 2-0 Table 2.5.2.3.1.1 permits 20.9 m² (HC-1 ≤ 9.1 m), 12.1 m² (HC-2), and 9.3 m² (HC-3); EIT typically rounds max grid to 4.5 m.'
        },
        {
            key: 'tank',
            topic: 'Gross Fire Water Tank',
            eitVal: `${eitTankGrossM3.toFixed(1)} m³ (${(eitDurationMin / 60).toFixed(2)} hr)`,
            nfpaVal: `${nfpaTankGrossM3.toFixed(1)} m³ (${(nfpaDurationMin / 60).toFixed(2)} hr)`,
            fmVal: `${fmTankGrossM3.toFixed(1)} m³ (${(fmDurationMin / 60).toFixed(2)} hr)`,
            isConflict: Math.abs(eitTankGrossM3 - nfpaTankGrossM3) > 0.5 || Math.abs(eitTankGrossM3 - fmTankGrossM3) > 0.5,
            note: 'Includes active supply duration plus suction dead-zone & freeboard margin.'
        }
    ];

    return {
        project: p,
        pipingLayout: layoutSpec,
        rooms: roomSolutions,
        governing,
        maxHazard,
        buildingHeightM,
        isHighRise,
        headElevationM,
        totalHeads,
        totalProtectedAreaM2,
        hydraulics: {
            pipingLayout: layoutSpec,
            branchHeads,
            qBranchGpm,
            qCrossGpm,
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
            fmDurationMin,
            fmDurationHr: fmDurationMin / 60,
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
            fmTankGrossM3,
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
    window.sprinklerProject.standard = ['EIT_NFPA', 'NFPA_US', 'FM_2_0'].includes(std) ? std : 'EIT_NFPA';
    if (std === 'NFPA_US') {
        window.sprinklerProject.durationBasis = 'NFPA';
        window.sprinklerProject.hoseBasis = 'NFPA';
    } else if (std === 'FM_2_0') {
        window.sprinklerProject.durationBasis = 'FM';
        window.sprinklerProject.hoseBasis = 'FM';
    } else {
        window.sprinklerProject.durationBasis = 'EIT';
        window.sprinklerProject.hoseBasis = 'EIT';
    }
    saveSprinklerProject();
    renderSprinklerDesigner();
}

function setSprinklerPipingLayout(layoutId) {
    if (!window.sprinklerProject) window.sprinklerProject = loadSprinklerProject();
    window.sprinklerProject.pipingLayout = SPRINKLER_PIPING_LAYOUTS[layoutId] ? layoutId : 'central_feed';
    window.sprinklerProject = normalizeSprinklerProject(window.sprinklerProject);
    saveSprinklerProject();
    renderSprinklerDesigner();
    if (window.MagicQuick && typeof window.MagicQuick.sync === 'function') {
        window.MagicQuick.sync('sprinklerPage');
    }
}
window.setSprinklerPipingLayout = setSprinklerPipingLayout;

function applyConflictBasis(basis) {
    if (basis === 'EIT') {
        window.sprinklerProject.durationBasis = 'EIT';
        window.sprinklerProject.hoseBasis = 'EIT';
    } else if (basis === 'NFPA') {
        window.sprinklerProject.durationBasis = 'NFPA';
        window.sprinklerProject.hoseBasis = 'NFPA';
    } else if (basis === 'FM') {
        window.sprinklerProject.durationBasis = 'FM';
        window.sprinklerProject.hoseBasis = 'FM';
    } else if (basis === 'STRICTER') {
        const res = solveSprinklerBuilding();
        const maxDur = Math.max(res.supply.eitDurationMin, res.supply.nfpaDurationMin, res.supply.fmDurationMin || 0);
        window.sprinklerProject.durationBasis = maxDur === res.supply.nfpaDurationMin ? 'NFPA' : (maxDur === res.supply.fmDurationMin ? 'FM' : 'EIT');
        const maxTank = Math.max(res.tank.eitTankGrossM3, res.tank.nfpaTankGrossM3, res.tank.fmTankGrossM3 || 0);
        window.sprinklerProject.hoseBasis = maxTank === res.tank.nfpaTankGrossM3 ? 'NFPA' : (maxTank === res.tank.fmTankGrossM3 ? 'FM' : 'EIT');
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
    const stdFmBtn = document.getElementById('spr_std_fm_btn');
    if (stdEitBtn && stdNfpaBtn) {
        const clsBtn = (act) => `px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${act ? 'bg-red-700 text-white border-red-700' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'}`;
        stdEitBtn.className = clsBtn(p.standard === 'EIT_NFPA');
        stdNfpaBtn.className = clsBtn(p.standard === 'NFPA_US');
        if (stdFmBtn) stdFmBtn.className = clsBtn(p.standard === 'FM_2_0');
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

        document.querySelectorAll('.spr-layout-btn').forEach(btn => {
            const lid = btn.dataset.layout;
            const active = lid === (p.pipingLayout || 'central_feed');
            btn.className = `spr-layout-btn text-left p-2.5 rounded-xl border transition cursor-pointer ${active ? 'border-red-600 bg-red-500/10 ring-1 ring-red-600' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-400'}`;
        });

        const svgWrap = document.getElementById('spr_room_svg_wrap');
        if (svgWrap) svgWrap.innerHTML = renderSprinklerRoomSvg(rm, selSolved, p.pipingLayout);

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
    setVal('spr_piping_layout', p.pipingLayout || 'central_feed');
    setTxt('spr_layout_hyd_note', `${res.pipingLayout.shortLabel} — ${res.pipingLayout.hydNote}`);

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
                    <div class="text-xs font-extrabold uppercase tracking-wider ${hasAnyConflict ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}">
                        ${hasAnyConflict ? 'EIT 3002-51 vs. NFPA 13/14/20/22 vs. FM Global DS 2-0 Comparison' : 'EIT 3002-51, NFPA 13/14/20/22 & FM Global DS 2-0 Aligned'}
                    </div>
                    <p class="text-[11px] text-slate-600 dark:text-slate-300">All three standards shown side-by-side; apply your governing basis in 1 click.</p>
                </div>
                <div class="flex flex-wrap gap-1.5">
                    <button type="button" onclick="applyConflictBasis('EIT')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${p.durationBasis === 'EIT' ? 'bg-red-700 text-white border-red-700' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply EIT</button>
                    <button type="button" onclick="applyConflictBasis('NFPA')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${p.durationBasis === 'NFPA' ? 'bg-blue-700 text-white border-blue-700' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply NFPA</button>
                    <button type="button" onclick="applyConflictBasis('FM')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${p.durationBasis === 'FM' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply FM DS 2-0</button>
                    <button type="button" onclick="applyConflictBasis('STRICTER')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer">Use Conservative Max</button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-xs border-collapse">
                    <thead>
                        <tr class="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            <th class="py-1.5 pr-2 text-left">Parameter</th>
                            <th class="py-1.5 px-2 text-left">EIT 3002-51 (Thailand)</th>
                            <th class="py-1.5 px-2 text-left">NFPA 13 / 14 / 20 / 22</th>
                            <th class="py-1.5 px-2 text-left">FM Global DS 2-0</th>
                            <th class="py-1.5 pl-2 text-left">Status &amp; Engineering Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.conflicts.map(c => `
                            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                                <td class="py-2 pr-2 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">${esc(c.topic)}</td>
                                <td class="py-2 px-2 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${esc(c.eitVal)}</td>
                                <td class="py-2 px-2 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${esc(c.nfpaVal)}</td>
                                <td class="py-2 px-2 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap">${esc(c.fmVal || '--')}</td>
                                <td class="py-2 pl-2">
                                    <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-1 ${c.isConflict ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300' : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'}">${c.isConflict ? 'DIFFERENCE' : 'MATCH'}</span>
                                    <span class="text-[11px] text-slate-600 dark:text-slate-300">${esc(c.note)}</span>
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
    setTxt('spr_rep_layout_summary', `Piping Layout: ${res.pipingLayout.shortLabel} (${res.pipingLayout.hydNote})`);
    setTxt('spr_rep_tank_summary', `${res.tank.volGrossM3.toFixed(1)} m³ (${res.tank.volGrossLiters.toLocaleString()} L) • Storage Time: ${res.supply.activeDurationHr.toFixed(2)} hr (${res.supply.activeDurationMin} min)`);
    setTxt('spr_rep_conflict_summary', `EIT 3002-51: ${res.tank.eitTankGrossM3.toFixed(1)} m³ (${res.supply.eitDurationHr.toFixed(2)} hr) | NFPA: ${res.tank.nfpaTankGrossM3.toFixed(1)} m³ (${res.supply.nfpaDurationHr.toFixed(2)} hr) | FM DS 2-0: ${(res.tank.fmTankGrossM3 || res.tank.eitTankGrossM3).toFixed(1)} m³ (${(res.supply.fmDurationHr || 1).toFixed(2)} hr)`);

    const sprNfpaWrap = document.getElementById('spr_nfpa_ref_tables_wrap');
    if (sprNfpaWrap && window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefTablesHtml === 'function') {
        sprNfpaWrap.innerHTML = window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefTablesHtml(res, false);
    }

    const sprFmWrap = document.getElementById('spr_fm_ref_tables_wrap');
    if (sprFmWrap && window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs20RefTablesHtml === 'function') {
        sprFmWrap.innerHTML = window.FM_SPRINKLER_DATA.buildFmDs20RefTablesHtml(res, false);
    }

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

    const stdLabel = p.standard === 'FM_2_0'
        ? 'FM Global DS 2-0 (Rev. Apr 2026)'
        : (p.standard === 'NFPA_US' ? 'NFPA 13/14/20/22 (US)' : 'EIT 3002-51 + NFPA 13/14/20/22');
    const summaryRows = [
        ['M.A.G.I.C. BUILDING SPRINKLER HYDRAULIC DESIGN REPORT'],
        ['Building Name', safe(p.buildingName), 'Standard Basis', safe(stdLabel)],
        ['Floors / Height', safe(`${p.floors} Floors / ${res.buildingHeightM.toFixed(1)} m`), 'Classification', safe(res.isHighRise ? 'High-Rise (>= 23 m)' : 'Low / Mid-Rise (< 23 m)')],
        ['Piping Layout', safe(res.pipingLayout.shortLabel), 'Hydraulic Basis', safe(res.pipingLayout.hydNote)],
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
        ['EIT 3002-51 vs. NFPA 13/14/20/22 vs. FM DS 2-0 COMPARISON'],
        ['PARAMETER', 'EIT 3002-51 (THAILAND)', 'NFPA 13/14/20/22', 'FM GLOBAL DS 2-0', 'STATUS', 'ENGINEERING NOTE'],
        ...res.conflicts.map(c => [safe(c.topic), safe(c.eitVal), safe(c.nfpaVal), safe(c.fmVal || '--'), safe(c.isConflict ? 'DIFFERENCE' : 'MATCH'), safe(c.note)])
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
        ['Piping Layout', safe(res.pipingLayout.shortLabel), safe(res.pipingLayout.summary)],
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
    if (window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefSheetsRows === 'function') {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefSheetsRows(res)), '04_NFPA_13_20_Ref_Tables');
    }
    if (window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs20RefSheetsRows === 'function') {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(window.FM_SPRINKLER_DATA.buildFmDs20RefSheetsRows(res)), '05_FM_DS_2-0_Ref_Tables');
    }
    const safeCode = (res.project.buildingName || 'Sprinkler').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, `MAGIC_Sprinkler_${safeCode}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported Sprinkler Workbook with NFPA & FM ref tables (.xlsx)', 'success');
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
                    <div><strong>Piping Layout:</strong> ${esc(res.pipingLayout.shortLabel)} &mdash; ${esc(res.pipingLayout.hydNote)}</div>
                    <div><strong>Main Fire Pump:</strong> ${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar) • ${res.pump.driverKw} kW (${res.pump.driverHp} HP)</div>
                    <div><strong>Jockey Pump:</strong> ${res.pump.jockeyGpm} GPM @ ${res.pump.jockeyPsi} psi (Start ${res.pump.jockeyStartPsi} psi)</div>
                    <div><strong>Storage Time:</strong> ${res.supply.activeDurationHr.toFixed(2)} hr (${res.supply.activeDurationMin} min)</div>
                    <div><strong>Gross Water Tank:</strong> ${res.tank.volGrossM3.toFixed(1)} m&sup3; (${res.tank.volGrossLiters.toLocaleString()} L) • ${res.tank.tankLengthM}&times;${res.tank.tankWidthM}&times;${res.tank.tankHeightTotalM} m</div>
                </div>
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">EIT 3002-51 vs. NFPA vs. FM DS 2-0 Comparison</div>
                    ${res.conflicts.map(c => `<div class="mb-1"><strong>${esc(c.topic)}:</strong> EIT ${esc(c.eitVal)} | NFPA ${esc(c.nfpaVal)} | FM ${esc(c.fmVal || '--')}</div>`).join('')}
                </div>
            </div>
            ${window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefTablesHtml === 'function' ? window.NFPA_SPRINKLER_DATA.buildNfpaBuildingRefTablesHtml(res, true) : ''}
            ${window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs20RefTablesHtml === 'function' ? window.FM_SPRINKLER_DATA.buildFmDs20RefTablesHtml(res, true) : ''}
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

// ============================================================================
// Module 19: Warehouse & In-Rack (IRAS) Sprinkler Hydraulic Designer
// Standards: EIT 3002-51 (Thailand) / NFPA 13 (Ch. 20–25) / FM Global DS 8-9
// ============================================================================

const WH_STORAGE_KEY = 'magic_warehouse_sprinkler_v1';

const WH_COMMODITIES = {
    '1': { code: 'CLASS_1_3',        label: 'Class I–III (Non-Combustible / Wood / Paper)', esfrOk: true,  irasFactor: 1.00, cmdaDens: 0.30, cmdaArea: 2000, irasHeads1Lvl: 6, irasHeadsMulti: 10, irasGpmHead: 30, desc: 'Wood pallets, metal/glass in cardboard, bagged goods' },
    '2': { code: 'CLASS_4',          label: 'Class IV (Cartoned Mixed / Low Plastics)',     esfrOk: true,  irasFactor: 1.00, cmdaDens: 0.35, cmdaArea: 2000, irasHeads1Lvl: 8, irasHeadsMulti: 14, irasGpmHead: 30, desc: 'Up to 15% Group A plastics by weight/volume in cartons' },
    '3': { code: 'GRP_A_CART_UNEXP', label: 'Group A Plastics — Cartoned Unexpanded',       esfrOk: true,  irasFactor: 1.00, cmdaDens: 0.45, cmdaArea: 2000, irasHeads1Lvl: 8, irasHeadsMulti: 14, irasGpmHead: 35, desc: 'PET/HDPE/ABS bottles, appliances, Solid plastics in cartons' },
    '4': { code: 'GRP_A_CART_EXP',   label: 'Group A Plastics — Cartoned Expanded',         esfrOk: true,  irasFactor: 1.15, cmdaDens: 0.50, cmdaArea: 2500, irasHeads1Lvl: 8, irasHeadsMulti: 14, irasGpmHead: 45, desc: 'Polystyrene / EPS foam or cushioning inside cardboard cartons' },
    '5': { code: 'GRP_A_EXP_UNEXP',  label: 'Group A Plastics — Exposed Unexpanded',        esfrOk: true,  irasFactor: 1.20, cmdaDens: 0.55, cmdaArea: 2500, irasHeads1Lvl: 8, irasHeadsMulti: 14, irasGpmHead: 45, desc: 'Shrink-wrapped or bare HDPE totes/crates without outer carton' },
    '6': { code: 'GRP_A_EXP_EXP',    label: 'Group A Plastics — Exposed Expanded (High Hazard)', esfrOk: false, irasFactor: 1.35, cmdaDens: 0.60, cmdaArea: 2500, irasHeads1Lvl: 8, irasHeadsMulti: 14, irasGpmHead: 60, desc: 'Exposed foam / EPS blocks — ESFR ceiling-only prohibited without IRAS' }
};

const WH_PRESETS = {
    logistics_12m: {
        label: 'Logistics Hub (12 m)',
        desc: 'Open double-row racks, Cartoned Unexpanded Plastics, ESFR ceiling-only.',
        projectTitle: 'Standard Logistics Hub (12 m)',
        strategy: 'auto', lengthM: 60, widthM: 36, ceilingM: 12.0, storageM: 10.2,
        roofSlopePct: 5, commodity: '3', rackType: 'double', rackDepthM: 2.4, aisleWidthM: 2.8,
        tierHeightM: 2.0, shelfType: 'open', flueMm: 150, systemType: 'wet'
    },
    highbay_15m: {
        label: 'High-Bay DC (15 m)',
        desc: '15 m ceiling with 13.5 m storage requiring ESFR + In-Rack (IRAS).',
        projectTitle: 'High-Bay Distribution Center (15 m)',
        strategy: 'esfr_iras', lengthM: 80, widthM: 42, ceilingM: 15.0, storageM: 13.5,
        roofSlopePct: 4, commodity: '3', rackType: 'double', rackDepthM: 2.4, aisleWidthM: 2.6,
        tierHeightM: 2.2, shelfType: 'open', flueMm: 150, systemType: 'wet'
    },
    plastics_11m: {
        label: 'Plastics / E-Comm (11 m)',
        desc: 'Exposed expanded Group A plastics protected by CMDA + Multi-Level IRAS.',
        projectTitle: 'Plastics & E-Commerce Fulfillment (11 m)',
        strategy: 'auto', lengthM: 54, widthM: 30, ceilingM: 11.0, storageM: 9.5,
        roofSlopePct: 4, commodity: '6', rackType: 'double', rackDepthM: 2.4, aisleWidthM: 2.4,
        tierHeightM: 1.9, shelfType: 'open', flueMm: 150, systemType: 'wet'
    },
    solid_shelf_10m: {
        label: 'Solid-Shelf Pick (10 m)',
        desc: 'Solid decks (>1.86 m²) triggering mandatory every-tier In-Rack sprinklers.',
        projectTitle: 'Solid-Shelf Pick Module (10 m)',
        strategy: 'auto', lengthM: 48, widthM: 28, ceilingM: 10.0, storageM: 8.2,
        roofSlopePct: 4, commodity: '2', rackType: 'double', rackDepthM: 2.2, aisleWidthM: 2.4,
        tierHeightM: 2.0, shelfType: 'solid', flueMm: 150, systemType: 'wet'
    },
    cold_storage_12m: {
        label: 'Freezer / Cold (12 m)',
        desc: 'Preaction/Dry system where wet ESFR is disallowed -> CMDA + In-Rack.',
        projectTitle: 'Cold Storage / Freezer Rack (12 m)',
        strategy: 'auto', lengthM: 50, widthM: 30, ceilingM: 12.0, storageM: 10.0,
        roofSlopePct: 3, commodity: '3', rackType: 'double', rackDepthM: 2.4, aisleWidthM: 2.8,
        tierHeightM: 2.0, shelfType: 'open', flueMm: 150, systemType: 'dry_preaction'
    }
};

function createDefaultWarehouseProject(presetId = 'logistics_12m') {
    const p = WH_PRESETS[presetId] || WH_PRESETS.logistics_12m;
    return {
        activeStep: 1,
        presetId,
        projectTitle: p.projectTitle,
        standard: 'EIT_NFPA',
        strategy: p.strategy || 'auto',
        lengthM: p.lengthM,
        widthM: p.widthM,
        ceilingM: p.ceilingM,
        storageM: p.storageM,
        roofSlopePct: p.roofSlopePct,
        commodity: p.commodity,
        rackType: p.rackType,
        rackDepthM: p.rackDepthM,
        aisleWidthM: p.aisleWidthM,
        tierHeightM: p.tierHeightM,
        shelfType: p.shelfType,
        flueMm: p.flueMm,
        systemType: p.systemType,
        ceilKPref: 'auto',
        ceilOrient: 'pendent',
        irasK: 8.0,
        irasLevelsOverride: 0,
        irasBarrier: 'auto',
        cFactor: 120,
        mainDn: 150,
        mainLenM: 55,
        hydImbalancePct: 12,
        tankMarginPct: 15,
        pumpEffPct: 68,
        tankDepthM: 3.5,
        durationOverrideMin: 0
    };
}

function normalizeWarehouseProject(raw) {
    const base = createDefaultWarehouseProject('logistics_12m');
    if (!raw || typeof raw !== 'object') return base;
    const commodity = WH_COMMODITIES[String(raw.commodity)] ? String(raw.commodity) : base.commodity;
    const ceilingM = Math.max(4.5, Math.min(25.0, Number(raw.ceilingM) || base.ceilingM));
    const storageM = Math.max(2.5, Math.min(ceilingM - 0.3, Number(raw.storageM) || base.storageM));
    return {
        activeStep: Math.max(1, Math.min(5, Math.round(Number(raw.activeStep) || 1))),
        presetId: WH_PRESETS[raw.presetId] ? raw.presetId : 'logistics_12m',
        projectTitle: String(raw.projectTitle || base.projectTitle).slice(0, 80),
        standard: ['EIT_NFPA', 'NFPA_13', 'FM_8_9', 'CONSERVATIVE'].includes(raw.standard) ? raw.standard : 'EIT_NFPA',
        strategy: ['auto', 'esfr_only', 'esfr_iras', 'cmda_iras', 'cmsa_only'].includes(raw.strategy) ? raw.strategy : 'auto',
        lengthM: Math.max(10, Math.min(500, Number(raw.lengthM) || base.lengthM)),
        widthM: Math.max(8, Math.min(300, Number(raw.widthM) || base.widthM)),
        ceilingM,
        storageM,
        roofSlopePct: Math.max(0, Math.min(35, Number(raw.roofSlopePct ?? base.roofSlopePct))),
        commodity,
        rackType: ['single', 'double', 'multi', 'solid_pile'].includes(raw.rackType) ? raw.rackType : 'double',
        rackDepthM: Math.max(1.0, Math.min(8.0, Number(raw.rackDepthM ?? base.rackDepthM))),
        aisleWidthM: Math.max(0.8, Math.min(6.0, Number(raw.aisleWidthM ?? base.aisleWidthM))),
        tierHeightM: Math.max(1.0, Math.min(4.0, Number(raw.tierHeightM ?? base.tierHeightM))),
        shelfType: raw.shelfType === 'solid' ? 'solid' : 'open',
        flueMm: Math.max(0, Math.min(450, Number(raw.flueMm ?? 150))),
        systemType: raw.systemType === 'dry_preaction' ? 'dry_preaction' : 'wet',
        ceilKPref: ['auto', '11.2', '14.0', '16.8', '22.4', '25.2', '25.2EC', '28.0', '33.6'].includes(String(raw.ceilKPref || 'auto')) ? String(raw.ceilKPref || 'auto') : 'auto',
        ceilOrient: raw.ceilOrient === 'upright' ? 'upright' : 'pendent',
        irasK: [5.6, 8.0, 11.2].includes(Number(raw.irasK)) ? Number(raw.irasK) : 8.0,
        irasLevelsOverride: Math.max(0, Math.min(10, Math.round(Number(raw.irasLevelsOverride ?? 0)))),
        irasBarrier: ['auto', 'yes', 'no'].includes(raw.irasBarrier) ? raw.irasBarrier : 'auto',
        cFactor: [100, 120].includes(Number(raw.cFactor)) ? Number(raw.cFactor) : (raw.systemType === 'dry_preaction' ? 100 : 120),
        mainDn: Number(raw.mainDn) || 150,
        mainLenM: Math.max(10, Math.min(500, Number(raw.mainLenM) || 55)),
        hydImbalancePct: Math.max(0, Math.min(40, Number(raw.hydImbalancePct ?? 12))),
        tankMarginPct: Math.max(0, Math.min(50, Number(raw.tankMarginPct ?? 15))),
        pumpEffPct: Math.max(45, Math.min(88, Number(raw.pumpEffPct ?? 68))),
        tankDepthM: Math.max(2.0, Math.min(8.0, Number(raw.tankDepthM ?? 3.5))),
        durationOverrideMin: Math.max(0, Math.min(240, Math.round(Number(raw.durationOverrideMin ?? 0))))
    };
}

function loadWarehouseProject() {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(WH_STORAGE_KEY);
            if (saved) return normalizeWarehouseProject(JSON.parse(saved));
        }
    } catch { }
    return createDefaultWarehouseProject('logistics_12m');
}

function saveWarehouseProject() {
    try {
        if (typeof localStorage !== 'undefined' && window.warehouseProject) {
            localStorage.setItem(WH_STORAGE_KEY, JSON.stringify(window.warehouseProject));
        }
    } catch { }
}

window.warehouseProject = loadWarehouseProject();

function solveWarehouseSprinkler(projInput) {
    const p = normalizeWarehouseProject(projInput || window.warehouseProject);
    const comm = WH_COMMODITIES[p.commodity] || WH_COMMODITIES['3'];
    const clearanceM = Math.max(0, p.ceilingM - p.storageM);
    const tierCount = Math.max(2, Math.round(p.storageM / Math.max(1.2, p.tierHeightM)));

    // 1. Check ESFR Ceiling-Only Eligibility Rules (NFPA 13 Ch. 23 & FM DS 8-9)
    const esfrBlockers = [];
    if (p.systemType !== 'wet') esfrBlockers.push('Dry/Preaction freezer system prohibits wet ESFR ceiling-only.');
    if (p.roofSlopePct > 16.7) esfrBlockers.push(`Roof slope ${p.roofSlopePct}% exceeds NFPA 13 §23.2 limit (16.7% / 2:12).`);
    if (p.shelfType === 'solid') esfrBlockers.push('Solid shelves (>1.86 m²) block vertical flue penetration; In-Rack Sprinklers mandatory.');
    if (!comm.esfrOk) esfrBlockers.push(`${comm.label} prohibits ceiling-only ESFR.`);
    if (clearanceM < 0.9) esfrBlockers.push(`Ceiling-to-storage clearance ${clearanceM.toFixed(2)} m < 0.90 m minimum for ESFR.`);
    if (p.aisleWidthM < 1.2) esfrBlockers.push(`Aisle width ${p.aisleWidthM.toFixed(1)} m < 1.20 m minimum for ESFR.`);
    if (p.flueMm < 150 && p.rackType !== 'solid_pile') esfrBlockers.push(`Longitudinal flue ${p.flueMm} mm < 150 mm (6 in) minimum.`);
    const fmApi = (typeof window !== 'undefined' && window.FM_SPRINKLER_DATA) ? window.FM_SPRINKLER_DATA : null;
    const isFmEligibleHigh = Boolean(fmApi && p.standard === 'FM_8_9' && p.systemType === 'wet' && p.shelfType === 'open' && Number(p.commodity) <= 3 && p.ceilingM <= 16.8);
    const maxEsfrCeilEnv = isFmEligibleHigh ? 16.8 : (p.standard === 'FM_8_9' ? 15.2 : 14.6);
    if (p.ceilingM > maxEsfrCeilEnv) esfrBlockers.push(`Ceiling height ${p.ceilingM.toFixed(1)} m exceeds ${maxEsfrCeilEnv} m ESFR ceiling-only limit.`);

    // 2. Determine Recommended Strategy
    let recommendedStrategy = 'esfr_only';
    let recommendationReason = 'Open racks, wet system & height within ESFR ceiling-only envelope (lowest complexity, no in-rack pipework).';
    if (esfrBlockers.length === 0) {
        if (p.ceilingM > 13.7) {
            recommendedStrategy = 'esfr_only';
            recommendationReason = 'Eligible for High-Pressure K-25.2/K-28.0 ESFR ceiling-only, or choose ESFR + 1-Level IRAS to lower pump pressure.';
        }
    } else if (p.ceilingM > maxEsfrCeilEnv && p.systemType === 'wet' && p.shelfType === 'open' && p.roofSlopePct <= 16.7 && comm.esfrOk) {
        recommendedStrategy = 'esfr_iras';
        recommendationReason = 'Ceiling >14.6 m exceeds ESFR ceiling-only limit: ESFR Ceiling + 1–2 Level In-Rack (IRAS) is recommended.';
    } else {
        recommendedStrategy = 'cmda_iras';
        recommendationReason = `ESFR ceiling-only blocked (${esfrBlockers[0]}) -> CMDA Ceiling + In-Rack Sprinklers (IRAS) recommended.`;
    }

    const activeStrategy = p.strategy === 'auto' ? recommendedStrategy : p.strategy;
    const isIrasActive = activeStrategy === 'esfr_iras' || activeStrategy === 'cmda_iras';
    const overrideConflictWarn = (activeStrategy === 'esfr_only' && esfrBlockers.length > 0) || (activeStrategy === 'cmsa_only' && (p.shelfType === 'solid' || !comm.esfrOk || p.ceilingM > 10.7));

    // Exact FM DS 8-9 Lookup (Parallel reference for Comparison Mode & Primary when standard === 'FM_8_9')
    const prelimHasBarrier = p.irasBarrier === 'yes' || (p.irasBarrier === 'auto' && (p.shelfType === 'solid' || Number(p.commodity) >= 5 || p.ceilingM > 13.7 || p.standard === 'FM_8_9'));
    const fmT13 = fmApi ? fmApi.lookupFm89Table13(p.commodity, prelimHasBarrier, clearanceM) : null;
    const fmLookup = fmApi ? fmApi.lookupFm89CeilingDesign({
        commodity: p.commodity,
        rackType: p.rackType,
        ceilingM: p.ceilingM,
        systemType: p.systemType,
        orient: p.ceilOrient,
        rti: activeStrategy === 'cmsa_only' ? 'SR' : 'QR',
        ceilKPref: p.ceilKPref,
        aisleWidthM: p.aisleWidthM,
        shelfType: p.shelfType,
        overrideTableNum: isIrasActive && fmT13 ? fmT13.tableNum : null,
        overrideCeilFt: isIrasActive && fmT13 ? fmT13.effCeilFt : null
    }) : null;

    // 3. Ceiling Sprinkler Selection
    let ceilSpec = '';
    let ceilK = 25.2;
    let ceilPsi = 40;
    let ceilHeads = 12;
    let ceilCmdaAreaFt2 = 0;
    let ceilCmdaDens = 0;
    let ceilIsEc = false;

    if (p.standard === 'FM_8_9' && fmLookup && fmLookup.found && activeStrategy !== 'cmsa_only') {
        ceilK = fmLookup.k;
        ceilPsi = fmLookup.psi;
        ceilHeads = fmLookup.heads;
        ceilIsEc = Boolean(fmLookup.ec);
        const kLbl = fmLookup.kStr || ceilK.toFixed(1);
        const orientLbl = fmLookup.orient === 'upright' ? 'Up' : 'Pend';
        ceilSpec = `K-${kLbl} FM DS 8-9 (${fmLookup.source}, ${fmLookup.rti} ${orientLbl})`;
    } else if (activeStrategy === 'esfr_only' || activeStrategy === 'esfr_iras') {
        const expFactor = Number(p.commodity) >= 4 ? 10 : 0;
        const irasRelief = activeStrategy === 'esfr_iras' ? -10 : 0;
        if (p.ceilingM <= 9.1) { ceilK = 14.0; ceilPsi = 50; }
        else if (p.ceilingM <= 10.7) { ceilK = 16.8; ceilPsi = 52; }
        else if (p.ceilingM <= 12.2) { ceilK = 25.2; ceilPsi = 40 + expFactor; }
        else if (p.ceilingM <= 13.7) { ceilK = 25.2; ceilPsi = 50 + expFactor; }
        else if (p.ceilingM <= 14.6) { ceilK = 25.2; ceilPsi = Math.max(45, 60 + irasRelief); }
        else { ceilK = 25.2; ceilPsi = 50; }
        if (p.standard === 'FM_8_9' && Number(p.commodity) <= 3 && p.ceilingM <= 12.2) {
            ceilHeads = 9;
        } else {
            ceilHeads = 12;
        }
        ceilSpec = `K-${ceilK.toFixed(1)} ESFR`;
    } else if (activeStrategy === 'cmsa_only') {
        ceilK = p.ceilingM <= 9.1 ? 11.2 : (p.ceilingM <= 10.7 ? 16.8 : 19.6);
        ceilPsi = p.ceilingM <= 9.1 ? 25 : 35;
        ceilHeads = 15;
        ceilSpec = `K-${ceilK.toFixed(1)} CMSA`;
    } else {
        ceilK = p.ceilingM >= 10.7 ? 16.8 : 11.2;
        ceilCmdaDens = Math.max(0.30, comm.cmdaDens - 0.10);
        ceilCmdaAreaFt2 = comm.cmdaArea * (p.systemType === 'dry_preaction' ? 1.30 : 1.0);
        const areaPerHeadFt2 = 100;
        ceilHeads = Math.ceil(ceilCmdaAreaFt2 / areaPerHeadFt2);
        const qCeilHead = ceilCmdaDens * areaPerHeadFt2;
        ceilPsi = Math.max(15, Math.ceil(Math.pow(qCeilHead / ceilK, 2)));
        ceilSpec = `K-${ceilK.toFixed(1)} CMDA (${ceilCmdaDens.toFixed(2)}/${ceilCmdaAreaFt2})`;
    }

    const qCeilHeadGpm = ceilK * Math.sqrt(ceilPsi);
    const qCeilBaseGpm = ceilHeads * qCeilHeadGpm;

    // 4. In-Rack Sprinkler (IRAS) Solver
    let irasLevels = 0;
    let irasElevationsM = [];
    let irasHeadsActive = 0;
    let irasGpmHead = 0;
    let irasEndPsi = 0;
    let irasSpacingM = 2.4;
    let irasFaceReq = false;
    let irasBarrierReq = false;

    if (isIrasActive && p.rackType !== 'solid_pile') {
        if (p.irasLevelsOverride > 0) {
            irasLevels = p.irasLevelsOverride;
        } else if (p.shelfType === 'solid' || p.commodity === '6') {
            irasLevels = Math.max(1, tierCount - 1);
        } else if (activeStrategy === 'esfr_iras') {
            irasLevels = p.ceilingM > 16.0 ? 2 : 1;
        } else {
            irasLevels = Math.max(1, Math.min(tierCount - 1, Math.floor(p.storageM / 4.2) || 1));
        }
        for (let lv = 1; lv <= irasLevels; lv++) {
            irasElevationsM.push(Number(((p.storageM * lv) / (irasLevels + 0.5)).toFixed(1)));
        }
        irasSpacingM = (p.commodity === '6' || p.standard === 'FM_8_9') ? 1.5 : 2.4;
        irasFaceReq = p.rackType === 'multi' || p.shelfType === 'solid' || Number(p.commodity) >= 5;
        irasBarrierReq = p.irasBarrier === 'yes' || (p.irasBarrier === 'auto' && (p.shelfType === 'solid' || Number(p.commodity) >= 5 || p.ceilingM > 13.7 || p.standard === 'FM_8_9'));

        if (p.standard === 'FM_8_9' && fmApi) {
            const fm12 = fmApi.lookupFm89IrasDesign(p.commodity, irasLevels);
            irasHeadsActive = fm12.activeHeads;
            const minPsiIras = Math.max(fm12.minPsi, activeStrategy === 'esfr_iras' ? 30 : 7);
            irasGpmHead = Math.max(fm12.flowGpm, p.irasK * Math.sqrt(minPsiIras));
            irasEndPsi = Math.max(minPsiIras, Math.pow(irasGpmHead / p.irasK, 2));
        } else {
            irasHeadsActive = irasLevels === 1 ? comm.irasHeads1Lvl : comm.irasHeadsMulti;
            const minPsiIras = activeStrategy === 'esfr_iras' ? 30 : 15;
            irasGpmHead = Math.max(comm.irasGpmHead, p.irasK * Math.sqrt(minPsiIras));
            irasEndPsi = Math.max(minPsiIras, Math.pow(irasGpmHead / p.irasK, 2));
        }
    }

    const qIrasBaseGpm = irasHeadsActive * irasGpmHead;

    // Warehouse Total Physical Head Inventory
    const whAreaM2 = p.lengthM * p.widthM;
    const ceilTotalHeads = Math.ceil(whAreaM2 / 9.3);
    const pitchCount = Math.max(1, Math.floor((p.widthM * 0.8) / (p.rackDepthM + p.aisleWidthM)));
    const headsAlongRack = Math.max(2, Math.floor(p.lengthM / irasSpacingM));
    const irasTotalHeads = isIrasActive && p.rackType !== 'solid_pile'
        ? Math.round(pitchCount * headsAlongRack * irasLevels * (irasFaceReq ? 1.5 : 1.0))
        : 0;

    // 5. Combined Hydraulics, Pressure Balancing, NFPA 20 Pump & Storage Tank
    const ceilElevPsi = p.ceilingM * 3.28084 * 0.433;
    const irasMaxElevM = irasElevationsM.length ? irasElevationsM[irasElevationsM.length - 1] : 0;
    const irasElevPsi = irasMaxElevM * 3.28084 * 0.433;

    const effC = p.systemType === 'dry_preaction' ? 100 : p.cFactor;
    const qCeilImbGpm = qCeilBaseGpm * (1 + p.hydImbalancePct / 100);
    const ceilPipeSeg = calcHazenWilliamsSegment(qCeilImbGpm, p.mainDn, p.mainLenM + p.ceilingM, 20, effC);
    const pCeilBasePsi = ceilPsi + ceilPipeSeg.lossPsi + ceilElevPsi + 18;

    const irasPipeSeg = qIrasBaseGpm > 0
        ? calcHazenWilliamsSegment(qIrasBaseGpm, Math.min(100, p.mainDn), p.mainLenM + irasMaxElevM, 25, effC)
        : { lossPsi: 0, velMs: 0 };
    const pIrasBasePsi = qIrasBaseGpm > 0 ? (irasEndPsi + irasPipeSeg.lossPsi + irasElevPsi + 10) : 0;

    const pReqPsi = Math.max(pCeilBasePsi, pIrasBasePsi);
    const pReqBar = pReqPsi * 0.0689476;

    const qIrasBalancedGpm = qIrasBaseGpm > 0
        ? qIrasBaseGpm * Math.sqrt(Math.max(1, pReqPsi / Math.max(15, pIrasBasePsi)))
        : 0;
    const qSprCombinedGpm = qCeilImbGpm + qIrasBalancedGpm;

    const fmT14 = fmApi ? fmApi.lookupFm89Table14(ceilHeads, ceilIsEc, 3.0) : { hoseGpm: 250, durMin: 60 };
    const nfpaHoseGpm = isIrasActive ? 500 : 250;
    const fmHoseGpm = fmLookup && fmLookup.hoseGpm ? fmLookup.hoseGpm : fmT14.hoseGpm;
    const activeHoseGpm = p.standard === 'FM_8_9' ? fmHoseGpm : nfpaHoseGpm;

    const nfpaDurMin = isIrasActive ? (Number(p.commodity) >= 5 ? 120 : 90) : 60;
    const eitDurMin = Math.max(nfpaDurMin, isIrasActive ? 120 : 90);
    const fmDurMin = fmLookup && fmLookup.durMin ? fmLookup.durMin : fmT14.durMin;
    const activeDurMin = p.durationOverrideMin > 0
        ? p.durationOverrideMin
        : (p.standard === 'FM_8_9' ? fmDurMin : (p.standard === 'CONSERVATIVE' || p.standard === 'EIT_NFPA' ? eitDurMin : nfpaDurMin));
    const activeDurHr = activeDurMin / 60;

    const qTotalGpm = qSprCombinedGpm + activeHoseGpm;
    const qTotalLpm = qTotalGpm * 3.78541;

    const pumpList = (typeof nfpa20PumpRatingsGPM !== 'undefined' && Array.isArray(nfpa20PumpRatingsGPM))
        ? nfpa20PumpRatingsGPM
        : [250, 300, 400, 450, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 3500, 4000, 5000];
    const ratedPumpGpm = pumpList.find(r => r >= qTotalGpm && r >= 500) || pumpList[pumpList.length - 1];
    const ratedPumpPsi = Math.max(65, Math.ceil(pReqPsi / 5) * 5);
    const ratedPumpBar = ratedPumpPsi * 0.0689476;
    const ratedPumpM = ratedPumpPsi * 0.70307;
    const churnPsi = ratedPumpPsi * 1.20;
    const maxChurnLimitPsi = ratedPumpPsi * 1.40;
    const peak150Gpm = ratedPumpGpm * 1.50;
    const peak150Psi = ratedPumpPsi * 0.68;

    const flowLps = (ratedPumpGpm * 3.78541) / 60;
    const shaftKw150 = ((flowLps * ratedPumpM * 9.81) / 1000) / (p.pumpEffPct / 100) * 1.18;
    const motorCatalog = (typeof motorStepCatalog !== 'undefined' && Array.isArray(motorStepCatalog))
        ? motorStepCatalog
        : [{ kw: 37, hp: 50 }, { kw: 45, hp: 60 }, { kw: 55, hp: 75 }, { kw: 75, hp: 100 }, { kw: 90, hp: 125 }, { kw: 110, hp: 150 }, { kw: 132, hp: 175 }, { kw: 160, hp: 215 }, { kw: 200, hp: 270 }, { kw: 250, hp: 335 }, { kw: 315, hp: 425 }];
    const driverRec = motorCatalog.find(m => m.kw >= shaftKw150) || motorCatalog[motorCatalog.length - 1];

    const galToM3 = 0.00378541178;
    const volNetM3 = qTotalGpm * activeDurMin * galToM3;
    const volGrossM3 = volNetM3 * (1 + p.tankMarginPct / 100);
    const eitTankM3 = (qSprCombinedGpm + nfpaHoseGpm) * eitDurMin * galToM3 * (1 + p.tankMarginPct / 100);
    const nfpaTankM3 = (qSprCombinedGpm + nfpaHoseGpm) * nfpaDurMin * galToM3 * (1 + p.tankMarginPct / 100);
    const fmTankM3 = (qSprCombinedGpm * (ceilHeads > 9 ? 0.85 : 1.0) + fmHoseGpm) * fmDurMin * galToM3 * (1 + p.tankMarginPct / 100);

    const fpArea = Math.max(8, volGrossM3 / p.tankDepthM);
    const tankW = Math.ceil(Math.sqrt(fpArea / 1.5) * 2) / 2;
    const tankL = Math.ceil((fpArea / tankW) * 2) / 2;

    const nfpaApi = (typeof window !== 'undefined' && window.NFPA_SPRINKLER_DATA) ? window.NFPA_SPRINKLER_DATA : null;
    const nfpaEsfrRef = nfpaApi ? nfpaApi.lookupNfpa13EsfrDesign({ commodity: p.commodity, ceilingM: p.ceilingM, orient: p.ceilOrient, ceilKPref: p.ceilKPref }) : null;
    const nfpaIrasRef = nfpaApi ? nfpaApi.lookupNfpa13IrasDesign(p.commodity, p.shelfType, p.storageM, irasLevels || 1) : null;
    const nfpaHoseRef = nfpaApi ? nfpaApi.lookupNfpa13StorageHoseDuration(activeStrategy, ceilHeads, ceilCmdaAreaFt2 || 2000) : null;
    const nfpaRef = {
        esfr: nfpaEsfrRef,
        iras: nfpaIrasRef,
        hose: nfpaHoseRef
    };

    const fmRefCells = fmLookup && fmLookup.found
        ? `FM DS 8-9 ${fmLookup.source} (${fmLookup.effCeilFt} ft): ${fmLookup.heads}@${fmLookup.psi} psi (K${fmLookup.kStr || fmLookup.k})`
        : `FM DS 8-9: ${Number(p.commodity) <= 3 && p.ceilingM <= 12.2 ? '9 ESFR QR heads' : '12 QR heads'}`;
    const fm12Ref = fmApi ? fmApi.lookupFm89IrasDesign(p.commodity, irasLevels || 1) : { activeHeads: 8, flowGpm: 30 };

    const nfpaCeilConflictStr = nfpaEsfrRef && nfpaEsfrRef.found
        ? `Table 23.3.1 (${nfpaEsfrRef.maxCeilFt} ft): 12 @ ${nfpaEsfrRef.psi} psi (${nfpaEsfrRef.colLabel})`
        : `${ceilSpec} (NFPA 13 Table 23.3.1 / Ch. 25 IRAS req.)`;
    const nfpaIrasConflictStr = isIrasActive
        ? (nfpaIrasRef ? `Table 25.3.1.1: ${nfpaIrasRef.note} • ${irasBarrierReq ? 'Barrier Req.' : 'Open Tiers'}` : `Max ${irasSpacingM} m spacing • ${irasBarrierReq ? 'Barrier Req.' : 'Open Tiers'}`)
        : 'ESFR Allowed (Open Rack Wet, §23.1.3)';
    const nfpaHoseConflictStr = nfpaHoseRef
        ? `Table 20.15.2.6 (${nfpaHoseRef.type}): ${nfpaHoseRef.hoseGpm} GPM • ${nfpaHoseRef.durMin} min`
        : `${nfpaHoseGpm} GPM hose • ${nfpaDurMin} min (${(nfpaDurMin / 60).toFixed(2)} hr)`;

    const conflicts = [
        {
            key: 'heads',
            topic: 'Ceiling Sprinkler Design',
            eitVal: `${ceilSpec} (${ceilHeads} heads @ ${ceilPsi} psi)`,
            nfpaVal: nfpaCeilConflictStr,
            fmVal: fmRefCells,
            isConflict: Number(p.commodity) <= 3 && p.ceilingM <= 12.2,
            note: 'NFPA 13 (2022) Table 23.3.1 (12 heads per §23.2.2) vs. FM DS 8-9 Tables 2–11 & 17b specify exact head count @ pressure.'
        },
        {
            key: 'iras',
            topic: 'In-Rack Sprinklers & Barriers',
            eitVal: isIrasActive ? `${irasLevels} Lvls • ${irasHeadsActive} active K-${p.irasK} @ ${irasEndPsi.toFixed(0)} psi` : 'Ceiling-Only (0 IRAS)',
            nfpaVal: nfpaIrasConflictStr,
            fmVal: isIrasActive ? `Table 12: ${fm12Ref.activeHeads} @ ${fm12Ref.flowGpm} gpm • 1.5 m spacing` : 'Table 13 / Fig. 5–7 open rack rules',
            isConflict: isIrasActive,
            note: 'NFPA 13 Table 25.3.1.1 & FM DS 8-9 Table 12 specify exact IRAS design flows (22 or 30 gpm/hd) by commodity and shelf type.'
        },
        {
            key: 'dur',
            topic: 'Hose Stream & Storage Time',
            eitVal: `${nfpaHoseGpm} GPM hose • ${eitDurMin} min (${(eitDurMin / 60).toFixed(2)} hr)`,
            nfpaVal: nfpaHoseConflictStr,
            fmVal: `Table 14: ${fmHoseGpm} GPM • ${fmDurMin} min (${(fmDurMin / 60).toFixed(2)} hr)`,
            isConflict: eitDurMin !== fmDurMin || nfpaDurMin !== fmDurMin || nfpaHoseGpm !== fmHoseGpm,
            note: 'FM DS 8-9 Table 14 scales hose & duration by ceiling head count (≤12: 250/60, 13–19: 500/90, ≥20: 500/120).'
        },
        {
            key: 'tank',
            topic: 'Gross Fire Water Tank',
            eitVal: `${eitTankM3.toFixed(1)} m³`,
            nfpaVal: `${nfpaTankM3.toFixed(1)} m³`,
            fmVal: `${fmTankM3.toFixed(1)} m³`,
            isConflict: Math.abs(eitTankM3 - fmTankM3) > 5,
            note: 'Higher storage duration & hose stream allowance increase tank capacity significantly.'
        }
    ];

    const fmRef = {
        source: fmLookup ? fmLookup.source : 'Table 8',
        tableNum: fmLookup ? fmLookup.tableNum : 8,
        tableTitle: fmLookup ? fmLookup.tableTitle : '',
        effCeilFt: fmLookup ? fmLookup.effCeilFt : Math.round(p.ceilingM * 3.28084),
        colKey: fmLookup ? fmLookup.colKey : '',
        colLabel: fmLookup ? fmLookup.colLabel : ceilSpec,
        ec: ceilIsEc,
        table1BranchHeads: fmApi ? fmApi.lookupFm89Table1(ceilHeads, ceilIsEc, p.roofSlopePct, 3.0) : '3',
        table12: fm12Ref,
        table13: fmT13,
        table14: fmT14
    };

    return {
        project: p,
        nfpaRef,
        fmRef,
        commodity: comm,
        clearanceM,
        tierCount,
        esfrBlockers,
        recommendedStrategy,
        recommendationReason,
        activeStrategy,
        isIrasActive,
        overrideConflictWarn,
        ceiling: { spec: ceilSpec, k: ceilK, psi: ceilPsi, bar: ceilPsi * 0.0689476, designHeads: ceilHeads, totalHeads: ceilTotalHeads, qHeadGpm: qCeilHeadGpm, qBaseGpm: qCeilBaseGpm, qImbGpm: qCeilImbGpm },
        inRack: { active: isIrasActive, levels: irasLevels, elevationsM: irasElevationsM, designHeads: irasHeadsActive, totalHeads: irasTotalHeads, k: p.irasK, endPsi: irasEndPsi, qHeadGpm: irasGpmHead, qBaseGpm: qIrasBaseGpm, qBalancedGpm: qIrasBalancedGpm, spacingM: irasSpacingM, faceReq: irasFaceReq, barrierReq: irasBarrierReq },
        hydraulics: { pCeilBasePsi, pIrasBasePsi, requiredPressurePsi: pReqPsi, requiredPressureBar: pReqBar, elevPsi: ceilElevPsi, ceilPipeLossPsi: ceilPipeSeg.lossPsi, irasPipeLossPsi: irasPipeSeg.lossPsi },
        supply: { qSprCombinedGpm, activeHoseGpm, activeDurMin, activeDurHr, qTotalDemandGpm: qTotalGpm, qTotalLpm },
        pump: { ratedPumpGpm, ratedPumpPsi, ratedPumpBar, ratedPumpM, churnPsi, churnBar: churnPsi * 0.0689476, maxChurnLimitPsi, peak150Gpm, peak150Psi, driverKw: driverRec.kw, driverHp: driverRec.hp, jockeyGpm: Math.max(10, Math.round(ratedPumpGpm * 0.01)), jockeyPsi: ratedPumpPsi + 10 },
        tank: { volNetM3, volGrossM3, volGrossLiters: Math.round(volGrossM3 * 1000), volGrossGal: volGrossM3 / galToM3, eitTankM3, nfpaTankM3, fmTankM3, tankL, tankW, tankH: p.tankDepthM + 0.4 },
        conflicts
    };
}

function renderWarehouseRackSvg(resInput) {
    const res = resInput || solveWarehouseSprinkler();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const p = res.project;

    const W = 660, H = 350;
    const groundY = 305;
    const roofTopY = 52;
    const availH = groundY - roofTopY;
    const scaleY = availH / Math.max(p.ceilingM + 0.5, 6);

    const ceilY = groundY - p.ceilingM * scaleY;
    const storTopY = groundY - p.storageM * scaleY;

    const cx = W / 2;
    const aisleW = p.rackType === 'solid_pile' ? 40 : Math.max(58, Math.min(110, p.aisleWidthM * 26));
    const rackW = p.rackType === 'solid_pile' ? 180 : 140;
    const leftRackX = cx - aisleW / 2 - rackW;
    const rightRackX = cx + aisleW / 2;

    let tiersSvg = '';
    const tiers = res.tierCount;
    const rackH = groundY - storTopY;
    const tierStepPx = rackH / tiers;

    [leftRackX, rightRackX].forEach(rx => {
        tiersSvg += `<rect x="${rx}" y="${storTopY.toFixed(1)}" width="${rackW}" height="${rackH.toFixed(1)}" fill="#cbd5e1" fill-opacity="0.18" stroke="#475569" stroke-width="2" />`;
        for (let t = 1; t < tiers; t++) {
            const ty = groundY - t * tierStepPx;
            tiersSvg += `<line x1="${rx}" y1="${ty.toFixed(1)}" x2="${rx + rackW}" y2="${ty.toFixed(1)}" stroke="${p.shelfType === 'solid' ? '#0f172a' : '#64748b'}" stroke-width="${p.shelfType === 'solid' ? '3.5' : '1.4'}" />`;
        }
        if (p.rackType !== 'solid_pile') {
            tiersSvg += `<rect x="${(rx + rackW / 2 - 7).toFixed(1)}" y="${storTopY.toFixed(1)}" width="14" height="${rackH.toFixed(1)}" fill="#e2e8f0" fill-opacity="0.65" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3 2" />`;
        }
    });

    let irasSvg = '';
    if (res.inRack.active && res.inRack.elevationsM.length > 0) {
        res.inRack.elevationsM.forEach((elev, idx) => {
            const iy = groundY - elev * scaleY;
            [leftRackX, rightRackX].forEach((rx, rIdx) => {
                if (res.inRack.barrierReq) {
                    irasSvg += `<line x1="${rx - 2}" y1="${(iy - 7).toFixed(1)}" x2="${rx + rackW + 2}" y2="${(iy - 7).toFixed(1)}" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 3" />`;
                }
                const fx = rx + rackW / 2;
                irasSvg += `<polygon points="${fx - 5},${iy - 2} ${fx + 5},${iy - 2} ${fx},${iy - 7}" fill="#0f172a" />`;
                irasSvg += `<circle cx="${fx}" cy="${iy + 2}" r="4.2" fill="#f97316" stroke="#ffffff" stroke-width="1.2" />`;
                if (rIdx === 0) {
                    irasSvg += `<text x="${rx - 8}" y="${iy + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#ea580c">IRAS L${idx + 1} (${elev.toFixed(1)}m)</text>`;
                }
                if (res.inRack.faceReq) {
                    const faceX = rIdx === 0 ? rx + rackW + 3 : rx - 3;
                    irasSvg += `<circle cx="${faceX}" cy="${iy + 2}" r="3.4" fill="#f59e0b" stroke="#ffffff" stroke-width="1" />`;
                }
            });
        });
    }

    let ceilHeadsSvg = '';
    [cx - 190, cx - 95, cx, cx + 95, cx + 190].forEach(hx => {
        ceilHeadsSvg += `<circle cx="${hx}" cy="${(ceilY + 8).toFixed(1)}" r="4.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.3" />`;
        ceilHeadsSvg += `<path d="M ${hx} ${(ceilY + 12).toFixed(1)} L ${hx - 14} ${(ceilY + 32).toFixed(1)} L ${hx + 14} ${(ceilY + 32).toFixed(1)} Z" fill="#ef4444" fill-opacity="0.16" />`;
    });

    const badgeColor = res.overrideConflictWarn ? '#ef4444' : (res.inRack.active ? '#f97316' : '#10b981');
    const badgeLabel = res.overrideConflictWarn ? 'CHECK BLOCKER' : (res.inRack.active ? 'CEILING + IRAS' : 'ESFR PASS');

    return `
        <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block select-none rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" role="img" aria-label="Rack Elevation for ${esc(p.projectTitle)}">
            <text x="14" y="20" font-size="11.5" font-weight="800" fill="currentColor" class="text-slate-800 dark:text-slate-100">${esc(p.projectTitle)} &bull; ${esc(res.ceiling.spec)}${res.inRack.active ? ` + ${res.inRack.levels}L In-Rack` : ''}</text>
            <rect x="${W - 118}" y="7" width="104" height="20" rx="10" fill="${badgeColor}" fill-opacity="0.15" stroke="${badgeColor}" stroke-width="1" />
            <text x="${W - 66}" y="20.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="${badgeColor}">${esc(badgeLabel)}</text>

            <line x1="60" y1="${ceilY.toFixed(1)}" x2="${W - 40}" y2="${ceilY.toFixed(1)}" stroke="#334155" stroke-width="3" />
            <line x1="50" y1="${groundY}" x2="${W - 40}" y2="${groundY}" stroke="#475569" stroke-width="2.5" />

            ${ceilHeadsSvg}
            ${tiersSvg}
            ${irasSvg}

            <line x1="${W - 52}" y1="${ceilY.toFixed(1)}" x2="${W - 52}" y2="${groundY}" stroke="#64748b" stroke-width="1.2" />
            <text x="${W - 46}" y="${((ceilY + groundY) / 2).toFixed(1)}" font-size="10" font-weight="700" fill="#475569">Ceil ${p.ceilingM.toFixed(1)}m</text>
            <line x1="${rightRackX + rackW + 14}" y1="${storTopY.toFixed(1)}" x2="${rightRackX + rackW + 14}" y2="${groundY}" stroke="#0284c7" stroke-width="1.2" />
            <text x="${rightRackX + rackW + 18}" y="${((storTopY + groundY) / 2).toFixed(1)}" font-size="10" font-weight="700" fill="#0284c7">Stor ${p.storageM.toFixed(1)}m</text>

            <text x="${cx}" y="${groundY - 12}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b">Aisle ${p.aisleWidthM.toFixed(1)} m</text>
            <text x="14" y="${H - 10}" font-size="9.5" fill="#64748b">Clearance: ${res.clearanceM.toFixed(2)} m &bull; Flue: ${p.flueMm} mm &bull; Pump: ${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi &bull; Tank: ${res.tank.volGrossM3.toFixed(0)} m&sup3; (${res.supply.activeDurHr.toFixed(2)} hr)</text>
        </svg>
    `;
}

function setWarehouseStep(step) {
    window.warehouseProject.activeStep = Math.max(1, Math.min(5, Number(step) || 1));
    saveWarehouseProject();
    renderWarehouseDesigner();
    const page = document.getElementById('warehouseSprinklerPage');
    if (page && !page.classList.contains('hidden') && window.warehouseProject.activeStep === 4) {
        requestAnimationFrame(() => {
            if (typeof drawFirePumpCurve === 'function' && window._lastWarehouseSolution) {
                drawFirePumpCurve('warehousePumpChart', window._lastWarehouseSolution);
            }
        });
    }
}

function applyWarehousePreset(presetId) {
    const preset = WH_PRESETS[presetId];
    if (!preset) return;
    const prevStep = window.warehouseProject ? window.warehouseProject.activeStep : 1;
    const prevStd = window.warehouseProject ? window.warehouseProject.standard : 'EIT_NFPA';
    const next = createDefaultWarehouseProject(presetId);
    next.activeStep = prevStep;
    next.standard = prevStd;
    window.warehouseProject = next;
    saveWarehouseProject();
    renderWarehouseDesigner();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Loaded ${preset.label}`, 'success');
}

function setWarehouseStandard(std) {
    window.warehouseProject.standard = ['EIT_NFPA', 'NFPA_13', 'FM_8_9', 'CONSERVATIVE'].includes(std) ? std : 'EIT_NFPA';
    window.warehouseProject.durationOverrideMin = 0;
    saveWarehouseProject();
    renderWarehouseDesigner();
}

function setWarehouseStrategy(strat) {
    window.warehouseProject.strategy = ['auto', 'esfr_only', 'esfr_iras', 'cmda_iras', 'cmsa_only'].includes(strat) ? strat : 'auto';
    saveWarehouseProject();
    renderWarehouseDesigner();
}

function updateWarehouseField(field, value) {
    const p = window.warehouseProject;
    if (!p) return;
    const numFields = ['lengthM', 'widthM', 'ceilingM', 'storageM', 'roofSlopePct', 'rackDepthM', 'aisleWidthM', 'tierHeightM', 'flueMm', 'irasK', 'irasLevelsOverride', 'cFactor', 'mainDn', 'mainLenM', 'hydImbalancePct', 'tankMarginPct', 'pumpEffPct', 'tankDepthM', 'durationOverrideMin'];
    if (numFields.includes(field)) p[field] = parseFloat(value);
    else p[field] = value;
    window.warehouseProject = normalizeWarehouseProject(p);
    saveWarehouseProject();
    renderWarehouseDesigner();
}

function renderWarehouseDesigner() {
    const page = document.getElementById('warehouseSprinklerPage');
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const res = solveWarehouseSprinkler();
    window._lastWarehouseSolution = res;
    const p = res.project;

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };

    setTxt('esfr_res_head', res.ceiling.spec);
    setTxt('esfr_res_pressure', `${res.ceiling.psi} psi (${res.ceiling.bar.toFixed(1)} bar) @ ${res.ceiling.designHeads} heads`);
    if (document.activeElement !== document.getElementById('esfr_ceiling')) setVal('esfr_ceiling', p.ceilingM);
    if (document.activeElement !== document.getElementById('esfr_storage')) setVal('esfr_storage', p.storageM);
    setVal('esfr_class', p.commodity);

    if (page && document.getElementById('wh_step_1')) {
        for (let s = 1; s <= 5; s++) {
            const btn = document.getElementById(`wh_step_btn_${s}`);
            const panel = document.getElementById(`wh_step_${s}`);
            const active = p.activeStep === s;
            if (panel) panel.classList.toggle('hidden', !active);
            if (btn) {
                btn.className = active
                    ? 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-orange-700 text-white shadow-xs transition cursor-pointer whitespace-nowrap'
                    : 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap';
            }
        }

        setTxt('wh_kpi_iras', res.inRack.active ? `${res.inRack.levels} Lvl (K-${res.inRack.k})` : 'Ceiling-Only');
        setTxt('wh_kpi_iras_sub', res.inRack.active ? `${res.inRack.designHeads} active / ~${res.inRack.totalHeads} rack hds` : 'No In-Rack Required');
        setTxt('wh_kpi_demand', `${Math.round(res.supply.qTotalDemandGpm)} GPM`);
        setTxt('wh_kpi_demand_sub', `${Math.round(res.supply.qTotalLpm).toLocaleString()} LPM (Ceil+IRAS+Hose)`);
        setTxt('wh_kpi_pump', `${res.pump.ratedPumpGpm} GPM`);
        setTxt('wh_kpi_pump_sub', `@ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(1)} bar) • ${res.pump.driverKw} kW`);
        setTxt('wh_kpi_tank', `${res.tank.volGrossM3.toFixed(1)} m³`);
        setTxt('wh_kpi_tank_sub', `${res.supply.activeDurHr.toFixed(2)} hr (${res.supply.activeDurMin} min)`);

        document.querySelectorAll('.wh-preset-card').forEach(btn => {
            const isSel = btn.dataset.preset === p.presetId;
            btn.classList.toggle('border-orange-500', isSel);
            btn.classList.toggle('bg-orange-500/5', isSel);
        });
        document.querySelectorAll('.wh-std-btn').forEach(btn => {
            const active = btn.dataset.std === p.standard;
            btn.className = `wh-std-btn px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${active ? 'bg-orange-700 text-white border-orange-700' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'}`;
        });
        setVal('wh_title', p.projectTitle);
        setVal('wh_len', p.lengthM);
        setVal('wh_wid', p.widthM);
        setVal('wh_slope', p.roofSlopePct);
        setVal('wh_rack_type', p.rackType);
        setVal('wh_rack_depth', p.rackDepthM);
        setVal('wh_aisle', p.aisleWidthM);
        setVal('wh_tier_h', p.tierHeightM);
        setVal('wh_shelf', p.shelfType);
        setVal('wh_flue', p.flueMm);
        setVal('wh_sys_type', p.systemType);

        document.querySelectorAll('.wh-strat-btn').forEach(btn => {
            const active = btn.dataset.strat === p.strategy;
            btn.className = `wh-strat-btn text-left p-2.5 rounded-xl border transition cursor-pointer ${active ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50'}`;
        });
        const recBox = document.getElementById('wh_recommendation_banner');
        if (recBox) {
            recBox.className = res.overrideConflictWarn
                ? 'p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-300'
                : 'p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-200';
            recBox.innerHTML = res.overrideConflictWarn
                ? `<strong>Warning — Manual Strategy Violates Code Rules:</strong> ${esc(res.esfrBlockers.join(' '))}`
                : `<strong>Recommended Strategy (${esc(res.recommendedStrategy.toUpperCase())}):</strong> ${esc(res.recommendationReason)}`;
        }
        setVal('wh_ceil_k_pref', String(p.ceilKPref || 'auto'));
        setVal('wh_ceil_orient', String(p.ceilOrient || 'pendent'));
        setVal('wh_iras_k', String(p.irasK));
        setVal('wh_iras_lvls', String(p.irasLevelsOverride));
        setVal('wh_iras_barrier', p.irasBarrier);

        const svgWrap = document.getElementById('wh_rack_svg_wrap');
        if (svgWrap) svgWrap.innerHTML = renderWarehouseRackSvg(res);
        setTxt('wh_iras_summary_out', res.inRack.active
            ? `${res.inRack.levels} Level(s) @ [${res.inRack.elevationsM.join(', ')}] m • K-${res.inRack.k} (${res.inRack.endPsi.toFixed(0)} psi) • Spacing ≤ ${res.inRack.spacingM} m • ${res.inRack.barrierReq ? 'Horizontal Barrier Req.' : 'Open Tiers'}`
            : 'Ceiling-Only Protection Active (0 In-Rack Heads)');

        setVal('wh_main_dn', String(p.mainDn));
        setVal('wh_main_len', p.mainLenM);
        setVal('wh_c_factor', String(p.cFactor));
        setVal('wh_hyd_imb', p.hydImbalancePct);
        setTxt('wh_hyd_ceil_flow', `${res.ceiling.qBaseGpm.toFixed(0)} GPM base -> ${res.ceiling.qImbGpm.toFixed(0)} GPM (${p.ceilingM} m elev + ${res.hydraulics.ceilPipeLossPsi.toFixed(1)} psi pipe -> ${res.hydraulics.pCeilBasePsi.toFixed(1)} psi base)`);
        setTxt('wh_hyd_iras_flow', res.inRack.active
            ? `${res.inRack.qBaseGpm.toFixed(0)} GPM req -> ${res.inRack.qBalancedGpm.toFixed(0)} GPM balanced at riser (${res.hydraulics.pIrasBasePsi.toFixed(1)} -> ${res.hydraulics.requiredPressurePsi.toFixed(1)} psi)`
            : '0 GPM (In-Rack inactive)');
        setTxt('wh_hyd_tot_out', `${Math.round(res.supply.qTotalDemandGpm)} GPM (${Math.round(res.supply.qTotalLpm).toLocaleString()} LPM) @ ${res.hydraulics.requiredPressurePsi.toFixed(1)} psi (${res.hydraulics.requiredPressureBar.toFixed(2)} bar)`);

        setVal('wh_dur_min', p.durationOverrideMin || res.supply.activeDurMin);
        setVal('wh_tank_margin', p.tankMarginPct);
        setVal('wh_pump_eff', p.pumpEffPct);
        setVal('wh_tank_depth', p.tankDepthM);
        setTxt('wh_pump_out', `${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.ratedPumpBar.toFixed(2)} bar) • ${res.pump.driverKw} kW (${res.pump.driverHp} HP) Electric + Diesel Standby`);
        setTxt('wh_tank_out', `${res.tank.volGrossM3.toFixed(1)} m³ (${res.tank.volGrossLiters.toLocaleString()} L) • Storage Time: ${res.supply.activeDurHr.toFixed(2)} hr (${res.supply.activeDurMin} min) • Est. ${res.tank.tankL}×${res.tank.tankW}×${res.tank.tankH} m`);

        const conflictBox = document.getElementById('wh_conflict_box');
        if (conflictBox) {
            conflictBox.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                        <div class="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">EIT 3002-51 vs. NFPA 13 (Ch. 20–25) vs. FM Global DS 8-9 Comparison</div>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400">Compare ceiling head counts, in-rack spacing/barriers, hose stream &amp; tank duration side-by-side.</p>
                    </div>
                    <div class="flex flex-wrap gap-1.5 text-[11px]">
                        <button type="button" onclick="setWarehouseStandard('EIT_NFPA')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'EIT_NFPA' ? 'bg-orange-700 text-white border-orange-700' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply EIT+NFPA</button>
                        <button type="button" onclick="setWarehouseStandard('NFPA_13')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'NFPA_13' ? 'bg-orange-700 text-white border-orange-700' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply NFPA 13</button>
                        <button type="button" onclick="setWarehouseStandard('FM_8_9')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'FM_8_9' ? 'bg-orange-700 text-white border-orange-700' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply FM DS 8-9</button>
                        <button type="button" onclick="setWarehouseStandard('CONSERVATIVE')" class="px-2.5 py-1 rounded-lg font-bold border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 cursor-pointer">Conservative Max</button>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-xs border-collapse">
                        <thead>
                            <tr class="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase text-slate-500">
                                <th class="py-1.5 pr-2 text-left">Parameter</th>
                                <th class="py-1.5 px-2 text-left">EIT 3002-51</th>
                                <th class="py-1.5 px-2 text-left">NFPA 13 (Ch.20–25)</th>
                                <th class="py-1.5 px-2 text-left">FM Global DS 8-9</th>
                                <th class="py-1.5 pl-2 text-left">Status &amp; Note</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${res.conflicts.map(c => `
                                <tr class="border-b border-slate-100 dark:border-slate-700/60">
                                    <td class="py-2 pr-2 font-bold whitespace-nowrap">${esc(c.topic)}</td>
                                    <td class="py-2 px-2 font-mono text-[11px]">${esc(c.eitVal)}</td>
                                    <td class="py-2 px-2 font-mono text-[11px]">${esc(c.nfpaVal)}</td>
                                    <td class="py-2 px-2 font-mono text-[11px]">${esc(c.fmVal)}</td>
                                    <td class="py-2 pl-2">
                                        <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-1 ${c.isConflict ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}">${c.isConflict ? 'DIFFERENCE' : 'MATCH'}</span>
                                        <span class="text-[11px] text-slate-500 dark:text-slate-400">${esc(c.note)}</span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        setTxt('wh_rep_ceil', `${res.ceiling.spec}: ${res.ceiling.designHeads} active heads @ ${res.ceiling.psi} psi (${res.ceiling.qImbGpm.toFixed(0)} GPM w/ imb.) • Est. ${res.ceiling.totalHeads} ceiling heads in warehouse`);
        setTxt('wh_rep_iras', res.inRack.active ? `${res.inRack.levels} Lvl @ [${res.inRack.elevationsM.join(', ')}] m • ${res.inRack.designHeads} active K-${res.inRack.k} (${res.inRack.qBalancedGpm.toFixed(0)} GPM balanced) • Est. ${res.inRack.totalHeads} rack heads` : 'None (Ceiling-only ESFR/CMSA)');
        setTxt('wh_rep_pump_tank', `Pump: ${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.driverKw} kW) | Tank: ${res.tank.volGrossM3.toFixed(1)} m³ (${res.supply.activeDurHr.toFixed(2)} hr)`);

        const whNfpaWrap = document.getElementById('wh_nfpa_ref_tables_wrap');
        if (whNfpaWrap && window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefTablesHtml === 'function') {
            whNfpaWrap.innerHTML = window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefTablesHtml(res, false);
        }

        const whFmWrap = document.getElementById('wh_fm_ref_tables_wrap');
        if (whFmWrap && window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs89RefTablesHtml === 'function') {
            whFmWrap.innerHTML = window.FM_SPRINKLER_DATA.buildFmDs89RefTablesHtml(res, false);
        }

        if (typeof drawFirePumpCurve === 'function') {
            drawFirePumpCurve('warehousePumpChart', res);
        }
    }

    if (window.MagicStore) {
        window.MagicStore.publish({
            esfrHeadSpec: res.ceiling.spec,
            warehouseTotalGpm: Math.round(res.supply.qTotalDemandGpm),
            warehousePumpGpm: res.pump.ratedPumpGpm,
            warehouseTankM3: Number(res.tank.volGrossM3.toFixed(1)),
            warehouseInRackHeads: res.inRack.totalHeads
        }, 'warehouseSprinklerPage');
    }
}

function calcESFR(fromLegacy = false) {
    if (fromLegacy && window.warehouseProject) {
        const cEl = document.getElementById('esfr_ceiling');
        const sEl = document.getElementById('esfr_storage');
        const kEl = document.getElementById('esfr_class');
        if (cEl) window.warehouseProject.ceilingM = parseFloat(cEl.value) || 12;
        if (sEl) window.warehouseProject.storageM = parseFloat(sEl.value) || 10.5;
        if (kEl && WH_COMMODITIES[kEl.value]) window.warehouseProject.commodity = kEl.value;
        window.warehouseProject = normalizeWarehouseProject(window.warehouseProject);
        saveWarehouseProject();
    }
    renderWarehouseDesigner();
}

function syncWarehouseToFireWater(navigateAfter = false) {
    const res = window._lastWarehouseSolution || solveWarehouseSprinkler();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set('fw_hazard', 'custom');
    set('fw_density', '0.60');
    set('fw_area', Math.round(res.supply.qSprCombinedGpm / (0.60 * (1 + res.project.hydImbalancePct / 100))));
    set('fw_hyd_margin', res.project.hydImbalancePct);
    set('fw_hose', res.supply.activeHoseGpm);
    set('fw_standpipe', 0);
    set('fw_duration', res.supply.activeDurMin);
    set('fw_tank_margin', res.project.tankMarginPct);
    if (typeof calcFireWater === 'function') calcFireWater();
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast(`Synced Warehouse Demand (${Math.round(res.supply.qTotalDemandGpm)} GPM, ${res.tank.volGrossM3.toFixed(1)} m³) to Fire Water Tank`, 'success');
    }
    if (navigateAfter && typeof switchView === 'function') switchView('fireWaterPage');
}

function syncWarehouseToBuildingSprinkler() {
    if (!window.sprinklerProject) return;
    const res = window._lastWarehouseSolution || solveWarehouseSprinkler();
    const p = res.project;
    const existingIdx = window.sprinklerProject.rooms.findIndex(r => r.id === 'rm_wh_rack');
    const whRoom = normalizeSprinklerRoom({
        id: 'rm_wh_rack',
        name: p.projectTitle || 'Warehouse Storage Racks',
        floor: 'WH-1F',
        lengthM: p.lengthM,
        widthM: p.widthM,
        ceilingM: p.ceilingM,
        qty: 1,
        hazard: Number(p.commodity) >= 5 ? 'EH2' : 'EH1',
        kFactor: res.ceiling.k >= 11.2 ? 11.2 : 8.0,
        response: 'SR',
        tempC: 79,
        orientation: 'Upright'
    }, window.sprinklerProject.rooms.length);
    if (existingIdx >= 0) window.sprinklerProject.rooms[existingIdx] = whRoom;
    else window.sprinklerProject.rooms.push(whRoom);
    window.sprinklerProject.selectedRoomId = whRoom.id;
    saveSprinklerProject();
    if (document.getElementById('spr_step_1')) renderSprinklerDesigner();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Synced Warehouse Zone (${p.lengthM}×${p.widthM} m) to Building Sprinkler Designer`, 'success');
}

function pushWarehouseToEquipment() {
    if (!window.MagicEquipment || typeof window.MagicEquipment.add !== 'function') return;
    const res = window._lastWarehouseSolution || solveWarehouseSprinkler();
    const flowLps = Number(((res.pump.ratedPumpGpm * 3.78541) / 60).toFixed(1));
    const headKpa = Math.round(res.pump.ratedPumpBar * 100);
    [
        { tag: 'FP-WH-01', description: `Warehouse Electric Fire Pump (${res.project.projectTitle})`, discipline: 'fire', type: 'Fire Pump (Electric)', loadType: 'FirePump', demandFactor: 0, floor: 'Pump Room', zone: res.project.projectTitle, qty: 1, capacity: res.pump.ratedPumpGpm, capUnit: 'GPM', powerKw: res.pump.driverKw, voltage: 400, phase: 3, starter: 'SD', waterFlowLps: flowLps, headKpa, notes: `${res.ceiling.spec}${res.inRack.active ? ' + IRAS' : ''}` },
        { tag: 'DFP-WH-01', description: `Warehouse Diesel Standby Fire Pump`, discipline: 'fire', type: 'Fire Pump (Diesel)', loadType: 'FirePump', demandFactor: 0, floor: 'Pump Room', zone: res.project.projectTitle, qty: 1, capacity: res.pump.ratedPumpGpm, capUnit: 'GPM', powerKw: 0, waterFlowLps: flowLps, headKpa, notes: `${res.pump.driverHp} HP Diesel Standby` },
        { tag: 'FWT-WH-01', description: `Warehouse Fire Water Tank (${res.supply.activeDurHr.toFixed(2)} hr)`, discipline: 'fire', type: 'Fire Water Tank', loadType: 'Other', demandFactor: 0, floor: 'Tank Yard', zone: res.project.projectTitle, qty: 1, capacity: Number(res.tank.volGrossM3.toFixed(1)), capUnit: 'm³', notes: `${res.tank.tankL}×${res.tank.tankW}×${res.tank.tankH} m` }
    ].forEach(it => window.MagicEquipment.add(it));
    if (window.MagicSecurity) window.MagicSecurity.showToast('Pushed Warehouse Fire Pumps & Tank to Equipment Schedule', 'success');
}

function buildWarehouseExportSheetsData(resInput) {
    const res = resInput || window._lastWarehouseSolution || solveWarehouseSprinkler();
    const safe = window.sanitizeSpreadsheetCell || (v => v);
    const p = res.project;
    const summaryRows = [
        ['M.A.G.I.C. WAREHOUSE & IN-RACK SPRINKLER DESIGN REPORT'],
        ['Project Title', safe(p.projectTitle), 'Design Standard', safe(p.standard)],
        ['Warehouse Footprint', `${p.lengthM} x ${p.widthM} m`, 'Ceiling / Storage Ht', `${p.ceilingM} m / ${p.storageM} m`],
        ['Commodity Class', safe(res.commodity.label), 'Rack / Shelf Type', safe(`${p.rackType} / ${p.shelfType}`)],
        ['Recommended Strategy', safe(res.recommendedStrategy), 'Active Strategy', safe(res.activeStrategy)],
        ['Ceiling Sprinkler', safe(`${res.ceiling.spec} (${res.ceiling.designHeads} hds @ ${res.ceiling.psi} psi)`), 'Total Est. Ceiling Heads', res.ceiling.totalHeads],
        ['In-Rack (IRAS)', safe(res.inRack.active ? `${res.inRack.levels} Lvls @ ${res.inRack.elevationsM.join(', ')} m` : 'Inactive'), 'Total Est. IRAS Heads', res.inRack.totalHeads],
        ['Combined Sprinkler Flow', Math.round(res.supply.qSprCombinedGpm) + ' GPM', 'Total w/ Hose Stream', Math.round(res.supply.qTotalDemandGpm) + ' GPM'],
        ['NFPA 20 Fire Pump', safe(`${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.driverKw} kW)`), 'Storage Time (hr / min)', `${res.supply.activeDurHr.toFixed(2)} hr (${res.supply.activeDurMin} min)`],
        ['Gross Fire Tank (m³)', Number(res.tank.volGrossM3.toFixed(1)), 'Tank Footprint', safe(`${res.tank.tankL} x ${res.tank.tankW} x ${res.tank.tankH} m`)]
    ];
    const schedRows = [
        ['CEILING & IN-RACK DESIGN SCHEDULE'],
        ['Zone / System', 'K-Factor', 'Design Heads', 'End Head Pressure (psi)', 'Flow / Head (GPM)', 'Base Flow (GPM)', 'Balanced Flow (GPM)', 'Notes'],
        ['Ceiling Sprinklers', res.ceiling.k, res.ceiling.designHeads, res.ceiling.psi, Number(res.ceiling.qHeadGpm.toFixed(1)), Math.round(res.ceiling.qBaseGpm), Math.round(res.ceiling.qImbGpm), safe(res.ceiling.spec)],
        ['In-Rack Sprinklers (IRAS)', res.inRack.k, res.inRack.designHeads, Number(res.inRack.endPsi.toFixed(1)), Number(res.inRack.qHeadGpm.toFixed(1)), Math.round(res.inRack.qBaseGpm), Math.round(res.inRack.qBalancedGpm), safe(res.inRack.active ? `${res.inRack.levels} lvls, ${res.inRack.barrierReq ? 'Barrier Req.' : 'Open'}` : 'Inactive')]
    ];
    const stdRows = [
        ['EIT 3002-51 vs. NFPA 13 vs. FM GLOBAL DS 8-9 COMPARISON'],
        ['Parameter', 'EIT 3002-51', 'NFPA 13 (Ch. 20-25)', 'FM Global DS 8-9', 'Status', 'Note'],
        ...res.conflicts.map(c => [safe(c.topic), safe(c.eitVal), safe(c.nfpaVal), safe(c.fmVal), safe(c.isConflict ? 'DIFFERENCE' : 'MATCH'), safe(c.note)])
    ];
    return { summaryRows, schedRows, stdRows };
}

function exportWarehouseExcel() {
    if (typeof XLSX === 'undefined') {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Excel library is still loading; please retry.', 'warning');
        return;
    }
    const res = window._lastWarehouseSolution || solveWarehouseSprinkler();
    const { summaryRows, schedRows, stdRows } = buildWarehouseExportSheetsData(res);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), '01_Warehouse_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(schedRows), '02_Ceiling_InRack_Schedule');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(stdRows), '03_Hydraulics_Standards');
    if (window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefSheetsRows === 'function') {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefSheetsRows(res)), '04_NFPA_13_Ch20-25_Ref');
    }
    if (window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs89RefSheetsRows === 'function') {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(window.FM_SPRINKLER_DATA.buildFmDs89RefSheetsRows(res)), '05_FM_DS_8-9_Ref_Tables');
    }
    const safeCode = (res.project.projectTitle || 'Warehouse').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, `MAGIC_Warehouse_${safeCode}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported Warehouse Workbook with NFPA & FM ref tables (.xlsx)', 'success');
}

function buildWarehouseReportExtraHtml() {
    const res = window._lastWarehouseSolution || solveWarehouseSprinkler();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    return `
        <div class="mt-6 space-y-4">
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">Warehouse &amp; In-Rack Protection Summary (${esc(res.project.projectTitle)})</div>
                <div><strong>Commodity / Rack:</strong> ${esc(res.commodity.label)} | ${esc(res.project.rackType)} rack (${esc(res.project.shelfType)} shelves, ${res.project.ceilingM} m ceil / ${res.project.storageM} m stor)</div>
                <div><strong>Ceiling Protection:</strong> ${esc(res.ceiling.spec)} (${res.ceiling.designHeads} heads @ ${res.ceiling.psi} psi -> ${Math.round(res.ceiling.qImbGpm)} GPM)</div>
                <div><strong>In-Rack (IRAS):</strong> ${res.inRack.active ? `${res.inRack.levels} Lvl @ [${res.inRack.elevationsM.join(', ')}] m &bull; ${res.inRack.designHeads} K-${res.inRack.k} (${Math.round(res.inRack.qBalancedGpm)} GPM balanced)` : 'Inactive'}</div>
                <div><strong>Fire Pump &amp; Tank:</strong> ${res.pump.ratedPumpGpm} GPM @ ${res.pump.ratedPumpPsi} psi (${res.pump.driverKw} kW) &bull; ${res.tank.volGrossM3.toFixed(1)} m&sup3; (${res.supply.activeDurHr.toFixed(2)} hr)</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">EIT 3002-51 vs. NFPA 13 vs. FM Global DS 8-9</div>
                ${res.conflicts.map(c => `<div class="mb-1"><strong>${esc(c.topic)}:</strong> EIT ${esc(c.eitVal)} | NFPA ${esc(c.nfpaVal)} | FM ${esc(c.fmVal)}</div>`).join('')}
            </div>
            ${window.NFPA_SPRINKLER_DATA && typeof window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefTablesHtml === 'function' ? window.NFPA_SPRINKLER_DATA.buildNfpaWarehouseRefTablesHtml(res, true) : ''}
            ${window.FM_SPRINKLER_DATA && typeof window.FM_SPRINKLER_DATA.buildFmDs89RefTablesHtml === 'function' ? window.FM_SPRINKLER_DATA.buildFmDs89RefTablesHtml(res, true) : ''}
        </div>
    `;
}

function printWarehouseReport() {
    if (window.MagicIO && typeof window.MagicIO.exportSeparationReport === 'function') {
        window.MagicIO.exportSeparationReport('warehouseSprinklerPage', 'print');
    } else {
        window.print();
    }
}

function getWarehouseProjectData() {
    return JSON.parse(JSON.stringify(window.warehouseProject || createDefaultWarehouseProject('logistics_12m')));
}

function setWarehouseProjectData(data) {
    window.warehouseProject = normalizeWarehouseProject(data);
    saveWarehouseProject();
    if (document.getElementById('wh_step_1')) renderWarehouseDesigner();
}

