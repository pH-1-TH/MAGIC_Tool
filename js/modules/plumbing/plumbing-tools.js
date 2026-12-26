// ============================================================================
// Plumbing & Sanitary Modules 15–17B: Water Demand, Storm, Pond & Open Channel
// File: js/modules/plumbing/plumbing-tools.js
// Standards: EIT Thailand, IPC Table E103.3(2)/(3), UPC, ASPE, ASHRAE Ch.51, BS EN 806-3
// ============================================================================

const WATER_DEMAND_STORAGE_KEY = 'magic_water_demand_project_v1';

// Official IPC Table E103.3(3) / ASPE / EIT Hunter's Curve Lookup Points [WSFU, GPM]
const HUNTER_CURVE_TABLE = {
    A: [
        [0, 0], [5, 15], [10, 27], [15, 31], [20, 35], [25, 38], [30, 41],
        [40, 46.8], [50, 51.5], [60, 55.5], [70, 58.8], [80, 61.6], [90, 64.5],
        [100, 67.5], [120, 73], [140, 77], [160, 81], [180, 85], [200, 90],
        [250, 101], [300, 108], [400, 127], [500, 143], [600, 157], [750, 177],
        [1000, 208], [1250, 239], [1500, 269], [2000, 325], [2500, 380], [3000, 433], [4000, 525]
    ],
    B: [
        [0, 0], [1, 3], [2, 5], [3, 6.5], [4, 8], [5, 9.4], [6, 10.7], [8, 12.8],
        [10, 14.6], [15, 17.0], [20, 19.6], [25, 22.0], [30, 24.8], [40, 29.0],
        [50, 32.5], [60, 35.6], [70, 38.4], [80, 41.0], [90, 42.5], [100, 43.5],
        [120, 48.0], [140, 52.5], [160, 57.0], [180, 61.0], [200, 65.0], [250, 75.0],
        [300, 85.0], [400, 105.0], [500, 124.0], [600, 143.0], [750, 170.0],
        [1000, 208.0], [1250, 239.0], [1500, 269.0], [2000, 325.0], [2500, 380.0], [3000, 433.0], [4000, 525.0]
    ]
};

const BSEN806_LU_TABLE = [
    [0, 0], [1, 0.10], [5, 0.28], [10, 0.45], [20, 0.68], [30, 0.88],
    [50, 1.15], [100, 1.65], [200, 2.35], [500, 3.90], [1000, 5.80], [2000, 8.80]
];

function interpolatePiecewise(table, x) {
    if (!table || !table.length || x <= 0) return 0;
    for (let i = 1; i < table.length; i++) {
        const [x0, y0] = table[i - 1];
        const [x1, y1] = table[i];
        if (x <= x1) {
            return y0 + ((x - x0) / Math.max(1e-9, x1 - x0)) * (y1 - y0);
        }
    }
    const last = table[table.length - 1];
    const prev = table[table.length - 2];
    const slope = (last[1] - prev[1]) / Math.max(1e-9, last[0] - prev[0]);
    return last[1] + (x - last[0]) * slope;
}

function evalHunterCurveGpm(wsfu, curveType = 'A') {
    const key = curveType === 'B' ? 'B' : 'A';
    return interpolatePiecewise(HUNTER_CURVE_TABLE[key], Math.max(0, Number(wsfu) || 0));
}
window.evalHunterCurveGpm = evalHunterCurveGpm;

function evalBsEn806Lps(totalLu) {
    return interpolatePiecewise(BSEN806_LU_TABLE, Math.max(0, Number(totalLu) || 0));
}

// 14 Standard Cold & Hot Water Fixtures (IPC Table E103.3(2) / EIT / UPC / ASHRAE Ch.51 / BS EN 806-3)
const WATER_FIXTURES_CATALOG = [
    { id: 'wc_fv',  name: 'WC (Flushometer Valve)', category: 'Sanitary', publicTot: 10.0, publicCw: 10.0, publicHw: 0,    privateTot: 6.0,  privateCw: 6.0,  privateHw: 0,    bsEnLu: 10,  ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false },
    { id: 'wc_ft',  name: 'WC (Flush Tank)',        category: 'Sanitary', publicTot: 5.0,  publicCw: 5.0,  publicHw: 0,    privateTot: 2.2,  privateCw: 2.2,  privateHw: 0,    bsEnLu: 2,   ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false },
    { id: 'bidet',  name: 'Bidet / Hand Spray',     category: 'Sanitary', publicTot: 2.0,  publicCw: 2.0,  publicHw: 0,    privateTot: 1.5,  privateCw: 1.5,  privateHw: 0,    bsEnLu: 1,   ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false },
    { id: 'uri',    name: 'Urinal (Flush Valve)',   category: 'Sanitary', publicTot: 5.0,  publicCw: 5.0,  publicHw: 0,    privateTot: 3.0,  privateCw: 3.0,  privateHw: 0,    bsEnLu: 3,   ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false },
    { id: 'lav',    name: 'Lavatory / Washbasin',   category: 'Wash',     publicTot: 2.0,  publicCw: 1.5,  publicHw: 1.5,  privateTot: 1.0,  privateCw: 0.75, privateHw: 0.75, bsEnLu: 1,   ashraeGphPublic: 2,  ashraeGphPrivate: 2,  hasHot: true },
    { id: 'shw',    name: 'Shower Stall',           category: 'Bathing',  publicTot: 4.0,  publicCw: 3.0,  publicHw: 3.0,  privateTot: 2.0,  privateCw: 1.5,  privateHw: 1.5,  bsEnLu: 2,   ashraeGphPublic: 75, ashraeGphPrivate: 30, hasHot: true },
    { id: 'tub',    name: 'Bathtub / Tub-Shower',   category: 'Bathing',  publicTot: 4.0,  publicCw: 3.0,  publicHw: 3.0,  privateTot: 3.6,  privateCw: 2.7,  privateHw: 2.7,  bsEnLu: 4,   ashraeGphPublic: 20, ashraeGphPrivate: 20, hasHot: true },
    { id: 'ksink',  name: 'Kitchen Sink',           category: 'Kitchen',  publicTot: 4.0,  publicCw: 3.0,  publicHw: 3.0,  privateTot: 1.5,  privateCw: 1.1,  privateHw: 1.1,  bsEnLu: 2,   ashraeGphPublic: 20, ashraeGphPrivate: 10, hasHot: true },
    { id: 'pantry', name: 'Pantry / Bar Sink',      category: 'Kitchen',  publicTot: 2.0,  publicCw: 1.5,  publicHw: 1.5,  privateTot: 1.0,  privateCw: 0.75, privateHw: 0.75, bsEnLu: 1,   ashraeGphPublic: 10, ashraeGphPrivate: 5,  hasHot: true },
    { id: 'mop',    name: 'Service / Mop Sink',     category: 'Service',  publicTot: 3.0,  publicCw: 2.25, publicHw: 2.25, privateTot: 2.0,  privateCw: 1.5,  privateHw: 1.5,  bsEnLu: 3,   ashraeGphPublic: 20, ashraeGphPrivate: 15, hasHot: true },
    { id: 'washer', name: 'Clothes Washer',         category: 'Laundry',  publicTot: 4.0,  publicCw: 3.0,  publicHw: 3.0,  privateTot: 2.0,  privateCw: 1.5,  privateHw: 1.5,  bsEnLu: 2,   ashraeGphPublic: 25, ashraeGphPrivate: 15, hasHot: true },
    { id: 'dish',   name: 'Dishwasher (Hot Only)',  category: 'Kitchen',  publicTot: 4.0,  publicCw: 0,    publicHw: 4.0,  privateTot: 1.4,  privateCw: 0,    privateHw: 1.4,  bsEnLu: 2,   ashraeGphPublic: 50, ashraeGphPrivate: 15, hasHot: true },
    { id: 'drink',  name: 'Drinking Fountain',      category: 'Service',  publicTot: 0.5,  publicCw: 0.5,  publicHw: 0,    privateTot: 0.25, privateCw: 0.25, privateHw: 0,    bsEnLu: 0.5, ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false },
    { id: 'hose',   name: 'Hose Bibb / Outdoor',    category: 'Service',  publicTot: 2.5,  publicCw: 2.5,  publicHw: 0,    privateTot: 2.5,  privateCw: 2.5,  privateHw: 0,    bsEnLu: 3,   ashraeGphPublic: 0,  ashraeGphPrivate: 0,  hasHot: false }
];

const WATER_PIPE_SIZES_MM = [
    { dn: 20,  inch: '3/4"',   idMm: 15.8 },
    { dn: 25,  inch: '1"',     idMm: 20.9 },
    { dn: 32,  inch: '1-1/4"', idMm: 26.6 },
    { dn: 40,  inch: '1-1/2"', idMm: 35.1 },
    { dn: 50,  inch: '2"',     idMm: 45.0 },
    { dn: 65,  inch: '2-1/2"', idMm: 56.0 },
    { dn: 80,  inch: '3"',     idMm: 69.0 },
    { dn: 100, inch: '4"',     idMm: 90.0 },
    { dn: 125, inch: '5"',     idMm: 112.0 },
    { dn: 150, inch: '6"',     idMm: 136.0 },
    { dn: 200, inch: '8"',     idMm: 180.0 }
];

const WATER_BUILDING_PRESETS = {
    office: {
        label: 'Office Building',
        desc: 'Public flushometer office with pantry & executive showers.',
        projectTitle: 'Commercial Office Building',
        occupancyClass: 'public',
        curve: 'A',
        occupants: 250,
        unitLabel: 'staff',
        eitDailyRateL: 70,
        intlDailyRateL: 57,
        reserveDays: 1.0,
        groundSplitPct: 70,
        bldgHeightM: 24,
        hwDemandFactor: 0.40,
        hwStorageFactor: 2.00,
        fixtures: { wc_fv: 12, wc_ft: 0, bidet: 6, uri: 8, lav: 14, shw: 2, tub: 0, ksink: 0, pantry: 4, mop: 2, washer: 0, dish: 0, drink: 4, hose: 2 }
    },
    condo: {
        label: 'Condo / Apartment',
        desc: 'Private residential flush-tank units with showers, kitchens & laundry.',
        projectTitle: 'Residential Condo Tower (60 Units)',
        occupancyClass: 'private',
        curve: 'B',
        occupants: 150,
        unitLabel: 'residents',
        eitDailyRateL: 200,
        intlDailyRateL: 185,
        reserveDays: 1.5,
        groundSplitPct: 70,
        bldgHeightM: 32,
        hwDemandFactor: 0.30,
        hwStorageFactor: 1.25,
        fixtures: { wc_fv: 0, wc_ft: 60, bidet: 60, uri: 0, lav: 60, shw: 60, tub: 0, ksink: 60, pantry: 0, mop: 2, washer: 30, dish: 0, drink: 0, hose: 2 }
    },
    hotel: {
        label: 'Hotel Tower',
        desc: '100-key hotel with high central 60°C hot water storage demand.',
        projectTitle: '100-Key Hospitality Hotel',
        occupancyClass: 'private',
        curve: 'B',
        occupants: 100,
        unitLabel: 'rooms',
        eitDailyRateL: 400,
        intlDailyRateL: 350,
        reserveDays: 1.5,
        groundSplitPct: 70,
        bldgHeightM: 36,
        hwDemandFactor: 0.25,
        hwStorageFactor: 0.80,
        fixtures: { wc_fv: 4, wc_ft: 100, bidet: 100, uri: 4, lav: 106, shw: 80, tub: 20, ksink: 4, pantry: 4, mop: 4, washer: 4, dish: 2, drink: 0, hose: 2 }
    },
    hospital: {
        label: 'Hospital / Clinic',
        desc: '80-bed medical facility with 2-day reserve and continuous HW.',
        projectTitle: '80-Bed Medical Hospital',
        occupancyClass: 'public',
        curve: 'A',
        occupants: 80,
        unitLabel: 'beds',
        eitDailyRateL: 600,
        intlDailyRateL: 500,
        reserveDays: 2.0,
        groundSplitPct: 70,
        bldgHeightM: 28,
        hwDemandFactor: 0.25,
        hwStorageFactor: 0.60,
        fixtures: { wc_fv: 45, wc_ft: 0, bidet: 20, uri: 10, lav: 70, shw: 30, tub: 2, ksink: 6, pantry: 6, mop: 8, washer: 4, dish: 3, drink: 6, hose: 4 }
    },
    mall: {
        label: 'Shopping Mall / Retail',
        desc: 'High public restroom peak + F&B kitchens and cooling tower make-up.',
        projectTitle: 'Commercial Shopping Mall',
        occupancyClass: 'public',
        curve: 'A',
        occupants: 1500,
        unitLabel: 'visitors',
        eitDailyRateL: 15,
        intlDailyRateL: 15,
        reserveDays: 1.0,
        groundSplitPct: 70,
        bldgHeightM: 20,
        hwDemandFactor: 0.35,
        hwStorageFactor: 1.50,
        fixtures: { wc_fv: 24, wc_ft: 4, bidet: 12, uri: 16, lav: 32, shw: 2, tub: 0, ksink: 8, pantry: 6, mop: 6, washer: 0, dish: 4, drink: 6, hose: 4 }
    },
    school: {
        label: 'School / Academic',
        desc: '400-student academic building with flush valves & lavatories.',
        projectTitle: 'Academic School Building',
        occupancyClass: 'public',
        curve: 'A',
        occupants: 400,
        unitLabel: 'students',
        eitDailyRateL: 50,
        intlDailyRateL: 45,
        reserveDays: 1.0,
        groundSplitPct: 60,
        bldgHeightM: 16,
        hwDemandFactor: 0.40,
        hwStorageFactor: 1.00,
        fixtures: { wc_fv: 16, wc_ft: 0, bidet: 6, uri: 12, lav: 20, shw: 6, tub: 0, ksink: 2, pantry: 2, mop: 3, washer: 0, dish: 1, drink: 8, hose: 2 }
    }
};

function createDefaultWaterDemandProject(presetId = 'office') {
    const p = WATER_BUILDING_PRESETS[presetId] || WATER_BUILDING_PRESETS.office;
    return {
        activeStep: 1,
        presetId,
        projectTitle: p.projectTitle,
        standard: 'EIT',
        occupancyClass: p.occupancyClass,
        curve: p.curve,
        lowFlowFactor: 1.0,
        occupants: p.occupants,
        unitLabel: p.unitLabel,
        eitDailyRateL: p.eitDailyRateL,
        intlDailyRateL: p.intlDailyRateL,
        reserveDays: p.reserveDays,
        groundSplitPct: p.groundSplitPct,
        tankMarginPct: 15,
        tankDepthM: 3.0,
        bldgHeightM: p.bldgHeightM,
        ctMakeupM3Day: 0,
        ctMakeupLps: 0,
        otherContLps: 0,
        otherContM3Day: 0,
        coldTempC: 25,
        hotStorageTempC: 60,
        hotDeliveryTempC: 43,
        hwDemandFactor: p.hwDemandFactor,
        hwStorageFactor: p.hwStorageFactor,
        hwUsableFrac: 0.75,
        hwHeaterEff: 0.95,
        hwHeatPumpCop: 3.5,
        cwMaxVelMs: 2.0,
        hwMaxVelMs: 1.5,
        hwrMaxVelMs: 0.9,
        fixtures: Object.assign({}, p.fixtures)
    };
}

function normalizeWaterDemandProject(raw) {
    const base = createDefaultWaterDemandProject('office');
    if (!raw || typeof raw !== 'object') return base;
    const fixtures = {};
    WATER_FIXTURES_CATALOG.forEach(f => {
        const val = raw.fixtures && raw.fixtures[f.id] !== undefined ? Number(raw.fixtures[f.id]) : (base.fixtures[f.id] || 0);
        fixtures[f.id] = Math.max(0, Math.min(2000, Math.round(val || 0)));
    });
    return {
        activeStep: Math.max(1, Math.min(5, Math.round(Number(raw.activeStep) || 1))),
        presetId: WATER_BUILDING_PRESETS[raw.presetId] ? raw.presetId : 'office',
        projectTitle: String(raw.projectTitle || base.projectTitle).slice(0, 80),
        standard: ['EIT', 'IPC_ASPE', 'UPC', 'BS_EN', 'CONSERVATIVE'].includes(raw.standard) ? raw.standard : 'EIT',
        occupancyClass: raw.occupancyClass === 'private' ? 'private' : 'public',
        curve: raw.curve === 'B' ? 'B' : 'A',
        lowFlowFactor: Math.max(0.6, Math.min(1.1, Number(raw.lowFlowFactor) || 1.0)),
        occupants: Math.max(1, Math.min(50000, Number(raw.occupants) || base.occupants)),
        unitLabel: String(raw.unitLabel || base.unitLabel).slice(0, 20),
        eitDailyRateL: Math.max(5, Math.min(2000, Number(raw.eitDailyRateL) || base.eitDailyRateL)),
        intlDailyRateL: Math.max(5, Math.min(2000, Number(raw.intlDailyRateL) || base.intlDailyRateL)),
        reserveDays: Math.max(0.1, Math.min(7.0, Number(raw.reserveDays) || base.reserveDays)),
        groundSplitPct: Math.max(0, Math.min(100, Number(raw.groundSplitPct ?? 70))),
        tankMarginPct: Math.max(0, Math.min(50, Number(raw.tankMarginPct ?? 15))),
        tankDepthM: Math.max(1.5, Math.min(6.0, Number(raw.tankDepthM ?? 3.0))),
        bldgHeightM: Math.max(3, Math.min(300, Number(raw.bldgHeightM ?? 24))),
        ctMakeupM3Day: Math.max(0, Math.min(5000, Number(raw.ctMakeupM3Day ?? 0))),
        ctMakeupLps: Math.max(0, Math.min(200, Number(raw.ctMakeupLps ?? 0))),
        otherContLps: Math.max(0, Math.min(200, Number(raw.otherContLps ?? 0))),
        otherContM3Day: Math.max(0, Math.min(5000, Number(raw.otherContM3Day ?? 0))),
        coldTempC: Math.max(5, Math.min(35, Number(raw.coldTempC ?? 25))),
        hotStorageTempC: Math.max(45, Math.min(80, Number(raw.hotStorageTempC ?? 60))),
        hotDeliveryTempC: Math.max(35, Math.min(55, Number(raw.hotDeliveryTempC ?? 43))),
        hwDemandFactor: Math.max(0.1, Math.min(1.0, Number(raw.hwDemandFactor ?? 0.40))),
        hwStorageFactor: Math.max(0.3, Math.min(3.0, Number(raw.hwStorageFactor ?? 1.25))),
        hwUsableFrac: Math.max(0.5, Math.min(0.9, Number(raw.hwUsableFrac ?? 0.75))),
        hwHeaterEff: Math.max(0.7, Math.min(1.0, Number(raw.hwHeaterEff ?? 0.95))),
        hwHeatPumpCop: Math.max(1.8, Math.min(5.5, Number(raw.hwHeatPumpCop ?? 3.5))),
        cwMaxVelMs: Math.max(1.0, Math.min(3.0, Number(raw.cwMaxVelMs ?? 2.0))),
        hwMaxVelMs: Math.max(0.8, Math.min(2.2, Number(raw.hwMaxVelMs ?? 1.5))),
        hwrMaxVelMs: Math.max(0.5, Math.min(1.5, Number(raw.hwrMaxVelMs ?? 0.9))),
        fixtures
    };
}

