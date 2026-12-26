// ============================================================================
// Fire Protection Module: Fire Zone Summary & Riser Schedule
// Aggregates Building Sprinkler Designer (#sprinklerPage), Warehouse & In-Rack
// Sprinkler Designer (#warehouseSprinklerPage), and Custom Fire Zones with:
//   - Per-Zone Riser / ZCV Tag Assignment & NFPA 13 §4.5.1 Area Rollup
//   - Sprinkler Type, Head Count, Differential Pressures, Actual Over-Discharge Flow
//   - Dual / SI / IP Unit Mode Toggle
//   - Design Criteria & Exact NFPA 13 (2022) / EIT 3002-51 / FM Table Refs
//   - Sprinkler Type BOM & Mandatory Spare Head Stock (NFPA 13 §16.2.7.5)
//   - ZCV Riser Trim, Valve & Seismic Device Checklist (§16.9–16.14, Ch. 18)
//   - Printable NFPA 13 §28.4.2 / §29.5 Hydraulic Design Information Signs
//   - Automated Engineering Recommendations & Code Advisory Engine
// File: js/modules/fire/fire-zone-summary.js
// ============================================================================

const FZS_STORAGE_KEY = 'magic_fire_zone_summary_v1';

const CUSTOM_FIRE_ZONE_PRESETS = {
    deluge_gen: {
        name: 'Generator Room (Deluge)',
        floor: '1F',
        areaM2: 120,
        hazard: 'EH1',
        systemType: 'Deluge',
        kFactor: 8.0,
        response: 'Open',
        orientation: 'Upright',
        tempC: 0,
        totalHeads: 12,
        activeHeads: 12,
        pEndHeadPsi: 25,
        dpPipePsi: 14,
        dpElevPsi: 5,
        dpValveSafetyPsi: 18,
        flowPerHeadGpm: 40.0,
        hoseGpm: 500,
        durationMin: 90,
        maxVelFps: 14.5,
        cFactor: 120,
        designCriteria: '0.30 gpm/ft² (12.2 mm/min) all heads open',
        tableRef: 'NFPA 13 (2022) §8.4, T.19.2.3.1.1, T.19.2.3.1.2'
    },
    preaction_dc: {
        name: 'Data Center / Server Room',
        floor: '3F',
        areaM2: 200,
        hazard: 'OH1',
        systemType: 'Double-Interlock Preaction',
        kFactor: 5.6,
        response: 'QR',
        orientation: 'Pendent',
        tempC: 68,
        totalHeads: 16,
        activeHeads: 12,
        pEndHeadPsi: 12.1,
        dpPipePsi: 16,
        dpElevPsi: 11,
        dpValveSafetyPsi: 18,
        flowPerHeadGpm: 19.5,
        hoseGpm: 250,
        durationMin: 60,
        maxVelFps: 12.2,
        cFactor: 100,
        designCriteria: '0.15 gpm/ft² × 1,950 ft² (+30% dry/preact.)',
        tableRef: 'NFPA 13 (2022) §8.3, §19.2.3.2.5, T.28.2.4.8.1 (C=100)'
    },
    water_spray_tx: {
        name: 'Transformer Bay (Water Spray)',
        floor: 'G',
        areaM2: 65,
        hazard: 'EH1',
        systemType: 'Water Spray (Deluge)',
        kFactor: 5.6,
        response: 'Open',
        orientation: 'Directional',
        tempC: 0,
        totalHeads: 14,
        activeHeads: 14,
        pEndHeadPsi: 30,
        dpPipePsi: 18,
        dpElevPsi: 4,
        dpValveSafetyPsi: 18,
        flowPerHeadGpm: 30.7,
        hoseGpm: 250,
        durationMin: 60,
        maxVelFps: 15.8,
        cFactor: 120,
        designCriteria: '0.25 gpm/ft² envelope / 0.15 gpm/ft² oil pool',
        tableRef: 'NFPA 15 / NFPA 13 (2022) T.7.2.2.1'
    },
    atrium_sw: {
        name: 'Atrium / Lobby Sidewall',
        floor: '1F',
        areaM2: 96,
        hazard: 'LH',
        systemType: 'Wet Pipe',
        kFactor: 5.6,
        response: 'QR',
        orientation: 'Sidewall',
        tempC: 68,
        totalHeads: 8,
        activeHeads: 8,
        pEndHeadPsi: 12.0,
        dpPipePsi: 10,
        dpElevPsi: 4.5,
        dpValveSafetyPsi: 18,
        flowPerHeadGpm: 19.4,
        hoseGpm: 100,
        durationMin: 30,
        maxVelFps: 10.4,
        cFactor: 120,
        designCriteria: '0.10 gpm/ft² / 1,500 ft² (std. sidewall)',
        tableRef: 'NFPA 13 (2022) §10.3, T.10.3.4.2.1, T.19.2.3.1.1'
    },
    dry_dock: {
        name: 'Loading Dock (Dry Pipe)',
        floor: '1F',
        areaM2: 240,
        hazard: 'OH2',
        systemType: 'Dry Pipe',
        kFactor: 8.0,
        response: 'SR',
        orientation: 'Upright',
        tempC: 79,
        totalHeads: 20,
        activeHeads: 16,
        pEndHeadPsi: 11.2,
        dpPipePsi: 21,
        dpElevPsi: 6,
        dpValveSafetyPsi: 20,
        flowPerHeadGpm: 26.8,
        hoseGpm: 250,
        durationMin: 90,
        maxVelFps: 15.1,
        cFactor: 100,
        designCriteria: '0.20 gpm/ft² × 1,950 ft² (+30% dry area)',
        tableRef: 'NFPA 13 (2022) §8.2, §19.2.3.2.5, T.28.2.4.8.1 (C=100)'
    }
};
window.CUSTOM_FIRE_ZONE_PRESETS = CUSTOM_FIRE_ZONE_PRESETS;

function createDefaultFireZoneSummaryProject() {
    return {
        includeBuilding: true,
        includeWarehouse: true,
        includeCustom: true,
        unitMode: 'DUAL', // 'DUAL' | 'SI' | 'IP'
        hazardFilter: 'ALL',
        searchQuery: '',
        sortBy: 'default',
        editingCustomId: '',
        zoneOverrides: {}, // { [zoneId]: { zcvTag: 'ZCV-01' } }
        customZones: []
    };
}

function normalizeCustomFireZone(raw, idx = 0) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const haz = ['LH', 'OH1', 'OH2', 'EH1', 'EH2', 'STORAGE'].includes(r.hazard) ? r.hazard : 'OH1';
    const kFactor = Math.max(1.4, Math.min(33.6, Number(r.kFactor) || 5.6));
    const pEndHeadPsi = Math.max(7, Math.min(175, Number(r.pEndHeadPsi) || 15));
    const totalHeads = Math.max(1, Math.min(5000, Math.round(Number(r.totalHeads) || 10)));
    const activeHeads = Math.max(1, Math.min(totalHeads, Math.round(Number(r.activeHeads) || Math.min(totalHeads, 8))));
    const calcQ = kFactor * Math.sqrt(pEndHeadPsi);
    return {
        id: String(r.id || `cz_${Date.now()}_${idx}`).replace(/[^A-Za-z0-9_-]/g, '_'),
        name: String(r.name || `Custom Zone ${idx + 1}`).slice(0, 70),
        floor: String(r.floor || '1F').slice(0, 20),
        areaM2: Math.max(1, Math.min(50000, Number(r.areaM2) || 100)),
        hazard: haz,
        systemType: String(r.systemType || 'Wet Pipe').slice(0, 40),
        kFactor,
        response: ['QR', 'SR', 'Open', 'ESFR', 'CMSA'].includes(r.response) ? r.response : 'SR',
        orientation: ['Pendent', 'Upright', 'Sidewall', 'Directional'].includes(r.orientation) ? r.orientation : 'Upright',
        tempC: Math.max(0, Math.min(343, Number(r.tempC ?? 68))),
        totalHeads,
        activeHeads,
        pEndHeadPsi,
        dpPipePsi: Math.max(0, Math.min(150, Number(r.dpPipePsi ?? 12))),
        dpElevPsi: Math.max(0, Math.min(200, Number(r.dpElevPsi ?? 5))),
        dpValveSafetyPsi: Math.max(0, Math.min(60, Number(r.dpValveSafetyPsi ?? 18))),
        flowPerHeadGpm: Math.max(1, Number(r.flowPerHeadGpm) || Number(calcQ.toFixed(1))),
        hoseGpm: Math.max(0, Math.min(2000, Number(r.hoseGpm ?? 250))),
        durationMin: Math.max(15, Math.min(240, Number(r.durationMin ?? 60))),
        maxVelFps: Math.max(0, Math.min(60, Number(r.maxVelFps ?? 12))),
        cFactor: [100, 120, 140, 150].includes(Number(r.cFactor)) ? Number(r.cFactor) : 120,
        designCriteria: String(r.designCriteria || 'Custom Hydraulic Basis').slice(0, 120),
        tableRef: String(r.tableRef || 'NFPA 13 (2022) T.7.2.2.1 / User Defined').slice(0, 140)
    };
}

function normalizeZoneOverrides(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 200).forEach(k => {
        if (!/^[A-Za-z0-9_-]+$/.test(k)) return;
        const v = raw[k];
        if (!v || typeof v !== 'object') return;
        const tag = String(v.zcvTag || '').trim().toUpperCase().slice(0, 20);
        if (tag) out[k] = { zcvTag: tag };
    });
    return out;
}

function normalizeFireZoneSummaryProject(raw) {
    const base = createDefaultFireZoneSummaryProject();
    if (!raw || typeof raw !== 'object') return base;
    return {
        includeBuilding: raw.includeBuilding !== false,
        includeWarehouse: raw.includeWarehouse !== false,
        includeCustom: raw.includeCustom !== false,
        unitMode: ['DUAL', 'SI', 'IP'].includes(raw.unitMode) ? raw.unitMode : 'DUAL',
        hazardFilter: ['ALL', 'LH', 'OH1', 'OH2', 'EH1', 'EH2', 'STORAGE'].includes(raw.hazardFilter) ? raw.hazardFilter : 'ALL',
        searchQuery: String(raw.searchQuery || '').slice(0, 80),
        sortBy: ['default', 'flow_desc', 'press_desc', 'heads_desc', 'dp_desc'].includes(raw.sortBy) ? raw.sortBy : 'default',
        editingCustomId: String(raw.editingCustomId || ''),
        zoneOverrides: normalizeZoneOverrides(raw.zoneOverrides),
        customZones: Array.isArray(raw.customZones) ? raw.customZones.slice(0, 50).map((z, i) => normalizeCustomFireZone(z, i)) : []
    };
}

function loadFireZoneSummaryProject() {
    try {
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(FZS_STORAGE_KEY);
            if (saved) return normalizeFireZoneSummaryProject(JSON.parse(saved));
        }
    } catch { }
    return createDefaultFireZoneSummaryProject();
}

function saveFireZoneSummaryProject() {
    try {
        if (typeof localStorage !== 'undefined' && window.fireZoneSummaryProject) {
            localStorage.setItem(FZS_STORAGE_KEY, JSON.stringify(window.fireZoneSummaryProject));
        }
    } catch { }
}

window.fireZoneSummaryProject = loadFireZoneSummaryProject();

// ----------------------------------------------------------------------------
// Unit Formatting & Helper Functions
// ----------------------------------------------------------------------------
function fmtFzsPress(psi, mode = 'DUAL', decPsi = 1) {
    const p = Number(psi) || 0;
    const bar = p * 0.0689476;
    if (mode === 'SI') return { primary: `${bar.toFixed(2)} bar`, sub: `${p.toFixed(decPsi)} psi` };
    if (mode === 'IP') return { primary: `${p.toFixed(decPsi)} psi`, sub: '' };
    return { primary: `${p.toFixed(decPsi)} psi`, sub: `${bar.toFixed(2)} bar` };
}

function fmtFzsFlow(gpm, mode = 'DUAL') {
    const q = Number(gpm) || 0;
    const lpm = q * 3.78541;
    const m3h = q * 0.227125;
    if (mode === 'SI') return { primary: `${Math.round(lpm).toLocaleString()} LPM`, sub: `${m3h.toFixed(1)} m³/h` };
    if (mode === 'IP') return { primary: `${Math.round(q).toLocaleString()} GPM`, sub: '' };
    return { primary: `${Math.round(q).toLocaleString()} GPM`, sub: `${Math.round(lpm).toLocaleString()} LPM` };
}

function fmtFzsArea(m2, mode = 'DUAL') {
    const a = Number(m2) || 0;
    const ft2 = a / 0.092903;
    if (mode === 'IP') return `${Math.round(ft2).toLocaleString()} ft²`;
    return `${Math.round(a).toLocaleString()} m²`;
}

function fmtFzsVol(m3, mode = 'DUAL') {
    const v = Number(m3) || 0;
    const gal = v / 0.00378541178;
    if (mode === 'IP') return `${Math.round(gal).toLocaleString()} gal`;
    if (mode === 'SI') return `${v.toFixed(1)} m³`;
    return `${v.toFixed(1)} m³ (${Math.round(gal).toLocaleString()} gal)`;
}

function defaultZcvTagForZone(z, customIdx = 0) {
    if (z.source === 'Warehouse') return 'ZCV-WH1';
    if (z.source === 'In-Rack') return 'ZCV-IRAS1';
    if (z.source === 'Custom') return `ZCV-C${customIdx + 1}`;
    const cleanFl = String(z.floor || '1F').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || '1F';
    return `ZCV-${cleanFl}`;
}

