// ============================================================================
// Plumbing & Sanitary Modules 18–19:
// - Pump Power & Brake Horsepower / Installed Motor Sizer (#pumpPowerPage)
// - Pump & Fan Affinity Laws Simulator (#affinityLawPage)
// Standards: Hydraulic Institute (HI 9.6.3 / 14.3), ISO 9906, ASHRAE Ch. 44,
//            IEC 60034-30-1 / NEMA MG 1
// File: js/modules/plumbing/pump-affinity-tools.js
// ============================================================================

const PUMP_EFF_PRESETS = {
    booster:     { eff: 65, label: 'Multistage Booster (65%)' },
    end_suction: { eff: 75, label: 'End-Suction Centrifugal (75%)' },
    split_case:  { eff: 82, label: 'Horizontal Split-Case (82%)' },
    submersible: { eff: 60, label: 'Submersible Sump/Sewage (60%)' }
};

function applyPumpTypePreset(typeKey) {
    const p = PUMP_EFF_PRESETS[typeKey];
    if (!p) return;
    const effEl = document.getElementById('pp_eff');
    if (effEl) effEl.value = p.eff;
    calcPumpPower();
}

function applyPumpTdhBuilder() {
    const stat = Math.max(0, parseFloat(document.getElementById('pp_tdh_static')?.value) || 0);
    const fric = Math.max(0, parseFloat(document.getElementById('pp_tdh_fric')?.value) || 0);
    const resid = Math.max(0, parseFloat(document.getElementById('pp_tdh_resid')?.value) || 0);
    const marginPct = Math.max(0, Math.min(50, parseFloat(document.getElementById('pp_tdh_margin_pct')?.value) || 0));

    const tdhNet = stat + fric + resid;
    const tdhTotal = tdhNet * (1 + marginPct / 100);
    const unitEl = document.getElementById('pp_head_unit');
    const headEl = document.getElementById('pp_head');
    if (unitEl) unitEl.value = 'm';
    if (headEl) headEl.value = tdhTotal.toFixed(1);

    const outEl = document.getElementById('pp_tdh_preview');
    if (outEl) outEl.innerText = `TDH = ${tdhTotal.toFixed(1)} m (${(tdhTotal * 3.28084).toFixed(1)} ft)`;
    calcPumpPower();
}