function loadWaterDemandProject() {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(WATER_DEMAND_STORAGE_KEY);
            if (saved) return normalizeWaterDemandProject(JSON.parse(saved));
        }
    } catch { }
    return createDefaultWaterDemandProject('office');
}

function saveWaterDemandProject() {
    try {
        if (typeof localStorage !== 'undefined' && window.waterDemandProject) {
            localStorage.setItem(WATER_DEMAND_STORAGE_KEY, JSON.stringify(window.waterDemandProject));
        }
    } catch { }
}

window.waterDemandProject = loadWaterDemandProject();

function sizeWaterPipeForFlow(flowLps, maxVelMs) {
    const qM3s = Math.max(0, flowLps) / 1000;
    if (qM3s <= 0) return { dn: 20, inch: '3/4"', idMm: 15.8, velMs: 0, flowLps: 0 };
    const hit = WATER_PIPE_SIZES_MM.find(s => (qM3s / (Math.PI * Math.pow(s.idMm / 2000, 2))) <= maxVelMs) || WATER_PIPE_SIZES_MM[WATER_PIPE_SIZES_MM.length - 1];
    const velMs = qM3s / (Math.PI * Math.pow(hit.idMm / 2000, 2));
    return { dn: hit.dn, inch: hit.inch, idMm: hit.idMm, velMs, flowLps };
}

function solveWaterDemandProject(projInput) {
    const p = normalizeWaterDemandProject(projInput || window.waterDemandProject);
    const isPub = p.occupancyClass === 'public';

    let totWsfu = 0;
    let cwWsfu = 0;
    let hwWsfu = 0;
    let totalLu = 0;
    let ashraeGrossGph = 0;

    const fixtureRows = WATER_FIXTURES_CATALOG.map(f => {
        const qty = p.fixtures[f.id] || 0;
        const wTot = isPub ? f.publicTot : f.privateTot;
        const wCw = isPub ? f.publicCw : f.privateCw;
        const wHw = isPub ? f.publicHw : f.privateHw;
        const subTot = qty * wTot;
        const subCw = qty * wCw;
        const subHw = qty * wHw;
        const subLu = qty * f.bsEnLu;
        const gphUnit = isPub ? f.ashraeGphPublic : f.ashraeGphPrivate;
        const subGph = qty * gphUnit;

        totWsfu += subTot;
        cwWsfu += subCw;
        hwWsfu += subHw;
        totalLu += subLu;
        ashraeGrossGph += subGph;

        return { fixture: f, qty, wTot, wCw, wHw, subTot, subCw, subHw, subLu, subGph };
    });

    // Hunter's Curve Flows (GPM)
    const qTotHunterGpm = evalHunterCurveGpm(totWsfu, p.curve) * p.lowFlowFactor;
    const qCwHunterGpm  = evalHunterCurveGpm(cwWsfu, p.curve) * p.lowFlowFactor;
    const qHwHunterGpm  = evalHunterCurveGpm(hwWsfu, 'B') * p.lowFlowFactor; // HW always non-flushometer (Curve B)

    const contLps = p.ctMakeupLps + p.otherContLps;
    const contGpm = contLps / 0.06309;

    const qHunterTotLps = qTotHunterGpm * 0.06309 + contLps;
    const qHunterCwLps  = qCwHunterGpm * 0.06309 + contLps;
    const qHunterHwLps  = qHwHunterGpm * 0.06309;

    // International Comparisons
    const qBsEnPeakLps = evalBsEn806Lps(totalLu) * p.lowFlowFactor + contLps;
    const qBsEnPeakGpm = qBsEnPeakLps / 0.06309;
    const qUpcPeakGpm  = (evalHunterCurveGpm(totWsfu, p.curve) * (isPub && p.curve === 'A' ? 1.04 : 1.0)) * p.lowFlowFactor + contGpm;
    const qUpcPeakLps  = qUpcPeakGpm * 0.06309;

    let activePeakLps = qHunterTotLps;
    if (p.standard === 'BS_EN') activePeakLps = qBsEnPeakLps;
    else if (p.standard === 'UPC') activePeakLps = qUpcPeakLps;
    else if (p.standard === 'CONSERVATIVE') activePeakLps = Math.max(qHunterTotLps, qBsEnPeakLps, qUpcPeakLps);

    const activePeakGpm = activePeakLps / 0.06309;
    const coldPeakLps = p.standard === 'BS_EN' ? (qBsEnPeakLps * (cwWsfu / Math.max(1, totWsfu))) : qHunterCwLps;
    const coldPeakGpm = coldPeakLps / 0.06309;
    const hotPeakLps = qHunterHwLps;
    const hotPeakGpm = hotPeakLps / 0.06309;
    const hwrFlowLps = hwWsfu > 0 ? Math.max(0.08, hotPeakLps * 0.12) : 0;

    // Supply Pipe Sizing
    const pipeMain = sizeWaterPipeForFlow(activePeakLps, p.cwMaxVelMs);
    const pipeCold = sizeWaterPipeForFlow(coldPeakLps, p.cwMaxVelMs);
    const pipeHot  = sizeWaterPipeForFlow(hotPeakLps, p.hwMaxVelMs);
    const pipeHwr  = sizeWaterPipeForFlow(hwrFlowLps, p.hwrMaxVelMs);

    // Cold Water Daily & Storage Tank Sizing (EIT vs International)
    const dailyOccEitM3  = (p.occupants * p.eitDailyRateL) / 1000;
    const dailyOccIntlM3 = (p.occupants * p.intlDailyRateL) / 1000;
    const dailyContM3 = p.ctMakeupM3Day + p.otherContM3Day;

    const activeDailyM3 = (p.standard === 'IPC_ASPE' || p.standard === 'UPC' || p.standard === 'BS_EN')
        ? (dailyOccIntlM3 + dailyContM3)
        : (p.standard === 'CONSERVATIVE' ? Math.max(dailyOccEitM3, dailyOccIntlM3) + dailyContM3 : dailyOccEitM3 + dailyContM3);

    const reserveHrs = p.reserveDays * 24;
    const netStorageM3 = activeDailyM3 * p.reserveDays;
    const grossStorageM3 = netStorageM3 * (1 + p.tankMarginPct / 100);
    const groundTankM3 = grossStorageM3 * (p.groundSplitPct / 100);
    const roofTankM3 = grossStorageM3 - groundTankM3;

    const calcTankFootprint = (vol) => {
        if (vol <= 0.1) return { L: 0, W: 0, H: 0 };
        const area = vol / p.tankDepthM;
        const w = Math.ceil(Math.sqrt(area / 1.4) * 2) / 2;
        const l = Math.ceil((area / Math.max(0.5, w)) * 2) / 2;
        return { L: l, W: w, H: Number((p.tankDepthM + 0.3).toFixed(1)) };
    };
    const groundDim = calcTankFootprint(groundTankM3);
    const roofDim = calcTankFootprint(roofTankM3);

    // Transfer & Booster Pump Estimates
    const transferLps = roofTankM3 > 0 ? (roofTankM3 * 1000) / (3 * 3600) : (activeDailyM3 * 1000) / (4 * 3600);
    const transferHeadM = p.bldgHeightM + 10;
    const transferKw = Number((((transferLps * transferHeadM * 9.81) / 1000) / 0.65).toFixed(2));
    const boosterHeadM = p.groundSplitPct >= 95 ? (p.bldgHeightM + 22) : 22;
    const boosterKw = Number((((activePeakLps * boosterHeadM * 9.81) / 1000) / 0.68).toFixed(2));

    // Hot Water System (ASHRAE Ch.51 / ASPE)
    const hwProbMaxGph = ashraeGrossGph * p.hwDemandFactor;
    const hwProbMaxLph = hwProbMaxGph * 3.78541;
    const hwRawStorageL = hwWsfu > 0 ? (hwProbMaxLph * p.hwStorageFactor) / p.hwUsableFrac : 0;
    const hwStorageTankL = hwWsfu > 0 ? Math.max(100, Math.ceil(hwRawStorageL / 50) * 50) : 0;
    const deltaTHw = Math.max(5, p.hotStorageTempC - p.coldTempC);
    const hwElectricKw = hwWsfu > 0 ? (hwProbMaxLph * 4.186 * deltaTHw) / (3600 * p.hwHeaterEff) : 0;
    const hwHeatPumpElecKw = hwWsfu > 0 ? (hwElectricKw * p.hwHeaterEff) / p.hwHeatPumpCop : 0;
    const hwBtuh = hwElectricKw * 3412.14;
    const hwMixRatioPct = ((p.hotDeliveryTempC - p.coldTempC) / deltaTHw) * 100;

    // Standard Conflict Comparison Table
    const eitTankM3 = (dailyOccEitM3 + dailyContM3) * p.reserveDays * (1 + p.tankMarginPct / 100);
    const intlTankM3 = (dailyOccIntlM3 + dailyContM3) * p.reserveDays * (1 + p.tankMarginPct / 100);
    const conflicts = [
        {
            key: 'peak',
            topic: 'Peak Simultaneous Demand',
            eitVal: `Hunter ${p.curve}: ${qHunterTotLps.toFixed(2)} L/s (${(qHunterTotLps / 0.06309).toFixed(1)} GPM)`,
            ipcVal: `IPC E103.3 / ASPE: ${qHunterTotLps.toFixed(2)} L/s | UPC: ${qUpcPeakLps.toFixed(2)} L/s`,
            bsenVal: `BS EN 806-3 (${totalLu.toFixed(0)} LU): ${qBsEnPeakLps.toFixed(2)} L/s`,
            isConflict: Math.abs(qHunterTotLps - qBsEnPeakLps) > 0.4,
            note: 'IPC/EIT Hunter curves weight flush valves heavily vs. BS EN 806-3 Loading Units square-root probability.'
        },
        {
            key: 'daily',
            topic: 'Daily Consumption & Cold Tank',
            eitVal: `${p.eitDailyRateL} L/unit/d -> Tank ${eitTankM3.toFixed(1)} m³`,
            ipcVal: `${p.intlDailyRateL} L/unit/d (ASPE) -> Tank ${intlTankM3.toFixed(1)} m³`,
            bsenVal: `Municipal Direct or 0.5–1.0 day local reserve`,
            isConflict: Math.abs(eitTankM3 - intlTankM3) > 1.0,
            note: 'EIT Thailand often specifies 1.0–2.0 day reserve split 70% Ground + 30% Roof due to supply continuity.'
        },
        {
            key: 'hw_vel',
            topic: 'Hot Water Temp & Velocity',
            eitVal: `60°C Storage • CW≤${p.cwMaxVelMs} / HW≤${p.hwMaxVelMs} m/s`,
            ipcVal: `60°C Storage (Legionella) • HWR ≤ 0.9 m/s`,
            bsenVal: `60°C Calorifier / 55°C Return Loop`,
            isConflict: false,
            note: 'ASHRAE Ch. 51 & BS EN align on ≥60°C storage to prevent Legionella & ≤0.9–1.5 m/s HW velocity to prevent erosion.'
        }
    ];

    return {
        project: p,
        fixtureRows,
        wsfu: { totWsfu, cwWsfu, hwWsfu, totalLu, ashraeGrossGph },
        flow: {
            activePeakGpm, activePeakLps,
            coldPeakGpm, coldPeakLps,
            hotPeakGpm, hotPeakLps,
            hwrFlowLps,
            qHunterTotLps, qTotHunterGpm, qCwHunterGpm, qHwHunterGpm,
            qBsEnPeakLps, qBsEnPeakGpm,
            qUpcPeakLps, qUpcPeakGpm,
            contLps, contGpm
        },
        pipes: { pipeMain, pipeCold, pipeHot, pipeHwr },
        tank: {
            dailyOccEitM3, dailyOccIntlM3, dailyContM3, activeDailyM3,
            reserveHrs, netStorageM3, grossStorageM3, groundTankM3, roofTankM3,
            groundDim, roofDim, eitTankM3, intlTankM3,
            transferLps, transferHeadM, transferKw,
            boosterHeadM, boosterKw
        },
        hotWater: {
            hwProbMaxGph, hwProbMaxLph, hwStorageTankL, deltaTHw,
            hwElectricKw, hwHeatPumpElecKw, hwBtuh, hwMixRatioPct
        },
        conflicts
    };
}

// Legacy + New UI Actions for #waterDemandPage
function populateWSFUTable() {
    const body = document.getElementById('wsfu_table_body');
    if (!body) return;
    const p = window.waterDemandProject || createDefaultWaterDemandProject('office');
    const isPub = p.occupancyClass === 'public';

    body.innerHTML = WATER_FIXTURES_CATALOG.map(f => {
        const wTot = isPub ? f.publicTot : f.privateTot;
        const wCw = isPub ? f.publicCw : f.privateCw;
        const wHw = isPub ? f.publicHw : f.privateHw;
        const qty = p.fixtures[f.id] || 0;
        const sub = qty * wTot;
        return `
        <tr class="border-b border-slate-100 dark:border-slate-700/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
            <td class="py-2 pr-2 font-medium text-xs">${f.name}${f.hasHot ? ' <span class="px-1 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[9px] font-bold">CW/HW</span>' : ' <span class="px-1 py-0.5 rounded bg-sky-500/10 text-sky-500 text-[9px] font-bold">CW</span>'}</td>
            <td class="py-2 text-center font-mono text-[11px] text-slate-500">${wTot} <span class="text-[10px] text-slate-400">(${wCw}/${wHw})</span></td>
            <td class="py-2 text-center">
                <input type="number" id="qty_${f.id}" value="${qty}" min="0" max="2000"
                    class="w-16 p-1 text-center text-xs font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                    oninput="updateWaterFixtureQty('${f.id}', this.value)">
            </td>
            <td class="py-2 text-right font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400" id="sub_${f.id}">${sub.toFixed(1)}</td>
        </tr>`;
    }).join('');
}

function setWaterDemandStep(step) {
    window.waterDemandProject.activeStep = Math.max(1, Math.min(5, Number(step) || 1));
    saveWaterDemandProject();
    renderWaterDemandDesigner();
    const page = document.getElementById('waterDemandPage');
    if (page && !page.classList.contains('hidden') && window.waterDemandProject.activeStep === 3) {
        requestAnimationFrame(() => {
            const res = window._lastWaterDemandSolution;
            if (res && typeof drawWsfuChart === 'function') {
                drawWsfuChart(res.wsfu.totWsfu, res.flow.activePeakGpm, res.project.curve, {
                    cwWsfu: res.wsfu.cwWsfu,
                    cwGpm: res.flow.coldPeakGpm,
                    hwWsfu: res.wsfu.hwWsfu,
                    hwGpm: res.flow.hotPeakGpm
                });
            }
        });
    }
}