function parseFloorNumber(floorStr, defaultTopFloor = 1) {
    const s = String(floorStr || '').toUpperCase().trim();
    if (!s) return defaultTopFloor;
    const rangeParts = s.split(/[-–—]/).map(t => t.trim());
    let maxFl = null;
    for (const tok of rangeParts) {
        let val = null;
        let m;
        if ((m = tok.match(/^B(\d+)/))) val = -parseInt(m[1], 10);
        else if (tok === 'G' || tok === 'GF' || tok === 'GROUND') val = 1;
        else if (tok === 'M' || tok === 'MEZZ') val = 1.5;
        else if (tok === 'RF' || tok === 'ROOF') val = defaultTopFloor;
        else if ((m = tok.match(/(\d+)\s*F?/))) val = parseInt(m[1], 10);
        if (val !== null && (maxFl === null || val > maxFl)) maxFl = val;
    }
    return maxFl !== null ? maxFl : defaultTopFloor;
}

function getBulbColorByTemp(tempC) {
    const t = Number(tempC);
    if (!t || t <= 0) return 'Open';
    if (t <= 60) return 'Orange';
    if (t <= 72) return 'Red';
    if (t <= 85) return 'Yellow';
    if (t <= 105) return 'Green';
    if (t <= 155) return 'Blue';
    if (t <= 200) return 'Purple';
    return 'Black';
}

function getMetricKFactor(kIp) {
    const nfpaApi = (typeof window !== 'undefined' && window.NFPA_SPRINKLER_DATA) ? window.NFPA_SPRINKLER_DATA : null;
    if (nfpaApi && Array.isArray(nfpaApi.kFactors)) {
        const hit = nfpaApi.kFactors.find(r => Math.abs(r.k - Number(kIp)) < 0.25);
        if (hit) return hit.kSi;
    }
    return Math.round(Number(kIp) * 14.4);
}