function calcPumpPowerCore(params) {
    const flow = Math.max(0, Number(params.flow) || 0);
    const flowUnit = params.flowUnit || 'LPS';
    const head = Math.max(0, Number(params.head) || 0);
    const headUnit = params.headUnit || 'm';
    const pumpEffPct = Math.max(5, Math.min(98, Number(params.pumpEffPct) || 70));
    const driveEffFrac = Math.max(0.5, Math.min(1.0, Number(params.driveEffFrac) || 1.0));
    const sg = Math.max(0.5, Math.min(2.5, Number(params.sg) || 1.0));
    const sfMode = params.sfMode || 'auto_hi';
    const volt = Math.max(100, Number(params.volt) || 400);
    const hrsDay = Math.max(0, Math.min(24, Number(params.hrsDay) || 12));
    const daysYr = Math.max(0, Math.min(366, Number(params.daysYr) || 365));
    const elecRate = Math.max(0, Number(params.elecRate) || 4.0);

    // Flow conversions -> m3/s, L/s, m3/h, GPM
    let qM3s = 0;
    if (flowUnit === 'LPS') qM3s = flow / 1000;
    else if (flowUnit === 'M3H') qM3s = flow / 3600;
    else if (flowUnit === 'LPM') qM3s = flow / 60000;
    else if (flowUnit === 'GPM') qM3s = flow * 0.0000630902;

    const qLps = qM3s * 1000;
    const qM3h = qM3s * 3600;
    const qGpm = qM3s / 0.0000630902;

    // Head conversions -> meters, kPa, bar, ft
    let headM = 0;
    const safeSg = Math.max(0.5, sg);
    if (headUnit === 'm') headM = head;
    else if (headUnit === 'ft') headM = head * 0.3048;
    else if (headUnit === 'kPa') headM = head / (9.80665 * safeSg);
    else if (headUnit === 'bar') headM = (head * 100) / (9.80665 * safeSg);

    const headFt = headM * 3.28084;
    const headKpa = headM * 9.80665 * safeSg;

    // 1. Hydraulic / Water Power (Ph / WHP)
    const waterKw = sg * 9.80665 * qM3s * headM;
    const whp = waterKw / 0.7457; // 1 HP = 0.7457 kW (≡ GPM * ft * SG / 3960)

    // 2. Shaft Brake Power (Pbrake / BHP)
    const pumpEffFrac = pumpEffPct / 100;
    const overallMechEff = pumpEffFrac * driveEffFrac;
    const brakeKw = overallMechEff > 0 ? (waterKw / overallMechEff) : 0;
    const bhp = brakeKw / 0.7457;

    // 3. Recommended Motor Sizing Margin (HI / API 610 Tiered or Fixed %)
    let safetyPct = 15;
    if (sfMode === 'auto_hi') {
        if (brakeKw < 22) safetyPct = 25;
        else if (brakeKw <= 55) safetyPct = 15;
        else safetyPct = 10;
    } else {
        safetyPct = Math.max(0, Math.min(50, parseFloat(sfMode) || 15));
    }

    const reqMotorKw = brakeKw * (1 + safetyPct / 100);
    const catalog = (typeof motorStepCatalog !== 'undefined' && Array.isArray(motorStepCatalog))
        ? motorStepCatalog
        : [{ kw: 7.5, hp: 10, eff: 0.90, pf: 0.85 }];

    let recMotor = catalog.find(m => m.kw >= reqMotorKw);
    let exceedsCatalog = false;
    if (!recMotor) {
        recMotor = catalog[catalog.length - 1];
        exceedsCatalog = reqMotorKw > recMotor.kw;
    }
    if (reqMotorKw <= 0) {
        recMotor = catalog[0];
    }

    const motorLoadPct = (brakeKw > 0 && recMotor.kw > 0) ? (brakeKw / recMotor.kw) * 100 : 0;
    const motorEff = recMotor.eff || 0.90;
    const motorPf = recMotor.pf || 0.85;
    const elecKw = brakeKw > 0 ? (brakeKw / motorEff) : 0;
    const is1Ph = volt <= 240;
    const runningAmps = elecKw > 0
        ? (is1Ph ? (elecKw * 1000) / (volt * motorPf) : (elecKw * 1000) / (Math.sqrt(3) * volt * motorPf))
        : 0;
    const ratedFlc = is1Ph
        ? ((recMotor.kw / motorEff) * 1000) / (volt * motorPf)
        : ((recMotor.kw / motorEff) * 1000) / (Math.sqrt(3) * volt * motorPf);

    // Non-Overloading Verdict
    let statusCode = 'OK';
    let statusText = 'Non-Overloading OK';
    if (brakeKw <= 0) {
        statusCode = 'IDLE';
        statusText = 'Enter Flow & Head > 0';
    } else if (exceedsCatalog || motorLoadPct > 100) {
        statusCode = 'OVERLOAD';
        statusText = 'Exceeds 400 kW Catalog / Overload';
    } else if (motorLoadPct > 90) {
        statusCode = 'HIGH';
        statusText = `Tight Margin (${motorLoadPct.toFixed(0)}% Loaded)`;
    } else {
        statusCode = 'OK';
        statusText = `Non-Overloading OK (${motorLoadPct.toFixed(0)}% Load)`;
    }

    // Annual Energy & Carbon
    const annualKwh = elecKw * hrsDay * daysYr;
    const annualCost = annualKwh * elecRate;
    const annualCo2Tons = (annualKwh * 0.42) / 1000;

    return {
        qLps, qM3h, qGpm,
        headM, headFt, headKpa, sg,
        pumpEffPct, driveEffFrac, overallMechEff,
        waterKw, whp,
        brakeKw, bhp,
        safetyPct, reqMotorKw,
        recMotor, exceedsCatalog,
        motorLoadPct, elecKw, runningAmps, ratedFlc,
        statusCode, statusText,
        annualKwh, annualCost, annualCo2Tons
    };
}
window.calcPumpPowerCore = calcPumpPowerCore;