function applyWsfuPreset(preset) {
    if (preset === 'clear') {
        WATER_FIXTURES_CATALOG.forEach(f => { window.waterDemandProject.fixtures[f.id] = 0; });
        saveWaterDemandProject();
        populateWSFUTable();
        renderWaterDemandDesigner();
        return;
    }
    const tpl = WATER_BUILDING_PRESETS[preset];
    if (!tpl) return;
    const prevStep = window.waterDemandProject ? window.waterDemandProject.activeStep : 1;
    const prevStd = window.waterDemandProject ? window.waterDemandProject.standard : 'EIT';
    const next = createDefaultWaterDemandProject(preset);
    next.activeStep = prevStep;
    next.standard = prevStd;
    window.waterDemandProject = next;
    saveWaterDemandProject();
    populateWSFUTable();
    renderWaterDemandDesigner();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Loaded ${tpl.label} profile`, 'success');
}

function setWaterStandard(std) {
    window.waterDemandProject.standard = ['EIT', 'IPC_ASPE', 'UPC', 'BS_EN', 'CONSERVATIVE'].includes(std) ? std : 'EIT';
    saveWaterDemandProject();
    renderWaterDemandDesigner();
}

function setWaterOccupancyClass(cls) {
    window.waterDemandProject.occupancyClass = cls === 'private' ? 'private' : 'public';
    saveWaterDemandProject();
    populateWSFUTable();
    renderWaterDemandDesigner();
}

function updateWaterFixtureQty(id, val) {
    window.waterDemandProject.fixtures[id] = Math.max(0, Math.min(2000, Math.round(parseFloat(val) || 0)));
    saveWaterDemandProject();
    renderWaterDemandDesigner(false);
}

function updateWaterProjectField(field, value) {
    const p = window.waterDemandProject;
    if (!p) return;
    const numFields = ['lowFlowFactor', 'occupants', 'eitDailyRateL', 'intlDailyRateL', 'reserveDays', 'groundSplitPct', 'tankMarginPct', 'tankDepthM', 'bldgHeightM', 'ctMakeupM3Day', 'ctMakeupLps', 'otherContLps', 'otherContM3Day', 'coldTempC', 'hotStorageTempC', 'hotDeliveryTempC', 'hwDemandFactor', 'hwStorageFactor', 'hwHeatPumpCop', 'cwMaxVelMs', 'hwMaxVelMs', 'hwrMaxVelMs'];
    if (numFields.includes(field)) {
        p[field] = parseFloat(value);
    } else {
        p[field] = value;
    }
    if (field === 'ctMakeupM3Day') {
        p.ctMakeupLps = Number((((p.ctMakeupM3Day || 0) * 1000) / 86400).toFixed(2));
    } else if (field === 'otherContLps') {
        p.otherContM3Day = Number(((p.otherContLps || 0) * 86.4).toFixed(1));
    }
    window.waterDemandProject = normalizeWaterDemandProject(p);
    saveWaterDemandProject();
    renderWaterDemandDesigner();
}

function pullCtMakeupToWaterDemand() {
    if (!window.MagicStore) return;
    const m3Day = Number(window.MagicStore.get('ctMakeupM3Day')) || 0;
    const m3Hr = Number(window.MagicStore.get('ctMakeupM3Hr')) || (m3Day / 24);
    window.waterDemandProject.ctMakeupM3Day = Number(m3Day.toFixed(1));
    window.waterDemandProject.ctMakeupLps = Number(((m3Hr * 1000) / 3600).toFixed(2));
    saveWaterDemandProject();
    renderWaterDemandDesigner();
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast(`Pulled Cooling Tower Make-up: ${m3Day.toFixed(1)} m³/d (${window.waterDemandProject.ctMakeupLps.toFixed(2)} L/s)`, 'success');
    }
}

function renderWaterDemandDesigner(syncInputs = true) {
    const p = window.waterDemandProject;
    if (!p) return;

    // Sync legacy DOM fields if edited externally (e.g. wsfu_curve / wsfu_tank_hrs)
    const curveEl = document.getElementById('wsfu_curve');
    const hrsEl = document.getElementById('wsfu_tank_hrs');
    if (syncInputs) {
        if (curveEl && document.activeElement !== curveEl) curveEl.value = p.curve;
        if (hrsEl && document.activeElement !== hrsEl) hrsEl.value = Math.round(p.reserveDays * 24);
    }

    const res = solveWaterDemandProject(p);
    window._lastWaterDemandSolution = res;
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

    // Update fixture row sub-totals without rebuilding inputs while typing
    res.fixtureRows.forEach(r => {
        const subEl = document.getElementById(`sub_${r.fixture.id}`);
        if (subEl) subEl.innerText = r.subTot.toFixed(1);
    });

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };

    setTxt('wsfu_total', res.wsfu.totWsfu.toFixed(1));
    setTxt('wd_cw_hw_wsfu_tot', `CW: ${res.wsfu.cwWsfu.toFixed(1)} | HW: ${res.wsfu.hwWsfu.toFixed(1)} | BS EN: ${res.wsfu.totalLu.toFixed(0)} LU`);

    // Stepper & Panels
    for (let s = 1; s <= 5; s++) {
        const btn = document.getElementById(`wd_step_btn_${s}`);
        const panel = document.getElementById(`wd_step_${s}`);
        const active = p.activeStep === s;
        if (panel) panel.classList.toggle('hidden', !active);
        if (btn) {
            btn.className = active
                ? 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-cyan-600 text-white shadow-xs transition cursor-pointer whitespace-nowrap'
                : 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap';
        }
    }

    // Top 5-KPI Strip (preserving legacy IDs)
    setTxt('wsfu_res_gpm', `${res.flow.activePeakGpm.toFixed(1)} GPM`);
    setTxt('wsfu_res_lps', `${res.flow.activePeakLps.toFixed(2)} L/s (${(res.flow.activePeakLps * 3.6).toFixed(1)} m³/h)`);
    setTxt('wd_kpi_cw_hw', `${res.flow.coldPeakLps.toFixed(2)} | ${res.flow.hotPeakLps.toFixed(2)} L/s`);
    setTxt('wd_kpi_cw_hw_sub', `CW ${res.flow.coldPeakGpm.toFixed(1)} GPM • HW ${res.flow.hotPeakGpm.toFixed(1)} GPM`);
    setTxt('wsfu_res_tank_m3', `${res.tank.grossStorageM3.toFixed(1)} m³`);
    setTxt('wsfu_res_tank_gal', `${Math.round(res.tank.grossStorageM3 * 264.17).toLocaleString()} US Gal (${p.reserveDays.toFixed(1)}d)`);
    setTxt('wd_kpi_hw_sys', res.hotWater.hwStorageTankL > 0 ? `${res.hotWater.hwStorageTankL.toLocaleString()} L` : 'No HW');
    setTxt('wd_kpi_hw_sys_sub', res.hotWater.hwStorageTankL > 0 ? `Heater: ${res.hotWater.hwElectricKw.toFixed(1)} kW (HP ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW)` : 'Add CW/HW fixtures');
    setTxt('wsfu_res_pipe', res.wsfu.totWsfu > 0 || res.flow.contLps > 0 ? `DN${res.pipes.pipeMain.dn}` : '-- mm');
    setTxt('wsfu_res_vel', res.wsfu.totWsfu > 0 ? `V = ${res.pipes.pipeMain.velMs.toFixed(2)} m/s (${res.pipes.pipeMain.inch})` : 'Target <= 2.0 m/s');

    // Step 1 Inputs
    document.querySelectorAll('.wd-preset-card').forEach(btn => {
        const isSel = btn.dataset.preset === p.presetId;
        btn.classList.toggle('border-cyan-500', isSel);
        btn.classList.toggle('bg-cyan-500/5', isSel);
    });
    document.querySelectorAll('.wd-std-btn').forEach(btn => {
        const active = btn.dataset.std === p.standard;
        btn.className = `wd-std-btn px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${active ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
    });
    const pubBtn = document.getElementById('wd_occ_pub');
    const prvBtn = document.getElementById('wd_occ_prv');
    if (pubBtn && prvBtn) {
        pubBtn.className = `px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${p.occupancyClass === 'public' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`;
        prvBtn.className = `px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${p.occupancyClass === 'private' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`;
    }

    setVal('wd_title', p.projectTitle);
    setVal('wd_occupants', p.occupants);
    setVal('wd_eit_rate', p.eitDailyRateL);
    setVal('wd_intl_rate', p.intlDailyRateL);
    setVal('wd_lowflow', String(p.lowFlowFactor));
    setVal('wd_bldg_h', p.bldgHeightM);
    setVal('wd_ct_m3d', p.ctMakeupM3Day);
    setVal('wd_other_lps', p.otherContLps);

    // Step 3: CW / HW / HWR Pipe Table
    setVal('wd_cw_vmax', p.cwMaxVelMs);
    setVal('wd_hw_vmax', p.hwMaxVelMs);
    setVal('wd_hwr_vmax', p.hwrMaxVelMs);
    const pipeBody = document.getElementById('wd_pipe_table_body');
    if (pipeBody) {
        const pipeRows = [
            ['1. Total Building Main (CW + HW)', res.flow.activePeakGpm, res.pipes.pipeMain, p.cwMaxVelMs],
            ['2. Cold Water Riser / Main (CW)', res.flow.coldPeakGpm, res.pipes.pipeCold, p.cwMaxVelMs],
            ['3. Hot Water Supply Main (HW 60°C)', res.flow.hotPeakGpm, res.pipes.pipeHot, p.hwMaxVelMs],
            ['4. Hot Water Return Loop (HWR 55°C)', res.flow.hwrFlowLps / 0.06309, res.pipes.pipeHwr, p.hwrMaxVelMs]
        ];
        pipeBody.innerHTML = pipeRows.map(([lbl, gpm, pipe, vLim]) => `
            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                <td class="py-2 pr-2 font-semibold">${lbl}</td>
                <td class="py-2 px-2 font-mono text-right">${pipe.flowLps.toFixed(2)} L/s (${gpm.toFixed(1)} GPM)</td>
                <td class="py-2 px-2 font-mono text-center font-bold text-cyan-600 dark:text-cyan-400">DN${pipe.dn} (${pipe.inch})</td>
                <td class="py-2 pl-2 font-mono text-right ${pipe.velMs > vLim ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400'}">${pipe.velMs.toFixed(2)} m/s (&le;${vLim})</td>
            </tr>
        `).join('');
    }

    // Step 4: Standard Conflict Comparison, Cold Tanks & Hot Water System
    setVal('wd_ground_split', p.groundSplitPct);
    setVal('wd_tank_margin', p.tankMarginPct);
    setVal('wd_tank_depth', p.tankDepthM);
    setVal('wd_cold_temp', p.coldTempC);
    setVal('wd_hot_temp', p.hotStorageTempC);
    setVal('wd_deliv_temp', p.hotDeliveryTempC);
    setVal('wd_hw_df', p.hwDemandFactor);
    setVal('wd_hw_sf', p.hwStorageFactor);
    setVal('wd_hp_cop', p.hwHeatPumpCop);

    setTxt('wd_daily_tot_out', `${res.tank.activeDailyM3.toFixed(1)} m³/day (${Math.round(res.tank.activeDailyM3 * 1000).toLocaleString()} L/d)`);
    setTxt('wd_ground_tank_out', `Ground (${p.groundSplitPct}%): ${res.tank.groundTankM3.toFixed(1)} m³ (${res.tank.groundDim.L}×${res.tank.groundDim.W}×${res.tank.groundDim.H} m)`);
    setTxt('wd_roof_tank_out', `Roof (${100 - p.groundSplitPct}%): ${res.tank.roofTankM3.toFixed(1)} m³ (${res.tank.roofDim.L}×${res.tank.roofDim.W}×${res.tank.roofDim.H} m)`);
    setTxt('wd_pumps_out', `Transfer: ${res.tank.transferLps.toFixed(2)} L/s (${res.tank.transferKw} kW) | Booster: ${res.flow.activePeakLps.toFixed(2)} L/s @ ${res.tank.boosterHeadM} m (${res.tank.boosterKw} kW)`);

    setTxt('wd_hw_peak_lph', `${Math.round(res.hotWater.hwProbMaxLph).toLocaleString()} L/h (${res.hotWater.hwProbMaxGph.toFixed(0)} GPH)`);
    setTxt('wd_hw_tank_l', `${res.hotWater.hwStorageTankL.toLocaleString()} L (${(res.hotWater.hwStorageTankL / 1000).toFixed(2)} m³) @ ${p.hotStorageTempC}°C`);
    setTxt('wd_hw_heater_kw', `Electric: ${res.hotWater.hwElectricKw.toFixed(1)} kW (${Math.round(res.hotWater.hwBtuh).toLocaleString()} BTU/h) | Heat Pump (COP ${p.hwHeatPumpCop}): ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW`);

    const conflictBox = document.getElementById('wd_conflict_box');
    if (conflictBox) {
        const hasDiff = res.conflicts.some(c => c.isConflict);
        conflictBox.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                    <div class="text-xs font-extrabold uppercase tracking-wider ${hasDiff ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}">
                        ${hasDiff ? 'EIT Thailand vs. IPC / UPC / ASPE / BS EN 806-3 Comparison' : 'All Standards Aligned'}
                    </div>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400">Both EIT Thailand and International standards are shown side-by-side so you can choose your basis in 1 click.</p>
                </div>
                <div class="flex flex-wrap gap-1.5 text-[11px]">
                    <button type="button" onclick="setWaterStandard('EIT')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'EIT' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply EIT</button>
                    <button type="button" onclick="setWaterStandard('IPC_ASPE')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'IPC_ASPE' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply IPC / ASPE</button>
                    <button type="button" onclick="setWaterStandard('BS_EN')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'BS_EN' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply BS EN 806-3</button>
                    <button type="button" onclick="setWaterStandard('CONSERVATIVE')" class="px-2.5 py-1 rounded-lg font-bold border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 cursor-pointer">Conservative Max</button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-xs border-collapse">
                    <thead>
                        <tr class="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase text-slate-500">
                            <th class="py-1.5 pr-2 text-left">Criterion</th>
                            <th class="py-1.5 px-2 text-left">EIT Thailand</th>
                            <th class="py-1.5 px-2 text-left">IPC / UPC / ASPE</th>
                            <th class="py-1.5 px-2 text-left">BS EN 806-3</th>
                            <th class="py-1.5 pl-2 text-left">Status &amp; Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.conflicts.map(c => `
                            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                                <td class="py-2 pr-2 font-bold whitespace-nowrap">${esc(c.topic)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.eitVal)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.ipcVal)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.bsenVal)}</td>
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

    // Step 5: Report Summary
    const repFixBody = document.getElementById('wd_report_fixtures_body');
    if (repFixBody) {
        const activeRows = res.fixtureRows.filter(r => r.qty > 0);
        repFixBody.innerHTML = activeRows.length ? activeRows.map(r => `
            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                <td class="py-1.5 pr-2 font-bold">${esc(r.fixture.name)}</td>
                <td class="py-1.5 px-2 text-center font-mono">${r.qty}</td>
                <td class="py-1.5 px-2 text-right font-mono">${r.subCw.toFixed(1)}</td>
                <td class="py-1.5 px-2 text-right font-mono">${r.subHw.toFixed(1)}</td>
                <td class="py-1.5 px-2 text-right font-mono font-bold">${r.subTot.toFixed(1)}</td>
                <td class="py-1.5 pl-2 text-right font-mono">${r.subGph.toFixed(0)} GPH</td>
            </tr>
        `).join('') : '<tr><td colspan="6" class="py-3 text-center text-slate-400">No fixtures entered.</td></tr>';
    }
    setTxt('wd_rep_cold_summary', `Daily: ${res.tank.activeDailyM3.toFixed(1)} m³/d • Gross Tank (${p.reserveDays}d): ${res.tank.grossStorageM3.toFixed(1)} m³ (Ground ${res.tank.groundTankM3.toFixed(1)} m³ + Roof ${res.tank.roofTankM3.toFixed(1)} m³) • CW Pipe DN${res.pipes.pipeCold.dn}`);
    setTxt('wd_rep_hot_summary', `Peak HW: ${Math.round(res.hotWater.hwProbMaxLph)} L/h • Tank: ${res.hotWater.hwStorageTankL} L @ ${p.hotStorageTempC}°C • Heater: ${res.hotWater.hwElectricKw.toFixed(1)} kW (HP ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW) • HW DN${res.pipes.pipeHot.dn} / HWR DN${res.pipes.pipeHwr.dn}`);
    setTxt('wd_rep_std_summary', `EIT ${res.tank.eitTankM3.toFixed(1)} m³ vs ASPE ${res.tank.intlTankM3.toFixed(1)} m³ • Hunter ${res.flow.qHunterTotLps.toFixed(2)} L/s vs BS EN ${res.flow.qBsEnPeakLps.toFixed(2)} L/s`);

    // Hunter Chart & SSOT Publish
    if (typeof drawWsfuChart === 'function') {
        drawWsfuChart(res.wsfu.totWsfu, res.flow.activePeakGpm, p.curve, {
            cwWsfu: res.wsfu.cwWsfu,
            cwGpm: res.flow.coldPeakGpm,
            hwWsfu: res.wsfu.hwWsfu,
            hwGpm: res.flow.hotPeakGpm
        });
    }
    if (window.MagicStore) {
        window.MagicStore.publish({
            waterTotalWsfu: Number(res.wsfu.totWsfu.toFixed(1)),
            waterPeakGpm: Number(res.flow.activePeakGpm.toFixed(1)),
            waterTankM3: Number(res.tank.grossStorageM3.toFixed(1)),
            waterColdPeakGpm: Number(res.flow.coldPeakGpm.toFixed(1)),
            waterHotPeakGpm: Number(res.flow.hotPeakGpm.toFixed(1)),
            waterHotTankL: res.hotWater.hwStorageTankL,
            waterHeaterKw: Number(res.hotWater.hwElectricKw.toFixed(1)),
            waterDailyM3: Number(res.tank.activeDailyM3.toFixed(1))
        }, 'waterDemandPage');
    }
}

function calcWater(fromLegacyControl = false) {
    if (fromLegacyControl && window.waterDemandProject) {
        const cEl = document.getElementById('wsfu_curve');
        const hEl = document.getElementById('wsfu_tank_hrs');
        if (cEl) window.waterDemandProject.curve = cEl.value === 'B' ? 'B' : 'A';
        if (hEl && parseFloat(hEl.value) > 0) window.waterDemandProject.reserveDays = Number((parseFloat(hEl.value) / 24).toFixed(2));
        saveWaterDemandProject();
        renderWaterDemandDesigner(false);
        return;
    }
    renderWaterDemandDesigner(true);
}

function pushWaterSystemToEquipment() {
    if (!window.MagicEquipment || typeof window.MagicEquipment.add !== 'function') return;
    const res = window._lastWaterDemandSolution || solveWaterDemandProject();
    const p = res.project;
    const items = [
        {
            tag: 'BP-01',
            description: `Domestic Water Booster Pump Set (${p.projectTitle})`,
            discipline: 'plumbing',
            type: 'Booster Pump',
            loadType: 'PlumbingPump',
            demandFactor: 0.8,
            floor: p.groundSplitPct >= 95 ? 'Pump Room' : 'Roof',
            zone: p.projectTitle,
            qty: 2,
            capacity: Number(res.flow.activePeakLps.toFixed(2)),
            capUnit: 'L/s',
            powerKw: res.tank.boosterKw,
            voltage: 400,
            phase: 3,
            waterFlowLps: Number(res.flow.activePeakLps.toFixed(2)),
            headKpa: Math.round(res.tank.boosterHeadM * 9.81),
            notes: '1 Duty + 1 Standby (VFD)'
        },
        {
            tag: 'TP-01',
            description: 'Domestic Water Transfer Pump Set',
            discipline: 'plumbing',
            type: 'Transfer Pump',
            loadType: 'PlumbingPump',
            demandFactor: 0.8,
            floor: 'Ground Pump Room',
            zone: p.projectTitle,
            qty: 2,
            capacity: Number(res.tank.transferLps.toFixed(2)),
            capUnit: 'L/s',
            powerKw: res.tank.transferKw,
            voltage: 400,
            phase: 3,
            waterFlowLps: Number(res.tank.transferLps.toFixed(2)),
            headKpa: Math.round(res.tank.transferHeadM * 9.81),
            notes: '1 Duty + 1 Standby'
        },
        {
            tag: 'WT-01',
            description: 'Domestic Cold Water Reserve Tank',
            discipline: 'plumbing',
            type: 'Water Tank',
            loadType: 'Other',
            demandFactor: 0.0,
            floor: 'Ground + Roof',
            zone: p.projectTitle,
            qty: 1,
            capacity: Number(res.tank.grossStorageM3.toFixed(1)),
            capUnit: 'm³',
            notes: `${p.reserveDays}d reserve • Ground ${res.tank.groundTankM3.toFixed(1)} m³ + Roof ${res.tank.roofTankM3.toFixed(1)} m³`
        },
        {
            tag: 'WH-01',
            description: `Central Hot Water Calorifier / Heater (${p.hotStorageTempC}°C)`,
            discipline: 'plumbing',
            type: 'Water Heater',
            loadType: 'WaterHeater',
            demandFactor: 0.8,
            floor: 'Plant Room',
            zone: p.projectTitle,
            qty: 1,
            capacity: res.hotWater.hwStorageTankL,
            capUnit: 'L',
            powerKw: Number(res.hotWater.hwElectricKw.toFixed(1)),
            voltage: 400,
            phase: 3,
            notes: `HP COP ${p.hwHeatPumpCop}: ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW`
        }
    ];
    items.forEach(i => window.MagicEquipment.add(i));
    if (window.MagicSecurity) window.MagicSecurity.showToast('Pushed Booster/Transfer Pumps, Tank & Water Heater to Equipment Schedule', 'success');
}

function buildWaterDemandExportSheetsData(resInput) {
    const res = resInput || window._lastWaterDemandSolution || solveWaterDemandProject();
    const safe = window.sanitizeSpreadsheetCell || (v => v);
    const p = res.project;
    const summaryRows = [
        ['M.A.G.I.C. DOMESTIC COLD & HOT WATER DEMAND & TANK DESIGN REPORT'],
        ['Project Title', safe(p.projectTitle), 'Standard Basis', safe(p.standard)],
        ['Occupancy Class', safe(p.occupancyClass), 'Flush System Curve', safe(`Curve ${p.curve}`)],
        ['Occupants / Units', `${p.occupants} ${p.unitLabel}`, 'Reserve Days', p.reserveDays],
        ['Total WSFU', Number(res.wsfu.totWsfu.toFixed(1)), 'Cold / Hot WSFU', safe(`${res.wsfu.cwWsfu.toFixed(1)} CW / ${res.wsfu.hwWsfu.toFixed(1)} HW`)],
        ['Total Peak Flow', safe(`${res.flow.activePeakGpm.toFixed(1)} GPM (${res.flow.activePeakLps.toFixed(2)} L/s)`), 'CW / HW Peak', safe(`${res.flow.coldPeakLps.toFixed(2)} CW / ${res.flow.hotPeakLps.toFixed(2)} HW L/s`)],
        ['Main CW / HW / HWR Pipe', safe(`DN${res.pipes.pipeCold.dn} / DN${res.pipes.pipeHot.dn} / DN${res.pipes.pipeHwr.dn}`), 'Daily Water Demand', `${res.tank.activeDailyM3.toFixed(1)} m³/day`],
        ['Gross Cold Tank (m³)', Number(res.tank.grossStorageM3.toFixed(1)), 'Ground / Roof Split', safe(`${res.tank.groundTankM3.toFixed(1)} m³ / ${res.tank.roofTankM3.toFixed(1)} m³`)],
        ['Hot Water Storage (L)', res.hotWater.hwStorageTankL, 'Electric / HP kW', safe(`${res.hotWater.hwElectricKw.toFixed(1)} kW Elec / ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW HP`)]
    ];
    const fixtureRows = [
        ['COLD & HOT WATER FIXTURE SCHEDULE (IPC / EIT / ASPE / BS EN 806-3)'],
        ['Fixture', 'Category', 'Qty', 'Unit CW', 'Unit HW', 'Unit Total', 'Sub CW WSFU', 'Sub HW WSFU', 'Sub Total WSFU', 'BS EN LU', 'ASHRAE GPH'],
        ...res.fixtureRows.map(r => [
            safe(r.fixture.name), safe(r.fixture.category), r.qty,
            r.wCw, r.wHw, r.wTot, Number(r.subCw.toFixed(1)), Number(r.subHw.toFixed(1)), Number(r.subTot.toFixed(1)),
            Number(r.subLu.toFixed(1)), Number(r.subGph.toFixed(1))
        ]),
        ['TOTAL', '', '', '', '', '', Number(res.wsfu.cwWsfu.toFixed(1)), Number(res.wsfu.hwWsfu.toFixed(1)), Number(res.wsfu.totWsfu.toFixed(1)), Number(res.wsfu.totalLu.toFixed(1)), Number(res.wsfu.ashraeGrossGph.toFixed(1))]
    ];
    const stdRows = [
        ['STANDARDS COMPARISON (EIT THAILAND vs IPC / UPC / ASPE / BS EN 806-3)'],
        ['Criterion', 'EIT Thailand', 'IPC / UPC / ASPE', 'BS EN 806-3', 'Status', 'Note'],
        ...res.conflicts.map(c => [safe(c.topic), safe(c.eitVal), safe(c.ipcVal), safe(c.bsenVal), safe(c.isConflict ? 'DIFFERENCE' : 'MATCH'), safe(c.note)])
    ];
    return { summaryRows, fixtureRows, stdRows };
}

function exportWaterDemandExcel() {
    if (typeof XLSX === 'undefined') {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Excel library is still loading; please retry.', 'warning');
        return;
    }
    const res = window._lastWaterDemandSolution || solveWaterDemandProject();
    const { summaryRows, fixtureRows, stdRows } = buildWaterDemandExportSheetsData(res);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), '01_Executive_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(fixtureRows), '02_Fixture_WSFU_Schedule');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(stdRows), '03_Tanks_HotWater_Standards');
    const safeCode = (res.project.projectTitle || 'WaterDemand').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, `MAGIC_WaterDemand_${safeCode}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported 3-sheet Water Demand Workbook (.xlsx)', 'success');
}

function buildWaterDemandReportExtraHtml() {
    const res = window._lastWaterDemandSolution || solveWaterDemandProject();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const active = res.fixtureRows.filter(r => r.qty > 0);
    return `
        <div class="mt-6 space-y-5">
            <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-300 pb-1 mb-2">Cold &amp; Hot Water Fixture Schedule (${esc(res.project.projectTitle)})</h3>
                <table class="w-full text-[11px] border-collapse">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 border-b border-slate-300">
                            <th class="p-1.5 text-left">Fixture</th>
                            <th class="p-1.5 text-center">Qty</th>
                            <th class="p-1.5 text-right">CW WSFU</th>
                            <th class="p-1.5 text-right">HW WSFU</th>
                            <th class="p-1.5 text-right">Total WSFU</th>
                            <th class="p-1.5 text-right">ASHRAE HW</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${active.map(r => `
                            <tr class="border-b border-slate-200">
                                <td class="p-1.5 font-bold">${esc(r.fixture.name)}</td>
                                <td class="p-1.5 text-center font-mono">${r.qty}</td>
                                <td class="p-1.5 text-right font-mono">${r.subCw.toFixed(1)}</td>
                                <td class="p-1.5 text-right font-mono">${r.subHw.toFixed(1)}</td>
                                <td class="p-1.5 text-right font-mono font-bold">${r.subTot.toFixed(1)}</td>
                                <td class="p-1.5 text-right font-mono">${r.subGph.toFixed(0)} GPH</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">Cold &amp; Hot Storage + Pipe Summary</div>
                    <div><strong>Total / CW / HW Peak:</strong> ${res.flow.activePeakLps.toFixed(2)} / ${res.flow.coldPeakLps.toFixed(2)} / ${res.flow.hotPeakLps.toFixed(2)} L/s</div>
                    <div><strong>Main / CW / HW / HWR Pipes:</strong> DN${res.pipes.pipeMain.dn} / DN${res.pipes.pipeCold.dn} / DN${res.pipes.pipeHot.dn} / DN${res.pipes.pipeHwr.dn}</div>
                    <div><strong>Cold Reserve Tank:</strong> ${res.tank.grossStorageM3.toFixed(1)} m&sup3; (Ground ${res.tank.groundTankM3.toFixed(1)} + Roof ${res.tank.roofTankM3.toFixed(1)} m&sup3;)</div>
                    <div><strong>Hot Water Heater &amp; Tank:</strong> ${res.hotWater.hwStorageTankL} L @ ${res.project.hotStorageTempC}&deg;C &bull; ${res.hotWater.hwElectricKw.toFixed(1)} kW (HP ${res.hotWater.hwHeatPumpElecKw.toFixed(1)} kW)</div>
                </div>
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">EIT vs. International Standard Comparison</div>
                    ${res.conflicts.map(c => `<div class="mb-1"><strong>${esc(c.topic)}:</strong> EIT ${esc(c.eitVal)} | IPC ${esc(c.ipcVal)} | BS EN ${esc(c.bsenVal)}</div>`).join('')}
                </div>
            </div>
        </div>
    `;
}

function printWaterDemandReport() {
    if (window.MagicIO && typeof window.MagicIO.exportSeparationReport === 'function') {
        window.MagicIO.exportSeparationReport('waterDemandPage', 'print');
    } else {
        window.print();
    }
}

function getWaterDemandProjectData() {
    return JSON.parse(JSON.stringify(window.waterDemandProject || createDefaultWaterDemandProject('office')));
}

function setWaterDemandProjectData(data) {
    window.waterDemandProject = normalizeWaterDemandProject(data);
    saveWaterDemandProject();
    if (document.getElementById('wsfu_table_body')) {
        populateWSFUTable();
        renderWaterDemandDesigner();
    }
}




function calcStorm() {
    const A = parseFloat(document.getElementById('storm_area').value) || 0;
    const I = parseFloat(document.getElementById('storm_intensity').value) || 0;
    const C = parseFloat(document.getElementById('storm_c').value) || 0.95;

    const q_m3h = (C * I * A) / 1000;
    const q_lps = q_m3h / 3.6;

    document.getElementById('storm_res_flow_lps').innerText = `${q_lps.toFixed(2)} L/s`;
    document.getElementById('storm_res_flow_m3h').innerText = `${q_m3h.toFixed(1)} m³/h`;

    let pipe = 100;
    if (q_lps > 12) pipe = 150;
    if (q_lps > 35) pipe = 200;
    if (q_lps > 70) pipe = 250;
    document.getElementById('storm_res_pipe').innerText = `${pipe} mm`;
    document.getElementById('storm_res_qty4').innerText = `${Math.ceil(q_lps / 6)} x 100mm Pipes`;

    // Update Intensity Display
    document.getElementById('storm_res_intensity').innerText = `${I.toFixed(0)} mm/hr`;
    const interval = document.getElementById('storm_interval').value;
    const provName = document.getElementById('storm_province').value;

    let intervalText = `${interval}-Yr Return Period`;
    if (!provName) intervalText = "Manual Override";
    document.getElementById('storm_res_interval').innerText = intervalText;
}

function applyPondProvince() {
    const provName = document.getElementById('pond_province')?.value;
    if (provName && typeof applyProvData === 'function') {
        applyProvData(provName, 'pond');
    } else {
        calcPond();
    }
}

function calcPond() {
    const A = parseFloat(document.getElementById('pond_area').value) || 0;
    const Cpre = parseFloat(document.getElementById('pond_c_pre').value) || 0.3;
    const Cpost = parseFloat(document.getElementById('pond_c_post').value) || 0.9;
    const dur = parseFloat(document.getElementById('pond_duration').value) || 60;
    const intensity = parseFloat(document.getElementById('pond_intensity').value) || 100;

    const deltaC = Math.max(0, Cpost - Cpre);
    const vol = deltaC * (intensity / 1000) * (dur / 60) * A;
    const qPreLps = (Cpre * intensity * A) / 3600;
    const qPostLps = (Cpost * intensity * A) / 3600;

    const volEl = document.getElementById('pond_res_vol');
    if (volEl) volEl.innerText = `${vol.toFixed(1)} m³`;

    const flowsEl = document.getElementById('pond_res_flows');
    if (flowsEl) flowsEl.innerText = `Pre-Dev: ${qPreLps.toFixed(1)} L/s → Post-Dev: ${qPostLps.toFixed(1)} L/s`;

    const depthBody = document.getElementById('pond_depth_body');
    if (depthBody) {
        const depths = [1.0, 1.5, 2.0, 2.5, 3.0];
        depthBody.innerHTML = depths.map(d => {
            const area = d > 0 ? vol / d : 0;
            const sideW = Math.sqrt(Math.max(0, area) / 1.5);
            const sideL = sideW * 1.5;
            return `
                <tr class="hover:bg-slate-100/70 dark:hover:bg-slate-800/50">
                    <td class="py-1.5 font-semibold">${d.toFixed(1)} m</td>
                    <td class="py-1.5 text-right">${area.toFixed(1)} m²</td>
                    <td class="py-1.5 text-right text-slate-500 dark:text-slate-400">${sideL.toFixed(1)} × ${sideW.toFixed(1)} m</td>
                </tr>
            `;
        }).join('');
    }
}



const _origCalcStorm = calcStorm;
calcStorm = function() {
    _origCalcStorm();
    if (window.MagicStore) {
        const lps = parseFloat(document.getElementById('storm_res_flow_lps')?.innerText) || 0;
        const pipe = parseFloat(document.getElementById('storm_res_pipe')?.innerText) || 100;
        window.MagicStore.publish({
            stormFlowLps: lps,
            stormPipeMm: pipe
        }, 'stormPage');
    }
};

const _origCalcPond = calcPond;
calcPond = function() {
    _origCalcPond();
    if (window.MagicStore) {
        const vol = parseFloat(document.getElementById('pond_res_vol')?.innerText) || 0;
        window.MagicStore.publish({ pondVolumeM3: vol }, 'pondPage');
    }
};

// ============================================================================
// Plumbing & Sanitary Module 17B: Open Channel & Roof Gutter Hydraulic Designer
// Standards: EIT Thailand, IPC Ch.11, UPC Ch.11, ASPE Vol.2, BS EN 12056-3
// ============================================================================

const OPEN_CHANNEL_STORAGE_KEY = 'magic_open_channel_project_v1';

const OPEN_CHANNEL_RETURN_MULT = {
    2: 0.85,
    5: 1.00,
    10: 1.15,
    25: 1.32,
    50: 1.45,
    100: 1.60
};

const OPEN_CHANNEL_MATERIALS = {
    upvc:            { label: 'uPVC / Smooth Plastic',       n: 0.009, vMax: 4.0 },
    stainless:       { label: 'Stainless Steel Sheet',       n: 0.010, vMax: 4.5 },
    galv_steel:      { label: 'Galvanized / Colorbond Steel',n: 0.011, vMax: 4.0 },
    concrete_smooth: { label: 'Precast / Smooth Concrete',   n: 0.013, vMax: 4.0 },
    concrete_trowel: { label: 'Troweled Concrete / Masonry', n: 0.015, vMax: 3.0 },
    earth_swale:     { label: 'Grass / Lined Earth Swale',   n: 0.025, vMax: 1.5 },
    custom:          { label: 'Custom Manning n',            n: 0.013, vMax: 3.5 }
};

const OPEN_CHANNEL_LEADER_TABLE = [
    { dn: 75,  inch: '3"', idMm: 78,  ipcBaseLps: 3.8,  label: 'DN75 (3")' },
    { dn: 100, inch: '4"', idMm: 102, ipcBaseLps: 8.2,  label: 'DN100 (4")' },
    { dn: 125, inch: '5"', idMm: 128, ipcBaseLps: 15.2, label: 'DN125 (5")' },
    { dn: 150, inch: '6"', idMm: 154, ipcBaseLps: 25.4, label: 'DN150 (6")' },
    { dn: 200, inch: '8"', idMm: 203, ipcBaseLps: 54.0, label: 'DN200 (8")' }
];

const OPEN_CHANNEL_QUICK_ZONES = {
    pitched_roof: { name: 'Pitched Metal Roof',    kind: 'pitched_roof', lengthM: 20, widthM: 12, pitchDeg: 10, wallHeightM: 0,   areaM2: 240, runoffC: 0.95 },
    flat_roof:    { name: 'Flat RC Roof Deck',     kind: 'flat_roof',    lengthM: 18, widthM: 10, pitchDeg: 0,  wallHeightM: 2.0, areaM2: 180, runoffC: 0.95 },
    paved_area:   { name: 'Concrete / Asphalt',    kind: 'site_area',    lengthM: 30, widthM: 15, pitchDeg: 0,  wallHeightM: 0,   areaM2: 450, runoffC: 0.90 },
    gravel_area:  { name: 'Compacted Gravel Yard', kind: 'site_area',    lengthM: 25, widthM: 12, pitchDeg: 0,  wallHeightM: 0,   areaM2: 300, runoffC: 0.60 },
    lawn_area:    { name: 'Lawn / Garden Area',    kind: 'site_area',    lengthM: 30, widthM: 15, pitchDeg: 0,  wallHeightM: 0,   areaM2: 450, runoffC: 0.30 }
};

const OPEN_CHANNEL_PRESETS = {
    factory_box: {
        label: 'Factory Box Gutter',
        desc: 'Sloped galvanized box gutter draining a 24 × 15 m pitched metal roof.',
        mode: 'roof_gutter',
        projectTitle: 'Factory / Warehouse Box Gutter',
        shape: 'rect',
        material: 'galv_steel',
        manningN: 0.011,
        slopePct: 0.5,
        lengthM: 24,
        widthMm: 300,
        depthMm: 200,
        sideSlopeZ: 1.0,
        maxFillPct: 75,
        minFreeboardMm: 25,
        outletDn: 125,
        zones: [
            { id: 'zn_1', name: 'Main Warehouse Slope', kind: 'pitched_roof', lengthM: 24, widthM: 15, pitchDeg: 10, wallHeightM: 0, areaM2: 360, runoffC: 0.95 }
        ]
    },
    commercial_eaves: {
        label: 'Flat Roof + Parapet (0% BS EN)',
        desc: 'Level concrete box gutter (S = 0%) per BS EN 12056-3 with flat deck + parapet wall.',
        mode: 'roof_gutter',
        projectTitle: 'Commercial Flat Roof & Parapet Gutter',
        shape: 'rect',
        material: 'concrete_smooth',
        manningN: 0.013,
        slopePct: 0.0,
        lengthM: 18,
        widthMm: 350,
        depthMm: 220,
        sideSlopeZ: 1.0,
        maxFillPct: 80,
        minFreeboardMm: 25,
        outletDn: 100,
        zones: [
            { id: 'zn_1', name: 'Flat RC Roof Slab', kind: 'flat_roof', lengthM: 18, widthM: 12, pitchDeg: 0, wallHeightM: 3.5, areaM2: 216, runoffC: 0.95 }
        ]
    },
    villa_halfround: {
        label: 'Half-Round Eaves Gutter',
        desc: 'Tropical residential uPVC semicircular gutter on a steep pitched tile roof.',
        mode: 'roof_gutter',
        projectTitle: 'Tropical Villa Half-Round Gutter',
        shape: 'half_round',
        material: 'upvc',
        manningN: 0.009,
        slopePct: 0.5,
        lengthM: 14,
        widthMm: 150,
        depthMm: 75,
        sideSlopeZ: 1.0,
        maxFillPct: 80,
        minFreeboardMm: 15,
        outletDn: 100,
        zones: [
            { id: 'zn_1', name: 'Pitched Tile Roof', kind: 'pitched_roof', lengthM: 14, widthM: 7.5, pitchDeg: 25, wallHeightM: 0, areaM2: 105, runoffC: 0.95 }
        ]
    },
    site_udrain: {
        label: 'Site Concrete U-Drain',
        desc: 'Rectangular concrete perimeter trench drain collecting apron, driveway, and roof.',
        mode: 'open_channel',
        projectTitle: 'Site Perimeter Rectangular U-Drain',
        shape: 'rect',
        material: 'concrete_smooth',
        manningN: 0.013,
        slopePct: 0.5,
        lengthM: 45,
        widthMm: 350,
        depthMm: 350,
        sideSlopeZ: 1.0,
        maxFillPct: 75,
        minFreeboardMm: 50,
        outletDn: 150,
        zones: [
            { id: 'zn_1', name: 'Concrete Service Driveway', kind: 'site_area', lengthM: 45, widthM: 20, pitchDeg: 0, wallHeightM: 0, areaM2: 900, runoffC: 0.90 },
            { id: 'zn_2', name: 'Adjacent Roof Downspouts',   kind: 'flat_roof', lengthM: 30, widthM: 15, pitchDeg: 0, wallHeightM: 0, areaM2: 450, runoffC: 0.95 },
            { id: 'zn_3', name: 'Perimeter Planting Strip',   kind: 'site_area', lengthM: 45, widthM: 6,  pitchDeg: 0, wallHeightM: 0, areaM2: 270, runoffC: 0.30 }
        ]
    },
    storm_trap: {
        label: 'Trapezoidal Storm Channel',
        desc: 'Open concrete/masonry stormwater canal for large paved and landscaped catchments.',
        mode: 'open_channel',
        projectTitle: 'Site Stormwater Trapezoidal Channel',
        shape: 'trapezoid',
        material: 'concrete_trowel',
        manningN: 0.015,
        slopePct: 0.3,
        lengthM: 80,
        widthMm: 500,
        depthMm: 600,
        sideSlopeZ: 1.0,
        maxFillPct: 75,
        minFreeboardMm: 100,
        outletDn: 200,
        zones: [
            { id: 'zn_1', name: 'Paved Parking & Roads', kind: 'site_area', lengthM: 80, widthM: 35, pitchDeg: 0, wallHeightM: 0, areaM2: 2800, runoffC: 0.90 },
            { id: 'zn_2', name: 'Landscape Greenbelt',   kind: 'site_area', lengthM: 80, widthM: 20, pitchDeg: 0, wallHeightM: 0, areaM2: 1600, runoffC: 0.35 }
        ]
    }
};

function createDefaultOpenChannelProject(presetId = 'factory_box') {
    const p = OPEN_CHANNEL_PRESETS[presetId] || OPEN_CHANNEL_PRESETS.factory_box;
    const zones = p.zones.map((z, i) => Object.assign({}, z, { id: z.id || `zn_${i + 1}` }));
    return {
        activeStep: 1,
        mode: p.mode,
        standard: 'EIT',
        presetId,
        projectTitle: p.projectTitle,
        province: 'Bangkok',
        returnPeriodYr: 10,
        intensityMmHr: Math.round(120 * OPEN_CHANNEL_RETURN_MULT[10]),
        manualIntensity: false,
        shape: p.shape,
        material: p.material,
        manningN: p.manningN,
        slopePct: p.slopePct,
        lengthM: p.lengthM,
        widthMm: p.widthMm,
        depthMm: p.shape === 'half_round' ? p.widthMm / 2 : p.depthMm,
        sideSlopeZ: p.sideSlopeZ || 1.0,
        maxFillPct: p.maxFillPct,
        minFreeboardMm: p.minFreeboardMm,
        outletDn: p.outletDn || 100,
        outletCount: 0,
        scupperHeightMm: 100,
        gratingOpenPct: 45,
        zones
    };
}

function normalizeOpenChannelZone(raw, idx = 0) {
    const z = raw && typeof raw === 'object' ? raw : {};
    const kind = ['pitched_roof', 'flat_roof', 'site_area'].includes(z.kind) ? z.kind : 'pitched_roof';
    const lengthM = Math.max(1, Math.min(1000, Number(z.lengthM) || 20));
    const widthM = Math.max(1, Math.min(1000, Number(z.widthM) || 10));
    const areaM2 = kind === 'site_area'
        ? Math.max(1, Math.min(500000, Number(z.areaM2) || (lengthM * widthM)))
        : lengthM * widthM;
    return {
        id: String(z.id || `zn_${idx + 1}`).replace(/[^A-Za-z0-9_-]/g, '_'),
        name: String(z.name || `Zone ${idx + 1}`).slice(0, 60),
        kind,
        lengthM,
        widthM,
        pitchDeg: kind === 'pitched_roof' ? Math.max(0, Math.min(60, Number(z.pitchDeg ?? 10))) : 0,
        wallHeightM: kind === 'site_area' ? 0 : Math.max(0, Math.min(30, Number(z.wallHeightM ?? 0))),
        areaM2,
        runoffC: Math.max(0.1, Math.min(1.0, Number(z.runoffC ?? (kind === 'site_area' ? 0.90 : 0.95))))
    };
}

function normalizeOpenChannelProject(raw) {
    const base = createDefaultOpenChannelProject('factory_box');
    if (!raw || typeof raw !== 'object') return base;
    const zones = Array.isArray(raw.zones) && raw.zones.length > 0
        ? raw.zones.slice(0, 30).map((z, i) => normalizeOpenChannelZone(z, i))
        : base.zones;
    const shape = ['rect', 'half_round', 'trapezoid'].includes(raw.shape) ? raw.shape : base.shape;
    const widthMm = Math.max(50, Math.min(5000, Number(raw.widthMm) || base.widthMm));
    const depthMm = shape === 'half_round'
        ? widthMm / 2
        : Math.max(40, Math.min(3000, Number(raw.depthMm) || base.depthMm));
    const material = OPEN_CHANNEL_MATERIALS[raw.material] ? raw.material : base.material;
    return {
        activeStep: Math.max(1, Math.min(5, Math.round(Number(raw.activeStep) || 1))),
        mode: raw.mode === 'open_channel' ? 'open_channel' : 'roof_gutter',
        standard: ['EIT', 'IPC_UPC', 'ASPE', 'BS_EN', 'CONSERVATIVE'].includes(raw.standard) ? raw.standard : 'EIT',
        presetId: OPEN_CHANNEL_PRESETS[raw.presetId] ? raw.presetId : 'factory_box',
        projectTitle: String(raw.projectTitle || base.projectTitle).slice(0, 80),
        province: String(raw.province || base.province).slice(0, 40),
        returnPeriodYr: [2, 5, 10, 25, 50, 100].includes(Number(raw.returnPeriodYr)) ? Number(raw.returnPeriodYr) : 10,
        intensityMmHr: Math.max(10, Math.min(400, Number(raw.intensityMmHr) || base.intensityMmHr)),
        manualIntensity: Boolean(raw.manualIntensity),
        shape,
        material,
        manningN: Math.max(0.007, Math.min(0.08, Number(raw.manningN) || OPEN_CHANNEL_MATERIALS[material].n)),
        slopePct: Math.max(0, Math.min(15, Number(raw.slopePct ?? base.slopePct))),
        lengthM: Math.max(1, Math.min(2000, Number(raw.lengthM) || base.lengthM)),
        widthMm,
        depthMm,
        sideSlopeZ: Math.max(0.25, Math.min(4.0, Number(raw.sideSlopeZ ?? base.sideSlopeZ))),
        maxFillPct: Math.max(40, Math.min(95, Number(raw.maxFillPct ?? base.maxFillPct))),
        minFreeboardMm: Math.max(5, Math.min(500, Number(raw.minFreeboardMm ?? base.minFreeboardMm))),
        outletDn: [75, 100, 125, 150, 200].includes(Number(raw.outletDn)) ? Number(raw.outletDn) : 100,
        outletCount: Math.max(0, Math.min(50, Math.round(Number(raw.outletCount ?? 0)))),
        scupperHeightMm: Math.max(40, Math.min(400, Number(raw.scupperHeightMm ?? 100))),
        gratingOpenPct: Math.max(15, Math.min(85, Number(raw.gratingOpenPct ?? 45))),
        zones
    };
}

function loadOpenChannelProject() {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(OPEN_CHANNEL_STORAGE_KEY);
            if (saved) return normalizeOpenChannelProject(JSON.parse(saved));
        }
    } catch { }
    return createDefaultOpenChannelProject('factory_box');
}

function saveOpenChannelProject() {
    try {
        if (typeof localStorage !== 'undefined' && window.openChannelProject) {
            localStorage.setItem(OPEN_CHANNEL_STORAGE_KEY, JSON.stringify(window.openChannelProject));
        }
    } catch { }
}

window.openChannelProject = loadOpenChannelProject();

function calcSectionGeomAtDepth(shape, widthM, depthM, sideSlopeZ, yM) {
    const H = Math.max(0.01, depthM);
    const y = Math.max(0, Math.min(H, yM));
    if (y <= 0) return { areaM2: 0, perimM: 0, topWidthM: 0, rhM: 0, hydDepthM: 0 };

    if (shape === 'half_round') {
        const R = Math.max(0.02, widthM / 2);
        const yy = Math.min(y, R);
        const cosArg = Math.max(-1, Math.min(1, (R - yy) / R));
        const theta = 2 * Math.acos(cosArg);
        const areaM2 = 0.5 * R * R * (theta - Math.sin(theta));
        const perimM = R * theta;
        const topWidthM = 2 * Math.sqrt(Math.max(0, yy * (2 * R - yy)));
        const rhM = perimM > 0 ? areaM2 / perimM : 0;
        const hydDepthM = topWidthM > 0 ? areaM2 / topWidthM : 0;
        return { areaM2, perimM, topWidthM, rhM, hydDepthM };
    }

    if (shape === 'trapezoid') {
        const b = Math.max(0.05, widthM);
        const z = Math.max(0.25, sideSlopeZ || 1.0);
        const areaM2 = (b + z * y) * y;
        const perimM = b + 2 * y * Math.sqrt(1 + z * z);
        const topWidthM = b + 2 * z * y;
        const rhM = perimM > 0 ? areaM2 / perimM : 0;
        const hydDepthM = topWidthM > 0 ? areaM2 / topWidthM : 0;
        return { areaM2, perimM, topWidthM, rhM, hydDepthM };
    }

    // Rectangular
    const B = Math.max(0.04, widthM);
    const areaM2 = B * y;
    const perimM = B + 2 * y;
    const topWidthM = B;
    const rhM = perimM > 0 ? areaM2 / perimM : 0;
    const hydDepthM = B > 0 ? areaM2 / B : 0;
    return { areaM2, perimM, topWidthM, rhM, hydDepthM };
}

function calcManningFlowLps(shape, widthM, depthM, sideSlopeZ, yM, slopePct, manningN) {
    const slope = Math.max(0, slopePct / 100);
    if (slope <= 0 || yM <= 0) return 0;
    const g = calcSectionGeomAtDepth(shape, widthM, depthM, sideSlopeZ, yM);
    if (g.areaM2 <= 0 || g.rhM <= 0) return 0;
    const qM3s = (1 / Math.max(0.005, manningN)) * g.areaM2 * Math.pow(g.rhM, 2 / 3) * Math.sqrt(slope);
    return qM3s * 1000;
}

function calcBsEnLevelGutterCap(shape, widthMm, depthMm, sideSlopeZ, lengthM, yTargetMm) {
    const wM = widthMm / 1000;
    const hM = depthMm / 1000;
    const yM = Math.max(0.005, Math.min(hM, yTargetMm / 1000));
    const geom = calcSectionGeomAtDepth(shape, wM, hM, sideSlopeZ, yM);
    const AeMm2 = geom.areaM2 * 1e6;
    const Fh = shape === 'half_round' ? 1.0 : Math.max(0.85, Math.min(1.15, 0.82 + 0.36 * (depthMm / Math.max(50, widthMm))));
    const QN = 2.78e-5 * Math.pow(Math.max(1, AeMm2), 1.25) * Fh;
    const ratioL = (lengthM * 1000) / Math.max(25, depthMm);
    const FL = ratioL > 50 ? Math.max(0.75, 1.0 - 0.002 * (ratioL - 50)) : 1.0;
    const QL = 0.9 * FL * QN;
    return { AeMm2, QN, FL, QL, geom };
}

function getProvinceBaseIntensity(provName) {
    const table = (typeof thailandProvinces !== 'undefined' && Array.isArray(thailandProvinces)) ? thailandProvinces : [];
    const hit = table.find(p => p.name === provName);
    return hit ? hit.intensity : 120;
}

function solveOpenChannelHydraulics(projectInput) {
    const p = normalizeOpenChannelProject(projectInput || window.openChannelProject);
    const mat = OPEN_CHANNEL_MATERIALS[p.material] || OPEN_CHANNEL_MATERIALS.concrete_smooth;
    const baseI = getProvinceBaseIntensity(p.province);
    const rpMult = OPEN_CHANNEL_RETURN_MULT[p.returnPeriodYr] || 1.15;
    const eitIntensity = Math.round(baseI * rpMult);
    const ipcIntensity = Math.round(baseI * 1.40); // Approx 100-yr 1-hr / severe storm comparison
    const bsenIntensity = Math.round(baseI * 1.35);

    const activeIntensity = p.manualIntensity
        ? p.intensityMmHr
        : (p.standard === 'IPC_UPC' ? ipcIntensity : (p.standard === 'BS_EN' ? bsenIntensity : (p.standard === 'CONSERVATIVE' ? Math.max(eitIntensity, ipcIntensity, bsenIntensity) : eitIntensity)));

    // 1. Solve Catchment Zones across all standard definitions
    let sumPlanArea = 0;
    let sumBsenArea = 0;
    let sumQPlanLps = 0;
    let sumQBsenLps = 0;
    let weightedCRaw = 0;
    let maxPitchDeg = 0;
    let sumWallArea = 0;

    const solvedZones = p.zones.map(z => {
        const planM2 = z.areaM2;
        const riseM = z.kind === 'pitched_roof' ? z.widthM * Math.tan((z.pitchDeg * Math.PI) / 180) : 0;
        const wallM2 = z.lengthM * z.wallHeightM;
        const effPlanWallM2 = planM2 + 0.5 * wallM2;
        const effBsenM2 = z.kind === 'site_area' ? planM2 : (z.lengthM * (z.widthM + riseM * 0.5) + 0.5 * wallM2);

        const qPlanLps = (z.runoffC * activeIntensity * effPlanWallM2) / 3600;
        const qBsenLps = (z.runoffC * activeIntensity * effBsenM2) / 3600;
        const qActiveLps = (p.standard === 'BS_EN' || p.standard === 'CONSERVATIVE') ? Math.max(qPlanLps, qBsenLps) : qPlanLps;

        sumPlanArea += effPlanWallM2;
        sumBsenArea += effBsenM2;
        sumQPlanLps += qPlanLps;
        sumQBsenLps += qBsenLps;
        weightedCRaw += z.runoffC * planM2;
        maxPitchDeg = Math.max(maxPitchDeg, z.pitchDeg || 0);
        sumWallArea += wallM2;

        return {
            zone: z,
            planM2,
            riseM,
            wallM2,
            effPlanWallM2,
            effBsenM2,
            qPlanLps,
            qBsenLps,
            qActiveLps
        };
    });

    const totalRawAreaM2 = p.zones.reduce((s, z) => s + z.areaM2, 0) || 1;
    const weightedC = weightedCRaw / totalRawAreaM2;

    const qEitBasisLps = (weightedC * eitIntensity * sumPlanArea) / 3600;
    const qIpcBasisLps = (weightedC * ipcIntensity * sumPlanArea) / 3600;
    const qBsenBasisLps = (weightedC * bsenIntensity * sumBsenArea) / 3600;

    const qDesignLps = (p.standard === 'BS_EN' || p.standard === 'CONSERVATIVE') ? Math.max(sumQPlanLps, sumQBsenLps) : sumQPlanLps;
    const qDesignM3h = qDesignLps * 3.6;
    const qDesignGpm = qDesignLps * 15.8503;

    // 2. Section Capacity & Water Depth Solver (Sloped Manning vs. 0% BS EN Level Gutter)
    const widthM = p.widthMm / 1000;
    const depthM = p.depthMm / 1000;
    const yAllowLimitMm = Math.min(p.depthMm * (p.maxFillPct / 100), Math.max(10, p.depthMm - p.minFreeboardMm));
    const yAllowM = yAllowLimitMm / 1000;
    const isLevelGutter = p.slopePct <= 0.001;

    // Always compute BS EN 12056-3 level capacity for comparison
    const bsenFull = calcBsEnLevelGutterCap(p.shape, p.widthMm, p.depthMm, p.sideSlopeZ, p.lengthM, p.depthMm);
    const bsenAllow = calcBsEnLevelGutterCap(p.shape, p.widthMm, p.depthMm, p.sideSlopeZ, p.lengthM, yAllowLimitMm);

    let qFullLps = 0;
    let qAllowLps = 0;
    let yNormalM = 0;
    let velMs = 0;
    let froude = 0;
    let rhM = 0;
    let methodUsed = 'Manning Open-Channel Equation';

    if (isLevelGutter) {
        methodUsed = p.mode === 'roof_gutter'
            ? 'BS EN 12056-3 Level Gutter (S = 0%)'
            : 'Zero Slope Warning (Needs Positive Slope >= 0.2%)';
        qFullLps = p.mode === 'roof_gutter' ? bsenFull.QL : 0;
        qAllowLps = p.mode === 'roof_gutter' ? bsenAllow.QL : 0;
        if (qFullLps > 0) {
            const ratio = Math.min(1.0, Math.pow(Math.max(0, qDesignLps / qFullLps), 0.8));
            yNormalM = depthM * ratio;
        } else {
            yNormalM = depthM;
        }
        const gAtY = calcSectionGeomAtDepth(p.shape, widthM, depthM, p.sideSlopeZ, yNormalM);
        rhM = gAtY.rhM;
        velMs = gAtY.areaM2 > 0 ? (qDesignLps / 1000) / gAtY.areaM2 : 0;
        froude = gAtY.hydDepthM > 0 ? velMs / Math.sqrt(9.81 * gAtY.hydDepthM) : 0;
    } else {
        qFullLps = calcManningFlowLps(p.shape, widthM, depthM, p.sideSlopeZ, depthM, p.slopePct, p.manningN);
        qAllowLps = calcManningFlowLps(p.shape, widthM, depthM, p.sideSlopeZ, yAllowM, p.slopePct, p.manningN);

        if (qDesignLps <= 0) {
            yNormalM = 0;
        } else if (qDesignLps >= qFullLps) {
            yNormalM = depthM;
        } else {
            let lo = 0, hi = depthM;
            for (let i = 0; i < 48; i++) {
                const mid = 0.5 * (lo + hi);
                const qMid = calcManningFlowLps(p.shape, widthM, depthM, p.sideSlopeZ, mid, p.slopePct, p.manningN);
                if (qMid < qDesignLps) lo = mid;
                else hi = mid;
            }
            yNormalM = 0.5 * (lo + hi);
        }
        const gAtY = calcSectionGeomAtDepth(p.shape, widthM, depthM, p.sideSlopeZ, yNormalM);
        rhM = gAtY.rhM;
        velMs = gAtY.areaM2 > 0 ? (qDesignLps / 1000) / gAtY.areaM2 : 0;
        froude = gAtY.hydDepthM > 0 ? velMs / Math.sqrt(9.81 * gAtY.hydDepthM) : 0;
    }

    const yNormalMm = yNormalM * 1000;
    const freeboardMm = Math.max(0, p.depthMm - yNormalMm);
    const fillPct = p.depthMm > 0 ? (yNormalMm / p.depthMm) * 100 : 100;
    const isOverflow = qDesignLps > qFullLps || (isLevelGutter && p.mode === 'open_channel');
    const exceedsFreeboard = !isOverflow && (qDesignLps > qAllowLps || freeboardMm < p.minFreeboardMm - 0.5);

    // 3. Outlets, Leaders & Emergency Overflow / Open Channel Checks
    const leaderSpec = OPEN_CHANNEL_LEADER_TABLE.find(l => l.dn === p.outletDn) || OPEN_CHANNEL_LEADER_TABLE[1];
    // Scale IPC table rating by actual intensity vs 100 mm/h base (min 60% floor factor for hydraulic safety)
    const ipcSingleCapLps = leaderSpec.ipcBaseLps * Math.min(1.5, 100 / Math.max(50, activeIntensity));
    // BS EN 12056-3 Circular Outlet Weir vs Orifice check
    const headMm = Math.max(15, Math.min(yAllowLimitMm, leaderSpec.idMm));
    const qWeirBsenLps = (Math.PI * leaderSpec.idMm * Math.pow(headMm, 1.5)) / 7500;
    const areaOutM2 = Math.PI * Math.pow(leaderSpec.idMm / 2000, 2);
    const qOrifBsenLps = 0.60 * areaOutM2 * Math.sqrt(2 * 9.81 * (headMm / 1000)) * 1000;
    const bsenSingleCapLps = Math.min(qWeirBsenLps, qOrifBsenLps);
    const governingOutletCapLps = Math.min(ipcSingleCapLps, bsenSingleCapLps);

    const recommendedOutlets = Math.max(1, Math.ceil(qDesignLps / Math.max(0.5, governingOutletCapLps)));
    const usedOutlets = p.outletCount > 0 ? p.outletCount : recommendedOutlets;
    const totalOutletCapLps = usedOutlets * governingOutletCapLps;
    const outletsOk = totalOutletCapLps >= qDesignLps;
    const outletSpacingM = p.lengthM / usedOutlets;

    // Emergency Overflow Scupper (IPC §1108 / BS EN 12056-3: handle 100% design flow if primary outlets block)
    const scupperHeadM = Math.max(0.03, Math.min(0.10, (p.scupperHeightMm * 0.65) / 1000));
    const reqScupperTotalWidthM = (qDesignLps / 1000) / (1.84 * Math.pow(scupperHeadM, 1.5));
    const scupperCount = Math.max(2, usedOutlets);
    const singleScupperWidthMm = Math.max(150, Math.ceil((reqScupperTotalWidthM * 1000 / scupperCount) / 25) * 25);

    // Velocity, Froude & Grating Checks
    const selfCleansingOk = velMs >= 0.60 || (isLevelGutter && p.mode === 'roof_gutter');
    const scourOk = velMs <= mat.vMax;
    const froudeRegime = froude < 0.85 ? 'Subcritical (Stable)' : (froude <= 1.15 ? 'Near-Critical (Wavy)' : 'Supercritical (High Energy)');

    // Trench Grating Inlet Check (with 50% debris clogging factor, 25 mm ponding head)
    const qOrifPerM2 = 0.60 * Math.sqrt(2 * 9.81 * 0.025) * 1000 * 0.50; // 50% clogged L/s per m2 open area
    const reqGrateOpenAreaM2 = qDesignLps / qOrifPerM2;
    const availGrateOpenAreaM2 = widthM * p.lengthM * (p.gratingOpenPct / 100);
    const gratingOk = availGrateOpenAreaM2 >= reqGrateOpenAreaM2;

    // Overall Compliance Status
    let statusText = 'PASS';
    let statusColor = 'emerald';
    if (isOverflow) {
        statusText = 'OVERFLOW';
        statusColor = 'rose';
    } else if (exceedsFreeboard || !outletsOk) {
        statusText = 'UNDERSIZED';
        statusColor = 'amber';
    } else if (!scourOk) {
        statusText = 'HIGH VEL';
        statusColor = 'amber';
    } else if (!selfCleansingOk) {
        statusText = 'LOW VEL';
        statusColor = 'amber';
    }

    // 4. Side-by-Side Standard Comparison & Conflict Detection
    const areaDiffPct = sumPlanArea > 0 ? ((sumBsenArea - sumPlanArea) / sumPlanArea) * 100 : 0;
    const conflicts = [
        {
            key: 'area',
            topic: 'Effective Catchment Area',
            eitVal: `${sumPlanArea.toFixed(1)} m² (Plan + 50% Wall)`,
            ipcVal: `${sumPlanArea.toFixed(1)} m² (IPC §1106.4 Plan + Wall)`,
            bsenVal: `${sumBsenArea.toFixed(1)} m² (L·(W+H/2) Pitched)`,
            isConflict: Math.abs(areaDiffPct) > 2.0,
            note: areaDiffPct > 2
                ? `BS EN 12056-3 adds +${areaDiffPct.toFixed(1)}% area for wind-driven rain against pitched slopes.`
                : 'Flat / low-slope roofs yield identical catchment area across standards.'
        },
        {
            key: 'rainfall',
            topic: 'Design Rainfall Intensity',
            eitVal: `${eitIntensity} mm/hr (${p.returnPeriodYr}-yr IDF) -> ${qEitBasisLps.toFixed(1)} L/s`,
            ipcVal: `${ipcIntensity} mm/hr (100-yr 1-hr) -> ${qIpcBasisLps.toFixed(1)} L/s`,
            bsenVal: `${bsenIntensity} mm/hr (Category Peak) -> ${qBsenBasisLps.toFixed(1)} L/s`,
            isConflict: Math.abs(ipcIntensity - eitIntensity) > 10,
            note: 'EIT sizes site/roof drains for 5–25 yr provincial storms; IPC Ch. 11 uses 100-yr storm; BS EN applies risk factor.'
        },
        {
            key: 'capacity',
            topic: 'Gutter Capacity Method',
            eitVal: isLevelGutter ? 'Requires S >= 0.2% slope' : `Manning: ${qAllowLps.toFixed(1)} L/s (${p.slopePct}%)`,
            ipcVal: p.shape === 'half_round' ? `IPC 1106.6 Half-Round (${p.widthMm} mm)` : 'Manning / Hydraulic Grade',
            bsenVal: `BS EN Q_L = 0.9·F_L·Q_N = ${bsenAllow.QL.toFixed(1)} L/s (0% Flat OK)`,
            isConflict: isLevelGutter || Math.abs(bsenAllow.QL - qAllowLps) > 2,
            note: isLevelGutter
                ? 'S = 0% level gutter relies on BS EN 12056-3 outlet drawdown formula (EIT/ASPE normally mandate positive slope).'
                : 'Manning capacity scales with S^0.5; BS EN 12056-3 applies 0.9 safety factor and long-run F_L reduction.'
        },
        {
            key: 'overflow',
            topic: 'Freeboard & Overflow Scupper',
            eitVal: `Freeboard >= 20–30% (${p.minFreeboardMm} mm min)`,
            ipcVal: `IPC §1108 Secondary Drain / ${scupperCount}×${singleScupperWidthMm} mm Scuppers`,
            bsenVal: `>= 25 mm or 10% Depth + Weir Check (${governingOutletCapLps.toFixed(1)} L/s/out)`,
            isConflict: p.mode === 'roof_gutter',
            note: 'IPC §1108 strictly mandates an independent secondary overflow scupper/drain system for parapet roofs.'
        }
    ];

    const sizeLabel = p.shape === 'half_round'
        ? `Ø${p.widthMm} mm Half-Round`
        : (p.shape === 'trapezoid' ? `b=${p.widthMm} × H=${p.depthMm} mm (1:${p.sideSlopeZ})` : `${p.widthMm} × ${p.depthMm} mm`);

    return {
        project: p,
        material: mat,
        sizeLabel,
        zones: solvedZones,
        rainfall: {
            provBaseIntensity: baseI,
            activeIntensity,
            eitIntensity,
            ipcIntensity,
            bsenIntensity,
            weightedC,
            sumPlanArea,
            sumBsenArea,
            qDesignLps,
            qDesignM3h,
            qDesignGpm,
            qEitBasisLps,
            qIpcBasisLps,
            qBsenBasisLps
        },
        hydraulics: {
            isLevelGutter,
            methodUsed,
            qFullLps,
            qAllowLps,
            bsenFullQL: bsenFull.QL,
            bsenAllowQL: bsenAllow.QL,
            bsenFL: bsenAllow.FL,
            yAllowLimitMm,
            yNormalMm,
            freeboardMm,
            fillPct,
            rhMm: rhM * 1000,
            velMs,
            velFps: velMs * 3.28084,
            froude,
            froudeRegime,
            isOverflow,
            exceedsFreeboard,
            selfCleansingOk,
            scourOk
        },
        outlets: {
            leaderSpec,
            ipcSingleCapLps,
            bsenSingleCapLps,
            governingOutletCapLps,
            recommendedOutlets,
            usedOutlets,
            totalOutletCapLps,
            outletsOk,
            outletSpacingM,
            scupperCount,
            singleScupperWidthMm,
            reqGrateOpenAreaM2,
            availGrateOpenAreaM2,
            gratingOk
        },
        conflicts,
        statusText,
        statusColor
    };
}

function renderOpenChannelSvg(resInput) {
    const res = resInput || solveOpenChannelHydraulics();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const p = res.project;
    const h = res.hydraulics;

    const W_VIEW = 600;
    const H_VIEW = 300;
    const pad = { left: 82, right: 82, top: 46, bottom: 56 };
    const availW = W_VIEW - pad.left - pad.right;
    const availH = H_VIEW - pad.top - pad.bottom;

    const totalTopWidthMm = p.shape === 'trapezoid' ? (p.widthMm + 2 * p.sideSlopeZ * p.depthMm) : p.widthMm;
    const scale = Math.min(availW / totalTopWidthMm, availH / p.depthMm);

    const drawH = p.depthMm * scale;
    const oy = pad.top + (availH - drawH) / 2;
    const cx = W_VIEW / 2;

    const yWaterPx = Math.min(drawH, Math.max(0, (h.yNormalMm / p.depthMm) * drawH));
    const waterTopY = oy + drawH - yWaterPx;
    const allowY = oy + drawH - Math.min(drawH, (h.yAllowLimitMm / p.depthMm) * drawH);

    let wallPath = '';
    let waterShape = '';
    let topLeftX = cx - (totalTopWidthMm * scale) / 2;
    let topRightX = cx + (totalTopWidthMm * scale) / 2;
    let botLeftX = topLeftX;
    let botRightX = topRightX;

    if (p.shape === 'half_round') {
        const rPx = (p.widthMm * scale) / 2;
        topLeftX = cx - rPx;
        topRightX = cx + rPx;
        wallPath = `<path d="M ${topLeftX.toFixed(1)} ${oy.toFixed(1)} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 0 ${topRightX.toFixed(1)} ${oy.toFixed(1)}" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round" />`;
        const dy = Math.max(0, waterTopY - oy);
        const halfChord = Math.sqrt(Math.max(0, rPx * rPx - dy * dy));
        if (yWaterPx > 1) {
            waterShape = `<path d="M ${(cx - halfChord).toFixed(1)} ${waterTopY.toFixed(1)} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 0 ${(cx + halfChord).toFixed(1)} ${waterTopY.toFixed(1)} Z" fill="#0ea5e9" fill-opacity="0.32" stroke="#0284c7" stroke-width="1.5" />`;
        }
    } else if (p.shape === 'trapezoid') {
        const botHalf = (p.widthMm * scale) / 2;
        const topHalf = (totalTopWidthMm * scale) / 2;
        topLeftX = cx - topHalf;
        topRightX = cx + topHalf;
        botLeftX = cx - botHalf;
        botRightX = cx + botHalf;
        const wBotHalf = botHalf;
        const wTopHalf = botHalf + p.sideSlopeZ * yWaterPx;
        if (yWaterPx > 1) {
            waterShape = `<polygon points="${(cx - wTopHalf).toFixed(1)},${waterTopY.toFixed(1)} ${(cx + wTopHalf).toFixed(1)},${waterTopY.toFixed(1)} ${(cx + wBotHalf).toFixed(1)},${(oy + drawH).toFixed(1)} ${(cx - wBotHalf).toFixed(1)},${(oy + drawH).toFixed(1)}" fill="#0ea5e9" fill-opacity="0.32" stroke="#0284c7" stroke-width="1.5" />`;
        }
        wallPath = `<polyline points="${(topLeftX - 18).toFixed(1)},${oy.toFixed(1)} ${topLeftX.toFixed(1)},${oy.toFixed(1)} ${botLeftX.toFixed(1)},${(oy + drawH).toFixed(1)} ${botRightX.toFixed(1)},${(oy + drawH).toFixed(1)} ${topRightX.toFixed(1)},${oy.toFixed(1)} ${(topRightX + 18).toFixed(1)},${oy.toFixed(1)}" fill="none" stroke="#334155" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />`;
    } else {
        const halfB = (p.widthMm * scale) / 2;
        topLeftX = cx - halfB;
        topRightX = cx + halfB;
        botLeftX = topLeftX;
        botRightX = topRightX;
        if (yWaterPx > 1) {
            waterShape = `<rect x="${botLeftX.toFixed(1)}" y="${waterTopY.toFixed(1)}" width="${(halfB * 2).toFixed(1)}" height="${yWaterPx.toFixed(1)}" fill="#0ea5e9" fill-opacity="0.32" stroke="#0284c7" stroke-width="1.5" />`;
        }
        wallPath = `<polyline points="${topLeftX.toFixed(1)},${oy.toFixed(1)} ${botLeftX.toFixed(1)},${(oy + drawH).toFixed(1)} ${botRightX.toFixed(1)},${(oy + drawH).toFixed(1)} ${topRightX.toFixed(1)},${oy.toFixed(1)}" fill="none" stroke="#334155" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />`;
    }

    const badgeColor = res.statusColor === 'emerald' ? '#10b981' : (res.statusColor === 'rose' ? '#ef4444' : '#f59e0b');

    return `
        <svg viewBox="0 0 ${W_VIEW} ${H_VIEW}" class="w-full h-auto block select-none rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" role="img" aria-label="Cross section of ${esc(res.sizeLabel)}">
            <text x="14" y="21" font-size="11.5" font-weight="800" fill="currentColor" class="text-slate-800 dark:text-slate-100">${esc(res.sizeLabel)} &bull; Slope S = ${p.slopePct.toFixed(2)}% (n = ${p.manningN})</text>
            <rect x="${W_VIEW - 102}" y="7" width="88" height="20" rx="10" fill="${badgeColor}" fill-opacity="0.15" stroke="${badgeColor}" stroke-width="1" />
            <text x="${W_VIEW - 58}" y="20.5" text-anchor="middle" font-size="10" font-weight="800" fill="${badgeColor}">${esc(res.statusText)}</text>

            ${waterShape}

            <!-- Freeboard Allow Limit Line -->
            <line x1="${topLeftX.toFixed(1)}" y1="${allowY.toFixed(1)}" x2="${topRightX.toFixed(1)}" y2="${allowY.toFixed(1)}" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3" />
            <text x="${(topRightX + 10).toFixed(1)}" y="${(allowY + 3).toFixed(1)}" font-size="9.5" font-weight="700" fill="#d97706">Max Fill (${Math.round(h.yAllowLimitMm)} mm)</text>

            ${wallPath}

            <!-- Water Depth Callout (Left) -->
            <line x1="${(topLeftX - 16).toFixed(1)}" y1="${waterTopY.toFixed(1)}" x2="${(topLeftX - 16).toFixed(1)}" y2="${(oy + drawH).toFixed(1)}" stroke="#0284c7" stroke-width="1.6" />
            <circle cx="${(topLeftX - 16).toFixed(1)}" cy="${waterTopY.toFixed(1)}" r="2.2" fill="#0284c7" />
            <circle cx="${(topLeftX - 16).toFixed(1)}" cy="${(oy + drawH).toFixed(1)}" r="2.2" fill="#0284c7" />
            <text x="${(topLeftX - 22).toFixed(1)}" y="${((waterTopY + oy + drawH) / 2 + 3).toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" fill="#0284c7">y = ${Math.round(h.yNormalMm)} mm</text>

            <!-- Total Depth Callout (Right) -->
            <line x1="${(topRightX + 14).toFixed(1)}" y1="${oy.toFixed(1)}" x2="${(topRightX + 14).toFixed(1)}" y2="${(oy + drawH).toFixed(1)}" stroke="#64748b" stroke-width="1.2" />
            <text x="${(topRightX + 20).toFixed(1)}" y="${(oy + 4).toFixed(1)}" font-size="10" font-weight="700" fill="#64748b">H = ${p.depthMm} mm</text>
            <text x="${(topRightX + 20).toFixed(1)}" y="${(oy + 17).toFixed(1)}" font-size="9.5" fill="#10b981">FB = ${Math.round(h.freeboardMm)} mm</text>

            <!-- Bottom Width Dimension -->
            <line x1="${botLeftX.toFixed(1)}" y1="${(oy + drawH + 16).toFixed(1)}" x2="${botRightX.toFixed(1)}" y2="${(oy + drawH + 16).toFixed(1)}" stroke="#475569" stroke-width="1.3" />
            <circle cx="${botLeftX.toFixed(1)}" cy="${(oy + drawH + 16).toFixed(1)}" r="2" fill="#475569" />
            <circle cx="${botRightX.toFixed(1)}" cy="${(oy + drawH + 16).toFixed(1)}" r="2" fill="#475569" />
            <text x="${cx.toFixed(1)}" y="${(oy + drawH + 31).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">${p.shape === 'half_round' ? `Diameter D = ${p.widthMm} mm` : (p.shape === 'trapezoid' ? `Bottom b = ${p.widthMm} mm (Top ${Math.round(totalTopWidthMm)} mm)` : `Width B = ${p.widthMm} mm`)}</text>

            <text x="14" y="${H_VIEW - 10}" font-size="9.5" fill="#64748b">Q_design: ${res.rainfall.qDesignLps.toFixed(1)} L/s | Allow Cap: ${h.qAllowLps.toFixed(1)} L/s | Full: ${h.qFullLps.toFixed(1)} L/s | Vel: ${h.velMs.toFixed(2)} m/s (Fr ${h.froude.toFixed(2)})</text>
        </svg>
    `;
}