// ----------------------------------------------------------------------------
// Core Aggregator, Over-Discharge, Per-Riser Rollup, BOM & Advisory Engine
// ----------------------------------------------------------------------------
function buildFireZoneSummary(projInput) {
    const cfg = normalizeFireZoneSummaryProject(projInput || window.fireZoneSummaryProject);
    const nfpaApi = (typeof window !== 'undefined' && window.NFPA_SPRINKLER_DATA) ? window.NFPA_SPRINKLER_DATA : null;
    const fmApi = (typeof window !== 'undefined' && window.FM_SPRINKLER_DATA) ? window.FM_SPRINKLER_DATA : null;

    const allZones = [];

    // 1. Building Sprinkler Designer Zones
    if (cfg.includeBuilding && typeof solveSprinklerBuilding === 'function') {
        const bRes = solveSprinklerBuilding(window.sprinklerProject);
        const bp = bRes.project;
        const layout = bRes.pipingLayout || { branchSplit: true, branchLenFactor: 0.5, crossLenFactor: 0.5, crossFlowFactor: 0.5, shortLabel: 'Central Feed' };

        bRes.rooms.forEach((s, idx) => {
            const flNum = parseFloorNumber(s.room.floor, bp.floors);
            const floorBaseElevM = flNum >= 1 ? (flNum - 1) * bp.floorHeightM : flNum * bp.floorHeightM;
            const headElevM = Math.max(0, (floorBaseElevM + Math.min(bp.floorHeightM - 0.3, s.room.ceilingM)) - bp.pumpElevM);
            const dpElevPsi = headElevM * 3.28084 * 0.433;

            const branchAxisHeads = bp.pipingLayout === 'central_feed' ? s.rows : s.cols;
            const fullBranchHeads = Math.min(s.designHeadsRemote, Math.max(2, Math.min(6, branchAxisHeads)));
            const branchHeads = layout.branchSplit ? Math.max(1, Math.ceil(fullBranchHeads / 2)) : fullBranchHeads;
            const qBranchGpm = branchHeads * s.qHeadGpm;
            const qCrossGpm = s.roomRemoteGpm * layout.crossFlowFactor;
            const qImbGpm = s.roomRemoteGpm * (1 + bp.hydImbalancePct / 100);

            let dpPipePsi = 0;
            let maxVelFps = 0;
            let maxVelMs = 0;
            if (typeof calcHazenWilliamsSegment === 'function') {
                const segB = calcHazenWilliamsSegment(qBranchGpm, bp.branchDn, Math.max(1.5, bp.branchLenM * layout.branchLenFactor), bp.fittingFactorPct, bp.cFactor);
                const segC = calcHazenWilliamsSegment(qCrossGpm, bp.crossDn, Math.max(2.0, bp.crossLenM * layout.crossLenFactor), bp.fittingFactorPct, bp.cFactor);
                const segM = calcHazenWilliamsSegment(qImbGpm, bp.mainDn, bp.mainLenM + headElevM, bp.fittingFactorPct, bp.cFactor);
                dpPipePsi = segB.lossPsi + segC.lossPsi + segM.lossPsi;
                maxVelFps = Math.max(segB.velFps, segC.velFps, segM.velFps);
                maxVelMs = Math.max(segB.velMs, segC.velMs, segM.velMs);
            }

            const dpValveSafetyPsi = bp.valveLossPsi + bp.safetyCushionPsi;
            const dpHydPsi = dpPipePsi + dpElevPsi + dpValveSafetyPsi;
            const pReqPsi = s.pHeadPsi + dpHydPsi;

            const kSi = getMetricKFactor(s.room.kFactor);
            const bulbColor = getBulbColorByTemp(s.room.tempC);
            const spRef = nfpaApi ? nfpaApi.lookupNfpa13BuildingHazard(s.hazard.code).spacing.tableRef : 'Table 10.2.4.2.1';
            const fmHc = fmApi ? fmApi.hazardToFmHc(s.hazard.code) : (s.hazard.code === 'LH' ? 'HC-1' : (s.hazard.code.startsWith('OH') ? 'HC-2' : 'HC-3'));

            const durationMin = bp.durationBasis === 'NFPA'
                ? s.hazard.nfpaDurationMin
                : (bp.durationBasis === 'FM' ? (s.hazard.code === 'LH' ? (bRes.isHighRise ? 60 : 30) : (s.hazard.code.startsWith('OH') ? 60 : (s.hazard.code === 'EH1' ? 90 : 120))) : (bp.durationBasis === 'CUSTOM' ? bp.customDurationMin : Math.max(s.hazard.eitDurationMin, bRes.isHighRise ? 60 : 0)));

            allZones.push({
                id: `bldg_${s.room.id}`,
                source: 'Building',
                sourceId: s.room.id,
                order: idx,
                zoneName: s.room.name + (s.room.qty > 1 ? ` (×${s.room.qty})` : ''),
                floor: s.room.floor,
                areaM2: s.totalAreaM2,
                singleRoomAreaM2: s.areaM2,
                hazard: s.hazard.code,
                hazardLabel: s.hazard.shortLabel,
                systemType: bp.cFactor === 100 ? 'Dry / Old Steel' : 'Wet Pipe',
                kFactor: s.room.kFactor,
                kSi,
                response: s.room.response,
                orientation: s.room.orientation,
                tempC: s.room.tempC,
                bulbColor,
                sprinklerType: `K-${s.room.kFactor} (${kSi}) ${s.room.response} ${s.room.orientation} ${s.room.tempC}°C (${bulbColor})`,
                totalHeads: s.totalHeads,
                activeHeads: s.designHeadsRemote,
                pEndHeadPsi: s.pHeadPsi,
                dpPipePsi,
                dpElevPsi,
                dpValveSafetyPsi,
                dpHydPsi,
                pReqPsi,
                flowPerHeadGpm: s.qHeadGpm,
                flowZoneGpm: qImbGpm,
                flowZoneBaseGpm: s.roomRemoteGpm,
                hoseGpm: bp.standpipeMode === 'none' ? 0 : s.hazard.nfpaHoseGpm,
                durationMin,
                maxVelFps,
                maxVelMs,
                cFactor: bp.cFactor,
                headElevM,
                minSpacingViolation: s.minSpacingViolation,
                statusText: s.statusText,
                designCriteria: `${s.hazard.densityGpmFt2.toFixed(2)} gpm/ft² (${s.hazard.densityMmMin.toFixed(1)} mm/min) / ${s.hazard.areaFt2} ft² (${s.hazard.areaM2.toFixed(0)} m²) • S=${s.sx.toFixed(2)}×${s.sy.toFixed(2)} m`,
                tableRef: `NFPA 13 (2022) T.19.2.3.1.1, T.19.2.3.1.2, ${spRef}, T.7.2.2.1, T.7.2.4.1(a), T.28.2.4.8.1 (C=${bp.cFactor}) • EIT 3002-51 • FM DS 2-0 (${fmHc})`
            });
        });
    }

    // 2. Warehouse & In-Rack Sprinkler Designer Zones
    if (cfg.includeWarehouse && typeof solveWarehouseSprinkler === 'function') {
        const wRes = solveWarehouseSprinkler(window.warehouseProject);
        const wp = wRes.project;
        const ceilKSi = getMetricKFactor(wRes.ceiling.k);
        const ceilResp = (wRes.activeStrategy === 'esfr_only' || wRes.activeStrategy === 'esfr_iras') ? 'ESFR' : (wRes.activeStrategy === 'cmsa_only' ? 'CMSA' : 'SR');
        const ceilOrient = wp.ceilOrient === 'upright' ? 'Upright' : 'Pendent';
        const ceilTemp = 74;
        const ceilBulb = getBulbColorByTemp(ceilTemp);
        const ceilDpElevPsi = wRes.hydraulics.elevPsi;
        const ceilDpPipePsi = wRes.hydraulics.ceilPipeLossPsi;
        const ceilDpValvePsi = Math.max(0, wRes.hydraulics.pCeilBasePsi - wRes.ceiling.psi - ceilDpElevPsi - ceilDpPipePsi);
        const ceilDpHydPsi = wRes.hydraulics.pCeilBasePsi - wRes.ceiling.psi;

        const nfpaEsfrTag = wRes.nfpaRef && wRes.nfpaRef.esfr && wRes.nfpaRef.esfr.found ? 'T.23.3.1' : 'Ch.21/23';
        const fmTblTag = wRes.fmRef && wRes.fmRef.source ? wRes.fmRef.source : 'T.8';
        const whDur = wRes.supply.activeDurMin;

        allZones.push({
            id: 'wh_ceiling',
            source: 'Warehouse',
            sourceId: 'ceiling',
            order: 100,
            zoneName: `${wp.projectTitle} — Ceiling`,
            floor: `WH (${wp.ceilingM.toFixed(1)}m)`,
            areaM2: wp.lengthM * wp.widthM,
            singleRoomAreaM2: wp.lengthM * wp.widthM,
            hazard: 'STORAGE',
            hazardLabel: 'Storage',
            systemType: wp.systemType === 'dry_preaction' ? 'Dry / Preaction' : 'Wet Pipe',
            kFactor: wRes.ceiling.k,
            kSi: ceilKSi,
            response: ceilResp,
            orientation: ceilOrient,
            tempC: ceilTemp,
            bulbColor: ceilBulb,
            sprinklerType: `K-${wRes.ceiling.k.toFixed(1)} (${ceilKSi}) ${ceilResp} ${ceilOrient} ${ceilTemp}°C`,
            totalHeads: wRes.ceiling.totalHeads,
            activeHeads: wRes.ceiling.designHeads,
            pEndHeadPsi: wRes.ceiling.psi,
            dpPipePsi: ceilDpPipePsi,
            dpElevPsi: ceilDpElevPsi,
            dpValveSafetyPsi: ceilDpValvePsi,
            dpHydPsi: ceilDpHydPsi,
            pReqPsi: wRes.hydraulics.pCeilBasePsi,
            flowPerHeadGpm: wRes.ceiling.qHeadGpm,
            flowZoneGpm: wRes.ceiling.qImbGpm,
            flowZoneBaseGpm: wRes.ceiling.qBaseGpm,
            hoseGpm: wRes.supply.activeHoseGpm,
            durationMin: whDur,
            maxVelFps: 0,
            maxVelMs: 0,
            cFactor: wp.systemType === 'dry_preaction' ? 100 : wp.cFactor,
            headElevM: wp.ceilingM,
            minSpacingViolation: false,
            statusText: wRes.overrideConflictWarn ? 'CHECK' : 'PASS',
            designCriteria: `${wRes.ceiling.designHeads} heads @ ${wRes.ceiling.psi} psi (${wRes.ceiling.bar.toFixed(1)} bar) • ${wRes.commodity.label}`,
            tableRef: `NFPA 13 (2022) ${nfpaEsfrTag}, T.14.2.8.2.1, T.20.15.2.6 • FM DS 8-9 ${fmTblTag}, T.14 • EIT 3002-51`
        });

        if (wRes.inRack.active && wRes.inRack.totalHeads > 0) {
            const irasKSi = getMetricKFactor(wRes.inRack.k);
            const irasMaxElevM = wRes.inRack.elevationsM.length ? wRes.inRack.elevationsM[wRes.inRack.elevationsM.length - 1] : wp.storageM * 0.6;
            const irasDpElevPsi = irasMaxElevM * 3.28084 * 0.433;
            const irasDpPipePsi = wRes.hydraulics.irasPipeLossPsi;
            const irasDpValvePsi = Math.max(0, wRes.hydraulics.pIrasBasePsi - wRes.inRack.endPsi - irasDpElevPsi - irasDpPipePsi);
            const irasDpHydPsi = wRes.hydraulics.pIrasBasePsi - wRes.inRack.endPsi;

            allZones.push({
                id: 'wh_iras',
                source: 'In-Rack',
                sourceId: 'iras',
                order: 101,
                zoneName: `${wp.projectTitle} — IRAS (${wRes.inRack.levels}L)`,
                floor: `Rack (${irasMaxElevM.toFixed(1)}m)`,
                areaM2: wp.lengthM * wp.widthM,
                singleRoomAreaM2: 0,
                hazard: 'STORAGE',
                hazardLabel: 'IRAS',
                systemType: wp.systemType === 'dry_preaction' ? 'Dry / Preaction' : 'Wet Pipe',
                kFactor: wRes.inRack.k,
                kSi: irasKSi,
                response: 'QR',
                orientation: 'Pendent',
                tempC: 68,
                bulbColor: 'Red',
                sprinklerType: `K-${wRes.inRack.k.toFixed(1)} (${irasKSi}) QR Shielded 68°C (Red)`,
                totalHeads: wRes.inRack.totalHeads,
                activeHeads: wRes.inRack.designHeads,
                pEndHeadPsi: wRes.inRack.endPsi,
                dpPipePsi: irasDpPipePsi,
                dpElevPsi: irasDpElevPsi,
                dpValveSafetyPsi: irasDpValvePsi,
                dpHydPsi: irasDpHydPsi,
                pReqPsi: wRes.hydraulics.pIrasBasePsi,
                flowPerHeadGpm: wRes.inRack.qHeadGpm,
                flowZoneGpm: wRes.inRack.qBalancedGpm,
                flowZoneBaseGpm: wRes.inRack.qBaseGpm,
                hoseGpm: 0,
                durationMin: whDur,
                maxVelFps: 0,
                maxVelMs: 0,
                cFactor: wp.systemType === 'dry_preaction' ? 100 : wp.cFactor,
                headElevM: irasMaxElevM,
                minSpacingViolation: false,
                statusText: 'PASS',
                designCriteria: `${wRes.inRack.levels} lvls @ [${wRes.inRack.elevationsM.join(', ')}] m • ${wRes.inRack.designHeads} active @ ${wRes.inRack.qHeadGpm.toFixed(0)} gpm${wRes.inRack.barrierReq ? ' + Barrier' : ''}`,
                tableRef: `NFPA 13 (2022) T.25.3.1.1 & Ch.25 • FM DS 8-9 T.12 & T.13 • Balanced to riser`
            });
        }
    }

    // 3. Custom Fire Zones
    if (cfg.includeCustom && Array.isArray(cfg.customZones)) {
        cfg.customZones.forEach((cz, idx) => {
            const kSi = getMetricKFactor(cz.kFactor);
            const bulb = getBulbColorByTemp(cz.tempC);
            const dpHydPsi = cz.dpPipePsi + cz.dpElevPsi + cz.dpValveSafetyPsi;
            const pReqPsi = cz.pEndHeadPsi + dpHydPsi;
            const flowZoneGpm = cz.activeHeads * cz.flowPerHeadGpm;
            allZones.push({
                id: cz.id,
                source: 'Custom',
                sourceId: cz.id,
                customIdx: idx,
                order: 200 + idx,
                zoneName: cz.name,
                floor: cz.floor,
                areaM2: cz.areaM2,
                singleRoomAreaM2: cz.areaM2,
                hazard: cz.hazard,
                hazardLabel: cz.hazard === 'STORAGE' ? 'Storage' : cz.hazard,
                systemType: cz.systemType,
                kFactor: cz.kFactor,
                kSi,
                response: cz.response,
                orientation: cz.orientation,
                tempC: cz.tempC,
                bulbColor: bulb,
                sprinklerType: `K-${cz.kFactor} (${kSi}) ${cz.response} ${cz.orientation}${cz.tempC > 0 ? ` ${cz.tempC}°C (${bulb})` : ' (Open)'}`,
                totalHeads: cz.totalHeads,
                activeHeads: cz.activeHeads,
                pEndHeadPsi: cz.pEndHeadPsi,
                dpPipePsi: cz.dpPipePsi,
                dpElevPsi: cz.dpElevPsi,
                dpValveSafetyPsi: cz.dpValveSafetyPsi,
                dpHydPsi,
                pReqPsi,
                flowPerHeadGpm: cz.flowPerHeadGpm,
                flowZoneGpm,
                flowZoneBaseGpm: flowZoneGpm,
                hoseGpm: cz.hoseGpm,
                durationMin: cz.durationMin,
                maxVelFps: cz.maxVelFps,
                maxVelMs: cz.maxVelFps * 0.3048,
                cFactor: cz.cFactor,
                headElevM: cz.dpElevPsi / (3.28084 * 0.433),
                minSpacingViolation: false,
                statusText: 'CUSTOM',
                designCriteria: cz.designCriteria,
                tableRef: cz.tableRef
            });
        });
    }

    // 4. Cross-Zone Differential Analysis & Consolidated Governing Pump/Tank
    const govPressZone = allZones.reduce((best, z) => (!best || z.pReqPsi > best.pReqPsi) ? z : best, null);
    const govFlowZone = allZones.reduce((best, z) => (!best || (z.flowZoneGpm + z.hoseGpm) > (best.flowZoneGpm + best.hoseGpm)) ? z : best, null);
    const govZone = allZones.reduce((best, z) => {
        if (!best) return z;
        const totZ = z.flowZoneGpm + z.hoseGpm;
        const totB = best.flowZoneGpm + best.hoseGpm;
        if (totZ > totB + 0.5) return z;
        if (Math.abs(totZ - totB) <= 0.5 && z.pReqPsi > best.pReqPsi) return z;
        return best;
    }, null);

    const peakDemandGpm = govFlowZone ? (govFlowZone.flowZoneGpm + govFlowZone.hoseGpm) : 0;
    const peakPressurePsi = govPressZone ? govPressZone.pReqPsi : 0;
    const pumpList = (typeof nfpa20PumpRatingsGPM !== 'undefined' && Array.isArray(nfpa20PumpRatingsGPM))
        ? nfpa20PumpRatingsGPM
        : [25, 50, 100, 150, 200, 250, 300, 400, 450, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000];
    const ratedPumpGpm = peakDemandGpm > 0 ? (pumpList.find(r => r >= peakDemandGpm && r >= 100) || pumpList[pumpList.length - 1]) : 0;
    const ratedPumpPsi = peakPressurePsi > 0 ? Math.max(65, Math.ceil(peakPressurePsi / 5) * 5) : 0;
    const churnPsi = ratedPumpPsi * 1.20;
    const maxDurMin = allZones.reduce((mx, z) => Math.max(mx, z.durationMin || 0), 0);
    const galToM3 = 0.00378541178;
    const tankGrossM3 = peakDemandGpm * maxDurMin * galToM3 * 1.15;

    // Annotate each zone with ZCV Tag, ΔP vs Gov, Actual Over-Discharge Flow, & Tank Penalty
    allZones.forEach(z => {
        const ov = cfg.zoneOverrides[z.id];
        z.zcvTag = (ov && ov.zcvTag) ? ov.zcvTag : defaultZcvTagForZone(z, z.customIdx || 0);
        z.isGoverning = Boolean(govZone && z.id === govZone.id);
        z.isGovPressure = Boolean(govPressZone && z.id === govPressZone.id);
        z.dpVsGovPsi = govPressZone ? Math.max(0, govPressZone.pReqPsi - z.pReqPsi) : 0;
        z.estChurnAtZonePsi = churnPsi > 0 ? Math.max(0, churnPsi - z.dpElevPsi) : 0;

        // Actual unthrottled flow if fed directly from consolidated pump without a PRV
        const pAvailPsi = Math.max(z.pReqPsi, ratedPumpPsi);
        z.flowActualGpm = z.pReqPsi > 0 ? z.flowZoneGpm * Math.sqrt(Math.max(1, pAvailPsi / z.pReqPsi)) : z.flowZoneGpm;
        z.flowActualLpm = z.flowActualGpm * 3.78541;
        z.flowActualM3h = z.flowActualGpm * 0.227125;
        z.overDischargePct = z.flowZoneGpm > 0 ? ((z.flowActualGpm - z.flowZoneGpm) / z.flowZoneGpm) * 100 : 0;
        z.extraTankM3 = Math.max(0, (z.flowActualGpm - z.flowZoneGpm) * z.durationMin * galToM3 * 1.15);

        z.prvFlag = z.estChurnAtZonePsi > 175 || z.overDischargePct > 25;
        z.flowZoneLpm = z.flowZoneGpm * 3.78541;
        z.flowCombinedGpm = z.flowZoneGpm + z.hoseGpm;
        z.flowCombinedLpm = z.flowCombinedGpm * 3.78541;
    });

    // 5. Per-Riser / ZCV Rollup & Valve/Trim/Seismic Device Checklist (NFPA 13 §4.5.1, §16.9–16.14, Ch. 18)
    const riserMap = {};
    const hazOrder = { LH: 1, OH1: 2, OH2: 3, EH1: 4, EH2: 5, STORAGE: 6 };
    allZones.forEach(z => {
        if (!riserMap[z.zcvTag]) {
            riserMap[z.zcvTag] = {
                zcvTag: z.zcvTag,
                zones: [],
                floors: new Set(),
                sources: new Set(),
                totalAreaM2: 0,
                totalHeads: 0,
                maxHazard: 'LH',
                maxHazardRank: 0,
                govRiserZone: null,
                maxChurnPsi: 0,
                maxOverDischargePct: 0,
                maxExtraTankM3: 0,
                systemTypes: new Set(),
                tableRefs: new Set()
            };
        }
        const rm = riserMap[z.zcvTag];
        rm.zones.push(z);
        rm.floors.add(z.floor);
        rm.sources.add(z.source);
        rm.systemTypes.add(z.systemType);
        rm.tableRefs.add(z.tableRef);
        if (z.source !== 'In-Rack') rm.totalAreaM2 += z.areaM2;
        rm.totalHeads += z.totalHeads;
        if ((hazOrder[z.hazard] || 1) > rm.maxHazardRank) {
            rm.maxHazardRank = hazOrder[z.hazard] || 1;
            rm.maxHazard = z.hazard;
        }
        if (!rm.govRiserZone || z.pReqPsi > rm.govRiserZone.pReqPsi) rm.govRiserZone = z;
        if (z.estChurnAtZonePsi > rm.maxChurnPsi) rm.maxChurnPsi = z.estChurnAtZonePsi;
        if (z.overDischargePct > rm.maxOverDischargePct) rm.maxOverDischargePct = z.overDischargePct;
        if (z.extraTankM3 > rm.maxExtraTankM3) rm.maxExtraTankM3 = z.extraTankM3;
    });

    const risers = Object.values(riserMap).map(rm => {
        const isEhOrStor = ['EH1', 'EH2', 'STORAGE'].includes(rm.maxHazard);
        const areaLimitM2 = isEhOrStor ? 3716 : 4830;
        const areaExceedsLimit = rm.totalAreaM2 > areaLimitM2;
        const sysList = Array.from(rm.systemTypes).join(' / ');
        const isDry = /dry/i.test(sysList) && !/preact/i.test(sysList);
        const isPre = /preact/i.test(sysList);
        const isDeluge = /deluge|water spray/i.test(sysList);
        const alarmValve = isDeluge
            ? 'Deluge Valve + Open-Head Release Panel (§8.4)'
            : (isPre
                ? 'Double-Interlock Preaction Valve + Detection (§8.3)'
                : (isDry
                    ? 'Dry Pipe Valve + Accelerator + Air Maint. (§8.2)'
                    : 'Alarm Check Valve w/ Retard Chamber (§16.11)'));
        const prvStatus = rm.maxChurnPsi > 175
            ? `REQUIRED (>175 psi churn: ${Math.round(rm.maxChurnPsi)} psi)`
            : (rm.maxOverDischargePct > 25
                ? `RECOMMENDED (+${Math.round(rm.maxOverDischargePct)}% over-discharge)`
                : 'Not Required');
        const gov = rm.govRiserZone || rm.zones[0];
        const reqFlowGpm = rm.zones.reduce((mx, z) => Math.max(mx, z.flowZoneGpm + z.hoseGpm), 0);
        const maxDur = rm.zones.reduce((mx, z) => Math.max(mx, z.durationMin || 0), 0);
        return {
            zcvTag: rm.zcvTag,
            zones: rm.zones,
            zoneNames: rm.zones.map(z => z.zoneName),
            floors: Array.from(rm.floors).join(', '),
            sources: Array.from(rm.sources).join(', '),
            totalAreaM2: rm.totalAreaM2,
            totalHeads: rm.totalHeads,
            maxHazard: rm.maxHazard,
            areaLimitM2,
            areaExceedsLimit,
            systemKind: sysList,
            govRiserZone: gov,
            reqFlowGpm,
            reqFlowLpm: reqFlowGpm * 3.78541,
            reqPressPsi: gov ? gov.pReqPsi : 0,
            reqPressBar: gov ? gov.pReqPsi * 0.0689476 : 0,
            hoseGpm: gov ? gov.hoseGpm : 0,
            durationMin: maxDur,
            maxChurnPsi: rm.maxChurnPsi,
            maxOverDischargePct: rm.maxOverDischargePct,
            maxExtraTankM3: rm.maxExtraTankM3,
            tableRef: gov ? gov.tableRef : '',
            devices: {
                controlValve: 'OS&Y / Butterfly + Tamper Switch (§16.9.3)',
                alarmValve,
                flowSwitch: 'Vane Waterflow Switch + Supervisory (§16.11)',
                testDrain: 'Main Drain + Inspector\'s Test Valve (§16.14)',
                prvStatus,
                seismic: '4-Way/2-Way Sway Brace + Flex Coupling (Ch. 18)'
            }
        };
    }).sort((a, b) => a.zcvTag.localeCompare(b.zcvTag));

    // 6. Filter & Sort for display
    const q = cfg.searchQuery.trim().toLowerCase();
    let filteredZones = allZones.filter(z => {
        if (cfg.hazardFilter !== 'ALL' && z.hazard !== cfg.hazardFilter) return false;
        if (q && !(z.zoneName.toLowerCase().includes(q) || z.zcvTag.toLowerCase().includes(q) || z.sprinklerType.toLowerCase().includes(q) || z.tableRef.toLowerCase().includes(q) || z.source.toLowerCase().includes(q) || z.floor.toLowerCase().includes(q))) return false;
        return true;
    });
    if (cfg.sortBy === 'flow_desc') filteredZones.sort((a, b) => b.flowZoneGpm - a.flowZoneGpm);
    else if (cfg.sortBy === 'press_desc') filteredZones.sort((a, b) => b.pReqPsi - a.pReqPsi);
    else if (cfg.sortBy === 'heads_desc') filteredZones.sort((a, b) => b.totalHeads - a.totalHeads);
    else if (cfg.sortBy === 'dp_desc') filteredZones.sort((a, b) => b.dpVsGovPsi - a.dpVsGovPsi);
    else filteredZones.sort((a, b) => a.order - b.order);

    // 7. Totals
    const totalHeads = allZones.reduce((s, z) => s + z.totalHeads, 0);
    const totalAreaM2 = allZones.reduce((s, z) => s + (z.source === 'In-Rack' ? 0 : z.areaM2), 0);

    // 8. Sprinkler Type BOM & Mandatory Spare Heads (NFPA 13 §16.2.7.5)
    const bomMap = {};
    allZones.forEach(z => {
        const key = `${z.kFactor}|${z.response}|${z.orientation}|${z.tempC}`;
        if (!bomMap[key]) {
            bomMap[key] = {
                key,
                kFactor: z.kFactor,
                kSi: z.kSi,
                response: z.response,
                orientation: z.orientation,
                tempC: z.tempC,
                bulbColor: z.bulbColor,
                label: z.sprinklerType,
                installedHeads: 0,
                zoneCount: 0,
                zones: []
            };
        }
        bomMap[key].installedHeads += z.totalHeads;
        bomMap[key].zoneCount += 1;
        bomMap[key].zones.push(z.zoneName);
    });
    const bom = Object.values(bomMap).sort((a, b) => b.installedHeads - a.installedHeads);
    const minCabinetTotal = totalHeads === 0 ? 0 : (totalHeads < 300 ? 6 : (totalHeads <= 1000 ? 12 : 24));
    let sumMinPerType = 0;
    bom.forEach(item => { item.spareMin = 2; sumMinPerType += item.spareMin; });
    const spareTotalRecommended = Math.max(minCabinetTotal, sumMinPerType);
    let remainingExtra = Math.max(0, spareTotalRecommended - sumMinPerType);
    if (remainingExtra > 0 && bom.length > 0 && totalHeads > 0) {
        bom.forEach((item, idx) => {
            const share = idx === bom.length - 1 ? remainingExtra : Math.round((item.installedHeads / totalHeads) * (spareTotalRecommended - sumMinPerType));
            const give = Math.min(remainingExtra, Math.max(0, share));
            item.spareRec = item.spareMin + give;
            remainingExtra -= give;
        });
    } else {
        bom.forEach(item => { item.spareRec = item.spareMin; });
    }

    // 9. Automated Engineering Advisory & Recommendation Engine
    const advisories = generateFireZoneRecommendations(allZones, {
        totalHeads, totalAreaM2, bom, minCabinetTotal, spareTotalRecommended,
        govZone, govPressZone, govFlowZone, ratedPumpGpm, ratedPumpPsi, churnPsi, risers
    });

    return {
        config: cfg,
        zones: allZones,
        filteredZones,
        risers,
        totals: {
            zoneCount: allZones.length,
            riserCount: risers.length,
            totalHeads,
            totalAreaM2,
            peakDemandGpm,
            peakDemandLpm: peakDemandGpm * 3.78541,
            peakPressurePsi,
            peakPressureBar: peakPressurePsi * 0.0689476,
            ratedPumpGpm,
            ratedPumpPsi,
            churnPsi,
            maxDurMin,
            tankGrossM3
        },
        govZone,
        govPressZone,
        govFlowZone,
        bom,
        spareSummary: { minCabinetTotal, spareTotalRecommended },
        advisories
    };
}

