// ============================================================================
// M.A.G.I.C. Interface Complexity Mode Engine (Basic / Advanced / Custom Options)
// File: js/core/magic-mode.js
// Non-destructively toggles secondary inputs, charts, reference tables, and
// advanced toolbars without modifying DOM IDs or breaking SSOT calculations.
// ============================================================================

(function () {
    const MODE_KEY = 'magic_ui_mode_v2';
    const VALID_PRESETS = new Set(['basic', 'advanced', 'custom']);
    const OPTION_KEYS = ['advInputs', 'charts', 'tables', 'toolbar'];

    const DEFAULT_STATE = {
        preset: 'basic',
        options: {
            advInputs: false,
            charts: false,
            tables: false,
            toolbar: false
        }
    };

    const expandedModules = new Set();

    let state = {
        preset: DEFAULT_STATE.preset,
        options: Object.assign({}, DEFAULT_STATE.options)
    };

    function computePreset(opts) {
        const vals = OPTION_KEYS.map(k => Boolean(opts[k]));
        if (vals.every(Boolean)) return 'advanced';
        if (vals.every(v => !v)) return 'basic';
        return 'custom';
    }

    function normalizeState(raw) {
        if (!raw || typeof raw !== 'object') {
            return {
                preset: 'basic',
                options: Object.assign({}, DEFAULT_STATE.options)
            };
        }
        if (raw.preset === 'basic' && (!raw.options || typeof raw.options !== 'object')) {
            return {
                preset: 'basic',
                options: { advInputs: false, charts: false, tables: false, toolbar: false }
            };
        }
        if (raw.preset === 'advanced' && (!raw.options || typeof raw.options !== 'object')) {
            return {
                preset: 'advanced',
                options: { advInputs: true, charts: true, tables: true, toolbar: true }
            };
        }
        const defaultOpt = raw.preset === 'advanced';
        const opts = {};
        const srcOpts = (raw.options && typeof raw.options === 'object') ? raw.options : {};
        OPTION_KEYS.forEach(k => {
            opts[k] = srcOpts[k] === undefined ? defaultOpt : Boolean(srcOpts[k]);
        });
        const preset = computePreset(opts);
        return { preset, options: opts };
    }

    function load() {
        try {
            const raw = localStorage.getItem(MODE_KEY);
            if (!raw) return;
            state = normalizeState(JSON.parse(raw));
        } catch (e) { }
    }

    function save() {
        try {
            localStorage.setItem(MODE_KEY, JSON.stringify(state));
        } catch (e) { }
    }

    function applyToDom() {
        const root = document.documentElement;
        if (!root) return;
        root.setAttribute('data-ui-mode', state.preset);
        root.setAttribute('data-opt-adv-inputs', state.options.advInputs ? 'on' : 'off');
        root.setAttribute('data-opt-charts', state.options.charts ? 'on' : 'off');
        root.setAttribute('data-opt-tables', state.options.tables ? 'on' : 'off');
        root.setAttribute('data-opt-toolbar', state.options.toolbar ? 'on' : 'off');

        // Sync per-module temporary expansion flags
        document.querySelectorAll('.page-container[id]').forEach(el => {
            if (expandedModules.has(el.id)) {
                el.setAttribute('data-module-expanded', 'true');
            } else {
                el.removeAttribute('data-module-expanded');
            }
        });
    }

    function triggerChartRefreshIfNeeded(prevChartsOn) {
        const nowChartsOn = Boolean(state.options.charts) || state.preset === 'advanced';
        if (nowChartsOn || (!prevChartsOn && nowChartsOn)) {
            const raf = window.requestAnimationFrame || ((fn) => setTimeout(fn, 16));
            raf(() => {
                if (typeof refreshActiveCharts === 'function') {
                    try { refreshActiveCharts(); } catch (e) { }
                }
            });
        }
    }

    function setBtnActiveStyle(el, isActive, tone = 'blue') {
        if (!el) return;
        const activeMap = {
            blue: ['bg-blue-600', 'text-white', 'border-blue-600', 'shadow-xs'],
            emerald: ['bg-emerald-700', 'text-white', 'border-emerald-700', 'shadow-xs'],
            amber: ['bg-amber-700', 'text-white', 'border-amber-700', 'shadow-xs']
        };
        const inactiveCls = ['bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300', 'border-slate-200', 'dark:border-slate-700'];
        Object.values(activeMap).flat().forEach(c => el.classList.remove(c));
        inactiveCls.forEach(c => el.classList.remove(c));

        if (isActive) {
            (activeMap[tone] || activeMap.blue).forEach(c => el.classList.add(c));
        } else {
            inactiveCls.forEach(c => el.classList.add(c));
        }
    }

    function syncUI() {
        const { preset, options } = state;
        const labelText = preset === 'basic' ? 'Basic' : (preset === 'custom' ? 'Custom' : 'Adv');

        // 1. Top bar button label + dot
        const btnLabel = document.getElementById('uiModeBtnLabel');
        if (btnLabel) btnLabel.innerText = labelText;

        const btnDot = document.getElementById('uiModeBtnDot');
        if (btnDot) {
            btnDot.classList.remove('bg-emerald-500', 'bg-blue-600', 'bg-amber-500');
            if (preset === 'basic') btnDot.classList.add('bg-emerald-500');
            else if (preset === 'custom') btnDot.classList.add('bg-amber-500');
            else btnDot.classList.add('bg-blue-600');
        }

        // 2. Top bar popover preset buttons, checkboxes & status badge
        setBtnActiveStyle(document.getElementById('mode_preset_basic'), preset === 'basic', 'emerald');
        setBtnActiveStyle(document.getElementById('mode_preset_advanced'), preset === 'advanced', 'blue');

        const badge = document.getElementById('mode_status_badge');
        if (badge) {
            badge.classList.remove(
                'bg-emerald-500/15', 'text-emerald-600', 'text-emerald-800', 'dark:text-emerald-400', 'dark:text-emerald-300', 'border-emerald-500/30',
                'bg-blue-500/15', 'text-blue-600', 'text-blue-700', 'dark:text-blue-400', 'dark:text-blue-300', 'border-blue-500/30',
                'bg-amber-500/15', 'text-amber-600', 'text-amber-800', 'dark:text-amber-400', 'dark:text-amber-300', 'border-amber-500/30'
            );
            if (preset === 'basic') {
                badge.innerText = 'Basic Mode';
                badge.classList.add('bg-emerald-500/15', 'text-emerald-800', 'dark:text-emerald-300', 'border-emerald-500/30');
            } else if (preset === 'custom') {
                const countOn = OPTION_KEYS.filter(k => options[k]).length;
                badge.innerText = `Custom (${countOn}/4)`;
                badge.classList.add('bg-amber-500/15', 'text-amber-800', 'dark:text-amber-300', 'border-amber-500/30');
            } else {
                badge.innerText = 'Full Advanced';
                badge.classList.add('bg-blue-500/15', 'text-blue-700', 'dark:text-blue-300', 'border-blue-500/30');
            }
        }

        OPTION_KEYS.forEach(k => {
            const chkPop = document.getElementById(`mode_opt_${k}`);
            if (chkPop) chkPop.checked = Boolean(options[k]);
            const chkGsp = document.getElementById(`gsp_mode_opt_${k}`);
            if (chkGsp) chkGsp.checked = Boolean(options[k]);
        });

        // 3. Landing Hub mode bar buttons
        setBtnActiveStyle(document.getElementById('hub_mode_basic'), preset === 'basic', 'emerald');
        setBtnActiveStyle(document.getElementById('hub_mode_advanced'), preset === 'advanced', 'blue');
        setBtnActiveStyle(document.getElementById('hub_mode_custom'), preset === 'custom', 'amber');

        // 4. Hamburger drawer quick toggle buttons
        setBtnActiveStyle(document.getElementById('drawer_mode_basic'), preset === 'basic', 'emerald');
        setBtnActiveStyle(document.getElementById('drawer_mode_advanced'), preset === 'advanced', 'blue');

        // 5. Global Settings Section preset buttons
        setBtnActiveStyle(document.getElementById('gsp_mode_basic'), preset === 'basic', 'emerald');
        setBtnActiveStyle(document.getElementById('gsp_mode_advanced'), preset === 'advanced', 'blue');

        // 6. Per-module Basic Strip quick chips & expand button
        document.querySelectorAll('.magic-basic-strip').forEach(strip => {
            const modId = strip.getAttribute('data-module-strip');
            const isExp = modId ? expandedModules.has(modId) : false;

            const modePill = strip.querySelector('[data-basic-mode-pill]');
            if (modePill) {
                modePill.innerText = isExp ? 'All Visible' : (preset === 'basic' ? '⚡ Basic' : '⚙ Custom');
            }

            ['charts', 'tables', 'advInputs'].forEach(optKey => {
                const chip = strip.querySelector(`[data-basic-chip="${optKey}"]`);
                if (!chip) return;
                const on = isExp || Boolean(options[optKey]);
                chip.classList.remove(
                    'bg-blue-600', 'text-white', 'border-blue-600',
                    'bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300', 'border-slate-200', 'dark:border-slate-700'
                );
                if (on) {
                    chip.classList.add('bg-blue-600', 'text-white', 'border-blue-600');
                } else {
                    chip.classList.add('bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300', 'border-slate-200', 'dark:border-slate-700');
                }
            });

            const expBtn = strip.querySelector('[data-module-expand-btn]');
            if (expBtn) {
                expBtn.innerText = isExp ? 'Back to Basic' : 'Show All';
                expBtn.classList.remove(
                    'bg-amber-500/15', 'text-amber-600', 'dark:text-amber-300', 'border-amber-500/40',
                    'bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200', 'border-slate-200', 'dark:border-slate-700'
                );
                if (isExp) {
                    expBtn.classList.add('bg-amber-500/15', 'text-amber-600', 'dark:text-amber-300', 'border-amber-500/40');
                } else {
                    expBtn.classList.add('bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200', 'border-slate-200', 'dark:border-slate-700');
                }
            }
        });
    }

    load();

    window.MagicMode = {
        init() {
            load();
            applyToDom();
            syncUI();
        },

        getState() {
            return {
                preset: state.preset,
                options: Object.assign({}, state.options)
            };
        },

        setMode(preset, silent = false) {
            const prevCharts = Boolean(state.options.charts);
            if (preset === 'basic') {
                expandedModules.clear();
                state = {
                    preset: 'basic',
                    options: { advInputs: false, charts: false, tables: false, toolbar: false }
                };
            } else if (preset === 'advanced') {
                expandedModules.clear();
                state = {
                    preset: 'advanced',
                    options: { advInputs: true, charts: true, tables: true, toolbar: true }
                };
            } else {
                return;
            }
            save();
            applyToDom();
            syncUI();
            if (typeof updateStatusBar === 'function') updateStatusBar();
            triggerChartRefreshIfNeeded(prevCharts);
            if (!silent && window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast(
                    preset === 'basic'
                        ? 'Switched to Basic Mode (focused inputs & key results)'
                        : 'Switched to Advanced Mode (full engineering panels)',
                    'info'
                );
            }
        },

        setOption(optKey, enabled) {
            if (!OPTION_KEYS.includes(optKey)) return;
            const prevCharts = Boolean(state.options.charts);
            state.options[optKey] = Boolean(enabled);
            state.preset = computePreset(state.options);
            save();
            applyToDom();
            syncUI();
            if (typeof updateStatusBar === 'function') updateStatusBar();
            triggerChartRefreshIfNeeded(prevCharts);
        },

        toggleOption(optKey) {
            if (!OPTION_KEYS.includes(optKey)) return;
            this.setOption(optKey, !state.options[optKey]);
        },

        togglePopover(forceState) {
            const pop = document.getElementById('magicModePopover');
            if (!pop) return;
            const isHidden = pop.classList.contains('hidden');
            const shouldOpen = typeof forceState === 'boolean' ? forceState : isHidden;
            if (shouldOpen) {
                const themePop = document.getElementById('magicThemePopover');
                if (themePop && !themePop.classList.contains('hidden')) {
                    themePop.classList.add('hidden');
                }
                pop.classList.remove('hidden');
                syncUI();
            } else {
                pop.classList.add('hidden');
            }
        },

        toggleModuleExpand(moduleId, forceState) {
            if (!moduleId) return;
            const shouldExpand = typeof forceState === 'boolean' ? forceState : !expandedModules.has(moduleId);
            if (shouldExpand) expandedModules.add(moduleId);
            else expandedModules.delete(moduleId);
            applyToDom();
            syncUI();
            if (shouldExpand) {
                const raf = window.requestAnimationFrame || ((fn) => setTimeout(fn, 16));
                raf(() => {
                    if (typeof refreshActiveCharts === 'function') {
                        try { refreshActiveCharts(); } catch (e) { }
                    }
                });
            }
        },

        isModuleExpanded(moduleId) {
            return expandedModules.has(moduleId);
        },

        syncUI,

        exportState() {
            return {
                preset: VALID_PRESETS.has(state.preset) ? state.preset : 'basic',
                options: Object.assign({}, state.options)
            };
        },

        importState(data) {
            if (!data || typeof data !== 'object') return;
            const prevCharts = Boolean(state.options.charts);
            state = normalizeState(data);
            expandedModules.clear();
            save();
            applyToDom();
            syncUI();
            if (typeof updateStatusBar === 'function') updateStatusBar();
            triggerChartRefreshIfNeeded(prevCharts);
        }
    };

    // ========================================================================
    // 5-Click Express Quick Panels (Zero-Scroll Basic Mode Views)
    // Two-way binds 3-4 essential inputs/presets to the real underlying modules
    // ========================================================================
    const getVal = (id, fb = '') => {
        const el = document.getElementById(id);
        return el ? el.value : fb;
    };
    const getTxt = (id, fb = '--') => {
        const el = document.getElementById(id);
        return el ? (el.innerText || el.textContent || fb).trim() : fb;
    };
    const mirrorVal = (id, val, fn) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
        if (typeof fn === 'function') fn();
    };
    const setQuickVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && document.activeElement !== el) el.value = String(val ?? '');
    };
    const setQuickTxt = (id, txt, cls) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerText = txt;
        if (cls) el.className = cls;
    };

    const QUICK_SPECS = {
        analyzerPage: {
            accent: 'blue',
            subtitle: '4-State Coil Express Check',
            inputsHtml: `
                <div><label class="q-lbl">Room Tdb (°C)</label><input type="number" step="0.5" id="qk_an_t1" oninput="window.MagicQuick.act('analyzerPage','t1',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Room RH (%)</label><input type="number" step="1" id="qk_an_rh1" oninput="window.MagicQuick.act('analyzerPage','rh1',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Outdoor Tdb (°C)</label><input type="number" step="0.5" id="qk_an_t2" oninput="window.MagicQuick.act('analyzerPage','t2',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Supply Air Tdb (°C)</label><input type="number" step="0.5" id="qk_an_t4" oninput="window.MagicQuick.act('analyzerPage','t4',this.value)" class="q-inp"></div>
                <div class="sm:col-span-2"><label class="q-lbl">Return Flow (flow1)</label><input type="number" step="50" id="qk_an_f1" oninput="window.MagicQuick.act('analyzerPage','f1',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_an_qt', label: 'Coil Total (kW)' },
                { id: 'qk_an_qs', label: 'Sensible / Latent' },
                { id: 'qk_an_shr', label: 'Coil SHR & Mode' },
                { id: 'qk_an_oa', label: 'Total Flow / OA%' }
            ],
            act(k, v) {
                if (k === 't1') mirrorVal('t1', v, updateAll);
                if (k === 'rh1') {
                    const typ = document.getElementById('inputType1');
                    if (typ && typ.value !== 'RH') { typ.value = 'RH'; handleTypeChange(1); }
                    mirrorVal('val2_1', v, updateAll);
                }
                if (k === 't2') mirrorVal('t2', v, updateAll);
                if (k === 't4') mirrorVal('t4', v, updateAll);
                if (k === 'f1') mirrorVal('flow1', v, updateAll);
                sync('analyzerPage');
            },
            sync() {
                setQuickVal('qk_an_t1', getVal('t1', '24'));
                setQuickVal('qk_an_rh1', getVal('val2_1', '50'));
                setQuickVal('qk_an_t2', getVal('t2', '35'));
                setQuickVal('qk_an_t4', getVal('t4', '13'));
                setQuickVal('qk_an_f1', getVal('flow1', '1000'));
                setQuickTxt('qk_an_qt', getTxt('coilQt', '--') + ' kW');
                setQuickTxt('qk_an_qs', `${getTxt('coilQs', '--')} / ${getTxt('coilQl', '--')} kW`);
                setQuickTxt('qk_an_shr', `SHR ${getTxt('coilSHR', '--')} (${getTxt('coilMode', '--')})`);
                setQuickTxt('qk_an_oa', `${getTxt('sysTotalFlow', '--')} (${getTxt('sysOARatio', '--')})`);
            }
        },
        loadAnalyzerPage: {
            accent: 'rose',
            subtitle: 'Room Load Supply Air Express',
            inputsHtml: `
                <div><label class="q-lbl">Room Tdb (°C)</label><input type="number" step="0.5" id="qk_ld_t1" oninput="window.MagicQuick.act('loadAnalyzerPage','t1',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Room RH (%)</label><input type="number" step="1" id="qk_ld_rh1" oninput="window.MagicQuick.act('loadAnalyzerPage','rh1',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Sensible Load Qs (kW)</label><input type="number" step="1" id="qk_ld_qs" oninput="window.MagicQuick.act('loadAnalyzerPage','qs',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Latent Load Ql (kW)</label><input type="number" step="1" id="qk_ld_ql" oninput="window.MagicQuick.act('loadAnalyzerPage','ql',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_ld_flow', label: 'Required Supply Flow' },
                { id: 'qk_ld_coil', label: 'Total Coil Load' },
                { id: 'qk_ld_shr', label: 'Coil SHR' },
                { id: 'qk_ld_oa', label: 'OA Fraction & Mode' }
            ],
            act(k, v) {
                if (k === 't1') mirrorVal('load_t1', v, updateLoadAnalyzer);
                if (k === 'rh1') mirrorVal('load_val2_1', v, updateLoadAnalyzer);
                if (k === 'qs') mirrorVal('load_Qs', v, updateLoadAnalyzer);
                if (k === 'ql') mirrorVal('load_Ql', v, updateLoadAnalyzer);
                sync('loadAnalyzerPage');
            },
            sync() {
                setQuickVal('qk_ld_t1', getVal('load_t1', '24'));
                setQuickVal('qk_ld_rh1', getVal('load_val2_1', '50'));
                setQuickVal('qk_ld_qs', getVal('load_Qs', '15'));
                setQuickVal('qk_ld_ql', getVal('load_Ql', '5'));
                setQuickTxt('qk_ld_flow', getTxt('load_sysTotalFlow', '--'));
                setQuickTxt('qk_ld_coil', getTxt('load_coilQt', '--') + ' kW');
                setQuickTxt('qk_ld_shr', 'SHR ' + getTxt('load_coilSHR', '--'));
                setQuickTxt('qk_ld_oa', `${getTxt('load_sysOARatio', '--')} OA (${getTxt('load_coilMode', '--')})`);
            }
        },
        multiStagePage: {
            accent: 'purple',
            subtitle: 'Multi-Stage Air Handling Quick Summary',
            inputsHtml: `
                <div><label class="q-lbl">Stage 1: Return Tdb (°C)</label><input type="number" step="0.5" id="qk_ms_t1" oninput="window.MagicQuick.act('multiStagePage','t1',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Stage 2: Outdoor Tdb (°C)</label><input type="number" step="0.5" id="qk_ms_t2" oninput="window.MagicQuick.act('multiStagePage','t2',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Off-Coil Leaving Tdb (°C)</label><input type="number" step="0.5" id="qk_ms_t4" oninput="window.MagicQuick.act('multiStagePage','t4',this.value)" class="q-inp"></div>
                <div class="flex items-end"><button type="button" onclick="if(typeof pushMsNode==='function'){pushMsNode('process','Stage Node');window.MagicQuick.sync('multiStagePage');}" class="w-full py-2 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer">+ Add Stage</button></div>
            `,
            kpis: [
                { id: 'qk_ms_nodes', label: 'Active Process Stages' },
                { id: 'qk_ms_ret', label: 'Return Air (Node 1)' },
                { id: 'qk_ms_mix', label: 'Mixed Air State' },
                { id: 'qk_ms_out', label: 'Final Leaving State' }
            ],
            act(k, v) {
                if (typeof ms_nodes !== 'undefined' && ms_nodes.length) {
                    if (k === 't1' && ms_nodes[0]) mirrorVal(`ms_${ms_nodes[0].id}_tdb`, v, syncMsState);
                    if (k === 't2' && ms_nodes[1]) mirrorVal(`ms_${ms_nodes[1].id}_tdb`, v, syncMsState);
                    if (k === 't4') {
                        const proc = [...ms_nodes].reverse().find(n => n.type === 'process');
                        if (proc) mirrorVal(`ms_${proc.id}_tdb`, v, syncMsState);
                    }
                }
                sync('multiStagePage');
            },
            sync() {
                if (typeof ms_nodes === 'undefined' || !ms_nodes.length) return;
                const n0 = ms_nodes[0];
                const n1 = ms_nodes[1];
                const mix = ms_nodes.find(n => n.type === 'mix');
                const proc = [...ms_nodes].reverse().find(n => n.type === 'process') || ms_nodes[ms_nodes.length - 1];
                if (n0) setQuickVal('qk_ms_t1', n0.tdb);
                if (n1) setQuickVal('qk_ms_t2', n1.tdb);
                if (proc) setQuickVal('qk_ms_t4', proc.tdb);
                setQuickTxt('qk_ms_nodes', `${ms_nodes.length} Nodes Active`);
                setQuickTxt('qk_ms_ret', n0?.state ? `${n0.state.Tdb.toFixed(1)}°C / ${n0.state.RH.toFixed(0)}% RH` : '--');
                setQuickTxt('qk_ms_mix', mix?.state ? `${mix.state.Tdb.toFixed(1)}°C / h=${mix.state.H.toFixed(1)}` : '--');
                setQuickTxt('qk_ms_out', proc?.state ? `${proc.state.Tdb.toFixed(1)}°C / h=${proc.state.H.toFixed(1)}` : '--');
            }
        },
        puePage: {
            accent: 'violet',
            subtitle: 'Data Center PUE Express Benchmark',
            inputsHtml: `
                <div><label class="q-lbl">Cooling Architecture</label><select id="qk_pue_arch" onchange="window.MagicQuick.act('puePage','arch',this.value)" class="q-inp"><option value="AIR_STD">Air-Cooled Chiller</option><option value="WATER_CENT">Water-Cooled Centrifugal</option><option value="MAG_ECON">Mag-Bearing + Econ</option><option value="DLC_HYBRID">DLC Liquid Hybrid</option></select></div>
                <div><label class="q-lbl">IT Load Capacity (kW)</label><input type="number" step="50" id="qk_pue_it" oninput="window.MagicQuick.act('puePage','it',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">IT Load Factor (%)</label><input type="number" step="5" min="10" max="100" id="qk_pue_lf" oninput="window.MagicQuick.act('puePage','lf',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Chiller Plant COP</label><input type="number" step="0.2" min="1" id="qk_pue_cop" oninput="window.MagicQuick.act('puePage','cop',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_pue_val', label: 'Design PUE' },
                { id: 'qk_pue_dcie', label: 'DCiE / Partial pPUE' },
                { id: 'qk_pue_fac', label: 'Total Facility Power' },
                { id: 'qk_pue_cost', label: 'Annual Cost & Verdict' }
            ],
            act(k, v) {
                if (k === 'arch' && typeof applyPuePreset === 'function') applyPuePreset(v);
                if (k === 'it') { mirrorVal('pue_it_unit', 'kW'); mirrorVal('pue_it_kw', v, updatePUE); }
                if (k === 'lf' && typeof setPueLoadFactor === 'function') setPueLoadFactor(parseFloat(v) || 75);
                if (k === 'cop') { mirrorVal('pue_cop', v); if (typeof syncPueCopAndKwTr === 'function') syncPueCopAndKwTr('cop'); }
                sync('puePage');
            },
            sync() {
                setQuickVal('qk_pue_arch', getVal('pue_arch_preset', 'WATER_CENT'));
                setQuickVal('qk_pue_it', getVal('pue_it_kw', '1000'));
                setQuickVal('qk_pue_lf', getVal('pue_load_factor', '75'));
                setQuickVal('qk_pue_cop', getVal('pue_cop', '5.8'));
                setQuickTxt('qk_pue_val', getTxt('pue_res_total', '--'));
                setQuickTxt('qk_pue_dcie', `${getTxt('pue_res_dcie', '--').split(' ')[1] || '--'} • pPUE ${getTxt('pue_res_ppue', '--')}`);
                setQuickTxt('qk_pue_fac', getTxt('pue_res_facility_kw', '--'));
                setQuickTxt('qk_pue_cost', `${getTxt('pue_ann_cost', '--')} (${getTxt('pue_res_grade_badge', 'Checked')})`);
            }
        },
        wuePage: {
            accent: 'cyan',
            subtitle: 'Data Center Water Usage Express Check',
            inputsHtml: `
                <div><label class="q-lbl">Climate City Preset</label><select id="qk_wue_clim" onchange="window.MagicQuick.act('wuePage','clim',this.value)" class="q-inp"><option value="BKK">Bangkok (32/26.5°C)</option><option value="SGP">Singapore (31/26.8°C)</option><option value="CNX">Chiang Mai (29/23°C)</option><option value="TYO">Tokyo (20/16.5°C)</option><option value="PHX">Phoenix Dry (30/17°C)</option><option value="LON">London (14/11.2°C)</option></select></div>
                <div><label class="q-lbl">Cooling Mix Architecture</label><select id="qk_wue_arch" onchange="window.MagicQuick.act('wuePage','arch',this.value)" class="q-inp"><option value="WATER_STD">100% Water-Cooled</option><option value="HYBRID_50_50">50/50 Water + Air</option><option value="AI_DLC_HYBRID">70% DLC + 30% Air</option><option value="AIR_ZERO">100% Air-Cooled (0 Water)</option></select></div>
                <div><label class="q-lbl">IT Rated Power (kW)</label><input type="number" step="50" id="qk_wue_it" oninput="window.MagicQuick.act('wuePage','it',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Tower COC (Cycles)</label><input type="number" step="0.5" min="1.5" max="10" id="qk_wue_coc" oninput="window.MagicQuick.act('wuePage','coc',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_wue_site', label: 'Site WUE (L/kWh IT)' },
                { id: 'qk_wue_m3h', label: 'Make-up Flow (m³/h)' },
                { id: 'qk_wue_yr', label: 'Annual Water (m³/yr)' },
                { id: 'qk_wue_pue', label: 'Est. PUE & Grade' }
            ],
            act(k, v) {
                if (k === 'clim' && typeof applyWueClimate === 'function') applyWueClimate(v);
                if (k === 'arch' && typeof applyWuePreset === 'function') applyWuePreset(v);
                if (k === 'it') { mirrorVal('wue_it_unit', 'kW'); mirrorVal('wue_it_kw', v, updateWUE); }
                if (k === 'coc') mirrorVal('wue_coc', v, updateWUE);
                sync('wuePage');
            },
            sync() {
                setQuickVal('qk_wue_it', getVal('wue_it_kw', '1000'));
                setQuickVal('qk_wue_coc', getVal('wue_coc', '4.5'));
                setQuickTxt('qk_wue_site', `${getTxt('wue_res_site', '--')} L/kWh`);
                setQuickTxt('qk_wue_m3h', `${getTxt('wue_res_m3h', '--')} m³/h`);
                setQuickTxt('qk_wue_yr', `${getTxt('wue_res_m3y', '--')} m³/yr`);
                setQuickTxt('qk_wue_pue', `PUE ${getTxt('wue_res_pue_est', '--')} (${getTxt('wue_res_grade_badge', '--')})`);
            }
        },
        transformerPage: {
            accent: 'amber',
            subtitle: 'Transformer Capacity & Fault Express Check',
            inputsHtml: `
                <div><label class="q-lbl">Transformer Rating (kVA)</label><select id="qk_tr_kva" onchange="window.MagicQuick.act('transformerPage','kva',this.value)" class="q-inp"><option value="315">315 kVA</option><option value="500">500 kVA</option><option value="630">630 kVA</option><option value="800">800 kVA</option><option value="1000">1000 kVA</option><option value="1250">1250 kVA</option><option value="1600">1600 kVA</option><option value="2000">2000 kVA</option><option value="2500">2500 kVA</option></select></div>
                <div><label class="q-lbl">Secondary Voltage (V)</label><select id="qk_tr_v" onchange="window.MagicQuick.act('transformerPage','volt',this.value)" class="q-inp"><option value="400">400V (3-Ph)</option><option value="416">416V (3-Ph)</option><option value="480">480V (3-Ph)</option></select></div>
                <div><label class="q-lbl">Impedance (%Z)</label><input type="number" step="0.5" min="2" max="12" id="qk_tr_z" oninput="window.MagicQuick.act('transformerPage','z',this.value)" class="q-inp"></div>
                <div class="flex items-end"><button type="button" onclick="if(typeof recommendTransformer==='function'){recommendTransformer();window.MagicQuick.sync('transformerPage');}" class="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer">Auto-Recommend Size</button></div>
            `,
            kpis: [
                { id: 'qk_tr_flc', label: 'Secondary FLC' },
                { id: 'qk_tr_isc', label: 'Max Fault Isc' },
                { id: 'qk_tr_mccb', label: 'Main ACB/MCCB' },
                { id: 'qk_tr_load', label: 'Load Utilization & Trend' }
            ],
            act(k, v) {
                if (k === 'kva') mirrorVal('trans_kva', v, calcTransformer);
                if (k === 'volt') mirrorVal('trans_volt', v, calcTransformer);
                if (k === 'z') mirrorVal('trans_z', v, calcTransformer);
                sync('transformerPage');
            },
            sync() {
                setQuickVal('qk_tr_kva', getVal('trans_kva', '1000'));
                setQuickVal('qk_tr_v', getVal('trans_volt', '400'));
                setQuickVal('qk_tr_z', getVal('trans_z', '5'));
                setQuickTxt('qk_tr_flc', getTxt('trans_res_flc', '--'));
                setQuickTxt('qk_tr_isc', getTxt('trans_res_isc', '--'));
                setQuickTxt('qk_tr_mccb', getTxt('trans_res_breaker', '--'));
                setQuickTxt('qk_tr_load', `${getTxt('trans_load_kva', '--')} (${getTxt('trans_load_badge', '--')})`);
            }
        },
        waterDemandPage: {
            accent: 'cyan',
            subtitle: "1-Click Building Water Demand (Hunter's Curve)",
            inputsHtml: `
                <div><label class="q-lbl">Building Profile</label><select id="qk_wd_pre" onchange="window.MagicQuick.act('waterDemandPage','preset',this.value)" class="q-inp"><option value="office">Office Building</option><option value="condo">Condominium</option><option value="hotel">Hotel Tower</option><option value="hospital">Hospital / Clinic</option><option value="mall">Shopping Mall</option><option value="school">School / Academic</option></select></div>
                <div><label class="q-lbl">Standard Basis</label><select id="qk_wd_std" onchange="window.MagicQuick.act('waterDemandPage','std',this.value)" class="q-inp"><option value="EIT">EIT Thailand</option><option value="IPC_ASPE">IPC / ASPE</option><option value="UPC">UPC</option><option value="BS_EN">BS EN 806-3</option></select></div>
                <div><label class="q-lbl">Occupants / Units</label><input type="number" min="1" step="10" id="qk_wd_occ" oninput="window.MagicQuick.act('waterDemandPage','occ',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Storage Reserve (Days)</label><input type="number" min="0.5" step="0.5" max="5" id="qk_wd_days" oninput="window.MagicQuick.act('waterDemandPage','days',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_wd_peak', label: 'Peak Flow (Hunter)' },
                { id: 'qk_wd_pipe', label: 'Main Supply Header' },
                { id: 'qk_wd_tank', label: 'Total Tank Volume' },
                { id: 'qk_wd_wsfu', label: 'Total WSFU & Trend' }
            ],
            act(k, v) {
                if (k === 'preset' && typeof applyWsfuPreset === 'function') applyWsfuPreset(v);
                if (k === 'std' && typeof setWaterStandard === 'function') setWaterStandard(v);
                if (k === 'occ' && typeof updateWaterProjectField === 'function') updateWaterProjectField('occupants', v);
                if (k === 'days' && typeof updateWaterProjectField === 'function') updateWaterProjectField('reserveDays', v);
                sync('waterDemandPage');
            },
            sync() {
                const p = window.waterDemandProject;
                const sol = window._lastWaterDemandSolution;
                if (p) {
                    setQuickVal('qk_wd_std', p.standard || 'EIT');
                    setQuickVal('qk_wd_occ', p.occupants || 100);
                    setQuickVal('qk_wd_days', p.reserveDays || 1);
                }
                if (sol) {
                    setQuickTxt('qk_wd_peak', `${sol.flow.activePeakGpm.toFixed(1)} GPM (${sol.flow.activePeakLps.toFixed(2)} L/s)`);
                    setQuickTxt('qk_wd_pipe', `DN${sol.pipes?.coldMain?.dn || '--'} (${sol.pipes?.coldMain?.velMs?.toFixed(2) || '--'} m/s)`);
                    setQuickTxt('qk_wd_tank', `${sol.storage?.totalGrossM3?.toFixed(1) || '--'} m³ Gross`);
                    setQuickTxt('qk_wd_wsfu', `${sol.wsfu.totWsfu.toFixed(1)} WSFU • ${sol.storage?.totalNetM3?.toFixed(0) || '--'} m³ Net`);
                }
            }
        },
        openChannelPage: {
            accent: 'sky',
            subtitle: 'Gutter & Open Channel Quick Sizer (Manning)',
            inputsHtml: `
                <div><label class="q-lbl">Template Preset</label><select id="qk_oc_pre" onchange="window.MagicQuick.act('openChannelPage','preset',this.value)" class="q-inp"><option value="factory_box">Factory Box Gutter</option><option value="commercial_eaves">Flat Roof + Parapet</option><option value="villa_halfround">Half-Round Eaves</option><option value="site_udrain">Site Concrete U-Drain</option><option value="storm_trap">Trapezoidal Canal</option></select></div>
                <div><label class="q-lbl">Width / Dia (mm)</label><input type="number" min="50" step="25" id="qk_oc_w" oninput="window.MagicQuick.act('openChannelPage','widthMm',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Channel Depth (mm)</label><input type="number" min="40" step="25" id="qk_oc_d" oninput="window.MagicQuick.act('openChannelPage','depthMm',this.value)" class="q-inp"></div>
                <div class="flex items-end"><button type="button" onclick="if(typeof autoSizeOpenChannelSection==='function'){autoSizeOpenChannelSection();window.MagicQuick.sync('openChannelPage');}" class="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer">Auto-Size Section</button></div>
            `,
            kpis: [
                { id: 'qk_oc_flow', label: 'Design Runoff Q' },
                { id: 'qk_oc_cap', label: 'Allowable Capacity' },
                { id: 'qk_oc_fill', label: 'Fill % & Velocity' },
                { id: 'qk_oc_status', label: 'Compliance Verdict' }
            ],
            act(k, v) {
                if (k === 'preset' && typeof applyOpenChannelPreset === 'function') applyOpenChannelPreset(v);
                if (k === 'widthMm' && typeof updateOpenChannelProjectField === 'function') updateOpenChannelProjectField('widthMm', v);
                if (k === 'depthMm' && typeof updateOpenChannelProjectField === 'function') updateOpenChannelProjectField('depthMm', v);
                sync('openChannelPage');
            },
            sync() {
                const p = window.openChannelProject;
                const res = window._lastOpenChannelSolution;
                if (p) {
                    setQuickVal('qk_oc_w', p.widthMm || 300);
                    setQuickVal('qk_oc_d', p.depthMm || 200);
                }
                if (res) {
                    const fill = Math.round(res.hydraulics.fillPct);
                    const ok = res.hydraulics.qAllowLps >= res.rainfall.qDesignLps;
                    setQuickTxt('qk_oc_flow', `${res.rainfall.qDesignLps.toFixed(1)} L/s`);
                    setQuickTxt('qk_oc_cap', `${res.hydraulics.qAllowLps.toFixed(1)} L/s (${res.sizeLabel})`);
                    setQuickTxt('qk_oc_fill', `${fill}% Fill • ${res.hydraulics.velMs.toFixed(2)} m/s`);
                    setQuickTxt('qk_oc_status', ok ? 'PASS (Adequate)' : 'UNDERSIZED (Increase Size)');
                }
            }
        },
        sprinklerPage: {
            accent: 'red',
            subtitle: 'Building Sprinkler & Pump Express Estimator',
            inputsHtml: `
                <div><label class="q-lbl">Building Preset</label><select id="qk_sp_pre" onchange="window.MagicQuick.act('sprinklerPage','preset',this.value)" class="q-inp"><option value="office">Small Office (3F)</option><option value="hotel">Hotel / Condo (8F)</option><option value="mall">Community Mall (3F)</option><option value="school">School Building (4F)</option></select></div>
                <div><label class="q-lbl">Design Standard</label><select id="qk_sp_std" onchange="window.MagicQuick.act('sprinklerPage','std',this.value)" class="q-inp"><option value="EIT_NFPA">EIT Thailand + NFPA 13</option><option value="NFPA_US">NFPA 13 / 20 Direct</option><option value="FM_2_0">FM Global (DS 2-0)</option></select></div>
                <div><label class="q-lbl">Piping Layout</label><select id="qk_sp_layout" onchange="window.MagicQuick.act('sprinklerPage','layout',this.value)" class="q-inp"><option value="central_feed">Central Feed (ก)</option><option value="side_central_feed">Side Central (ข)</option><option value="central_end_feed">Central End (ค)</option><option value="side_end_feed">Side End (ง)</option></select></div>
                <div><label class="q-lbl">Floors</label><input type="number" min="1" max="80" step="1" id="qk_sp_fl" oninput="window.MagicQuick.act('sprinklerPage','floors',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Duration (min)</label><select id="qk_sp_dur" onchange="window.MagicQuick.act('sprinklerPage','dur',this.value)" class="q-inp"><option value="30">30 min (LH)</option><option value="60">60 min (OH)</option><option value="90">90 min (High-Rise)</option><option value="120">120 min (EH)</option></select></div>
            `,
            kpis: [
                { id: 'qk_sp_hz', label: 'Governing Hazard' },
                { id: 'qk_sp_q', label: 'Total Demand Flow' },
                { id: 'qk_sp_pump', label: 'NFPA 20 Fire Pump' },
                { id: 'qk_sp_tank', label: 'Fire Water Tank' }
            ],
            act(k, v) {
                if (k === 'preset' && typeof applySprinklerPreset === 'function') applySprinklerPreset(v);
                if (k === 'std' && typeof setSprinklerStandard === 'function') setSprinklerStandard(v);
                if (k === 'layout' && typeof setSprinklerPipingLayout === 'function') setSprinklerPipingLayout(v);
                if (k === 'floors' && typeof updateSprinklerProjectField === 'function') updateSprinklerProjectField('floors', v);
                if (k === 'dur' && typeof updateSprinklerProjectField === 'function') updateSprinklerProjectField('customDurationMin', v);
                sync('sprinklerPage');
            },
            sync() {
                const p = window.sprinklerProject;
                const res = window._lastSprinklerSolution;
                if (p) {
                    setQuickVal('qk_sp_std', p.standard || 'EIT_NFPA');
                    setQuickVal('qk_sp_layout', p.pipingLayout || 'central_feed');
                    setQuickVal('qk_sp_fl', p.floors || 3);
                }
                if (res) {
                    setQuickTxt('qk_sp_hz', `${res.governing?.hazard?.code || '--'} (${res.governing?.hazard?.densityGpmFt2 || '--'} gpm/ft²)`);
                    setQuickTxt('qk_sp_q', `${Math.round(res.supply?.qTotalDemandGpm || 0)} GPM (${Math.round((res.supply?.qTotalDemandGpm || 0) * 3.785)} LPM)`);
                    setQuickTxt('qk_sp_pump', `${res.pump?.ratedPumpGpm || '--'} GPM @ ${res.pump?.ratedPumpPsi || '--'} psi`);
                    setQuickTxt('qk_sp_tank', `${res.tank?.volGrossM3?.toFixed(1) || '--'} m³ (${res.supply?.activeDurationMin || 60} min)`);
                }
            }
        },
        warehouseSprinklerPage: {
            accent: 'red',
            subtitle: 'Warehouse ESFR / IRAS Quick Strategy Check',
            inputsHtml: `
                <div><label class="q-lbl">Warehouse Preset</label><select id="qk_wh_pre" onchange="window.MagicQuick.act('warehouseSprinklerPage','preset',this.value)" class="q-inp"><option value="logistics_12m">Logistics Hub (12 m)</option><option value="highbay_15m">High-Bay DC (15 m)</option><option value="plastics_11m">Plastics E-Comm (11 m)</option><option value="solid_shelf_10m">Solid-Shelf (10 m)</option><option value="cold_storage_12m">Cold / Freezer (12 m)</option></select></div>
                <div><label class="q-lbl">Commodity Class</label><select id="qk_wh_com" onchange="window.MagicQuick.act('warehouseSprinklerPage','commodity',this.value)" class="q-inp"><option value="1">Class I–III</option><option value="2">Class IV</option><option value="3">Grp A Cart. Unexp.</option><option value="4">Grp A Cart. Exp.</option><option value="5">Grp A Exp. Unexp.</option><option value="6">Grp A Exp. Expanded</option></select></div>
                <div><label class="q-lbl">Ceiling Height (m)</label><input type="number" min="5" max="25" step="0.5" id="qk_wh_ceil" oninput="window.MagicQuick.act('warehouseSprinklerPage','ceilingM',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Storage Height (m)</label><input type="number" min="3" max="22" step="0.5" id="qk_wh_stor" oninput="window.MagicQuick.act('warehouseSprinklerPage','storageM',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_wh_strat', label: 'Recommended Strategy' },
                { id: 'qk_wh_iras', label: 'In-Rack (IRAS) Need' },
                { id: 'qk_wh_pump', label: 'Fire Pump Rating' },
                { id: 'qk_wh_tank', label: 'Storage Tank Volume' }
            ],
            act(k, v) {
                if (k === 'preset' && typeof applyWarehousePreset === 'function') applyWarehousePreset(v);
                else if (typeof updateWarehouseField === 'function') updateWarehouseField(k, v);
                sync('warehouseSprinklerPage');
            },
            sync() {
                const p = window.warehouseProject;
                const res = window._lastWarehouseSolution;
                if (p) {
                    setQuickVal('qk_wh_pre', p.presetId || 'logistics_12m');
                    setQuickVal('qk_wh_com', String(p.commodity || '3'));
                    setQuickVal('qk_wh_ceil', p.ceilingM || 12);
                    setQuickVal('qk_wh_stor', p.storageM || 10.2);
                }
                if (res) {
                    setQuickTxt('qk_wh_strat', String(res.recommendedStrategy || '--').toUpperCase().replace(/_/g, ' + '));
                    setQuickTxt('qk_wh_iras', res.inRack?.active ? `${res.inRack.levels} Level(s) • K-${res.inRack.k}` : 'Ceiling-Only (No IRAS)');
                    setQuickTxt('qk_wh_pump', `${res.pump?.ratedPumpGpm || '--'} GPM @ ${res.pump?.ratedPumpPsi || '--'} psi`);
                    setQuickTxt('qk_wh_tank', `${res.tank?.grossM3?.toFixed(1) || '--'} m³`);
                }
            }
        },
        wiringPage: {
            accent: 'amber',
            subtitle: 'Cable, Breaker & Raceway Express Sizer',
            inputsHtml: `
                <div><label class="q-lbl">Load Value</label><input type="number" step="1" id="qk_wr_val" oninput="window.MagicQuick.act('wiringPage','load',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Unit</label><select id="qk_wr_unit" onchange="window.MagicQuick.act('wiringPage','unit',this.value)" class="q-inp"><option value="kW">kW</option><option value="A">Amps (A)</option><option value="HP">HP</option><option value="kVA">kVA</option></select></div>
                <div><label class="q-lbl">Phase / Voltage</label><select id="qk_wr_ph" onchange="window.MagicQuick.act('wiringPage','phase',this.value)" class="q-inp"><option value="3">3-Phase (400V)</option><option value="1">1-Phase (230V)</option></select></div>
                <div><label class="q-lbl">Cable Length (m)</label><input type="number" step="5" id="qk_wr_len" oninput="window.MagicQuick.act('wiringPage','len',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_wr_amps', label: 'Load Current (FLC)' },
                { id: 'qk_wr_mccb', label: 'Breaker Rating (AT)' },
                { id: 'qk_wr_size', label: 'Recommended Cable' },
                { id: 'qk_wr_vd', label: 'Voltage Drop & Fill' }
            ],
            act(k, v) {
                if (k === 'load') mirrorVal('wire_load', v, calcWiring);
                if (k === 'unit') mirrorVal('wire_load_unit', v, calcWiring);
                if (k === 'phase') {
                    mirrorVal('wire_phase', v);
                    mirrorVal('wire_volt', v === '1' ? '230' : '400', calcWiring);
                }
                if (k === 'len') mirrorVal('wire_len', v, calcWiring);
                sync('wiringPage');
            },
            sync() {
                setQuickVal('qk_wr_val', getVal('wire_load', '30'));
                setQuickVal('qk_wr_unit', getVal('wire_load_unit', 'kW'));
                setQuickVal('qk_wr_ph', getVal('wire_phase', '3'));
                setQuickVal('qk_wr_len', getVal('wire_len', '50'));
                setQuickTxt('qk_wr_amps', getTxt('wire_res_amps', '--'));
                setQuickTxt('qk_wr_mccb', getTxt('wire_res_breaker', '--'));
                setQuickTxt('qk_wr_size', getTxt('wire_res_size', '--'));
                setQuickTxt('qk_wr_vd', `${getTxt('wire_res_vd', '--')} • ${getTxt('wire_res_imc', '--')}`);
            }
        },
        motorSizerPage: {
            accent: 'amber',
            subtitle: 'Motor Circuit, Starter & Protection Express',
            inputsHtml: `
                <div><label class="q-lbl">Motor Rating</label><input type="number" step="1" id="qk_mt_p" oninput="window.MagicQuick.act('motorSizerPage','power',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Power Unit</label><select id="qk_mt_u" onchange="window.MagicQuick.act('motorSizerPage','unit',this.value)" class="q-inp"><option value="kW">kW</option><option value="HP">HP</option></select></div>
                <div><label class="q-lbl">Voltage (V)</label><select id="qk_mt_v" onchange="window.MagicQuick.act('motorSizerPage','volt',this.value)" class="q-inp"><option value="400">400V (3-Ph)</option><option value="380">380V (3-Ph)</option><option value="230">230V (1-Ph)</option></select></div>
                <div><label class="q-lbl">Starter Type</label><select id="qk_mt_st" onchange="window.MagicQuick.act('motorSizerPage','starter',this.value)" class="q-inp"><option value="DOL">DOL Direct</option><option value="SD">Star-Delta</option><option value="SS">Soft Starter</option><option value="VFD">VFD Drive</option></select></div>
            `,
            kpis: [
                { id: 'qk_mt_flc', label: 'Motor FLC / Start' },
                { id: 'qk_mt_brk', label: 'Breaker Rating (AT)' },
                { id: 'qk_mt_cab', label: 'Copper Cable' },
                { id: 'qk_mt_ol', label: 'Contactor / Overload' }
            ],
            act(k, v) {
                if (k === 'power') mirrorVal('motor_power', v, calcMotor);
                if (k === 'unit') mirrorVal('motor_power_unit', v, calcMotor);
                if (k === 'volt') mirrorVal('motor_volt', v, calcMotor);
                if (k === 'starter') mirrorVal('motor_starter', v, calcMotor);
                sync('motorSizerPage');
            },
            sync() {
                setQuickVal('qk_mt_p', getVal('motor_power', '15'));
                setQuickVal('qk_mt_u', getVal('motor_power_unit', 'kW'));
                setQuickVal('qk_mt_v', getVal('motor_volt', '400'));
                setQuickVal('qk_mt_st', getVal('motor_starter', 'DOL'));
                setQuickTxt('qk_mt_flc', `${getTxt('motor_res_flc', '--')} (Istart ${getTxt('motor_res_istart', '--')})`);
                setQuickTxt('qk_mt_brk', getTxt('motor_res_breaker', '--'));
                setQuickTxt('qk_mt_cab', `${getTxt('motor_res_cable', '--')} (VD ${getTxt('motor_res_vd', '--')})`);
                setQuickTxt('qk_mt_ol', `${getTxt('motor_res_contactor', '--')} / ${getTxt('motor_res_overload', '--')}`);
            }
        },
        shortCircuitPage: {
            accent: 'rose',
            subtitle: 'Point-to-Point Fault Current Express Check',
            inputsHtml: `
                <div><label class="q-lbl">Source Fault Isc (kA)</label><input type="number" step="1" id="qk_sc_src" oninput="window.MagicQuick.act('shortCircuitPage','src',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Cable Size (mm²)</label><select id="qk_sc_sz" onchange="window.MagicQuick.act('shortCircuitPage','size',this.value)" class="q-inp"><option value="16">16 mm²</option><option value="25">25 mm²</option><option value="35">35 mm²</option><option value="50">50 mm²</option><option value="70">70 mm²</option><option value="95">95 mm²</option><option value="120">120 mm²</option><option value="185">185 mm²</option><option value="240">240 mm²</option></select></div>
                <div><label class="q-lbl">Parallel Runs</label><input type="number" min="1" max="10" step="1" id="qk_sc_runs" oninput="window.MagicQuick.act('shortCircuitPage','runs',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Cable Length (m)</label><input type="number" step="5" id="qk_sc_dist" oninput="window.MagicQuick.act('shortCircuitPage','dist',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_sc_isc', label: 'Fault Current Isc @ Pt' },
                { id: 'qk_sc_pk', label: 'Peak Asym. Ip' },
                { id: 'qk_sc_m', label: 'Multiplier M' },
                { id: 'qk_sc_c', label: 'Conductance C / f' }
            ],
            act(k, v) {
                if (k === 'src') mirrorVal('sc_isc_source', v, calcSC);
                if (k === 'size') mirrorVal('sc_wire_size', v, calcSC);
                if (k === 'runs') mirrorVal('sc_runs', v, calcSC);
                if (k === 'dist') mirrorVal('sc_dist', v, calcSC);
                sync('shortCircuitPage');
            },
            sync() {
                setQuickVal('qk_sc_src', getVal('sc_isc_source', '25'));
                setQuickVal('qk_sc_sz', getVal('sc_wire_size', '95'));
                setQuickVal('qk_sc_runs', getVal('sc_runs', '1'));
                setQuickVal('qk_sc_dist', getVal('sc_dist', '30'));
                setQuickTxt('qk_sc_isc', getTxt('sc_res_isc', '--'));
                setQuickTxt('qk_sc_pk', getTxt('sc_val_ipeak', '--') + ' kA');
                setQuickTxt('qk_sc_m', 'M = ' + getTxt('sc_res_m', '--'));
                setQuickTxt('qk_sc_c', `C=${getTxt('sc_val_c', '--')} • f=${getTxt('sc_val_f', '--')}`);
            }
        },
        fireWaterPage: {
            accent: 'red',
            subtitle: 'NFPA 13 / 20 Fire Tank & Pump Express Check',
            inputsHtml: `
                <div><label class="q-lbl">Hazard Preset</label><select id="qk_fw_hz" onchange="window.MagicQuick.act('fireWaterPage','preset',this.value)" class="q-inp"><option value="light">Light Hazard</option><option value="ord1">Ordinary Hazard 1</option><option value="ord2">Ordinary Hazard 2</option><option value="extra1">Extra Hazard 1</option><option value="extra2">Extra Hazard 2</option></select></div>
                <div><label class="q-lbl">Hose Stream (GPM)</label><input type="number" step="50" id="qk_fw_hose" oninput="window.MagicQuick.act('fireWaterPage','hose',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Duration (min)</label><input type="number" step="15" id="qk_fw_dur" oninput="window.MagicQuick.act('fireWaterPage','dur',this.value)" class="q-inp"></div>
                <div><label class="q-lbl">Safety Margin (%)</label><input type="number" step="5" id="qk_fw_mgn" oninput="window.MagicQuick.act('fireWaterPage','mgn',this.value)" class="q-inp"></div>
            `,
            kpis: [
                { id: 'qk_fw_q', label: 'Total Fire Flow' },
                { id: 'qk_fw_pump', label: 'NFPA 20 Pump Rating' },
                { id: 'qk_fw_m3', label: 'Required Tank (m³)' },
                { id: 'qk_fw_gal', label: 'Volume (US Gal)' }
            ],
            act(k, v) {
                if (k === 'preset' && typeof applyFireWaterPreset === 'function') applyFireWaterPreset(v);
                if (k === 'hose') mirrorVal('fw_hose', v, calcFireWater);
                if (k === 'dur') mirrorVal('fw_duration', v, calcFireWater);
                if (k === 'mgn') mirrorVal('fw_tank_margin', v, calcFireWater);
                sync('fireWaterPage');
            },
            sync() {
                setQuickVal('qk_fw_hz', getVal('fw_hazard', 'ord1'));
                setQuickVal('qk_fw_hose', getVal('fw_hose', '250'));
                setQuickVal('qk_fw_dur', getVal('fw_duration', '60'));
                setQuickVal('qk_fw_mgn', getVal('fw_tank_margin', '10'));
                setQuickTxt('qk_fw_q', getTxt('fw_res_q_tot', '--'));
                setQuickTxt('qk_fw_pump', `${getTxt('fw_res_pump', '--')} (${getTxt('fw_res_pump_load', '--').split(' ')[0]})`);
                setQuickTxt('qk_fw_m3', getTxt('fw_res_vol_m3', '--'));
                setQuickTxt('qk_fw_gal', getTxt('fw_res_vol_gal', '--'));
            }
        },
        fireZoneSummaryPage: {
            accent: 'rose',
            subtitle: 'Consolidated Zone Schedule & Code Advisory Check',
            inputsHtml: `
                <div><label class="q-lbl">Hazard Filter</label><select id="qk_fzs_haz" onchange="window.MagicQuick.act('fireZoneSummaryPage','haz',this.value)" class="q-inp"><option value="ALL">All Hazards</option><option value="LH">Light Hazard (LH)</option><option value="OH1">Ordinary 1</option><option value="OH2">Ordinary 2</option><option value="EH1">Extra 1</option><option value="EH2">Extra 2</option><option value="STORAGE">Storage / IRAS</option></select></div>
                <div><label class="q-lbl">Sort Order</label><select id="qk_fzs_sort" onchange="window.MagicQuick.act('fireZoneSummaryPage','sort',this.value)" class="q-inp"><option value="default">Source Order</option><option value="flow_desc">Highest Flow</option><option value="press_desc">Highest Pressure</option><option value="dp_desc">Largest ΔP vs Gov</option><option value="heads_desc">Most Heads</option></select></div>
                <div class="flex items-end"><button type="button" onclick="if(typeof calcFireZoneSummary==='function'){calcFireZoneSummary();window.MagicQuick.sync('fireZoneSummaryPage');}" class="w-full py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">Refresh Zones</button></div>
                <div class="flex items-end"><button type="button" onclick="if(typeof exportFireZoneSummaryExcel==='function') exportFireZoneSummaryExcel();" class="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">Export XLSX</button></div>
            `,
            kpis: [
                { id: 'qk_fzs_z', label: 'Active Zones' },
                { id: 'qk_fzs_h', label: 'Total Heads' },
                { id: 'qk_fzs_q', label: 'Governing Flow' },
                { id: 'qk_fzs_p', label: 'Max Req. Press' }
            ],
            act(k, v) {
                if (k === 'haz' && typeof setFireZoneFilter === 'function') setFireZoneFilter('hazardFilter', v);
                if (k === 'sort' && typeof setFireZoneFilter === 'function') setFireZoneFilter('sortBy', v);
                sync('fireZoneSummaryPage');
            },
            sync() {
                setQuickVal('qk_fzs_haz', getVal('fzs_filter_haz', 'ALL'));
                setQuickVal('qk_fzs_sort', getVal('fzs_sort_by', 'default'));
                setQuickTxt('qk_fzs_z', getTxt('fzs_kpi_zones', '--'));
                setQuickTxt('qk_fzs_h', getTxt('fzs_kpi_heads', '--'));
                setQuickTxt('qk_fzs_q', getTxt('fzs_kpi_flow', '--'));
                setQuickTxt('qk_fzs_p', getTxt('fzs_kpi_press', '--'));
            }
        }
    };

    function sync(modId) {
        if (!modId) return syncAll();
        const spec = QUICK_SPECS[modId];
        if (spec && typeof spec.sync === 'function') {
            try { spec.sync(); } catch (e) { }
        }
    }

    function syncAll() {
        Object.keys(QUICK_SPECS).forEach(sync);
    }

    function mountAll() {
        if (typeof document === 'undefined') return;
        Object.entries(QUICK_SPECS).forEach(([modId, spec]) => {
            const page = document.getElementById(modId);
            if (!page || page.querySelector(`[data-magic-quick-panel="${modId}"]`)) return;
            page.classList.add('has-magic-quick');
            const toolbarWrap = page.querySelector('.magic-toolbar-wrap') || page;
            const box = document.createElement('div');
            box.setAttribute('data-magic-quick-panel', modId);
            box.className = 'magic-quick-panel bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 space-y-3';
            box.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-700/70">
                    <div>
                        <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">⚡ Express Basic Calculator (≤5 Clicks)</span>
                        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">${spec.subtitle}</h3>
                    </div>
                    <button type="button" onclick="window.MagicMode && window.MagicMode.toggleModuleExpand('${modId}', true)"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-700 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-200 transition cursor-pointer">
                        Open Full Controls →
                    </button>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                    <div class="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${spec.inputsHtml}
                    </div>
                    <div class="lg:col-span-6 grid grid-cols-2 gap-2.5">
                        ${spec.kpis.map(k => `
                            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
                                <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">${k.label}</div>
                                <div id="${k.id}" class="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">--</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            toolbarWrap.appendChild(box);
        });
        syncAll();
    }

    window.MagicQuick = {
        mountAll,
        sync,
        syncAll,
        act(modId, key, val) {
            const spec = QUICK_SPECS[modId];
            if (spec && typeof spec.act === 'function') spec.act(key, val);
        }
    };
})();