function calcPumpPower() {
    const flowEl = document.getElementById('pp_flow');
    if (!flowEl) return;

    const params = {
        flow: parseFloat(flowEl.value),
        flowUnit: document.getElementById('pp_flow_unit')?.value || 'LPS',
        head: parseFloat(document.getElementById('pp_head')?.value),
        headUnit: document.getElementById('pp_head_unit')?.value || 'm',
        pumpEffPct: parseFloat(document.getElementById('pp_eff')?.value),
        driveEffFrac: parseFloat(document.getElementById('pp_drive_eff')?.value),
        sg: parseFloat(document.getElementById('pp_sg')?.value),
        sfMode: document.getElementById('pp_sf_mode')?.value || 'auto_hi',
        volt: parseFloat(document.getElementById('pp_voltage')?.value) || 400,
        hrsDay: parseFloat(document.getElementById('pp_hrs_day')?.value),
        daysYr: parseFloat(document.getElementById('pp_days_yr')?.value),
        elecRate: parseFloat(document.getElementById('pp_elec_rate')?.value)
    };

    const r = calcPumpPowerCore(params);
    window._lastPumpPowerSolution = r;

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setCls = (id, cls) => { const el = document.getElementById(id); if (el) el.className = cls; };

    setTxt('pp_res_whp', `${r.whp.toFixed(2)} HP (${r.waterKw.toFixed(2)} kW)`);
    setTxt('pp_res_whp_sub', `${r.qLps.toFixed(1)} L/s (${r.qM3h.toFixed(1)} m³/h) • ${r.headM.toFixed(1)} m (${r.headKpa.toFixed(0)} kPa)`);

    setTxt('pp_res_bhp', `${r.bhp.toFixed(2)} BHP (${r.brakeKw.toFixed(2)} kW)`);
    setTxt('pp_res_bhp_sub', `η_pump ${r.pumpEffPct.toFixed(0)}% × η_drive ${(r.driveEffFrac * 100).toFixed(0)}% • Req: ${r.reqMotorKw.toFixed(2)} kW (+${r.safetyPct}%)`);

    setTxt('pp_res_motor', `${r.recMotor.kw} kW (${r.recMotor.hp} HP)`);
    setTxt('pp_res_motor_sub', `Load ${r.motorLoadPct.toFixed(0)}% of Installed • Rated FLC ${r.ratedFlc.toFixed(1)} A`);

    setTxt('pp_res_elec', `${r.elecKw.toFixed(2)} kW (${r.runningAmps.toFixed(1)} A)`);
    setTxt('pp_res_elec_sub', `${Math.round(r.annualKwh).toLocaleString()} kWh/yr • ${r.annualCo2Tons.toFixed(1)} tCO₂/yr`);

    const badgeCls = r.statusCode === 'OVERLOAD'
        ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
        : (r.statusCode === 'HIGH'
            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30');
    setTxt('pp_status_badge', r.statusText);
    setCls('pp_status_badge', badgeCls);

    setTxt('pp_ann_cost_out', `฿${Math.round(r.annualCost).toLocaleString()}/yr`);

    // Sensitivity Table (Pump Efficiency 55%..85%)
    const tbody = document.getElementById('pp_sens_body');
    if (tbody) {
        const effs = [55, 65, 70, 75, 80, 85];
        const catalog = (typeof motorStepCatalog !== 'undefined' && Array.isArray(motorStepCatalog))
            ? motorStepCatalog : [{ kw: 7.5, hp: 10, eff: 0.90, pf: 0.85 }];
        tbody.innerHTML = effs.map(e => {
            const simBrake = (r.waterKw / ((e / 100) * r.driveEffFrac));
            const simBhp = simBrake / 0.7457;
            const simReq = simBrake * (1 + r.safetyPct / 100);
            const simMot = catalog.find(m => m.kw >= simReq) || catalog[catalog.length - 1];
            const simKwh = (simBrake / (simMot.eff || 0.9)) * (params.hrsDay || 12) * (params.daysYr || 365);
            const active = Math.abs(e - r.pumpEffPct) < 2.6;
            return `<tr onclick="const el=document.getElementById('pp_eff');if(el){el.value=${e};calcPumpPower();}" class="cursor-pointer border-b border-slate-100 dark:border-slate-700/60 ${active ? 'bg-sky-500/10 font-bold text-sky-700 dark:text-sky-300' : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'}">
                <td class="p-2 font-mono">${e}%</td>
                <td class="p-2 text-right font-mono">${simBrake.toFixed(2)} kW</td>
                <td class="p-2 text-right font-mono">${simBhp.toFixed(2)} BHP</td>
                <td class="p-2 text-right font-mono">${simMot.kw} kW (${simMot.hp} HP)</td>
                <td class="p-2 text-right font-mono">${Math.round(simKwh).toLocaleString()}</td>
            </tr>`;
        }).join('');
    }

    if (typeof drawPumpPowerChart === 'function') {
        drawPumpPowerChart('pumpPowerChart', r);
    }

    if (window.MagicStore) {
        window.MagicStore.publish({
            pumpFlowLps: Number(r.qLps.toFixed(2)),
            pumpHeadM: Number(r.headM.toFixed(2)),
            pumpBhp: Number(r.bhp.toFixed(2)),
            pumpBrakeKw: Number(r.brakeKw.toFixed(2)),
            pumpMotorKw: r.recMotor.kw,
            pumpMotorHp: r.recMotor.hp,
            pumpElecKw: Number(r.elecKw.toFixed(2))
        }, 'pumpPowerPage');
    }
}
window.calcPumpPower = calcPumpPower;

function pushPumpPowerToEquipment() {
    if (!window.MagicEquipment || typeof window.MagicEquipment.add !== 'function') return;
    const r = window._lastPumpPowerSolution;
    if (!r) return;
    const item = {
        tag: 'PMP-01',
        description: `Centrifugal Pump (${r.qLps.toFixed(1)} L/s @ ${r.headM.toFixed(1)} m, ${r.bhp.toFixed(1)} BHP)`,
        discipline: 'plumbing',
        type: 'Booster Pump',
        loadType: 'PlumbingPump',
        demandFactor: 0.85,
        floor: 'Pump Room',
        zone: 'Plumbing Plant',
        qty: 1,
        capacity: Number(r.qLps.toFixed(2)),
        capUnit: 'L/s',
        powerKw: r.recMotor.kw,
        voltage: 400,
        phase: 3,
        pf: r.recMotor.pf || 0.85,
        eff: r.recMotor.eff || 0.90,
        waterFlowLps: Number(r.qLps.toFixed(2)),
        headKpa: Math.round(r.headKpa),
        notes: `Brake ${r.brakeKw.toFixed(2)} kW (${r.bhp.toFixed(2)} BHP), Motor ${r.recMotor.kw} kW (${r.recMotor.hp} HP)`
    };
    const existing = typeof window.MagicEquipment.getByTag === 'function' ? window.MagicEquipment.getByTag('PMP-01') : null;
    if (existing) {
        Object.keys(item).forEach(k => {
            if (k !== 'tag') window.MagicEquipment.update(existing.id, k, item[k]);
        });
    } else {
        window.MagicEquipment.add(item);
    }
    if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
        window.MagicSecurity.showToast(`Synced PMP-01 (${r.recMotor.kw} kW / ${r.recMotor.hp} HP) to Equipment Schedule`, 'success');
    }
}

