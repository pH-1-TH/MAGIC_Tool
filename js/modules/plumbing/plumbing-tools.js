// ============================================================================
// Plumbing & Sanitary Modules 15–17: Water Demand, Storm Drainage & Retention Pond
// File: js/modules/plumbing/plumbing-tools.js
// ============================================================================

function populateWSFUTable() {
    const body = document.getElementById('wsfu_table_body');
    if (!body) return;
    const defaultQtys = { wc_fv: 4, wc_ft: 0, lav: 6, uri: 2, shw: 1, snk: 2 };
    body.innerHTML = wsfuData.map((f, idx) => `
    <tr class="border-b border-slate-100 dark:border-slate-700/60">
        <td class="py-2 font-medium">${f.name}</td>
        <td class="py-2 text-center text-slate-400">${f.unit}</td>
        <td class="py-2 text-center">
            <input type="number" id="qty_${f.id}" value="${defaultQtys[f.id] ?? (idx === 0 ? 4 : (idx === 2 ? 6 : 2))}" min="0" class="w-16 p-1 text-center border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none" oninput="calcWater()">
        </td>
        <td class="py-2 text-right font-mono font-bold text-cyan-600 dark:text-cyan-400" id="sub_${f.id}">0.0</td>
    </tr>
`).join('');
}

function applyWsfuPreset(preset) {
    const presets = {
        office: [6, 0, 8, 4, 0, 2],
        condo:  [0, 24, 24, 0, 24, 24],
        mall:   [16, 4, 20, 10, 2, 8],
        clear:  [0, 0, 0, 0, 0, 0]
    };
    const vals = presets[preset] || presets.office;
    wsfuData.forEach((f, idx) => {
        const el = document.getElementById(`qty_${f.id}`);
        if (el) el.value = vals[idx] ?? 0;
    });
    const curveEl = document.getElementById('wsfu_curve');
    if (curveEl && preset === 'condo') curveEl.value = 'B';
    else if (curveEl && (preset === 'office' || preset === 'mall')) curveEl.value = 'A';
    calcWater();
}

function calcWater() {
    let total = 0;
    wsfuData.forEach(f => {
        const el = document.getElementById(`qty_${f.id}`);
        const qty = el ? (parseInt(el.value) || 0) : 0;
        const sub = qty * f.unit;
        const subEl = document.getElementById(`sub_${f.id}`);
        if (subEl) subEl.innerText = sub.toFixed(1);
        total += sub;
    });
    const totEl = document.getElementById('wsfu_total');
    if (totEl) totEl.innerText = total.toFixed(1);

    const curve = document.getElementById('wsfu_curve')?.value || 'A';
    let gpm = 0;
    if (curve === 'A') {
        gpm = 10 + 0.25 * total + 0.00008 * Math.pow(total, 1.9);
    } else {
        gpm = 5 + 0.18 * total + 0.00004 * Math.pow(total, 1.9);
    }
    if (total === 0) gpm = 0;

    const lps = gpm * 0.06309;
    document.getElementById('wsfu_res_gpm').innerText = `${gpm.toFixed(1)} GPM`;
    document.getElementById('wsfu_res_lps').innerText = `${lps.toFixed(2)} L/s`;

    const hrs = parseFloat(document.getElementById('wsfu_tank_hrs')?.value) || 24;
    const vol_m3 = (gpm * 0.003785 * 60 * 0.4) * hrs;
    document.getElementById('wsfu_res_tank_m3').innerText = `${vol_m3.toFixed(1)} m³`;
    document.getElementById('wsfu_res_tank_gal').innerText = `${Math.round(vol_m3 * 264.17).toLocaleString()} US Gal`;

    // Main supply pipe size recommendation (target v <= 2.0 m/s)
    const stdPipes = [20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200];
    const flowM3s = lps / 1000;
    let recPipe = stdPipes[0];
    let vel = 0;
    if (flowM3s > 0) {
        recPipe = stdPipes.find(d => (flowM3s / (Math.PI * Math.pow(d / 2000, 2))) <= 2.0) || 200;
        vel = flowM3s / (Math.PI * Math.pow(recPipe / 2000, 2));
    }
    const pipeEl = document.getElementById('wsfu_res_pipe');
    const velEl = document.getElementById('wsfu_res_vel');
    if (pipeEl) pipeEl.innerText = total > 0 ? `Ø${recPipe} mm` : '-- mm';
    if (velEl) velEl.innerText = total > 0 ? `Velocity: ${vel.toFixed(2)} m/s` : 'Target ≤ 2.0 m/s';

    drawWsfuChart(total, gpm, curve);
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



const _origCalcWater = calcWater;
calcWater = function() {
    _origCalcWater();
    if (window.MagicStore) {
        const wsfu = parseFloat(document.getElementById('wsfu_total')?.innerText) || 0;
        const gpm = parseFloat(document.getElementById('wsfu_res_gpm')?.innerText) || 0;
        const tank = parseFloat(document.getElementById('wsfu_res_tank_m3')?.innerText) || 0;
        window.MagicStore.publish({
            waterTotalWsfu: wsfu,
            waterPeakGpm: gpm,
            waterTankM3: tank
        }, 'waterDemandPage');
    }
};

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
                        <div class="flex items-center gap-2 flex-wrap flex-1 min-w-[200px]">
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

