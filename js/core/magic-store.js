// ============================================================================
// M.A.G.I.C. Central Reactive State Store & Cross-Module SSOT Bus
// File: js/core/magic-store.js
// ============================================================================

(function () {
    const STORAGE_KEY = 'magic_ssot_store_v3';

    const defaultSharedState = {
        // Mechanical & HVAC shared outputs
        hvacCoolingLoadKw: 70.0,
        hvacCoolingLoadRt: 19.9,
        hvacSupplyAirLps: 2500.0,
        hvacRoomCoolingKw: 32.0,
        hvacRoomSupplyLps: 1850.0,
        ductFlowLps: 1000.0,
        ductSizeText: 'Ø450 mm',
        pipeFlowLpm: 287.0,
        pipeSizeText: 'DN65',
        ctHeatRejectionKw: 3500.0,
        ctMakeupM3Hr: 2.27,
        ctMakeupM3Day: 54.5,
        roiPaybackYears: 3.3,
        fuelTotalLiters: 1380,
        pueValue: 1.33,
        pueItLoadKw: 750.0,
        pueTotalFacilityKw: 997.5,
        wueSite: 1.15,
        wueSource: 3.55,
        wueHourlyM3: 0.86,
        wueAnnualM3: 7540,

        // Electrical shared outputs
        elecConnectedKw: 0.0,
        elecConnectedKva: 0.0,
        wiringLoadKw: 15.0,
        wiringAmps: 25.47,
        wiringBreakerAt: 32,
        wiringCableSize: '6 mm²',
        transformerKva: 500,
        transformerFlc: 721.7,
        transformerBreakerAt: 1000,
        transformerIscKa: 12.03,
        motorPowerKw: 7.5,
        motorFlc: 14.5,
        motorBreakerAt: 40,
        shortCircuitKa: 15.2,
        starterLineCurrentA: 87.0,

        // Plumbing shared outputs
        waterTotalWsfu: 61.0,
        waterPeakGpm: 28.0,
        waterTankM3: 61.0,
        waterColdPeakGpm: 24.0,
        waterHotPeakGpm: 12.0,
        waterHotTankL: 500,
        waterHeaterKw: 18.0,
        waterDailyM3: 17.5,
        stormFlowLps: 50.0,
        stormPipeMm: 200,
        pondVolumeM3: 120.0,
        openChannelFlowLps: 15.2,
        openChannelSizeText: '300×200 mm',
        openChannelVelMs: 0.95,
        openChannelFillPct: 58,
        pumpFlowLps: 25.0,
        pumpHeadM: 35.0,
        pumpBhp: 16.44,
        pumpBrakeKw: 12.26,
        pumpMotorKw: 15,
        pumpMotorHp: 20,
        pumpElecKw: 13.33,
        affinityRatio: 0.80,
        affinityFlow2: 20.0,
        affinityHead2: 22.4,
        affinityPower2Kw: 6.28,
        affinitySavingsPct: 48.8,

        // Fire Protection shared outputs
        sprinklerHeadGpm: 14.8,
        sprinklerDensity: 0.10,
        sprinklerAreaFt2: 1500,
        sprinklerDemandGpm: 173,
        sprinklerTotalHeads: 42,
        sprinklerPumpGpm: 500,
        sprinklerPumpBar: 5.5,
        sprinklerTankM3: 115.0,
        sprinklerStorageHr: 1.0,
        esfrHeadSpec: 'K-25.2 ESFR',
        warehouseTotalGpm: 1150,
        warehousePumpGpm: 1250,
        warehouseTankM3: 300.0,
        warehouseInRackHeads: 0,
        fireWaterTotalGpm: 475.0,
        fireWaterPumpGpm: 500,
        fireZoneCount: 0,
        fireZoneTotalHeads: 0,
        fireZoneGovFlowGpm: 0,
        fireZoneGovPressurePsi: 0,
        fireWaterTankM3: 118.7,

        // Metadata on last updated source
        _lastUpdated: {}
    };

    let state = Object.assign({}, defaultSharedState);
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            state = Object.assign({}, defaultSharedState, parsed);
        }
    } catch (e) { }

    const listeners = [];

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { }
    }

    function notify(changedKeys, sourceModule) {
        listeners.forEach(fn => {
            try { fn(state, changedKeys, sourceModule); } catch (e) { }
        });
        if (typeof window.updateLandingBadges === 'function') {
            window.updateLandingBadges();
        }
    }

    window.MagicStore = {
        get(key) {
            return key ? state[key] : Object.assign({}, state);
        },

        set(key, value, sourceModule = 'system') {
            if (state[key] === value) return;
            state[key] = value;
            state._lastUpdated[key] = { source: sourceModule, time: new Date().toLocaleTimeString() };
            save();
            notify([key], sourceModule);
        },

        batchSet(updates, sourceModule = 'system') {
            const changed = [];
            Object.keys(updates).forEach(k => {
                if (state[k] !== updates[k]) {
                    state[k] = updates[k];
                    state._lastUpdated[k] = { source: sourceModule, time: new Date().toLocaleTimeString() };
                    changed.push(k);
                }
            });
            if (changed.length > 0) {
                save();
                notify(changed, sourceModule);
            }
        },

        publish(updates, sourceModule = 'system') {
            Object.keys(updates).forEach(k => {
                state[k] = updates[k];
                if (!state._lastUpdated) state._lastUpdated = {};
                state._lastUpdated[k] = { source: sourceModule, time: new Date().toLocaleTimeString() };
            });
            save();
            notify(Object.keys(updates), sourceModule);
        },

        subscribe(fn) {
            if (typeof fn === 'function') listeners.push(fn);
        },

        reset() {
            state = Object.assign({}, defaultSharedState);
            save();
            notify(Object.keys(state), 'reset');
        },

        exportState() {
            return JSON.parse(JSON.stringify(state));
        },

        importState(newState) {
            if (!newState || typeof newState !== 'object') return;
            state = Object.assign({}, defaultSharedState, newState);
            save();
            notify(Object.keys(state), 'import');
        },

        // Cross-Module SSOT Data Pull Definitions
        syncDefinitions: {
            ductSizerPage: [
                {
                    label: "Pull Supply Air from System Analyzer",
                    getDesc: () => `${(state.hvacSupplyAirLps || 0).toFixed(0)} LPS`,
                    apply: () => {
                        if (typeof setDuctSystem === 'function') setDuctSystem('SI');
                        const fl = document.getElementById('duct_flow');
                        const un = document.getElementById('duct_unit');
                        if (fl && un) {
                            un.value = 'LPS';
                            fl.value = (state.hvacSupplyAirLps || 1000).toFixed(0);
                            if (typeof updateDuctSizer === 'function') updateDuctSizer();
                        }
                    }
                },
                {
                    label: "Pull Supply Air from Room Load Analyzer",
                    getDesc: () => `${(state.hvacRoomSupplyLps || 0).toFixed(0)} LPS`,
                    apply: () => {
                        if (typeof setDuctSystem === 'function') setDuctSystem('SI');
                        const fl = document.getElementById('duct_flow');
                        const un = document.getElementById('duct_unit');
                        if (fl && un) {
                            un.value = 'LPS';
                            fl.value = (state.hvacRoomSupplyLps || 1000).toFixed(0);
                            if (typeof updateDuctSizer === 'function') updateDuctSizer();
                        }
                    }
                }
            ],
            pipeSizerPage: [
                {
                    label: "Pull Cooling Load from System Analyzer",
                    getDesc: () => `${(state.hvacCoolingLoadKw || 0).toFixed(1)} kW`,
                    apply: () => {
                        if (typeof setPipeSystem === 'function') setPipeSystem('SI');
                        const cap = document.getElementById('pipe_calc_cap');
                        if (cap) {
                            cap.value = (state.hvacCoolingLoadKw || 100).toFixed(1);
                            if (typeof updatePipeCalc === 'function') updatePipeCalc();
                            if (typeof applyPipeCalcFlow === 'function') applyPipeCalcFlow();
                        }
                    }
                }
            ],
            ctPage: [
                {
                    label: "Pull Chiller Load from System Analyzer",
                    getDesc: () => `${(state.hvacCoolingLoadKw || 0).toFixed(1)} kW`,
                    apply: () => {
                        const chk = document.getElementById('ct_use_calc');
                        const cap = document.getElementById('ct_calc_cap');
                        const unit = document.getElementById('ct_calc_cap_unit');
                        if (chk && cap && unit) {
                            chk.checked = true;
                            unit.value = 'kW';
                            cap.value = (state.hvacCoolingLoadKw || 100).toFixed(1);
                            if (typeof toggleCtCalc === 'function') toggleCtCalc();
                        }
                    }
                }
            ],
            puePage: [
                {
                    label: "Pull Cooling Load from System Analyzer",
                    getDesc: () => `${(state.hvacCoolingLoadKw || 0).toFixed(1)} kW`,
                    apply: () => {
                        const itCap = document.getElementById('pue_it_cap');
                        const itUnit = document.getElementById('pue_it_unit');
                        if (itCap && itUnit && (state.hvacCoolingLoadKw || 0) > 0) {
                            itUnit.value = 'kW';
                            itCap.value = (state.hvacCoolingLoadKw).toFixed(0);
                            if (typeof updatePUE === 'function') updatePUE();
                        }
                    }
                }
            ],
            wuePage: [
                {
                    label: "Pull IT Load from PUE Estimator",
                    getDesc: () => `${(state.pueItLoadKw || 750).toFixed(0)} kW IT`,
                    apply: () => {
                        const itCap = document.getElementById('wue_it_cap');
                        const itUnit = document.getElementById('wue_it_unit');
                        const pueCap = document.getElementById('pue_it_cap');
                        const pueUnit = document.getElementById('pue_it_unit');
                        const pueLf = document.getElementById('pue_load_factor');
                        if (itCap && itUnit) {
                            if (pueCap && pueUnit) {
                                itCap.value = pueCap.value;
                                itUnit.value = pueUnit.value;
                            } else {
                                itUnit.value = 'kW';
                                itCap.value = (state.pueItLoadKw || 750).toFixed(0);
                            }
                            if (pueLf && typeof setWueLoadFactor === 'function') {
                                setWueLoadFactor(parseFloat(pueLf.value) || 75);
                            } else if (typeof updateWUE === 'function') {
                                updateWUE();
                            }
                        }
                    }
                },
                {
                    label: "Pull Global Climate (DB/WB)",
                    getDesc: () => {
                        const gs = window.MagicSettings ? window.MagicSettings.getGlobal() : null;
                        return gs ? `${gs.oaDbC ?? 35}°C / ${gs.oaWbC ?? 28}°C` : '35°C / 28°C';
                    },
                    apply: () => {
                        const gs = window.MagicSettings ? window.MagicSettings.getGlobal() : null;
                        const dbEl = document.getElementById('wue_oa_db');
                        const wbEl = document.getElementById('wue_oa_wb');
                        const cliEl = document.getElementById('wue_climate_preset');
                        if (gs && dbEl && wbEl) {
                            dbEl.value = Number(gs.oaDbC ?? 35).toFixed(1);
                            wbEl.value = Number(gs.oaWbC ?? 28).toFixed(1);
                            if (cliEl) cliEl.value = 'CUSTOM';
                            if (typeof updateWUE === 'function') updateWUE();
                        }
                    }
                }
            ],
            wiringPage: [
                {
                    label: "Pull Motor Rating from Motor Selector",
                    getDesc: () => `${state.motorPowerKw || 7.5} kW`,
                    apply: () => {
                        const loadEl = document.getElementById('wire_load');
                        const unitEl = document.getElementById('wire_load_unit');
                        if (loadEl && unitEl) {
                            unitEl.value = 'kW';
                            loadEl.value = state.motorPowerKw || 7.5;
                            if (typeof syncMotorCatalogFromInput === 'function') syncMotorCatalogFromInput('wire');
                            if (typeof calcWiring === 'function') calcWiring();
                        }
                    }
                },
                {
                    label: "Pull Total Load from Electrical Load Estimator",
                    getDesc: () => `${(state.elecConnectedKw || 0).toFixed(1)} kW`,
                    apply: () => {
                        if ((state.elecConnectedKw || 0) <= 0) return;
                        const loadEl = document.getElementById('wire_load');
                        const unitEl = document.getElementById('wire_load_unit');
                        if (loadEl && unitEl) {
                            unitEl.value = 'kW';
                            loadEl.value = state.elecConnectedKw.toFixed(1);
                            if (typeof syncMotorCatalogFromInput === 'function') syncMotorCatalogFromInput('wire');
                            if (typeof calcWiring === 'function') calcWiring();
                        }
                    }
                }
            ],
            transformerPage: [
                {
                    label: "Pull Connected kVA from Electrical Load Estimator",
                    getDesc: () => `${(state.elecConnectedKva || 0).toFixed(1)} kVA`,
                    apply: () => {
                        const kva = state.elecConnectedKva || 0;
                        if (kva <= 0) return;
                        const nameEl = document.getElementById('trans_load_name');
                        const valEl = document.getElementById('trans_load_val');
                        if (nameEl && valEl && typeof addTransLoad === 'function') {
                            nameEl.value = 'Equipment Schedule Total';
                            valEl.value = kva.toFixed(1);
                            addTransLoad();
                            if (typeof recommendTransformer === 'function') recommendTransformer();
                        }
                    }
                }
            ],
            shortCircuitPage: [
                {
                    label: "Pull Fault Level (Isc) from Transformer Sizer",
                    getDesc: () => `${(state.transformerIscKa || 12.0).toFixed(2)} kA (${state.transformerKva || 500} kVA)`,
                    apply: () => {
                        const iscEl = document.getElementById('sc_isc_source');
                        if (iscEl && state.transformerIscKa) {
                            iscEl.value = state.transformerIscKa.toFixed(2);
                            if (typeof calcSC === 'function') calcSC();
                        }
                    }
                }
            ],
            starterSimulatorPage: [
                {
                    label: "Pull Motor kW from Motor Selector",
                    getDesc: () => `${state.motorPowerKw || 7.5} kW`,
                    apply: () => {
                        const kwEl = document.getElementById('sim_motor_kw');
                        if (kwEl) {
                            kwEl.value = state.motorPowerKw || 7.5;
                            if (typeof syncMotorCatalogFromInput === 'function') syncMotorCatalogFromInput('sim');
                            if (typeof calcStarter === 'function') calcStarter();
                        }
                    }
                }
            ],
            waterDemandPage: [
                {
                    label: "Pull Cooling Tower Make-up Water",
                    getDesc: () => `${(state.ctMakeupM3Day || 0).toFixed(1)} m³/d (${(state.ctMakeupM3Hr || 0).toFixed(2)} m³/h)`,
                    apply: () => {
                        if (typeof pullCtMakeupToWaterDemand === 'function') pullCtMakeupToWaterDemand();
                    }
                }
            ],
            stormPage: [
                {
                    label: "Pull Catchment Flow from Open Channel / Roof Gutter",
                    getDesc: () => `${(state.openChannelFlowLps || 15.2).toFixed(1)} L/s`,
                    apply: () => {
                        if (typeof syncOpenChannelToStorm === 'function') syncOpenChannelToStorm(false);
                    }
                }
            ],
            openChannelPage: [
                {
                    label: "Pull Catchment Runoff from Storm Drainage Sizer",
                    getDesc: () => `${(state.stormFlowLps || 50).toFixed(1)} L/s`,
                    apply: () => {
                        const areaEl = document.getElementById('storm_area');
                        const intEl = document.getElementById('storm_intensity');
                        const provEl = document.getElementById('storm_province');
                        if (provEl && provEl.value && typeof updateOpenChannelProjectField === 'function') {
                            updateOpenChannelProjectField('province', provEl.value);
                        }
                        if (intEl && parseFloat(intEl.value) && typeof updateOpenChannelProjectField === 'function') {
                            updateOpenChannelProjectField('intensityMmHr', parseFloat(intEl.value));
                        }
                        if (areaEl && parseFloat(areaEl.value) && window.openChannelProject && window.openChannelProject.zones[0]) {
                            updateOpenChannelZoneField(window.openChannelProject.zones[0].id, 'areaM2', parseFloat(areaEl.value));
                        }
                    }
                }
            ],
            pumpPowerPage: [
                {
                    label: "Pull Peak Flow from Water Demand Sizer",
                    getDesc: () => `${(state.waterPeakGpm || 28).toFixed(1)} GPM`,
                    apply: () => {
                        const fEl = document.getElementById('pp_flow');
                        const uEl = document.getElementById('pp_flow_unit');
                        if (fEl && uEl) {
                            uEl.value = 'GPM';
                            fEl.value = (state.waterPeakGpm || 28).toFixed(1);
                            if (typeof calcPumpPower === 'function') calcPumpPower();
                        }
                    }
                },
                {
                    label: "Pull Flow from Pipe Sizer",
                    getDesc: () => `${(state.pipeFlowLpm || 287).toFixed(0)} LPM`,
                    apply: () => {
                        const fEl = document.getElementById('pp_flow');
                        const uEl = document.getElementById('pp_flow_unit');
                        if (fEl && uEl) {
                            uEl.value = 'LPM';
                            fEl.value = (state.pipeFlowLpm || 287).toFixed(0);
                            if (typeof calcPumpPower === 'function') calcPumpPower();
                        }
                    }
                }
            ],
            motorSizerPage: [
                {
                    label: "Pull Pump Motor from Pump Power Sizer",
                    getDesc: () => `${state.pumpMotorKw || 15} kW (${state.pumpMotorHp || 20} HP)`,
                    apply: () => {
                        const uEl = document.getElementById('motor_power_unit');
                        const pEl = document.getElementById('motor_power');
                        if (uEl && pEl) {
                            uEl.value = 'kW';
                            pEl.value = state.pumpMotorKw || 15;
                            if (typeof syncMotorCatalogFromInput === 'function') syncMotorCatalogFromInput('motor');
                            if (typeof calcMotor === 'function') calcMotor();
                        }
                    }
                }
            ],
            affinityLawPage: [
                {
                    label: "Pull Duty & Brake Power from Pump Power",
                    getDesc: () => `${(state.pumpFlowLps || 25).toFixed(1)} L/s • ${(state.pumpBrakeKw || 12.3).toFixed(1)} kW`,
                    apply: () => {
                        if (typeof pullPumpPowerToAffinity === 'function') pullPumpPowerToAffinity();
                    }
                }
            ],
            fireWaterPage: [
                {
                    label: "Pull Area & Density from Sprinkler Hydraulic Calculator",
                    getDesc: () => `${(state.sprinklerDensity || 0.10).toFixed(2)} gpm/ft² × ${state.sprinklerAreaFt2 || 1500} ft²`,
                    apply: () => {
                        const dEl = document.getElementById('fw_density');
                        const aEl = document.getElementById('fw_area');
                        const hEl = document.getElementById('fw_hazard');
                        if (dEl && aEl) {
                            if (hEl) hEl.value = 'custom';
                            dEl.value = (state.sprinklerDensity || 0.15).toFixed(2);
                            aEl.value = state.sprinklerAreaFt2 || 1500;
                            if (typeof calcFireWater === 'function') calcFireWater();
                        }
                    }
                },
                {
                    label: "Pull Demand from Warehouse & In-Rack Sprinkler",
                    getDesc: () => `${state.warehouseTotalGpm || 1150} GPM (${(state.warehouseTankM3 || 300).toFixed(1)} m³)`,
                    apply: () => {
                        if (typeof syncWarehouseToFireWater === 'function') syncWarehouseToFireWater(false);
                    }
                }
            ],
            fireZoneSummaryPage: [
                {
                    label: "Refresh All Building & Warehouse Zones",
                    getDesc: () => `${state.fireZoneCount || 0} Zones • ${state.fireZoneTotalHeads || 0} Hds`,
                    apply: () => {
                        if (typeof calcFireZoneSummary === 'function') calcFireZoneSummary();
                    }
                }
            ]
        }
    };
})();