// ============================================================================
// Module 19: Pump & Fan Affinity Laws Simulator (#affinityLawPage)
// ============================================================================

let currentAffinityMode = 'speed';     // 'speed' | 'impeller' | 'target_flow' | 'combined'
let currentAffinityEquip = 'pump';     // 'pump' | 'fan'

function setAffinityMode(mode) {
    currentAffinityMode = ['speed', 'impeller', 'target_flow', 'combined'].includes(mode) ? mode : 'speed';

    ['speed', 'impeller', 'target_flow', 'combined'].forEach(m => {
        const btn = document.getElementById(`af_mode_${m}`);
        if (!btn) return;
        const active = m === currentAffinityMode;
        btn.className = `px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${active
            ? 'bg-cyan-700 text-white border-cyan-700 shadow-xs'
            : 'bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:border-cyan-500'}`;
    });

    const grpSpeed = document.getElementById('af_grp_speed');
    const grpImp = document.getElementById('af_grp_impeller');
    const grpTarget = document.getElementById('af_grp_target');
    if (grpSpeed) grpSpeed.classList.toggle('hidden', currentAffinityMode === 'impeller' || currentAffinityMode === 'target_flow');
    if (grpImp) grpImp.classList.toggle('hidden', currentAffinityMode === 'speed' || currentAffinityMode === 'target_flow');
    if (grpTarget) grpTarget.classList.toggle('hidden', currentAffinityMode !== 'target_flow');

    calcAffinityLaw();
}