function generateFireZoneRecommendations(zones, meta) {
    const out = [];
    if (!zones || zones.length === 0) {
        return [{ severity: 'info', rule: 'No Active Zones', ref: 'Suite Integration', message: 'Enable Building, Warehouse, or add a Custom Fire Zone to generate recommendations.' }];
    }

    // Rule 1: Over-Pressure / PRV Alert (> 175 psi static churn)
    const overP = zones.filter(z => z.estChurnAtZonePsi > 175);
    if (overP.length > 0) {
        out.push({
            severity: 'critical',
            rule: 'Over-Pressure / PRV Required (> 175 psi)',
            ref: 'NFPA 13 (2022) §7.1.2 & §28.2.4.12',
            message: `${overP.length} zone(s) may see static shutoff pressure > 175 psi (12 bar) at pump churn (max ~${Math.round(Math.max(...overP.map(z => z.estChurnAtZonePsi)))} psi in ${overP[0].zoneName}). Install listed PRVs or specify Class 250 flanges & high-pressure components.`
        });
    }

    // Rule 2: QR Sprinklers in Extra Hazard (Code Violation)
    const qrInEh = zones.filter(z => (z.hazard === 'EH1' || z.hazard === 'EH2') && z.response === 'QR');
    if (qrInEh.length > 0) {
        out.push({
            severity: 'critical',
            rule: 'Quick-Response (QR) Prohibited in Extra Hazard',
            ref: 'NFPA 13 (2022) §10.2.3',
            message: `${qrInEh.map(z => z.zoneName).join(', ')} uses QR heads under the EH density/area method. Switch response type to Standard Response (SR) in Building Sprinkler Designer.`
        });
    }

    // Rule 3: Actual Over-Discharge & PRV Tank-Savings Advisory (> 25% flow overrun)
    const overFlowZones = zones.filter(z => z.overDischargePct > 25);
    if (overFlowZones.length > 0) {
        const worst = overFlowZones.reduce((a, b) => b.extraTankM3 > a.extraTankM3 ? b : a, overFlowZones[0]);
        out.push({
            severity: 'warning',
            rule: 'Unthrottled Over-Discharge (> 25% Extra Flow)',
            ref: 'PRV & Tank Optimization',
            message: `${overFlowZones.length} zone(s) will over-discharge at pump rated head without PRVs. Worst case: ${worst.zoneName} (${worst.zcvTag}) discharges ${Math.round(worst.flowActualGpm)} GPM vs. ${Math.round(worst.flowZoneGpm)} GPM req. (+${Math.round(worst.overDischargePct)}%, wasting ~${worst.extraTankM3.toFixed(1)} m³ of water tank reserve).`
        });
    }

    // Rule 4: Large ΔP Imbalance between Zones (> 40 psi)
    const highDpZones = zones.filter(z => z.dpVsGovPsi > 40);
    if (highDpZones.length > 0 && meta.govPressZone) {
        const maxDp = Math.max(...highDpZones.map(z => z.dpVsGovPsi));
        out.push({
            severity: 'warning',
            rule: 'Large Zone Differential Pressure Imbalance',
            ref: 'Hydraulic Balancing Best Practice',
            message: `${highDpZones.length} zone(s) have ΔP surplus > 40 psi relative to ${meta.govPressZone.zoneName} (max ΔP = ${maxDp.toFixed(1)} psi). Consider PRVs, ZCV throttling, or splitting high/low pressure risers.`
        });
    }

    // Rule 5: Per-Riser / ZCV Maximum Protected Area (§4.5.1)
    const overAreaRisers = (meta.risers || []).filter(r => r.areaExceedsLimit);
    if (overAreaRisers.length > 0) {
        out.push({
            severity: 'warning',
            rule: 'Max Protected Area Exceeded on Riser / ZCV',
            ref: 'NFPA 13 (2022) §4.5.1',
            message: `Riser(s) exceeding single-system area limits: ${overAreaRisers.map(r => `${r.zcvTag} (${Math.round(r.totalAreaM2).toLocaleString()} m² > ${r.areaLimitM2.toLocaleString()} m²)`).join('; ')}. Split zones across additional ZCV risers.`
        });
    }

    // Rule 6: Tight Spacing Cold-Soldering Risk
    const baffleZones = zones.filter(z => z.minSpacingViolation);
    if (baffleZones.length > 0) {
        out.push({
            severity: 'warning',
            rule: 'Minimum Spacing / Cold-Soldering Baffle Check',
            ref: 'NFPA 13 (2022) §10.2.5.4.1',
            message: `${baffleZones.map(z => z.zoneName).join(', ')} has head spacing < 1.8 m (6 ft). Increase spacing or install solid metal baffles (200 × 150 mm).`
        });
    }

    // Rule 7: Small K-Factor in High Hazard
    const smallK = zones.filter(z => (z.hazard === 'EH1' || z.hazard === 'EH2') && Number(z.kFactor) <= 5.6);
    if (smallK.length > 0) {
        out.push({
            severity: 'warning',
            rule: 'Upgrade K-Factor for Extra Hazard Density',
            ref: 'FM DS 2-0 T.2.5.2.1.1(b) / NFPA 13',
            message: `${smallK.map(z => z.zoneName).join(', ')} uses K-5.6 for EH density (≥ 0.30 gpm/ft²). Upgrading to K-8.0 (K-115) or K-11.2 (K-160) lowers end-head pressure and pump kW.`
        });
    }

    // Rule 8: High Pipe Velocity (> 20 fps / 6.1 m/s)
    const fastPipes = zones.filter(z => z.maxVelFps > 20);
    if (fastPipes.length > 0) {
        out.push({
            severity: 'warning',
            rule: 'High Pipe Friction Velocity (> 20 fps / 6.1 m/s)',
            ref: 'Good Piping Practice / NFPA 13',
            message: `${fastPipes.length} zone(s) exceed 20 fps in branch/main piping (peak ${Math.max(...fastPipes.map(z => z.maxVelFps)).toFixed(1)} fps). Upsize DN pipe diameters to reduce ΔP and water-hammer risk.`
        });
    }

    // Rule 9: Small Isolated High-Hazard Room Optimization
    const smallRooms = zones.filter(z => z.source === 'Building' && z.singleRoomAreaM2 > 0 && z.singleRoomAreaM2 <= 37 && ['OH2', 'EH1', 'EH2'].includes(z.hazard));
    if (smallRooms.length > 0) {
        out.push({
            severity: 'info',
            rule: 'Small Isolated Higher-Hazard Room Exception',
            ref: 'NFPA 13 (2022) §19.1.6.1(3)',
            message: `${smallRooms.map(z => z.zoneName).join(', ')} is ≤ 37 m² (400 ft²). If non-adjacent to other high-hazard rooms, the principal occupancy water supply may govern the remainder.`
        });
    }

    // Rule 10: Multi-System Header Coordination (Building vs Warehouse)
    const bldgZones = zones.filter(z => z.source === 'Building');
    const whZones = zones.filter(z => z.source === 'Warehouse');
    if (bldgZones.length > 0 && whZones.length > 0) {
        const bMaxP = Math.max(...bldgZones.map(z => z.pReqPsi));
        const wMaxP = Math.max(...whZones.map(z => z.pReqPsi));
        const bMaxQ = Math.max(...bldgZones.map(z => z.flowCombinedGpm));
        const wMaxQ = Math.max(...whZones.map(z => z.flowCombinedGpm));
        if (Math.abs(wMaxP - bMaxP) > 30 || Math.max(wMaxQ, bMaxQ) / Math.max(1, Math.min(wMaxQ, bMaxQ)) > 2.0) {
            out.push({
                severity: 'info',
                rule: 'Separate Building vs. Warehouse Riser / Pump Consideration',
                ref: 'System Architecture Optimization',
                message: `Warehouse demand (${Math.round(wMaxQ)} GPM @ ${wMaxP.toFixed(0)} psi) differs widely from Building demand (${Math.round(bMaxQ)} GPM @ ${bMaxP.toFixed(0)} psi). Evaluate dedicated fire pumps or isolated pressure zones.`
            });
        }
    }

    // Rule 11: Mandatory Spare Head Cabinet Stocking
    out.push({
        severity: 'pass',
        rule: 'Spare Sprinkler Head Cabinet Requirement',
        ref: 'NFPA 13 (2022) §16.2.7.5',
        message: `Total ${meta.totalHeads.toLocaleString()} installed heads across ${meta.bom.length} unique sprinkler type(s) and ${(meta.risers || []).length} ZCV riser(s). Stock ≥ ${meta.spareTotalRecommended} spare sprinklers (tier min: ${meta.minCabinetTotal}, ≥ 2 per type/temp) + wrench in a wall cabinet (< 38°C).`
    });

    return out;
}