// UI State Actions for #openChannelPage
function setOpenChannelStep(step) {
    window.openChannelProject.activeStep = Math.max(1, Math.min(5, Number(step) || 1));
    saveOpenChannelProject();
    renderOpenChannelDesigner();
    const page = document.getElementById('openChannelPage');
    if (page && !page.classList.contains('hidden') && window.openChannelProject.activeStep === 4) {
        requestAnimationFrame(() => {
            if (typeof drawOpenChannelChart === 'function' && window._lastOpenChannelSolution) {
                drawOpenChannelChart('openChannelChart', window._lastOpenChannelSolution);
            }
        });
    }
}

function setOpenChannelMode(mode) {
    window.openChannelProject.mode = mode === 'open_channel' ? 'open_channel' : 'roof_gutter';
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function setOpenChannelStandard(std) {
    window.openChannelProject.standard = ['EIT', 'IPC_UPC', 'ASPE', 'BS_EN', 'CONSERVATIVE'].includes(std) ? std : 'EIT';
    window.openChannelProject.manualIntensity = false;
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function applyOpenChannelPreset(presetId) {
    const preset = OPEN_CHANNEL_PRESETS[presetId];
    if (!preset) return;
    const prevStep = window.openChannelProject ? window.openChannelProject.activeStep : 1;
    const prevProv = window.openChannelProject ? window.openChannelProject.province : 'Bangkok';
    const next = createDefaultOpenChannelProject(presetId);
    next.activeStep = prevStep;
    next.province = prevProv;
    next.intensityMmHr = Math.round(getProvinceBaseIntensity(prevProv) * (OPEN_CHANNEL_RETURN_MULT[next.returnPeriodYr] || 1.15));
    window.openChannelProject = next;
    saveOpenChannelProject();
    renderOpenChannelDesigner();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Loaded template: ${preset.label}`, 'success');
}

function updateOpenChannelProjectField(field, value) {
    const p = window.openChannelProject;
    if (!p) return;
    const numFields = ['returnPeriodYr', 'intensityMmHr', 'manningN', 'slopePct', 'lengthM', 'widthMm', 'depthMm', 'sideSlopeZ', 'maxFillPct', 'minFreeboardMm', 'outletDn', 'outletCount', 'scupperHeightMm', 'gratingOpenPct'];
    if (numFields.includes(field)) {
        p[field] = parseFloat(value);
    } else {
        p[field] = value;
    }
    if (field === 'material' && OPEN_CHANNEL_MATERIALS[value] && value !== 'custom') {
        p.manningN = OPEN_CHANNEL_MATERIALS[value].n;
    }
    if (field === 'intensityMmHr') {
        p.manualIntensity = true;
    }
    if (field === 'province' || field === 'returnPeriodYr') {
        p.manualIntensity = false;
        p.intensityMmHr = Math.round(getProvinceBaseIntensity(p.province) * (OPEN_CHANNEL_RETURN_MULT[p.returnPeriodYr] || 1.15));
    }
    window.openChannelProject = normalizeOpenChannelProject(p);
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function addOpenChannelZone(quickType = 'pitched_roof') {
    const tpl = OPEN_CHANNEL_QUICK_ZONES[quickType] || OPEN_CHANNEL_QUICK_ZONES.pitched_roof;
    const p = window.openChannelProject;
    let idx = p.zones.length + 1;
    while (p.zones.some(z => z.id === `zn_${idx}`)) idx++;
    p.zones.push(normalizeOpenChannelZone(Object.assign({}, tpl, { id: `zn_${idx}` }), idx - 1));
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function updateOpenChannelZoneField(zoneId, field, value) {
    const p = window.openChannelProject;
    const idx = p.zones.findIndex(z => z.id === zoneId);
    if (idx === -1) return;
    const cur = Object.assign({}, p.zones[idx]);
    if (['lengthM', 'widthM', 'pitchDeg', 'wallHeightM', 'areaM2', 'runoffC'].includes(field)) {
        cur[field] = parseFloat(value);
    } else {
        cur[field] = value;
    }
    if (cur.kind !== 'site_area' && (field === 'lengthM' || field === 'widthM')) {
        cur.areaM2 = (cur.lengthM || 1) * (cur.widthM || 1);
    }
    p.zones[idx] = normalizeOpenChannelZone(cur, idx);
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function deleteOpenChannelZone(zoneId) {
    const p = window.openChannelProject;
    if (p.zones.length <= 1) {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Keep at least 1 catchment zone.', 'warning');
        return;
    }
    p.zones = p.zones.filter(z => z.id !== zoneId);
    saveOpenChannelProject();
    renderOpenChannelDesigner();
}

function autoSizeOpenChannelSection() {
    const p = window.openChannelProject;
    const pre = solveOpenChannelHydraulics(p);
    const qTarget = pre.rainfall.qDesignLps;
    const mat = OPEN_CHANNEL_MATERIALS[p.material] || OPEN_CHANNEL_MATERIALS.concrete_smooth;

    let chosen = null;
    if (p.shape === 'half_round') {
        const diams = [100, 125, 150, 175, 200, 250, 300, 350, 400];
        for (const d of diams) {
            const trial = solveOpenChannelHydraulics(Object.assign({}, p, { widthMm: d, depthMm: d / 2 }));
            if (trial.hydraulics.qAllowLps >= qTarget) { chosen = { widthMm: d, depthMm: d / 2 }; break; }
        }
    } else if (p.shape === 'trapezoid') {
        const pairs = [[300, 350], [400, 450], [500, 550], [600, 650], [750, 750], [900, 900], [1000, 1000], [1200, 1200]];
        for (const [w, h] of pairs) {
            const trial = solveOpenChannelHydraulics(Object.assign({}, p, { widthMm: w, depthMm: h }));
            if (trial.hydraulics.qAllowLps >= qTarget && trial.hydraulics.velMs <= mat.vMax) { chosen = { widthMm: w, depthMm: h }; break; }
        }
    } else {
        const pairs = p.mode === 'roof_gutter'
            ? [[150, 120], [200, 150], [250, 180], [300, 200], [350, 220], [400, 250], [500, 300], [600, 350], [700, 400]]
            : [[200, 250], [250, 300], [300, 350], [400, 400], [500, 500], [600, 600], [800, 700], [1000, 800], [1200, 1000]];
        for (const [w, h] of pairs) {
            const trial = solveOpenChannelHydraulics(Object.assign({}, p, { widthMm: w, depthMm: h }));
            if (trial.hydraulics.qAllowLps >= qTarget && (p.mode === 'roof_gutter' || trial.hydraulics.velMs <= mat.vMax)) {
                chosen = { widthMm: w, depthMm: h }; break;
            }
        }
    }

    if (chosen) {
        p.widthMm = chosen.widthMm;
        p.depthMm = chosen.depthMm;
        saveOpenChannelProject();
        renderOpenChannelDesigner();
        if (window.MagicSecurity) window.MagicSecurity.showToast(`Auto-sized section to ${chosen.widthMm} × ${chosen.depthMm} mm`, 'success');
    } else {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Flow exceeds standard preset catalog; increase slope or size manually.', 'warning');
    }
}

function renderOpenChannelDesigner() {
    const page = document.getElementById('openChannelPage');
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const res = solveOpenChannelHydraulics();
    window._lastOpenChannelSolution = res;
    const p = res.project;

    if (!page) {
        if (window.MagicStore) {
            window.MagicStore.publish({
                openChannelFlowLps: Number(res.rainfall.qDesignLps.toFixed(2)),
                openChannelSizeText: res.sizeLabel,
                openChannelVelMs: Number(res.hydraulics.velMs.toFixed(2)),
                openChannelFillPct: Math.round(res.hydraulics.fillPct)
            }, 'openChannelPage');
        }
        return;
    }

    // Populate province dropdown if empty
    const provSel = document.getElementById('oc_province');
    if (provSel && provSel.options.length <= 1 && typeof thailandProvinces !== 'undefined') {
        provSel.innerHTML = thailandProvinces.map(pr => `<option value="${esc(pr.name)}">${esc(pr.name)} (Base ${pr.intensity} mm/h)</option>`).join('');
    }

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };

    // 1. Stepper Tabs & Panels
    for (let s = 1; s <= 5; s++) {
        const btn = document.getElementById(`oc_step_btn_${s}`);
        const panel = document.getElementById(`oc_step_${s}`);
        const active = p.activeStep === s;
        if (panel) panel.classList.toggle('hidden', !active);
        if (btn) {
            btn.className = active
                ? 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-sky-600 text-white shadow-xs transition cursor-pointer whitespace-nowrap'
                : 'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap';
        }
    }

    // 2. Header Mode & Standard Buttons
    const mRoof = document.getElementById('oc_mode_roof');
    const mChan = document.getElementById('oc_mode_channel');
    if (mRoof && mChan) {
        mRoof.className = `px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${p.mode === 'roof_gutter' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
        mChan.className = `px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${p.mode === 'open_channel' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
    }

    // 3. Persistent 5-Card Live KPI Strip
    setTxt('oc_kpi_flow', `${res.rainfall.qDesignLps.toFixed(1)} L/s`);
    setTxt('oc_kpi_flow_sub', `${res.rainfall.qDesignM3h.toFixed(1)} m³/h • ${res.rainfall.qDesignGpm.toFixed(0)} GPM`);
    setTxt('oc_kpi_size', res.sizeLabel);
    setTxt('oc_kpi_size_sub', `Cap ${res.hydraulics.qAllowLps.toFixed(1)} L/s (Full ${res.hydraulics.qFullLps.toFixed(1)} L/s)`);
    setTxt('oc_kpi_depth', `${Math.round(res.hydraulics.yNormalMm)} mm (${Math.round(res.hydraulics.fillPct)}%)`);
    setTxt('oc_kpi_depth_sub', `Freeboard: ${Math.round(res.hydraulics.freeboardMm)} mm`);
    setTxt('oc_kpi_vel', `${res.hydraulics.velMs.toFixed(2)} m/s`);
    setTxt('oc_kpi_vel_sub', `Fr ${res.hydraulics.froude.toFixed(2)} • ${res.hydraulics.froudeRegime}`);
    setTxt('oc_kpi_status', res.statusText);
    setTxt('oc_kpi_status_sub', p.mode === 'roof_gutter'
        ? `${res.outlets.usedOutlets} × ${res.outlets.leaderSpec.label} Outlets`
        : (res.hydraulics.selfCleansingOk ? 'Self-Cleansing OK (≥0.60 m/s)' : 'Low Velocity (<0.60 m/s)'));

    // 4. Step 1 Inputs
    document.querySelectorAll('.oc-preset-card').forEach(btn => {
        const isSel = btn.dataset.preset === p.presetId;
        btn.classList.toggle('border-sky-500', isSel);
        btn.classList.toggle('bg-sky-500/5', isSel);
    });
    document.querySelectorAll('.oc-std-btn').forEach(btn => {
        const active = btn.dataset.std === p.standard;
        btn.className = `oc-std-btn px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${active ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'}`;
    });
    setVal('oc_title', p.projectTitle);
    setVal('oc_province', p.province);
    setVal('oc_return_yr', String(p.returnPeriodYr));
    setVal('oc_intensity', Math.round(res.rainfall.activeIntensity));
    setTxt('oc_intensity_inhr', `${(res.rainfall.activeIntensity / 25.4).toFixed(2)} in/hr • Method: ${res.hydraulics.methodUsed}`);

    // 5. Step 2: Catchment Zones
    const zListEl = document.getElementById('oc_zone_list');
    if (zListEl) {
        zListEl.innerHTML = res.zones.map(sz => {
            const z = sz.zone;
            const zid = esc(z.id);
            const isSite = z.kind === 'site_area';
            return `
                <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2 flex-wrap flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px]">
                            <input type="text" value="${esc(z.name)}" oninput="updateOpenChannelZoneField('${zid}','name',this.value)"
                                class="p-1.5 text-xs font-bold border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 w-44">
                            <select onchange="updateOpenChannelZoneField('${zid}','kind',this.value)"
                                class="p-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                                <option value="pitched_roof" ${z.kind === 'pitched_roof' ? 'selected' : ''}>Pitched Roof</option>
                                <option value="flat_roof" ${z.kind === 'flat_roof' ? 'selected' : ''}>Flat Roof</option>
                                <option value="site_area" ${z.kind === 'site_area' ? 'selected' : ''}>Site / Paved Catchment</option>
                            </select>
                        </div>
                        <div class="flex items-center gap-3 text-xs">
                            <span class="font-mono font-bold text-sky-600 dark:text-sky-400">${sz.qActiveLps.toFixed(1)} L/s</span>
                            <button type="button" onclick="deleteOpenChannelZone('${zid}')" class="text-slate-400 hover:text-rose-500 font-bold cursor-pointer">&times;</button>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                        ${isSite ? `
                            <div class="col-span-2 sm:col-span-3">
                                <label class="text-[10px] text-slate-400 block">Catchment Area (m&sup2;)</label>
                                <input type="number" min="1" step="10" value="${z.areaM2}" oninput="updateOpenChannelZoneField('${zid}','areaM2',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                            </div>
                        ` : `
                            <div>
                                <label class="text-[10px] text-slate-400 block">Length L (m)</label>
                                <input type="number" min="1" step="0.5" value="${z.lengthM}" oninput="updateOpenChannelZoneField('${zid}','lengthM',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                            </div>
                            <div>
                                <label class="text-[10px] text-slate-400 block">Width W (m)</label>
                                <input type="number" min="1" step="0.5" value="${z.widthM}" oninput="updateOpenChannelZoneField('${zid}','widthM',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                            </div>
                            ${z.kind === 'pitched_roof' ? `
                                <div>
                                    <label class="text-[10px] text-slate-400 block">Pitch (&deg;)</label>
                                    <input type="number" min="0" max="60" step="1" value="${z.pitchDeg}" oninput="updateOpenChannelZoneField('${zid}','pitchDeg',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                                </div>
                            ` : `
                                <div>
                                    <label class="text-[10px] text-slate-400 block">Parapet Wall Ht (m)</label>
                                    <input type="number" min="0" max="30" step="0.5" value="${z.wallHeightM}" oninput="updateOpenChannelZoneField('${zid}','wallHeightM',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                                </div>
                            `}
                        `}
                        <div>
                            <label class="text-[10px] text-slate-400 block">Runoff C</label>
                            <input type="number" min="0.1" max="1.0" step="0.05" value="${z.runoffC}" oninput="updateOpenChannelZoneField('${zid}','runoffC',this.value)" class="w-full p-1.5 font-mono border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700">
                        </div>
                        <div class="p-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <span class="text-[10px] text-slate-400 block">Eff. Area (EIT | BS EN)</span>
                            <span class="font-mono font-bold text-[11px]">${sz.effPlanWallM2.toFixed(0)} | ${sz.effBsenM2.toFixed(0)} m&sup2;</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    setTxt('oc_catchment_tot_out', `${res.rainfall.sumPlanArea.toFixed(1)} m² (Plan+Wall) | ${res.rainfall.sumBsenArea.toFixed(1)} m² (BS EN 12056-3) -> ${res.rainfall.qDesignLps.toFixed(1)} L/s`);

    // 6. Step 3: Geometry, Material, Slope & Live SVG
    setVal('oc_shape', p.shape);
    setVal('oc_material', p.material);
    setVal('oc_manning_n', p.manningN);
    setVal('oc_slope_pct', p.slopePct);
    setVal('oc_length_m', p.lengthM);
    setVal('oc_width_mm', p.widthMm);
    setVal('oc_depth_mm', p.depthMm);
    setVal('oc_side_z', p.sideSlopeZ);
    setVal('oc_max_fill', p.maxFillPct);
    setVal('oc_min_fb', p.minFreeboardMm);

    const zWrap = document.getElementById('oc_side_z_wrap');
    if (zWrap) zWrap.classList.toggle('hidden', p.shape !== 'trapezoid');
    const depthInput = document.getElementById('oc_depth_mm');
    if (depthInput) depthInput.disabled = (p.shape === 'half_round');

    const svgWrap = document.getElementById('oc_svg_wrap');
    if (svgWrap) svgWrap.innerHTML = renderOpenChannelSvg(res);

    setTxt('oc_res_cap_allow', `${res.hydraulics.qAllowLps.toFixed(1)} L/s (${(res.hydraulics.qAllowLps * 3.6).toFixed(1)} m³/h)`);
    setTxt('oc_res_cap_full', `${res.hydraulics.qFullLps.toFixed(1)} L/s (BS EN Level: ${res.hydraulics.bsenAllowQL.toFixed(1)} L/s)`);
    setTxt('oc_res_vel_fr', `${res.hydraulics.velMs.toFixed(2)} m/s (${res.hydraulics.velFps.toFixed(1)} fps) • Fr ${res.hydraulics.froude.toFixed(2)}`);

    // 7. Step 4: Standard Conflict Comparison & Outlets/Checks
    setVal('oc_outlet_dn', String(p.outletDn));
    setVal('oc_outlet_count', p.outletCount);
    setVal('oc_scupper_h', p.scupperHeightMm);
    setVal('oc_grating_pct', p.gratingOpenPct);

    const roofChkWrap = document.getElementById('oc_roof_checks_card');
    const chanChkWrap = document.getElementById('oc_channel_checks_card');
    if (roofChkWrap) roofChkWrap.classList.toggle('hidden', p.mode !== 'roof_gutter');
    if (chanChkWrap) chanChkWrap.classList.toggle('hidden', p.mode !== 'open_channel');

    setTxt('oc_outlet_rec_out', `${res.outlets.usedOutlets} × ${res.outlets.leaderSpec.label} (Cap ${res.outlets.totalOutletCapLps.toFixed(1)} L/s • Spacing ${res.outlets.outletSpacingM.toFixed(1)} m)`);
    setTxt('oc_outlet_cap_out', `Per Outlet: ${res.outlets.governingOutletCapLps.toFixed(1)} L/s (IPC ${res.outlets.ipcSingleCapLps.toFixed(1)} | BS EN Weir/Orifice ${res.outlets.bsenSingleCapLps.toFixed(1)} L/s)`);
    setTxt('oc_scupper_out', `${res.outlets.scupperCount} × ${res.outlets.singleScupperWidthMm} mm W × ${p.scupperHeightMm} mm H Emergency Scuppers (IPC §1108)`);

    setTxt('oc_chan_selfclean', res.hydraulics.selfCleansingOk ? `PASS (${res.hydraulics.velMs.toFixed(2)} >= 0.60 m/s)` : `LOW (${res.hydraulics.velMs.toFixed(2)} < 0.60 m/s silt risk)`);
    setTxt('oc_chan_scour', res.hydraulics.scourOk ? `PASS (${res.hydraulics.velMs.toFixed(2)} <= ${res.material.vMax.toFixed(1)} m/s max)` : `HIGH (${res.hydraulics.velMs.toFixed(2)} > ${res.material.vMax.toFixed(1)} m/s scour)`);
    setTxt('oc_chan_grating', `${res.outlets.gratingOk ? 'PASS' : 'CHECK'}: Open ${res.outlets.availGrateOpenAreaM2.toFixed(2)} m² vs Req ${res.outlets.reqGrateOpenAreaM2.toFixed(2)} m² (50% clogged)`);

    const conflictBox = document.getElementById('oc_conflict_box');
    if (conflictBox) {
        const hasDiff = res.conflicts.some(c => c.isConflict);
        conflictBox.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                    <div class="text-xs font-extrabold uppercase tracking-wider ${hasDiff ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}">
                        ${hasDiff ? 'EIT vs. IPC/UPC vs. ASPE vs. BS EN 12056-3 Comparison (Differences Found)' : 'All Standards Aligned'}
                    </div>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400">Side-by-side comparison so you can inspect every code difference before finalizing your gutter/channel.</p>
                </div>
                <div class="flex flex-wrap gap-1.5 text-[11px]">
                    <button type="button" onclick="setOpenChannelStandard('EIT')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'EIT' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply EIT</button>
                    <button type="button" onclick="setOpenChannelStandard('IPC_UPC')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'IPC_UPC' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply IPC/UPC</button>
                    <button type="button" onclick="setOpenChannelStandard('BS_EN')" class="px-2.5 py-1 rounded-lg font-bold border ${p.standard === 'BS_EN' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'} cursor-pointer">Apply BS EN 12056-3</button>
                    <button type="button" onclick="setOpenChannelStandard('CONSERVATIVE')" class="px-2.5 py-1 rounded-lg font-bold border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 cursor-pointer">Conservative Max</button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-xs border-collapse">
                    <thead>
                        <tr class="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase text-slate-500">
                            <th class="py-1.5 pr-2 text-left">Criterion</th>
                            <th class="py-1.5 px-2 text-left">EIT Thailand / ASPE</th>
                            <th class="py-1.5 px-2 text-left">IPC / UPC</th>
                            <th class="py-1.5 px-2 text-left">BS EN 12056-3</th>
                            <th class="py-1.5 pl-2 text-left">Status &amp; Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.conflicts.map(c => `
                            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                                <td class="py-2 pr-2 font-bold whitespace-nowrap">${esc(c.topic)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.eitVal)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.ipcVal)}</td>
                                <td class="py-2 px-2 font-mono text-[11px]">${esc(c.bsenVal)}</td>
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

    // 8. Step 5: Report Summary Tables
    const repZonesBody = document.getElementById('oc_report_zones_body');
    if (repZonesBody) {
        repZonesBody.innerHTML = res.zones.map(sz => `
            <tr class="border-b border-slate-100 dark:border-slate-700/60">
                <td class="py-2 pr-2 font-bold">${esc(sz.zone.name)}</td>
                <td class="py-2 px-2 text-slate-500">${esc(sz.zone.kind)}</td>
                <td class="py-2 px-2 font-mono text-right">${sz.effPlanWallM2.toFixed(1)} m&sup2;</td>
                <td class="py-2 px-2 font-mono text-right">${sz.effBsenM2.toFixed(1)} m&sup2;</td>
                <td class="py-2 px-2 font-mono text-right">${sz.zone.runoffC.toFixed(2)}</td>
                <td class="py-2 pl-2 font-mono text-right font-bold text-sky-600 dark:text-sky-400">${sz.qActiveLps.toFixed(1)} L/s</td>
            </tr>
        `).join('');
    }
    setTxt('oc_rep_geom_summary', `${res.sizeLabel} • Material: ${res.material.label} (n=${p.manningN}) • Slope ${p.slopePct}% • y = ${Math.round(res.hydraulics.yNormalMm)} mm (${Math.round(res.hydraulics.fillPct)}%) • V = ${res.hydraulics.velMs.toFixed(2)} m/s (${res.statusText})`);
    setTxt('oc_rep_outlet_summary', p.mode === 'roof_gutter'
        ? `${res.outlets.usedOutlets} × ${res.outlets.leaderSpec.label} (${res.outlets.totalOutletCapLps.toFixed(1)} L/s) • Emergency: ${res.outlets.scupperCount} × ${res.outlets.singleScupperWidthMm}×${p.scupperHeightMm} mm scuppers`
        : `Self-cleansing: ${res.hydraulics.selfCleansingOk ? 'PASS' : 'LOW VEL'} • Scour: ${res.hydraulics.scourOk ? 'PASS' : 'HIGH VEL'} • Grating: ${res.outlets.gratingOk ? 'PASS' : 'CHECK'}`);
    setTxt('oc_rep_std_summary', `EIT ${res.rainfall.qEitBasisLps.toFixed(1)} L/s | IPC ${res.rainfall.qIpcBasisLps.toFixed(1)} L/s | BS EN ${res.rainfall.qBsenBasisLps.toFixed(1)} L/s (Level Q_L = ${res.hydraulics.bsenAllowQL.toFixed(1)} L/s)`);

    // 9. Chart & SSOT Publish
    if (typeof drawOpenChannelChart === 'function') {
        drawOpenChannelChart('openChannelChart', res);
    }
    if (window.MagicStore) {
        window.MagicStore.publish({
            openChannelFlowLps: Number(res.rainfall.qDesignLps.toFixed(2)),
            openChannelSizeText: res.sizeLabel,
            openChannelVelMs: Number(res.hydraulics.velMs.toFixed(2)),
            openChannelFillPct: Math.round(res.hydraulics.fillPct)
        }, 'openChannelPage');
    }
}

function calcOpenChannel() {
    renderOpenChannelDesigner();
}

function syncOpenChannelToStorm(navigateAfter = false) {
    const res = window._lastOpenChannelSolution || solveOpenChannelHydraulics();
    const p = res.project;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set('storm_province', p.province);
    set('storm_area', Math.round(res.rainfall.sumPlanArea));
    set('storm_intensity', Math.round(res.rainfall.activeIntensity));
    set('storm_c', res.rainfall.weightedC.toFixed(2));
    if (typeof calcStorm === 'function') calcStorm();
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast(`Synced ${res.rainfall.qDesignLps.toFixed(1)} L/s (${Math.round(res.rainfall.sumPlanArea)} m²) to Storm Drainage Sizer`, 'success');
    }
    if (navigateAfter && typeof switchView === 'function') switchView('stormPage');
}

function buildOpenChannelExportSheetsData(resInput) {
    const res = resInput || window._lastOpenChannelSolution || solveOpenChannelHydraulics();
    const safe = window.sanitizeSpreadsheetCell || (v => v);
    const p = res.project;

    const summaryRows = [
        ['M.A.G.I.C. OPEN CHANNEL & ROOF GUTTER DESIGN REPORT'],
        ['Project Title', safe(p.projectTitle), 'System Mode', safe(p.mode === 'roof_gutter' ? 'Roof Gutter & Downspouts' : 'Site Open Channel / U-Drain')],
        ['Design Standard', safe(p.standard), 'Location (IDF)', safe(`${p.province} (${p.returnPeriodYr}-yr, ${res.rainfall.activeIntensity} mm/hr)`)],
        ['Profile & Size', safe(res.sizeLabel), 'Material / Manning n', safe(`${res.material.label} (n=${p.manningN})`)],
        ['Slope (%)', p.slopePct, 'Run Length (m)', p.lengthM],
        ['Design Runoff (L/s)', Number(res.rainfall.qDesignLps.toFixed(2)), 'Design Runoff (m³/h)', Number(res.rainfall.qDesignM3h.toFixed(2))],
        ['Normal Depth y (mm)', Number(res.hydraulics.yNormalMm.toFixed(1)), 'Fill Ratio (%)', Number(res.hydraulics.fillPct.toFixed(1))],
        ['Freeboard (mm)', Number(res.hydraulics.freeboardMm.toFixed(1)), 'Velocity (m/s)', Number(res.hydraulics.velMs.toFixed(2))],
        ['Froude Number', Number(res.hydraulics.froude.toFixed(2)), 'Compliance Status', safe(res.statusText)],
        ['Primary Outlets', safe(`${res.outlets.usedOutlets} x ${res.outlets.leaderSpec.label}`), 'Emergency Overflow', safe(`${res.outlets.scupperCount} x ${res.outlets.singleScupperWidthMm}x${p.scupperHeightMm} mm`)]
    ];

    const zoneRows = [
        ['CATCHMENT ZONES SCHEDULE'],
        ['Zone Name', 'Type', 'L (m)', 'W (m)', 'Pitch (deg)', 'Wall Ht (m)', 'Runoff C', 'EIT/IPC Area (m²)', 'BS EN Eff. Area (m²)', 'Active Flow (L/s)'],
        ...res.zones.map(sz => [
            safe(sz.zone.name),
            safe(sz.zone.kind),
            sz.zone.lengthM,
            sz.zone.widthM,
            sz.zone.pitchDeg,
            sz.zone.wallHeightM,
            sz.zone.runoffC,
            Number(sz.effPlanWallM2.toFixed(1)),
            Number(sz.effBsenM2.toFixed(1)),
            Number(sz.qActiveLps.toFixed(2))
        ]),
        ['TOTAL', '', '', '', '', '', Number(res.rainfall.weightedC.toFixed(2)), Number(res.rainfall.sumPlanArea.toFixed(1)), Number(res.rainfall.sumBsenArea.toFixed(1)), Number(res.rainfall.qDesignLps.toFixed(2))]
    ];

    const stdRows = [
        ['MULTI-STANDARD COMPARISON (EIT / IPC / UPC / ASPE / BS EN 12056-3)'],
        ['Criterion', 'EIT Thailand / ASPE', 'IPC / UPC', 'BS EN 12056-3', 'Status', 'Engineering Note'],
        ...res.conflicts.map(c => [safe(c.topic), safe(c.eitVal), safe(c.ipcVal), safe(c.bsenVal), safe(c.isConflict ? 'DIFFERENCE' : 'MATCH'), safe(c.note)])
    ];

    return { summaryRows, zoneRows, stdRows };
}

function exportOpenChannelExcel() {
    if (typeof XLSX === 'undefined') {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Excel library is still loading; please retry.', 'warning');
        return;
    }
    const res = window._lastOpenChannelSolution || solveOpenChannelHydraulics();
    const { summaryRows, zoneRows, stdRows } = buildOpenChannelExportSheetsData(res);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), '01_Executive_Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(zoneRows), '02_Catchment_Zones');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(stdRows), '03_Hydraulics_Standards');
    const safeCode = (res.project.projectTitle || 'OpenChannel').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, `MAGIC_ChannelGutter_${safeCode}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported 3-sheet Open Channel & Gutter Workbook (.xlsx)', 'success');
}

function buildOpenChannelReportExtraHtml() {
    const res = window._lastOpenChannelSolution || solveOpenChannelHydraulics();
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    return `
        <div class="mt-6 space-y-5">
            <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-300 pb-1 mb-2">Catchment Zones &amp; Runoff Summary (${esc(res.project.projectTitle)})</h3>
                <table class="w-full text-[11px] border-collapse">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 border-b border-slate-300">
                            <th class="p-1.5 text-left">Zone</th>
                            <th class="p-1.5 text-left">Type</th>
                            <th class="p-1.5 text-right">EIT/IPC Area</th>
                            <th class="p-1.5 text-right">BS EN Eff. Area</th>
                            <th class="p-1.5 text-right">C</th>
                            <th class="p-1.5 text-right">Runoff Flow</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.zones.map(sz => `
                            <tr class="border-b border-slate-200">
                                <td class="p-1.5 font-bold">${esc(sz.zone.name)}</td>
                                <td class="p-1.5">${esc(sz.zone.kind)}</td>
                                <td class="p-1.5 text-right font-mono">${sz.effPlanWallM2.toFixed(1)} m&sup2;</td>
                                <td class="p-1.5 text-right font-mono">${sz.effBsenM2.toFixed(1)} m&sup2;</td>
                                <td class="p-1.5 text-right font-mono">${sz.zone.runoffC.toFixed(2)}</td>
                                <td class="p-1.5 text-right font-mono font-bold">${sz.qActiveLps.toFixed(1)} L/s</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">Section Geometry &amp; Outlets</div>
                    <div><strong>Profile:</strong> ${esc(res.sizeLabel)} (${esc(res.material.label)}, n=${res.project.manningN})</div>
                    <div><strong>Depth / Freeboard:</strong> y = ${Math.round(res.hydraulics.yNormalMm)} mm (${Math.round(res.hydraulics.fillPct)}%) | FB = ${Math.round(res.hydraulics.freeboardMm)} mm</div>
                    <div><strong>Velocity / Froude:</strong> ${res.hydraulics.velMs.toFixed(2)} m/s (Fr ${res.hydraulics.froude.toFixed(2)}) &bull; <strong>Status:</strong> ${esc(res.statusText)}</div>
                    <div><strong>Outlets / Scuppers:</strong> ${res.outlets.usedOutlets}&times;${esc(res.outlets.leaderSpec.label)} | ${res.outlets.scupperCount}&times;${res.outlets.singleScupperWidthMm}&times;${res.project.scupperHeightMm} mm</div>
                </div>
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-500 mb-1">Standard Comparison (EIT / IPC / ASPE / BS EN 12056-3)</div>
                    ${res.conflicts.map(c => `<div class="mb-1"><strong>${esc(c.topic)}:</strong> EIT ${esc(c.eitVal)} | IPC ${esc(c.ipcVal)} | BS EN ${esc(c.bsenVal)}</div>`).join('')}
                </div>
            </div>
        </div>
    `;
}

function printOpenChannelReport() {
    if (window.MagicIO && typeof window.MagicIO.exportSeparationReport === 'function') {
        window.MagicIO.exportSeparationReport('openChannelPage', 'print');
    } else {
        window.print();
    }
}

function getOpenChannelProjectData() {
    return JSON.parse(JSON.stringify(window.openChannelProject || createDefaultOpenChannelProject('factory_box')));
}

function setOpenChannelProjectData(data) {
    window.openChannelProject = normalizeOpenChannelProject(data);
    saveOpenChannelProject();
    if (document.getElementById('oc_step_1')) renderOpenChannelDesigner();
}