function setAffinityEquipType(eqType) {
    currentAffinityEquip = eqType === 'fan' ? 'fan' : 'pump';
    ['pump', 'fan'].forEach(t => {
        const btn = document.getElementById(`af_eq_${t}`);
        if (!btn) return;
        const active = t === currentAffinityEquip;
        btn.className = `px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${active
            ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'}`;
    });

    const qUnit = document.getElementById('af_q_unit');
    const hUnit = document.getElementById('af_h_unit');
    const hLbl = document.getElementById('af_h_lbl');
    if (currentAffinityEquip === 'fan') {
        if (qUnit && ['LPS', 'GPM', 'M3H'].includes(qUnit.value)) qUnit.value = 'CMH';
        if (hUnit && ['m', 'ft'].includes(hUnit.value)) hUnit.value = 'Pa';
        if (hLbl) hLbl.innerText = 'Baseline Static Pressure (P1)';
        if (document.getElementById('af_q1') && parseFloat(document.getElementById('af_q1').value) === 25) {
            document.getElementById('af_q1').value = 5000;
            document.getElementById('af_h1').value = 600;
        }
    } else {
        if (qUnit && ['CMH', 'CFM'].includes(qUnit.value)) qUnit.value = 'LPS';
        if (hUnit && ['Pa', 'inWG'].includes(hUnit.value)) hUnit.value = 'm';
        if (hLbl) hLbl.innerText = 'Baseline Total Head (H1)';
        if (document.getElementById('af_q1') && parseFloat(document.getElementById('af_q1').value) === 5000) {
            document.getElementById('af_q1').value = 25;
            document.getElementById('af_h1').value = 35;
        }
    }
    calcAffinityLaw();
}

function syncAffinitySpeedSlider(pct) {
    const n1 = Math.max(1, parseFloat(document.getElementById('af_n1')?.value) || 50);
    const n2El = document.getElementById('af_n2');
    const pctNum = Math.max(20, Math.min(130, parseFloat(pct) || 80));
    if (n2El) n2El.value = (n1 * (pctNum / 100)).toFixed(1);
    calcAffinityLaw();
}

function pullPumpPowerToAffinity() {
    const s = window.MagicStore ? window.MagicStore.get() : null;
    if (!s) return;
    setAffinityEquipType('pump');
    const qEl = document.getElementById('af_q1');
    const qU = document.getElementById('af_q_unit');
    const hEl = document.getElementById('af_h1');
    const hU = document.getElementById('af_h_unit');
    const pEl = document.getElementById('af_p1');
    const pU = document.getElementById('af_p_unit');
    if (qEl && qU) { qU.value = 'LPS'; qEl.value = (s.pumpFlowLps || 25).toFixed(1); }
    if (hEl && hU) { hU.value = 'm'; hEl.value = (s.pumpHeadM || 35).toFixed(1); }
    if (pEl && pU) { pU.value = 'kW'; pEl.value = (s.pumpBrakeKw || 12.26).toFixed(2); }
    calcAffinityLaw();
}