// ----------------------------------------------------------------------------
// UI Controls, CRUD, Placards, Rendering, Exports & Sync
// ----------------------------------------------------------------------------
function toggleFireZoneSource(key, checked) {
    if (!window.fireZoneSummaryProject) window.fireZoneSummaryProject = loadFireZoneSummaryProject();
    if (['includeBuilding', 'includeWarehouse', 'includeCustom'].includes(key)) {
        window.fireZoneSummaryProject[key] = Boolean(checked);
        saveFireZoneSummaryProject();
        renderFireZoneSummary();
    }
}

function setFireZoneUnitMode(mode) {
    if (!window.fireZoneSummaryProject) window.fireZoneSummaryProject = loadFireZoneSummaryProject();
    window.fireZoneSummaryProject.unitMode = ['DUAL', 'SI', 'IP'].includes(mode) ? mode : 'DUAL';
    saveFireZoneSummaryProject();
    renderFireZoneSummary();
}

function updateFireZoneZcvTag(zoneId, rawTag) {
    if (!window.fireZoneSummaryProject) window.fireZoneSummaryProject = loadFireZoneSummaryProject();
    const tag = String(rawTag || '').trim().toUpperCase().slice(0, 20);
    if (!window.fireZoneSummaryProject.zoneOverrides) window.fireZoneSummaryProject.zoneOverrides = {};
    if (tag) window.fireZoneSummaryProject.zoneOverrides[zoneId] = { zcvTag: tag };
    else delete window.fireZoneSummaryProject.zoneOverrides[zoneId];
    saveFireZoneSummaryProject();
    renderFireZoneSummary();
}

function setFireZoneFilter(field, value) {
    if (!window.fireZoneSummaryProject) window.fireZoneSummaryProject = loadFireZoneSummaryProject();
    window.fireZoneSummaryProject[field] = value;
    window.fireZoneSummaryProject = normalizeFireZoneSummaryProject(window.fireZoneSummaryProject);
    saveFireZoneSummaryProject();
    renderFireZoneSummary();
}

function openAddCustomFireZone(presetKey = '') {
    const wrap = document.getElementById('fzs_custom_form_wrap');
    if (wrap) wrap.classList.remove('hidden');
    window.fireZoneSummaryProject.editingCustomId = '';
    const tpl = (presetKey && CUSTOM_FIRE_ZONE_PRESETS[presetKey]) || CUSTOM_FIRE_ZONE_PRESETS.deluge_gen;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setV('fzs_cz_name', presetKey ? tpl.name : '');
    setV('fzs_cz_floor', tpl.floor);
    setV('fzs_cz_area', tpl.areaM2);
    setV('fzs_cz_hazard', tpl.hazard);
    setV('fzs_cz_sys', tpl.systemType);
    setV('fzs_cz_k', tpl.kFactor);
    setV('fzs_cz_resp', tpl.response);
    setV('fzs_cz_orient', tpl.orientation);
    setV('fzs_cz_temp', tpl.tempC);
    setV('fzs_cz_heads_tot', tpl.totalHeads);
    setV('fzs_cz_heads_act', tpl.activeHeads);
    setV('fzs_cz_pend', tpl.pEndHeadPsi);
    setV('fzs_cz_dppipe', tpl.dpPipePsi);
    setV('fzs_cz_dpelev', tpl.dpElevPsi);
    setV('fzs_cz_dpvalve', tpl.dpValveSafetyPsi);
    setV('fzs_cz_qhead', tpl.flowPerHeadGpm);
    setV('fzs_cz_hose', tpl.hoseGpm);
    setV('fzs_cz_dur', tpl.durationMin);
    setV('fzs_cz_criteria', tpl.designCriteria);
    setV('fzs_cz_ref', tpl.tableRef);
    const titleEl = document.getElementById('fzs_custom_form_title');
    if (titleEl) titleEl.innerText = presetKey ? `Add Custom Zone — ${tpl.name}` : 'Add Custom Fire Zone';
}

function closeCustomFireZoneForm() {
    const wrap = document.getElementById('fzs_custom_form_wrap');
    if (wrap) wrap.classList.add('hidden');
    window.fireZoneSummaryProject.editingCustomId = '';
}

function saveCustomFireZone() {
    const getV = (id) => document.getElementById(id)?.value ?? '';
    const p = window.fireZoneSummaryProject;
    const editId = p.editingCustomId;
    const zone = normalizeCustomFireZone({
        id: editId || `cz_${Date.now()}`,
        name: getV('fzs_cz_name').trim() || 'Custom Fire Zone',
        floor: getV('fzs_cz_floor') || '1F',
        areaM2: parseFloat(getV('fzs_cz_area')),
        hazard: getV('fzs_cz_hazard'),
        systemType: getV('fzs_cz_sys') || 'Wet Pipe',
        kFactor: parseFloat(getV('fzs_cz_k')),
        response: getV('fzs_cz_resp'),
        orientation: getV('fzs_cz_orient'),
        tempC: parseFloat(getV('fzs_cz_temp')),
        totalHeads: parseInt(getV('fzs_cz_heads_tot'), 10),
        activeHeads: parseInt(getV('fzs_cz_heads_act'), 10),
        pEndHeadPsi: parseFloat(getV('fzs_cz_pend')),
        dpPipePsi: parseFloat(getV('fzs_cz_dppipe')),
        dpElevPsi: parseFloat(getV('fzs_cz_dpelev')),
        dpValveSafetyPsi: parseFloat(getV('fzs_cz_dpvalve')),
        flowPerHeadGpm: parseFloat(getV('fzs_cz_qhead')),
        hoseGpm: parseFloat(getV('fzs_cz_hose')),
        durationMin: parseFloat(getV('fzs_cz_dur')),
        designCriteria: getV('fzs_cz_criteria'),
        tableRef: getV('fzs_cz_ref')
    });
    if (editId) {
        const idx = p.customZones.findIndex(z => z.id === editId);
        if (idx >= 0) p.customZones[idx] = zone;
        else p.customZones.push(zone);
    } else {
        p.customZones.push(zone);
    }
    p.includeCustom = true;
    p.editingCustomId = '';
    saveFireZoneSummaryProject();
    closeCustomFireZoneForm();
    renderFireZoneSummary();
    if (window.MagicSecurity) window.MagicSecurity.showToast(`Saved custom zone: ${zone.name}`, 'success');
}

function editCustomFireZone(id) {
    const cz = (window.fireZoneSummaryProject.customZones || []).find(z => z.id === id);
    if (!cz) return;
    openAddCustomFireZone('');
    window.fireZoneSummaryProject.editingCustomId = cz.id;
    const setV = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = v; };
    setV('fzs_cz_name', cz.name);
    setV('fzs_cz_floor', cz.floor);
    setV('fzs_cz_area', cz.areaM2);
    setV('fzs_cz_hazard', cz.hazard);
    setV('fzs_cz_sys', cz.systemType);
    setV('fzs_cz_k', cz.kFactor);
    setV('fzs_cz_resp', cz.response);
    setV('fzs_cz_orient', cz.orientation);
    setV('fzs_cz_temp', cz.tempC);
    setV('fzs_cz_heads_tot', cz.totalHeads);
    setV('fzs_cz_heads_act', cz.activeHeads);
    setV('fzs_cz_pend', cz.pEndHeadPsi);
    setV('fzs_cz_dppipe', cz.dpPipePsi);
    setV('fzs_cz_dpelev', cz.dpElevPsi);
    setV('fzs_cz_dpvalve', cz.dpValveSafetyPsi);
    setV('fzs_cz_qhead', cz.flowPerHeadGpm);
    setV('fzs_cz_hose', cz.hoseGpm);
    setV('fzs_cz_dur', cz.durationMin);
    setV('fzs_cz_criteria', cz.designCriteria);
    setV('fzs_cz_ref', cz.tableRef);
    const titleEl = document.getElementById('fzs_custom_form_title');
    if (titleEl) titleEl.innerText = `Edit Custom Zone — ${cz.name}`;
}

function deleteCustomFireZone(id) {
    const p = window.fireZoneSummaryProject;
    p.customZones = p.customZones.filter(z => z.id !== id);
    if (p.zoneOverrides && p.zoneOverrides[id]) delete p.zoneOverrides[id];
    saveFireZoneSummaryProject();
    renderFireZoneSummary();
}

function jumpToFireZoneSource(source, sourceId) {
    if (source === 'Building' && typeof selectSprinklerRoom === 'function') {
        selectSprinklerRoom(sourceId);
        if (typeof setSprinklerStep === 'function') setSprinklerStep(2);
        if (typeof switchView === 'function') switchView('sprinklerPage');
    } else if (source === 'Warehouse' || source === 'In-Rack') {
        if (typeof setWarehouseStep === 'function') setWarehouseStep(2);
        if (typeof switchView === 'function') switchView('warehouseSprinklerPage');
    } else if (source === 'Custom') {
        editCustomFireZone(sourceId);
    }
}

function buildFireZonePlacardsHtml(summary, forPrint = false) {
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const mode = (summary.config && summary.config.unitMode) || 'DUAL';
    const eff = (window.MagicSettings && typeof window.MagicSettings.getEffective === 'function')
        ? window.MagicSettings.getEffective('fireZoneSummaryPage')
        : { projectName: 'M.A.G.I.C. Project', projectCode: 'PRJ-001' };
    const cardCls = forPrint
        ? 'border-2 border-red-700 rounded-lg overflow-hidden bg-white text-slate-900 break-inside-avoid'
        : 'border-2 border-red-700 dark:border-red-500 rounded-xl overflow-hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs';

    return (summary.risers || []).map(r => {
        const g = r.govRiserZone;
        const pF = fmtFzsPress(r.reqPressPsi, mode);
        const qF = fmtFzsFlow(r.reqFlowGpm, mode);
        const hF = fmtFzsFlow(r.hoseGpm, mode);
        return `
            <div class="${cardCls}">
                <div class="bg-red-700 text-white px-3.5 py-2 flex items-center justify-between gap-2">
                    <div>
                        <div class="text-[9px] font-bold uppercase tracking-widest opacity-90">Hydraulic Design Information Sign &bull; NFPA 13 &sect;29.5</div>
                        <div class="text-sm font-black tracking-wide">${esc(r.zcvTag)} &mdash; ${esc(r.maxHazard)}</div>
                    </div>
                    <div class="text-right text-[10px] font-mono opacity-90">
                        <div>${esc(eff.projectCode || 'PRJ-001')}</div>
                        <div>${new Date().toISOString().slice(0, 10)}</div>
                    </div>
                </div>
                <div class="p-3 text-[11px] space-y-1.5">
                    <div class="grid grid-cols-2 gap-x-3 gap-y-1">
                        <div><span class="text-slate-500 font-semibold">Project:</span> <strong>${esc(eff.projectName || 'M.A.G.I.C. Project')}</strong></div>
                        <div><span class="text-slate-500 font-semibold">Floors:</span> <strong>${esc(r.floors)}</strong></div>
                        <div><span class="text-slate-500 font-semibold">Protected Area:</span> <strong>${fmtFzsArea(r.totalAreaM2, mode)}</strong></div>
                        <div><span class="text-slate-500 font-semibold">Installed Heads:</span> <strong>${r.totalHeads.toLocaleString()} hds</strong></div>
                    </div>
                    <div class="pt-1 border-t border-slate-200 dark:border-slate-700">
                        <span class="text-slate-500 font-semibold">Zones:</span> ${esc(r.zoneNames.join(', '))}
                    </div>
                    <div>
                        <span class="text-slate-500 font-semibold">Design Basis:</span> <strong>${esc(g ? g.designCriteria : '--')}</strong>
                    </div>
                    <div>
                        <span class="text-slate-500 font-semibold">Governing Head:</span> ${esc(g ? g.sprinklerType : '--')}
                    </div>
                    <div class="p-2 rounded bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 font-mono text-[11px] flex flex-wrap justify-between gap-2">
                        <span><strong>Base Demand:</strong> ${qF.primary} @ ${pF.primary}</span>
                        <span><strong>Hose:</strong> ${hF.primary} &bull; <strong>Dur:</strong> ${r.durationMin} min</span>
                    </div>
                    <div class="flex flex-wrap justify-between gap-1 text-[10px] pt-1 text-slate-600 dark:text-slate-300">
                        <span><strong>PRV:</strong> ${esc(r.devices.prvStatus)}</span>
                        <span class="font-mono">${esc(r.areaExceedsLimit ? 'CHECK §4.5.1 LIMIT' : '§4.5.1 OK')}</span>
                    </div>
                    <div class="text-[9.5px] font-mono text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-1">
                        Ref: ${esc(r.tableRef)}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function printFireZonePlacards() {
    const s = window._lastFireZoneSummary || buildFireZoneSummary();
    const container = document.getElementById('printReportContainer');
    if (!container) { window.print(); return; }
    container.innerHTML = `
        <div class="p-6 bg-white text-slate-900 space-y-4">
            <div class="border-b-2 border-red-700 pb-2 flex items-center justify-between">
                <div>
                    <h2 class="text-lg font-black text-red-700">NFPA 13 (2022) &sect;28.4.2 / &sect;29.5 Hydraulic Design Information Signs</h2>
                    <p class="text-xs text-slate-600">Site-ready riser placards generated from Fire Zone Summary &amp; Riser Schedule (${s.risers.length} risers).</p>
                </div>
                <span class="text-xs font-mono text-slate-500">${new Date().toISOString().slice(0, 10)}</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${buildFireZonePlacardsHtml(s, true)}
            </div>
        </div>
    `;
    container.classList.remove('hidden');
    document.body.classList.add('printing-report');
    setTimeout(() => {
        window.print();
        setTimeout(() => {
            container.classList.add('hidden');
            document.body.classList.remove('printing-report');
        }, 300);
    }, 100);
}

const fzsExpandedZoneIds = new Set();

function summarizeCriteriaShort(str) {
    const raw = String(str || '').trim();
    if (!raw) return '—';
    const cut = raw.replace(/\s*[•·]\s*S\s*=\s*.*$/i, '').trim();
    return cut.length > 56 ? cut.slice(0, 53).trim() + '…' : cut;
}

function parseTableRefChips(str) {
    const raw = String(str || '').trim();
    if (!raw) return { primaryChip: 'NFPA 13', extraCount: 0, chips: [] };
    const chips = raw
        .split(/\s*[•·]\s*|\s*,\s*(?=(?:T\.|Table|Ch\.|§))/i)
        .map(s => s.trim())
        .filter(Boolean);
    const primaryChip = chips[0] || raw;
    return {
        primaryChip: primaryChip.length > 26 ? primaryChip.slice(0, 24).trim() + '…' : primaryChip,
        extraCount: Math.max(0, chips.length - 1),
        chips
    };
}

function bulbDotColor(bulbColor) {
    const c = String(bulbColor || '').toLowerCase();
    if (c.includes('red')) return 'bg-red-500';
    if (c.includes('orange')) return 'bg-orange-400';
    if (c.includes('yellow')) return 'bg-yellow-400';
    if (c.includes('green')) return 'bg-emerald-500';
    if (c.includes('blue')) return 'bg-blue-500';
    if (c.includes('purple') || c.includes('mauve')) return 'bg-purple-500';
    return 'bg-slate-400';
}

function toggleFireZoneRowDetails(zoneId) {
    if (!zoneId) return;
    if (fzsExpandedZoneIds.has(zoneId)) fzsExpandedZoneIds.delete(zoneId);
    else fzsExpandedZoneIds.add(zoneId);
    renderFireZoneSummary();
}
window.toggleFireZoneRowDetails = toggleFireZoneRowDetails;

function toggleAllFireZoneDetails() {
    const s = window._lastFireZoneSummary || buildFireZoneSummary();
    const ids = (s.filteredZones || []).map(z => z.id);
    if (ids.length === 0) return;
    const allOpen = ids.every(id => fzsExpandedZoneIds.has(id));
    if (allOpen) ids.forEach(id => fzsExpandedZoneIds.delete(id));
    else ids.forEach(id => fzsExpandedZoneIds.add(id));
    renderFireZoneSummary();
}
window.toggleAllFireZoneDetails = toggleAllFireZoneDetails;

function renderFireZoneSummary() {
    const summary = buildFireZoneSummary();
    window._lastFireZoneSummary = summary;
    const esc = window.escapeHtml || (s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const mode = summary.config.unitMode || 'DUAL';
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

    if (document.getElementById('fireZoneSummaryPage')) {
        const cfg = summary.config;
        setChk('fzs_inc_bldg', cfg.includeBuilding);
        setChk('fzs_inc_wh', cfg.includeWarehouse);
        setChk('fzs_inc_custom', cfg.includeCustom);
        const hazEl = document.getElementById('fzs_filter_haz'); if (hazEl && hazEl.value !== cfg.hazardFilter) hazEl.value = cfg.hazardFilter;
        const sortEl = document.getElementById('fzs_sort_by'); if (sortEl && sortEl.value !== cfg.sortBy) sortEl.value = cfg.sortBy;

        // Unit Mode buttons
        [['DUAL', 'fzs_unit_dual'], ['SI', 'fzs_unit_si'], ['IP', 'fzs_unit_ip']].forEach(([m, id]) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const act = mode === m;
            btn.className = act
                ? 'px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-red-600 text-white cursor-pointer'
                : 'px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer';
        });

        // KPI Strip
        const kFlow = fmtFzsFlow(summary.totals.peakDemandGpm, mode);
        const kPress = fmtFzsPress(summary.totals.peakPressurePsi, mode);
        const kPumpQ = fmtFzsFlow(summary.totals.ratedPumpGpm, mode);
        const kPumpP = fmtFzsPress(summary.totals.ratedPumpPsi, mode, 0);
        setTxt('fzs_kpi_zones', `${summary.totals.zoneCount} Z / ${summary.totals.riserCount} ZCV`);
        setTxt('fzs_kpi_zones_sub', `${fmtFzsArea(summary.totals.totalAreaM2, mode)} protected`);
        setTxt('fzs_kpi_heads', `${summary.totals.totalHeads.toLocaleString()} Hds`);
        setTxt('fzs_kpi_heads_sub', `${summary.bom.length} type(s) • +${summary.spareSummary.spareTotalRecommended} spares`);
        setTxt('fzs_kpi_flow', kFlow.primary);
        setTxt('fzs_kpi_flow_sub', `${kFlow.sub || 'Governing + Hose'}`);
        setTxt('fzs_kpi_press', kPress.primary);
        setTxt('fzs_kpi_press_sub', `${kPress.sub || ''}${summary.govPressZone ? ' • ' + summary.govPressZone.zoneName.slice(0, 18) : ''}`);
        setTxt('fzs_kpi_pump', kPumpQ.primary);
        setTxt('fzs_kpi_pump_sub', `@ ${kPumpP.primary} • Tank ${fmtFzsVol(summary.totals.tankGrossM3, mode === 'IP' ? 'IP' : 'SI')}`);

        // Table count pill & Expand/Collapse All button
        setTxt('fzs_table_count_pill', `${summary.filteredZones.length} of ${summary.totals.zoneCount} Zones`);
        const expandAllBtn = document.getElementById('fzs_toggle_all_details_btn');
        if (expandAllBtn) {
            const allOpen = summary.filteredZones.length > 0 && summary.filteredZones.every(z => fzsExpandedZoneIds.has(z.id));
            expandAllBtn.innerText = allOpen ? 'Collapse All Details' : 'Expand All Details';
        }

        // Master Table (Clean 7-column layout + expandable detail rows)
        const tbody = document.getElementById('fzs_table_body');
        if (tbody) {
            if (summary.filteredZones.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-500 dark:text-slate-400">No fire zones match your current filters.</td></tr>`;
            } else {
                const srcBadge = (src) => {
                    if (src === 'Building') return 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/30';
                    if (src === 'Warehouse') return 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/30';
                    if (src === 'In-Rack') return 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30';
                    return 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/30';
                };
                const hazBadge = 'bg-slate-200/75 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border-slate-300/70 dark:border-slate-600';

                tbody.innerHTML = summary.filteredZones.map(z => {
                    const isOpen = fzsExpandedZoneIds.has(z.id);
                    const rowCls = (z.isGoverning || z.isGovPressure)
                        ? 'bg-red-500/5 hover:bg-red-500/10 border-b border-slate-200 dark:border-slate-700/80'
                        : 'border-b border-slate-200/80 dark:border-slate-700/70 hover:bg-slate-50/90 dark:hover:bg-slate-700/30';

                    const pEndF = fmtFzsPress(z.pEndHeadPsi, mode);
                    const pPipeF = fmtFzsPress(z.dpPipePsi, mode);
                    const pElevF = fmtFzsPress(z.dpElevPsi, mode);
                    const pValveF = fmtFzsPress(z.dpValveSafetyPsi, mode);
                    const pHydF = fmtFzsPress(z.dpHydPsi, mode);
                    const pReqF = fmtFzsPress(z.pReqPsi, mode);
                    const pDiffF = fmtFzsPress(z.dpVsGovPsi, mode);
                    const pChurnF = fmtFzsPress(z.estChurnAtZonePsi, mode);

                    const qReqF = fmtFzsFlow(z.flowZoneGpm, mode);
                    const qActF = fmtFzsFlow(z.flowActualGpm, mode);
                    const qCombF = fmtFzsFlow(z.flowCombinedGpm, mode);
                    const hF = fmtFzsFlow(z.hoseGpm, mode);

                    const refInfo = parseTableRefChips(z.tableRef);
                    const shortCrit = summarizeCriteriaShort(z.designCriteria);

                    // Distinct governing & PRV badges
                    const badges = [];
                    if (z.isGoverning && z.isGovPressure) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold tracking-wide whitespace-nowrap">GOVERNING</span>');
                    } else if (z.isGoverning) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold tracking-wide whitespace-nowrap">GOV FLOW</span>');
                    } else if (z.isGovPressure) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold tracking-wide whitespace-nowrap">GOV PRESS</span>');
                    }

                    if (z.estChurnAtZonePsi > 175) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40 text-[10px] font-bold whitespace-nowrap" title="Estimated churn pressure exceeds 175 psi">PRV REQ</span>');
                    } else if (z.overDischargePct > 25) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 text-[10px] font-bold whitespace-nowrap" title="Unthrottled flow exceeds required by >25%">PRV REC</span>');
                    } else if (z.statusText === 'CHECK') {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold whitespace-nowrap">CHECK</span>');
                    } else if (badges.length === 0) {
                        badges.push('<span class="inline-block px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold whitespace-nowrap">PASS</span>');
                    }

                    const mainRow = `
                        <tr class="${rowCls} align-top transition-colors">
                            <!-- 1. Zone & Riser -->
                            <td class="py-3 px-3">
                                <div class="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">${esc(z.zoneName)}</div>
                                <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    <span class="px-1.5 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap ${srcBadge(z.source)}">${esc(z.source)}</span>
                                    <input type="text" value="${esc(z.zcvTag)}" onchange="updateFireZoneZcvTag('${esc(z.id)}', this.value)"
                                        title="Edit Riser / ZCV Tag (groups zones for NFPA 13 §4.5.1 check & placards)"
                                        class="w-[84px] px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-[10.5px] font-bold text-red-700 dark:text-red-300 outline-none focus:ring-1 focus:ring-red-500">
                                    <span class="px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold whitespace-nowrap ${hazBadge}">${esc(z.hazardLabel)}</span>
                                </div>
                                <div class="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">${esc(z.floor)} &bull; ${fmtFzsArea(z.areaM2, mode)} &bull; ${esc(z.systemType)}</div>
                            </td>

                            <!-- 2. Sprinkler Head -->
                            <td class="py-3 px-3">
                                <div class="flex items-start gap-2">
                                    <span class="mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${bulbDotColor(z.bulbColor)}" title="Bulb color: ${esc(z.bulbColor || 'Standard')}"></span>
                                    <div class="min-w-0">
                                        <div class="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">${esc(z.sprinklerType)}</div>
                                        <div class="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                            <strong class="text-slate-800 dark:text-slate-200">${z.totalHeads.toLocaleString()}</strong> heads <span class="opacity-80">(${z.activeHeads} active)</span>
                                        </div>
                                    </div>
                                </div>
                            </td>

                            <!-- 3. Req. Pressure -->
                            <td class="py-3 px-3 text-right font-mono whitespace-nowrap">
                                <div class="text-[13px] font-black text-red-700 dark:text-red-400">${pReqF.primary}</div>
                                ${pReqF.sub ? `<div class="text-[10.5px] text-slate-500 dark:text-slate-400">${pReqF.sub}</div>` : ''}
                                <div class="mt-1 text-[10.5px] text-slate-500 dark:text-slate-400">End ${pEndF.primary} + &Delta;P ${pHydF.primary}</div>
                            </td>

                            <!-- 4. Flow Demand -->
                            <td class="py-3 px-3 text-right font-mono whitespace-nowrap">
                                <div class="text-[13px] font-black text-blue-700 dark:text-blue-400">${qReqF.primary}</div>
                                ${qReqF.sub ? `<div class="text-[10.5px] text-slate-500 dark:text-slate-400">${qReqF.sub}</div>` : ''}
                                ${z.hoseGpm > 0 ? `<div class="mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">+${hF.primary} hose</div>` : ''}
                                ${z.overDischargePct > 25
                                    ? `<div class="mt-1"><span class="inline-block px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold" title="Unthrottled actual flow: ${esc(qActF.primary)}">Unthrottled +${Math.round(z.overDischargePct)}%</span></div>`
                                    : ''}
                            </td>

                            <!-- 5. Criteria & Code -->
                            <td class="py-3 px-3">
                                <div class="text-[11.5px] text-slate-700 dark:text-slate-200 leading-snug" title="${esc(z.designCriteria)}">${esc(shortCrit)}</div>
                                <div class="mt-1.5 flex flex-wrap items-center gap-1">
                                    <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 font-mono text-[10px] text-slate-700 dark:text-slate-300 whitespace-nowrap">${esc(refInfo.primaryChip)}</span>
                                    ${refInfo.extraCount > 0
                                        ? `<button type="button" onclick="toggleFireZoneRowDetails('${esc(z.id)}')" class="px-1.5 py-0.5 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/25 text-[10px] font-bold whitespace-nowrap cursor-pointer">+${refInfo.extraCount} refs</button>`
                                        : ''}
                                </div>
                            </td>

                            <!-- 6. Status -->
                            <td class="py-3 px-3 text-center">
                                <div class="flex flex-col items-center gap-1">${badges.join('')}</div>
                            </td>

                            <!-- 7. Action -->
                            <td class="py-3 px-3 text-center whitespace-nowrap">
                                <div class="flex flex-col items-center gap-1.5">
                                    <button type="button" onclick="toggleFireZoneRowDetails('${esc(z.id)}')"
                                        class="w-full px-2 py-1 rounded-md border text-[10.5px] font-bold transition cursor-pointer ${isOpen
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white dark:bg-slate-900/70 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'}">
                                        ${isOpen ? 'Hide ▴' : 'Details ▾'}
                                    </button>
                                    <div class="flex items-center gap-1 w-full justify-center">
                                        <button type="button" onclick="jumpToFireZoneSource('${esc(z.source)}','${esc(z.sourceId)}')"
                                            class="flex-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 hover:bg-blue-600 hover:text-white text-[10.5px] font-semibold cursor-pointer">${z.source === 'Custom' ? 'Edit' : 'Open'}</button>
                                        ${z.source === 'Custom'
                                            ? `<button type="button" onclick="deleteCustomFireZone('${esc(z.sourceId)}')" title="Delete custom zone" class="px-1.5 py-0.5 rounded text-rose-500 hover:bg-rose-500/10 text-[11px] font-bold cursor-pointer">&times;</button>`
                                            : ''}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    `;

                    if (!isOpen) return mainRow;

                    const detailRow = `
                        <tr class="bg-slate-50/90 dark:bg-slate-900/75 border-b border-slate-200 dark:border-slate-700">
                            <td colspan="7" class="p-3.5">
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                                    <!-- Card 1: Pressure Breakdown -->
                                    <div class="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700 pb-1">Hydraulic Pressure Breakdown</div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">End-Head Pressure (P<sub>end</sub>)</span><span class="font-mono font-semibold text-slate-900 dark:text-white">${pEndF.primary}${pEndF.sub ? ` <span class="text-slate-400">(${pEndF.sub})</span>` : ''}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Pipe Friction Loss (&Delta;P<sub>pipe</sub>)</span><span class="font-mono font-semibold text-slate-900 dark:text-white">${pPipeF.primary}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Elevation Lift (&Delta;P<sub>elev</sub>)</span><span class="font-mono font-semibold text-slate-900 dark:text-white">${pElevF.primary}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Valve &amp; Safety Cushion (&Delta;P<sub>valve</sub>)</span><span class="font-mono font-semibold text-slate-900 dark:text-white">${pValveF.primary}</span></div>
                                        <div class="flex justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-700 font-bold"><span class="text-slate-800 dark:text-slate-100">Total Required (P<sub>req</sub>)</span><span class="font-mono text-red-700 dark:text-red-400">${pReqF.primary}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Margin vs Gov. Pressure</span><span class="font-mono font-bold ${z.dpVsGovPsi > 40 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}">${z.isGovPressure ? '0 (Governing)' : `-${pDiffF.primary}`}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Est. Churn at Zone (120% P<sub>pump</sub>)</span><span class="font-mono font-bold ${z.estChurnAtZonePsi > 175 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'}">${pChurnF.primary}${z.estChurnAtZonePsi > 175 ? ' (&gt;175 psi!)' : ''}</span></div>
                                    </div>

                                    <!-- Card 2: Flow & Tank Impact -->
                                    <div class="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700 pb-1">Flow &amp; Tank Impact</div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Required Sprinkler Flow (Q<sub>req</sub>)</span><span class="font-mono font-bold text-blue-700 dark:text-blue-400">${qReqF.primary}${qReqF.sub ? ` <span class="text-slate-400 font-normal">(${qReqF.sub})</span>` : ''}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Hose Stream Allowance</span><span class="font-mono font-semibold text-slate-900 dark:text-white">+${hF.primary}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Combined Zone Demand</span><span class="font-mono font-bold text-slate-900 dark:text-white">${qCombF.primary}</span></div>
                                        <div class="flex justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-700"><span class="text-slate-600 dark:text-slate-300">Unthrottled Actual (Q<sub>act</sub>)</span><span class="font-mono font-bold ${z.overDischargePct > 25 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}">${qActF.primary} (+${Math.round(z.overDischargePct)}%)</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Extra Tank Penalty (No PRV)</span><span class="font-mono font-semibold ${z.extraTankM3 > 5 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}">+${fmtFzsVol(z.extraTankM3, mode === 'IP' ? 'IP' : 'SI')}</span></div>
                                        <div class="flex justify-between gap-2"><span class="text-slate-600 dark:text-slate-300">Required Duration</span><span class="font-mono font-semibold text-slate-900 dark:text-white">${z.durationMin || 60} min</span></div>
                                    </div>

                                    <!-- Card 3: Full Design Criteria & Code Citations -->
                                    <div class="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700 pb-1">Design Criteria &amp; Standard References</div>
                                        <div class="text-slate-800 dark:text-slate-100 leading-snug"><strong class="text-slate-500 dark:text-slate-400">Criteria:</strong> ${esc(z.designCriteria)}</div>
                                        <div class="text-slate-700 dark:text-slate-300 leading-snug"><strong class="text-slate-500 dark:text-slate-400">Head:</strong> ${esc(z.sprinklerType)}</div>
                                        <div class="flex flex-wrap gap-1 pt-1">
                                            ${refInfo.chips.map(ch => `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 font-mono text-[10px] text-slate-700 dark:text-slate-200">${esc(ch)}</span>`).join('')}
                                        </div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    `;
                    return mainRow + detailRow;
                }).join('');
            }
        }

        const tfoot = document.getElementById('fzs_table_foot');
        if (tfoot) {
            tfoot.innerHTML = `
                <tr class="border-t-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/80">
                    <td colspan="7" class="px-4 py-3">
                        <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
                            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                                <span class="font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100 font-sans">Totals</span>
                                <span class="text-slate-600 dark:text-slate-300"><strong class="text-slate-900 dark:text-white">${summary.totals.zoneCount}</strong> Zones &bull; <strong class="text-slate-900 dark:text-white">${summary.totals.riserCount}</strong> ZCV</span>
                                <span class="text-slate-600 dark:text-slate-300"><strong class="text-red-700 dark:text-red-400">${summary.totals.totalHeads.toLocaleString()}</strong> Heads (${summary.bom.length} types)</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                                <span class="text-slate-600 dark:text-slate-300">Max P: <strong class="text-red-700 dark:text-red-400">${kPress.primary}</strong></span>
                                <span class="text-slate-600 dark:text-slate-300">Peak Q: <strong class="text-blue-700 dark:text-blue-400">${kFlow.primary}</strong></span>
                                <span class="text-slate-600 dark:text-slate-300">Pump: <strong class="text-slate-900 dark:text-white">${kPumpQ.primary} @ ${kPumpP.primary}</strong></span>
                                <span class="text-slate-600 dark:text-slate-300">Tank: <strong class="text-slate-900 dark:text-white">${fmtFzsVol(summary.totals.tankGrossM3, mode)}</strong> (${summary.totals.maxDurMin}m)</span>
                            </div>
                        </div>
                    </td>
                </tr>
            `;
        }

        // BOM & Spares Table
        const bomBody = document.getElementById('fzs_bom_body');
        if (bomBody) {
            bomBody.innerHTML = summary.bom.map(b => `
                <tr class="border-b border-slate-100 dark:border-slate-700/60">
                    <td class="py-2 pr-2 font-semibold text-slate-900 dark:text-white">${esc(b.label)}</td>
                    <td class="py-2 px-2 font-mono text-right">${b.installedHeads.toLocaleString()}</td>
                    <td class="py-2 px-2 font-mono text-right text-amber-700 dark:text-amber-400 font-bold">+${b.spareRec}</td>
                    <td class="py-2 pl-2 text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[160px]" title="${esc(b.zones.join(', '))}">${b.zoneCount} zone(s)</td>
                </tr>
            `).join('');
        }
        const bomFoot = document.getElementById('fzs_bom_foot');
        if (bomFoot) {
            bomFoot.innerHTML = `
                <tr class="border-t-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 font-bold">
                    <td class="py-2 pr-2">TOTAL (+ NFPA 13 &sect;16.2.7.5 Spares)</td>
                    <td class="py-2 px-2 text-right font-mono">${summary.totals.totalHeads.toLocaleString()}</td>
                    <td class="py-2 px-2 text-right font-mono text-amber-700 dark:text-amber-400">+${summary.spareSummary.spareTotalRecommended}</td>
                    <td class="py-2 pl-2 font-mono text-[10px]">Min tier: ${summary.spareSummary.minCabinetTotal}</td>
                </tr>
            `;
        }

        // Advisory Cards
        const advEl = document.getElementById('fzs_advisory_list');
        if (advEl) {
            const sevStyles = {
                critical: { wrap: 'border-rose-500/40 bg-rose-500/10', badge: 'bg-rose-600 text-white', label: 'CRITICAL' },
                warning:  { wrap: 'border-amber-500/40 bg-amber-500/10', badge: 'bg-amber-600 text-white', label: 'ADVISORY' },
                info:     { wrap: 'border-blue-500/35 bg-blue-500/10', badge: 'bg-blue-600 text-white', label: 'OPTIMIZE' },
                pass:     { wrap: 'border-emerald-500/35 bg-emerald-500/10', badge: 'bg-emerald-600 text-white', label: 'COMPLIANT' }
            };
            advEl.innerHTML = summary.advisories.map(a => {
                const st = sevStyles[a.severity] || sevStyles.info;
                return `
                    <div class="p-3 rounded-xl border ${st.wrap} text-xs space-y-1">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                                <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${st.badge}">${st.label}</span>
                                <span>${esc(a.rule)}</span>
                            </div>
                            <span class="font-mono text-[10px] text-slate-600 dark:text-slate-300">${esc(a.ref)}</span>
                        </div>
                        <p class="text-[11px] leading-snug text-slate-700 dark:text-slate-200">${esc(a.message)}</p>
                    </div>
                `;
            }).join('');
        }

        // Riser Trim, Valve & Seismic Device Checklist Table
        const trimBody = document.getElementById('fzs_riser_trim_body');
        if (trimBody) {
            trimBody.innerHTML = summary.risers.map(r => {
                const areaCls = r.areaExceedsLimit ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-emerald-700 dark:text-emerald-400 font-semibold';
                const prvCls = r.devices.prvStatus.startsWith('REQUIRED')
                    ? 'text-rose-600 dark:text-rose-400 font-bold'
                    : (r.devices.prvStatus.startsWith('RECOMMENDED') ? 'text-amber-700 dark:text-amber-400 font-bold' : 'text-slate-600 dark:text-slate-300');
                return `
                    <tr class="border-b border-slate-100 dark:border-slate-700/60">
                        <td class="py-2 px-2 font-mono font-black text-red-700 dark:text-red-400 whitespace-nowrap">${esc(r.zcvTag)}</td>
                        <td class="py-2 px-2 min-w-[165px]">
                            <div class="font-semibold text-slate-900 dark:text-white">${r.zones.length} zone(s) &bull; ${esc(r.floors)}</div>
                            <div class="text-[10px] font-mono ${areaCls}">${fmtFzsArea(r.totalAreaM2, mode)} / ${fmtFzsArea(r.areaLimitM2, mode)} (${r.areaExceedsLimit ? 'EXCEEDS §4.5.1' : 'OK'})</div>
                        </td>
                        <td class="py-2 px-2 text-[11px]">
                            <div class="font-semibold">${esc(r.devices.controlValve)}</div>
                            <div class="text-[10px] text-slate-500 dark:text-slate-400">${esc(r.devices.alarmValve)}</div>
                        </td>
                        <td class="py-2 px-2 text-[11px]">
                            <div>${esc(r.devices.flowSwitch)}</div>
                            <div class="text-[10px] text-slate-500 dark:text-slate-400">${esc(r.devices.testDrain)}</div>
                        </td>
                        <td class="py-2 px-2 text-[11px] ${prvCls}">${esc(r.devices.prvStatus)}</td>
                        <td class="py-2 px-2 text-[10.5px] text-slate-600 dark:text-slate-300">${esc(r.devices.seismic)}</td>
                    </tr>
                `;
            }).join('');
        }

        // Hydraulic Design Information Signs (Placards)
        const placardGrid = document.getElementById('fzs_placard_grid');
        if (placardGrid) placardGrid.innerHTML = buildFireZonePlacardsHtml(summary, false);

        if (typeof drawFireZoneChart === 'function') {
            drawFireZoneChart('fireZoneChart', summary);
        }
    }

    if (window.MagicStore) {
        window.MagicStore.publish({
            fireZoneCount: summary.totals.zoneCount,
            fireZoneTotalHeads: summary.totals.totalHeads,
            fireZoneGovFlowGpm: Math.round(summary.totals.peakDemandGpm),
            fireZoneGovPressurePsi: Number(summary.totals.peakPressurePsi.toFixed(1))
        }, 'fireZoneSummaryPage');
    }
}

function calcFireZoneSummary() {
    renderFireZoneSummary();
}

function buildFireZoneSummaryExportSheetsData(sumInput) {
    const s = sumInput || window._lastFireZoneSummary || buildFireZoneSummary();
    const safe = window.sanitizeSpreadsheetCell || (v => v);

    const zoneRows = [
        ['M.A.G.I.C. FIRE PROTECTION ZONE SUMMARY & RISER SCHEDULE'],
        ['Total Zones', s.totals.zoneCount, 'Total Risers (ZCV)', s.totals.riserCount, 'Total Heads', s.totals.totalHeads],
        ['Consolidated NFPA 20 Pump', safe(`${s.totals.ratedPumpGpm} GPM @ ${s.totals.ratedPumpPsi} psi`), 'Tank Reserve (m³)', Number(s.totals.tankGrossM3.toFixed(1)), 'Max Duration (min)', s.totals.maxDurMin],
        [],
        ['Source', 'ZCV Riser Tag', 'Zone Name', 'Floor', 'Area (m²)', 'System Type', 'Hazard', 'Sprinkler Type', 'K-Factor', 'Total Heads', 'Active Heads', 'End Press (psi)', 'ΔP Pipe (psi)', 'ΔP Elev (psi)', 'ΔP Valve/Safety (psi)', 'Total ΔP Hyd (psi)', 'Required P (psi)', 'ΔP vs Gov (psi)', 'Q_req (GPM)', 'Q_actual (GPM)', 'Over-Discharge (%)', 'Extra Tank (m³)', 'Hose (GPM)', 'Duration (min)', 'Design Criteria', 'Reference Standard & Tables', 'PRV / Status'],
        ...s.zones.map(z => [
            safe(z.source), safe(z.zcvTag), safe(z.zoneName), safe(z.floor), Number(z.areaM2.toFixed(1)), safe(z.systemType), safe(z.hazardLabel),
            safe(z.sprinklerType), z.kFactor, z.totalHeads, z.activeHeads,
            Number(z.pEndHeadPsi.toFixed(1)), Number(z.dpPipePsi.toFixed(1)), Number(z.dpElevPsi.toFixed(1)), Number(z.dpValveSafetyPsi.toFixed(1)), Number(z.dpHydPsi.toFixed(1)),
            Number(z.pReqPsi.toFixed(1)), Number(z.dpVsGovPsi.toFixed(1)),
            Math.round(z.flowZoneGpm), Math.round(z.flowActualGpm), Number(z.overDischargePct.toFixed(1)), Number(z.extraTankM3.toFixed(1)),
            Math.round(z.hoseGpm), z.durationMin, safe(z.designCriteria), safe(z.tableRef),
            safe(z.isGoverning ? 'GOVERNING' : (z.estChurnAtZonePsi > 175 ? 'PRV REQUIRED' : (z.overDischargePct > 25 ? 'PRV RECOMMENDED' : z.statusText)))
        ])
    ];

    const bomRows = [
        ['SPRINKLER TYPE BILL OF MATERIALS & MANDATORY SPARE HEADS (NFPA 13 §16.2.7.5)'],
        ['Sprinkler Type & Spec', 'K (IP)', 'K (SI)', 'Response', 'Orientation', 'Temp (°C)', 'Bulb Color', 'Installed Heads', 'Min Spares (§16.2.7.5.2)', 'Recommended Spares', 'Zones'],
        ...s.bom.map(b => [safe(b.label), b.kFactor, b.kSi, safe(b.response), safe(b.orientation), b.tempC, safe(b.bulbColor), b.installedHeads, b.spareMin, b.spareRec, safe(b.zones.join('; '))]),
        ['TOTAL', '', '', '', '', '', '', s.totals.totalHeads, s.spareSummary.minCabinetTotal, s.spareSummary.spareTotalRecommended, '']
    ];

    const advisoryRows = [
        ['AUTOMATED ENGINEERING RECOMMENDATIONS & CODE ADVISORY LOG'],
        ['Severity', 'Advisory / Rule', 'Code Reference', 'Recommendation'],
        ...s.advisories.map(a => [safe(a.severity.toUpperCase()), safe(a.rule), safe(a.ref), safe(a.message)])
    ];

    const refRows = [
        ['STANDARDS & TABLES CROSS-REFERENCE'],
        ['Standard', 'Table / Section', 'Application in Zone Summary'],
        ['NFPA 13 (2022)', 'Table 7.2.2.1', 'Nominal K-factor discharge identification (IP & SI)'],
        ['NFPA 13 (2022)', 'Table 7.2.4.1(a)', 'Glass bulb temperature ratings & color coding'],
        ['NFPA 13 (2022)', 'Table 10.2.4.2.1(a)–(d)', 'Protection area & maximum spacing (LH/OH/EH/High-Piled)'],
        ['NFPA 13 (2022)', 'Table 14.2.8.2.1', 'ESFR protection area & maximum spacing'],
        ['NFPA 13 (2022)', 'Table 19.2.3.1.1 & Fig. 19.2.3.1.1', 'Density/Area design curves (building occupancies)'],
        ['NFPA 13 (2022)', 'Table 19.2.3.1.2', 'Hose stream allowance & water supply duration (building)'],
        ['NFPA 13 (2022)', 'Table 20.15.2.6', 'Storage hose stream allowance & duration'],
        ['NFPA 13 (2022)', 'Table 23.3.1', 'ESFR ceiling-only operating pressures (12 heads, §23.2.2)'],
        ['NFPA 13 (2022)', 'Table 25.3.1.1', 'In-Rack Sprinkler (IRAS) hydraulic design criteria'],
        ['NFPA 13 (2022)', 'Table 28.2.4.8.1', 'Hazen-Williams C values'],
        ['NFPA 13 (2022)', '§4.5.1, §7.1.2, §10.2.3, §10.2.5.4.1, §16.2.7.5, §16.9–16.14, Ch.18, §19.1.6.1(3), §29.5', 'Riser area limits, 175 psi, QR-in-EH, baffles, spares, trim/valves, seismic, placards'],
        ['NFPA 14 / 20 / 22', '§6.2 (NFPA 20)', 'Standpipe allowance, fire pump 0%/100%/150% envelope, tank capacity'],
        ['EIT 3002-51', 'Thailand Standard', 'Local high-rise duration & metric spacing comparison'],
        ['FM Global', 'DS 2-0 (Rev. Apr 2026) / DS 8-9 (Rev. Oct 2026)', 'HC-1/2/3 nonstorage spacing & storage ceiling/IRAS tables']
    ];

    const riserRows = [
        ['ZCV RISER TRIM, VALVE, PRV & SEISMIC DEVICE CHECKLIST (NFPA 13 §4.5.1, §16.9–16.14, Ch. 18)'],
        ['ZCV Riser Tag', 'Zones Protected', 'Floors', 'Total Area (m²)', '§4.5.1 Limit (m²)', 'Area Status', 'Total Heads', 'Req. Flow (GPM)', 'Req. Press (psi)', 'Control Valve', 'Alarm / Riser Valve', 'Waterflow Switch', 'Test & Drain', 'PRV Status', 'Seismic Bracing'],
        ...s.risers.map(r => [
            safe(r.zcvTag), safe(r.zoneNames.join('; ')), safe(r.floors), Number(r.totalAreaM2.toFixed(1)), r.areaLimitM2,
            safe(r.areaExceedsLimit ? 'EXCEEDS LIMIT' : 'OK'), r.totalHeads, Math.round(r.reqFlowGpm), Number(r.reqPressPsi.toFixed(1)),
            safe(r.devices.controlValve), safe(r.devices.alarmValve), safe(r.devices.flowSwitch), safe(r.devices.testDrain), safe(r.devices.prvStatus), safe(r.devices.seismic)
        ])
    ];

    return { zoneRows, bomRows, advisoryRows, refRows, riserRows };
}

function exportFireZoneSummaryExcel() {
    if (typeof XLSX === 'undefined') {
        if (window.MagicSecurity) window.MagicSecurity.showToast('Excel library is still loading; please retry.', 'warning');
        return;
    }
    const s = window._lastFireZoneSummary || buildFireZoneSummary();
    const { zoneRows, bomRows, advisoryRows, refRows, riserRows } = buildFireZoneSummaryExportSheetsData(s);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(zoneRows), '01_Zone_Summary_Table');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(bomRows), '02_Sprinkler_BOM_Spares');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(advisoryRows), '03_Design_Advisories');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(refRows), '04_Standards_CrossRef');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(riserRows), '05_Riser_Trim_Checklist');
    XLSX.writeFile(wb, `MAGIC_Fire_Zone_Summary_${new Date().toISOString().slice(0, 10)}.xlsx`);
    if (window.MagicSecurity) window.MagicSecurity.showToast('Exported 5-sheet Fire Zone Summary (.xlsx)', 'success');
}

function buildFireZoneSummaryReportExtraHtml() {
    const s = window._lastFireZoneSummary || buildFireZoneSummary();
    const esc = window.escapeHtml || (v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    return `
        <div class="mt-6 space-y-5 text-[10.5px]">
            <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-300 pb-1 mb-2">Consolidated Fire Zone Summary Schedule (${s.totals.zoneCount} Zones &bull; ${s.totals.riserCount} Risers &bull; ${s.totals.totalHeads} Heads)</h3>
                <table class="w-full border-collapse">
                    <thead>
                        <tr class="bg-slate-100 border-b border-slate-300 text-slate-700">
                            <th class="p-1 text-left">ZCV</th>
                            <th class="p-1 text-left">Zone</th>
                            <th class="p-1 text-left">Sprinkler Type</th>
                            <th class="p-1 text-right">Heads</th>
                            <th class="p-1 text-right">P_end</th>
                            <th class="p-1 text-right">&Delta;P_hyd</th>
                            <th class="p-1 text-right">P_req</th>
                            <th class="p-1 text-right">Q_req / Q_act</th>
                            <th class="p-1 text-left">Reference Tables</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${s.zones.map(z => `
                            <tr class="border-b border-slate-200 ${z.isGoverning ? 'bg-red-50 font-semibold' : ''}">
                                <td class="p-1 font-mono">${esc(z.zcvTag)}</td>
                                <td class="p-1">${esc(z.zoneName)} (${esc(z.floor)})</td>
                                <td class="p-1">${esc(z.sprinklerType)}</td>
                                <td class="p-1 text-right font-mono">${z.totalHeads} (${z.activeHeads})</td>
                                <td class="p-1 text-right font-mono">${z.pEndHeadPsi.toFixed(1)}</td>
                                <td class="p-1 text-right font-mono">${z.dpHydPsi.toFixed(1)}</td>
                                <td class="p-1 text-right font-mono font-bold">${z.pReqPsi.toFixed(1)} psi</td>
                                <td class="p-1 text-right font-mono">${Math.round(z.flowZoneGpm)} / ${Math.round(z.flowActualGpm)} GPM</td>
                                <td class="p-1 font-mono text-[9px]">${esc(z.tableRef)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-300 pb-1 mb-2">ZCV Riser Trim, Valve &amp; Seismic Checklist (&sect;4.5.1, &sect;16.9&ndash;16.14, Ch. 18)</h3>
                <table class="w-full border-collapse">
                    <thead>
                        <tr class="bg-slate-100 border-b border-slate-300 text-slate-700">
                            <th class="p-1 text-left">ZCV</th>
                            <th class="p-1 text-left">Area / Limit</th>
                            <th class="p-1 text-left">Control &amp; Alarm Valve</th>
                            <th class="p-1 text-left">PRV Status</th>
                            <th class="p-1 text-left">Seismic</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${s.risers.map(r => `
                            <tr class="border-b border-slate-200">
                                <td class="p-1 font-mono font-bold">${esc(r.zcvTag)}</td>
                                <td class="p-1 font-mono">${Math.round(r.totalAreaM2)} / ${r.areaLimitM2} m&sup2;</td>
                                <td class="p-1">${esc(r.devices.alarmValve)}</td>
                                <td class="p-1">${esc(r.devices.prvStatus)}</td>
                                <td class="p-1">${esc(r.devices.seismic)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-600 mb-1">Sprinkler Type BOM &amp; Spares (NFPA 13 &sect;16.2.7.5)</div>
                    ${s.bom.map(b => `<div>${esc(b.label)}: <strong>${b.installedHeads}</strong> installed (+<strong>${b.spareRec}</strong> spares)</div>`).join('')}
                </div>
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div class="font-bold uppercase text-[10px] text-slate-600 mb-1">Key Engineering Recommendations</div>
                    ${s.advisories.slice(0, 7).map(a => `<div class="mb-1"><strong>[${esc(a.severity.toUpperCase())}] ${esc(a.rule)}:</strong> ${esc(a.message)}</div>`).join('')}
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${buildFireZonePlacardsHtml(s, true)}
            </div>
        </div>
    `;
}

function printFireZoneSummaryReport() {
    if (window.MagicIO && typeof window.MagicIO.exportSeparationReport === 'function') {
        window.MagicIO.exportSeparationReport('fireZoneSummaryPage', 'print');
    } else {
        window.print();
    }
}

function syncFireZoneSummaryToFireWater(navigateAfter = false) {
    const s = window._lastFireZoneSummary || buildFireZoneSummary();
    if (!s.govZone) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set('fw_hazard', 'custom');
    set('fw_density', '0.30');
    set('fw_area', Math.round(s.govZone.flowZoneGpm / 0.30));
    set('fw_hyd_margin', 0);
    set('fw_hose', Math.round(s.govZone.hoseGpm));
    set('fw_standpipe', 0);
    set('fw_duration', s.totals.maxDurMin || 60);
    set('fw_tank_margin', 15);
    if (typeof calcFireWater === 'function') calcFireWater();
    if (window.MagicSecurity) {
        window.MagicSecurity.showToast(`Synced governing zone (${s.govZone.zoneName}) to Fire Water Tank`, 'success');
    }
    if (navigateAfter && typeof switchView === 'function') switchView('fireWaterPage');
}

function getFireZoneSummaryData() {
    return JSON.parse(JSON.stringify(window.fireZoneSummaryProject || createDefaultFireZoneSummaryProject()));
}

function setFireZoneSummaryData(data) {
    window.fireZoneSummaryProject = normalizeFireZoneSummaryProject(data);
    saveFireZoneSummaryProject();
    if (document.getElementById('fireZoneSummaryPage')) renderFireZoneSummary();
}