function calcAffinityCore(params) {
    const mode = params.mode || 'speed';
    const q1 = Math.max(0, Number(params.q1) || 0);
    const h1 = Math.max(0, Number(params.h1) || 0);
    const p1 = Math.max(0, Number(params.p1) || 0);
    const pUnit = params.pUnit || 'kW';

    const n1 = Math.max(0.1, Number(params.n1) || 50);
    const n2 = Math.max(0, Number(params.n2) ?? n1);
    const d1 = Math.max(0.1, Number(params.d1) || 200);
    const d2 = Math.max(0, Number(params.d2) ?? d1);
    const qTarget = Math.max(0, Number(params.qTarget) || 0);
    const staticHead = Math.max(0, Number(params.staticHead) || 0);
    const hrsYr = Math.max(0, Number(params.hrsYr) || 4000);
    const elecRate = Math.max(0, Number(params.elecRate) || 4.0);

    let rSpeed = n2 / n1;
    let rImp = d2 / d1;
    let r = 1.0;

    if (mode === 'speed') {
        r = rSpeed;
        rImp = 1.0;
    } else if (mode === 'impeller') {
        r = rImp;
        rSpeed = 1.0;
    } else if (mode === 'target_flow') {
        r = q1 > 0 ? (qTarget / q1) : 0;
        rSpeed = r;
        rImp = 1.0;
    } else {
        r = rSpeed * rImp;
    }

    r = Math.max(0, r);
    const q2 = q1 * r;
    const h2 = h1 * Math.pow(r, 2);
    const p2 = p1 * Math.pow(r, 3);

    const p1Kw = pUnit === 'HP' ? p1 * 0.7457 : p1;
    const p2Kw = pUnit === 'HP' ? p2 * 0.7457 : p2;
    const p1Bhp = pUnit === 'HP' ? p1 : p1 / 0.7457;
    const p2Bhp = pUnit === 'HP' ? p2 : p2 / 0.7457;

    const deltaKw = p2Kw - p1Kw;
    const powerChangePct = p1 > 0 ? ((Math.pow(r, 3) - 1) * 100) : 0;
    const annualSavedKwh = (p1Kw - p2Kw) * hrsYr;
    const annualSavedCost = annualSavedKwh * elecRate;

    const deadheadRisk = staticHead > 0 && h2 > 0 && h2 <= staticHead;
    const minFreqForStatic = (staticHead > 0 && h1 > 0) ? n1 * Math.sqrt(Math.min(1.5, staticHead / h1)) : 0;
    const excessiveTrim = (mode === 'impeller' || mode === 'combined') && rImp > 0 && rImp < 0.80;
    const overloadRisk = r > 1.001;

    return {
        mode, r, rSpeed, rImp,
        q1, q2, h1, h2, p1, p2,
        p1Kw, p2Kw, p1Bhp, p2Bhp,
        n1, n2Solved: mode === 'target_flow' ? (n1 * r) : n2,
        d1, d2,
        deltaKw, powerChangePct,
        annualSavedKwh, annualSavedCost,
        staticHead, deadheadRisk, minFreqForStatic,
        excessiveTrim, overloadRisk
    };
}
window.calcAffinityCore = calcAffinityCore;

function calcAffinityLaw() {
    const q1El = document.getElementById('af_q1');
    if (!q1El) return;

    const params = {
        mode: currentAffinityMode,
        q1: parseFloat(q1El.value),
        h1: parseFloat(document.getElementById('af_h1')?.value),
        p1: parseFloat(document.getElementById('af_p1')?.value),
        pUnit: document.getElementById('af_p_unit')?.value || 'kW',
        n1: parseFloat(document.getElementById('af_n1')?.value),
        n2: parseFloat(document.getElementById('af_n2')?.value),
        d1: parseFloat(document.getElementById('af_d1')?.value),
        d2: parseFloat(document.getElementById('af_d2')?.value),
        qTarget: parseFloat(document.getElementById('af_q_target')?.value),
        staticHead: parseFloat(document.getElementById('af_static_head')?.value),
        hrsYr: parseFloat(document.getElementById('af_hrs_yr')?.value),
        elecRate: parseFloat(document.getElementById('af_elec_rate')?.value)
    };

    const rawQUnit = document.getElementById('af_q_unit')?.value || 'LPS';
    const rawHUnit = document.getElementById('af_h_unit')?.value || 'm';
    const qDispMap = { LPS: 'L/s', M3H: 'm³/h', GPM: 'GPM', CMH: 'CMH', CFM: 'CFM' };
    const hDispMap = { m: 'm', ft: 'ft', Pa: 'Pa', inWG: 'in.WG' };
    const res = calcAffinityCore(params);
    window._lastAffinitySolution = Object.assign({}, res, {
        qUnit: qDispMap[rawQUnit] || rawQUnit,
        hUnit: hDispMap[rawHUnit] || rawHUnit,
        speedUnit: document.getElementById('af_speed_unit')?.value || 'Hz',
        impUnit: document.getElementById('af_imp_unit')?.value || 'mm',
        equipType: currentAffinityEquip
    });

    const s = window._lastAffinitySolution;
    const slider = document.getElementById('af_speed_slider');
    if (slider && document.activeElement !== slider) {
        slider.value = Math.max(20, Math.min(130, Math.round(res.r * 100)));
    }
    const ratioLbl = document.getElementById('af_speed_pct_badge');
    if (ratioLbl) ratioLbl.innerText = `${(res.r * 100).toFixed(1)}%`;

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const setCls = (id, c) => { const el = document.getElementById(id); if (el) el.className = c; };

    setTxt('af_res_q2', `${res.q2.toFixed(1)} ${s.qUnit}`);
    setTxt('af_res_q2_sub', `Ratio r = ${res.r.toFixed(3)}× (${(res.r * 100).toFixed(0)}% of ${res.q1.toFixed(1)} ${s.qUnit})`);

    setTxt('af_res_h2', `${res.h2.toFixed(1)} ${s.hUnit}`);
    setTxt('af_res_h2_sub', `r² = ${Math.pow(res.r, 2).toFixed(3)}× • Target Speed: ${res.n2Solved.toFixed(1)} ${s.speedUnit}`);

    setTxt('af_res_p2', `${res.p2Kw.toFixed(2)} kW (${res.p2Bhp.toFixed(2)} BHP)`);
    setTxt('af_res_p2_sub', `r³ = ${Math.pow(res.r, 3).toFixed(3)}× vs Baseline ${res.p1Kw.toFixed(2)} kW`);

    const savedPct = -res.powerChangePct;
    const badgeEl = document.getElementById('af_res_save_badge');
    if (res.overloadRisk) {
        setTxt('af_res_save', `+${res.powerChangePct.toFixed(1)}% Power`);
        setTxt('af_res_save_sub', `+${Math.abs(res.annualSavedKwh).toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh/yr Penalty`);
        if (badgeEl) {
            badgeEl.innerText = '⚠️ Motor Overload Risk (r > 1.0)';
            setCls('af_res_save_badge', 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30');
        }
    } else {
        setTxt('af_res_save', `${savedPct.toFixed(1)}% Saved`);
        setTxt('af_res_save_sub', `${Math.max(0, Math.round(res.annualSavedKwh)).toLocaleString()} kWh/yr (฿${Math.max(0, Math.round(res.annualSavedCost)).toLocaleString()}/yr)`);
        if (badgeEl) {
            if (res.deadheadRisk) {
                badgeEl.innerText = `⚠️ Deadhead Risk (Min ${res.minFreqForStatic.toFixed(1)} ${s.speedUnit})`;
                setCls('af_res_save_badge', 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30');
            } else if (res.excessiveTrim) {
                badgeEl.innerText = '⚠️ Trim > 20% (Check HI 14.3 Eff.)';
                setCls('af_res_save_badge', 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30');
            } else {
                badgeEl.innerText = `✅ Cubic Savings (${savedPct.toFixed(0)}% Power Drop)`;
                setCls('af_res_save_badge', 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30');
            }
        }
    }

    // Speed Sweep Table (100% -> 50%)
    const tbody = document.getElementById('af_sweep_body');
    if (tbody) {
        const steps = [100, 90, 80, 70, 60, 50];
        tbody.innerHTML = steps.map(pct => {
            const rr = pct / 100;
            const sq = res.q1 * rr;
            const sh = res.h1 * rr * rr;
            const spKw = res.p1Kw * rr * rr * rr;
            const spBhp = spKw / 0.7457;
            const save = (1 - rr * rr * rr) * 100;
            const spd = res.n1 * rr;
            const active = Math.abs(pct - res.r * 100) < 3;
            return `<tr onclick="syncAffinitySpeedSlider(${pct})" class="cursor-pointer border-b border-slate-100 dark:border-slate-700/60 ${active ? 'bg-cyan-500/10 font-bold text-cyan-700 dark:text-cyan-300' : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'}">
                <td class="p-2 font-mono">${pct}% (${spd.toFixed(1)} ${s.speedUnit})</td>
                <td class="p-2 text-right font-mono">${sq.toFixed(1)} ${s.qUnit}</td>
                <td class="p-2 text-right font-mono">${sh.toFixed(1)} ${s.hUnit}</td>
                <td class="p-2 text-right font-mono">${spKw.toFixed(2)} kW / ${spBhp.toFixed(1)} HP</td>
                <td class="p-2 text-right font-mono text-emerald-700 dark:text-emerald-400">-${save.toFixed(1)}%</td>
            </tr>`;
        }).join('');
    }

    if (typeof drawAffinityChart === 'function') {
        drawAffinityChart('affinityChart', s);
    }

    if (window.MagicStore) {
        window.MagicStore.publish({
            affinityRatio: Number(res.r.toFixed(3)),
            affinityFlow2: Number(res.q2.toFixed(2)),
            affinityHead2: Number(res.h2.toFixed(2)),
            affinityPower2Kw: Number(res.p2Kw.toFixed(2)),
            affinitySavingsPct: Number(savedPct.toFixed(1))
        }, 'affinityLawPage');
    }
}
window.calcAffinityLaw = calcAffinityLaw;
