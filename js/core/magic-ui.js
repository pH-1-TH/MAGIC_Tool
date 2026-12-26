// ============================================================================
// M.A.G.I.C. Core Security, UI Shell, View Switcher, Command Palette & Modals
// File: js/core/magic-ui.js
// ============================================================================

(function () {
    const HTML_ESC_MAP = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    };

    function escapeHtml(val) {
        if (val === undefined || val === null) return '';
        return String(val).replace(/[&<>"']/g, ch => HTML_ESC_MAP[ch]);
    }

    function sanitizeSpreadsheetCell(val) {
        if (typeof val === 'number' || typeof val === 'boolean') return val;
        if (val === undefined || val === null) return '';
        const str = String(val);
        // Prevent CSV/Excel DDE & formula injection (=, +, -, @, tab, CR)
        if (/^[=+\-@\t\r]/.test(str)) {
            return "'" + str;
        }
        return str;
    }

    const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

    function sanitizePlainObject(input, depth = 0) {
        if (depth > 12) return null;
        if (input === null || typeof input !== 'object') return input;
        if (Array.isArray(input)) {
            return input.map(item => sanitizePlainObject(item, depth + 1));
        }
        const out = Object.create(null);
        Object.keys(input).forEach(k => {
            if (FORBIDDEN_KEYS.has(k)) return;
            out[k] = sanitizePlainObject(input[k], depth + 1);
        });
        return Object.assign({}, out);
    }

    function showToast(msg, type = 'info') {
        let container = document.getElementById('magicToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'magicToastContainer';
            container.className = 'fixed bottom-14 sm:bottom-10 right-4 z-[160] flex flex-col gap-2 max-w-sm pointer-events-none no-print';
            document.body.appendChild(container);
        }
        const palette = {
            success: 'bg-slate-900 dark:bg-slate-800 text-white border-emerald-500/60',
            error: 'bg-rose-950 text-rose-100 border-rose-500/70',
            warn: 'bg-amber-950 text-amber-100 border-amber-500/70',
            info: 'bg-slate-900 dark:bg-slate-800 text-slate-100 border-blue-500/50'
        }[type] || 'bg-slate-900 text-slate-100 border-blue-500/50';

        const dotColor = {
            success: 'bg-emerald-400',
            error: 'bg-rose-400',
            warn: 'bg-amber-400',
            info: 'bg-blue-400'
        }[type] || 'bg-blue-400';

        const el = document.createElement('div');
        el.className = `pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-xl text-xs font-semibold backdrop-blur-md transition-all duration-200 ${palette}`;
        el.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${dotColor}"></span><span class="leading-snug">${escapeHtml(msg)}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(6px)';
            setTimeout(() => el.remove(), 220);
        }, 3000);
    }

    window.escapeHtml = escapeHtml;
    window.sanitizeSpreadsheetCell = sanitizeSpreadsheetCell;
    window.sanitizePlainObject = sanitizePlainObject;
    window.MagicSecurity = {
        escapeHtml,
        sanitizeSpreadsheetCell,
        sanitizePlainObject,
        showToast
    };
})();

const DISC_ICONS_SVG = {
    mechanical: `<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="3"/></svg>`,
    electrical: `<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    plumbing: `<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    fire: `<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`
};

function getCurrentActiveViewId() {
    const candidates = [
        'mainMenuPage', 'globalSettingsPage', 'equipmentSchedulePage', 'analyzerPage', 'loadAnalyzerPage', 'multiStagePage',
        'ductSizerPage', 'pipeSizerPage', 'ctPage', 'roiPage', 'puePage', 'wuePage', 'eqListPage',
        'wiringPage', 'transformerPage', 'motorSizerPage', 'shortCircuitPage',
        'waterDemandPage', 'stormPage', 'pondPage', 'openChannelPage', 'pumpPowerPage', 'affinityLawPage', 'sprinklerPage',
        'warehouseSprinklerPage', 'fireWaterPage', 'fireZoneSummaryPage', 'fuelTankPage', 'starterSimulatorPage'
    ];
    return candidates.find(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    }) || 'mainMenuPage';
}

function setRandomQuote() {
    // Kept for backwards compatibility; updates quiet engineering status bar instead of marquee
    updateStatusBar();
}

function toggleHamburgerMenu(forceState) {
    const drawer = document.getElementById('hamburgerDrawer');
    if (!drawer) return;
    const isHidden = drawer.classList.contains('hidden');
    const shouldOpen = typeof forceState === 'boolean' ? forceState : isHidden;
    if (shouldOpen) {
        drawer.classList.remove('hidden');
    } else {
        drawer.classList.add('hidden');
    }
}

function toggleSidebar(forceState) {
    const sidebar = document.getElementById('magicSidebar');
    const backdrop = document.getElementById('magicSidebarBackdrop');
    const isDesktop = window.innerWidth >= 1024;

    if (isDesktop) {
        const collapsed = typeof forceState === 'boolean'
            ? !forceState
            : !document.body.classList.contains('sidebar-collapsed');
        document.body.classList.toggle('sidebar-collapsed', collapsed);
        localStorage.setItem('magic_sidebar_collapsed', collapsed ? '1' : '0');
        setTimeout(() => {
            if (typeof refreshActiveCharts === 'function') refreshActiveCharts();
        }, 220);
        return;
    }

    if (!sidebar) return;
    const isOpen = !sidebar.classList.contains('-translate-x-full');
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
    if (shouldOpen) {
        sidebar.classList.remove('-translate-x-full');
        if (backdrop) backdrop.classList.remove('hidden');
    } else {
        sidebar.classList.add('-translate-x-full');
        if (backdrop) backdrop.classList.add('hidden');
    }
}

function getPinnedTools() {
    if (window.MagicLayout && typeof window.MagicLayout.getFavorites === 'function') {
        return window.MagicLayout.getFavorites();
    }
    try {
        const raw = JSON.parse(localStorage.getItem('magic_pinned_tools') || '[]');
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

function getRecentTools() {
    try {
        const raw = JSON.parse(localStorage.getItem('magic_recent_tools') || '[]');
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

function togglePinTool(modId, evt) {
    if (evt) evt.stopPropagation();
    if (window.MagicLayout && typeof window.MagicLayout.toggleFavorite === 'function') {
        window.MagicLayout.toggleFavorite(modId, evt);
        return;
    }
    const pinned = getPinnedTools();
    const idx = pinned.indexOf(modId);
    if (idx >= 0) pinned.splice(idx, 1);
    else pinned.unshift(modId);
    localStorage.setItem('magic_pinned_tools', JSON.stringify(pinned));
    renderAppShellSidebar();
}

function recordRecentTool(viewId) {
    if (!window.MagicRegistry || !window.MagicRegistry.getById(viewId)) return;
    const recent = getRecentTools().filter(id => id !== viewId);
    recent.unshift(viewId);
    localStorage.setItem('magic_recent_tools', JSON.stringify(recent.slice(0, 5)));
}

function renderAppShellSidebar() {
    const navWrap = document.getElementById('magicSidebarNav');
    if (!navWrap || !window.MagicRegistry) return;

    const activeId = getCurrentActiveViewId();
    const modules = window.MagicRegistry.getAll();
    const pinned = getPinnedTools().map(id => window.MagicRegistry.getById(id)).filter(Boolean);
    const recent = getRecentTools()
        .filter(id => !pinned.some(p => p.id === id))
        .map(id => window.MagicRegistry.getById(id))
        .filter(Boolean)
        .slice(0, 3);

    const eqCount = (window.MagicEquipment && typeof window.MagicEquipment.exportData === 'function')
        ? window.MagicEquipment.exportData().length
        : 0;
    const eqCountTop = document.getElementById('topBarEqCount');
    if (eqCountTop) eqCountTop.innerText = String(eqCount);

    const navItemCls = (id) => id === activeId
        ? 'bg-blue-600/12 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold border-blue-500/30'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 border-transparent font-medium';

    const quickHtml = `
        <div class="space-y-1">
            <div class="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Workspace</div>
            <button type="button" onclick="switchView('mainMenuPage')"
                class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${navItemCls('mainMenuPage')}">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                <span class="truncate">Workspace Hub</span>
            </button>
            <button type="button" onclick="switchView('equipmentSchedulePage')"
                class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${navItemCls('equipmentSchedulePage')}">
                <span class="flex items-center gap-2.5 min-w-0">
                    <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="6" height="4" x="9" y="3" rx="1"/><path d="M9 12h6M9 16h6"/></svg>
                    <span class="truncate">Equipment Schedule</span>
                </span>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">${eqCount}</span>
            </button>
            <button type="button" onclick="window.MagicSettings && window.MagicSettings.openGlobalPage()"
                class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${navItemCls('globalSettingsPage')}">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                <span class="truncate">Global Settings</span>
            </button>
        </div>
    `;

    const pinnedSet = new Set(pinned.map(p => p.id));
    const renderModRow = (m) => {
        const isPin = pinnedSet.has(m.id);
        return `
            <div class="group flex items-center gap-1 rounded-lg border transition ${navItemCls(m.id)}">
                <button type="button" onclick="switchView('${escapeHtml(m.id)}')"
                    class="flex-1 min-w-0 flex items-center gap-2 px-2.5 py-1.5 text-left text-xs cursor-pointer">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0 ${m.id === activeId ? 'bg-blue-500' : 'bg-slate-400/50'}"></span>
                    <span class="truncate">${escapeHtml(m.title)}</span>
                </button>
                <button type="button" onclick="togglePinTool('${escapeHtml(m.id)}', event)" title="${isPin ? 'Unpin tool' : 'Pin tool'}"
                    class="px-1.5 py-1 text-[11px] ${isPin ? 'text-amber-400 opacity-100' : 'text-slate-400 opacity-0 group-hover:opacity-100 hover:text-amber-400'} transition cursor-pointer">
                    ★
                </button>
            </div>`;
    };

    let favRecentHtml = '';
    if (pinned.length || recent.length) {
        favRecentHtml = `
            <div class="space-y-1 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div class="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">${pinned.length ? 'Pinned & Recent' : 'Recent Tools'}</div>
                ${pinned.map(renderModRow).join('')}
                ${recent.map(renderModRow).join('')}
            </div>`;
    }

    const discTitleMap = {
        mechanical: 'Mechanical & HVAC',
        electrical: 'Electrical',
        plumbing: 'Plumbing & Sanitary',
        fire: 'Fire Protection'
    };
    const orderedDiscs = (window.MagicLayout && typeof window.MagicLayout.getOrderedDisciplines === 'function')
        ? window.MagicLayout.getOrderedDisciplines()
        : ['mechanical', 'electrical', 'plumbing', 'fire'];

    const groupsHtml = orderedDiscs.map(key => {
        const list = (window.MagicLayout && typeof window.MagicLayout.getOrderedModulesForDiscipline === 'function')
            ? window.MagicLayout.getOrderedModulesForDiscipline(key)
            : modules.filter(m => m.discipline === key);
        return `
            <div class="space-y-1 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div class="px-2.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    ${DISC_ICONS_SVG[key] || ''}
                    <span>${escapeHtml(discTitleMap[key] || key)} (${list.length})</span>
                </div>
                <div class="space-y-0.5">${list.map(renderModRow).join('')}</div>
            </div>`;
    }).join('');

    navWrap.innerHTML = quickHtml + favRecentHtml + groupsHtml;
}

function updateTopBarState(viewId) {
    const activeId = viewId || getCurrentActiveViewId();
    const crumbEl = document.getElementById('topBarBreadcrumb');
    if (crumbEl) {
        if (activeId === 'mainMenuPage') {
            crumbEl.innerText = 'Workspace Hub';
        } else if (activeId === 'equipmentSchedulePage') {
            crumbEl.innerText = 'Global Equipment Schedule';
        } else if (activeId === 'globalSettingsPage') {
            crumbEl.innerText = 'Project Settings & Standards';
        } else {
            const mod = window.MagicRegistry && window.MagicRegistry.getById(activeId);
            crumbEl.innerText = mod ? `${mod.disciplineLabel} / ${mod.title}` : activeId;
        }
    }

    const g = (window.MagicSettings && typeof window.MagicSettings.getGlobal === 'function')
        ? window.MagicSettings.getGlobal()
        : { unitSystem: 'SI', projectName: 'M.A.G.I.C. Project', projectCode: 'PRJ-2026-001', location: 'Bangkok', electricalStd: 'EIT' };

    const siBtn = document.getElementById('topUnitSI');
    const ipBtn = document.getElementById('topUnitIP');
    if (siBtn && ipBtn) {
        const isIP = g.unitSystem === 'IP';
        siBtn.className = `px-2 py-0.5 text-[11px] font-bold rounded transition cursor-pointer ${!isIP ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`;
        ipBtn.className = `px-2 py-0.5 text-[11px] font-bold rounded transition cursor-pointer ${isIP ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`;
    }

    updateStatusBar();
}

function updateStatusBar() {
    const barEl = document.getElementById('magicStatusBarText');
    if (!barEl) return;
    const g = (window.MagicSettings && typeof window.MagicSettings.getGlobal === 'function')
        ? window.MagicSettings.getGlobal()
        : { projectCode: 'PRJ-2026-001', unitSystem: 'SI', location: 'Bangkok', electricalStd: 'EIT', oaDbC: 35, oaWbC: 28 };
    const ver = (window.MagicDB && window.MagicDB.version) || '3.1.0';
    const modCount = window.MagicRegistry ? window.MagicRegistry.getAll().length : 26;
    const modeSt = (window.MagicMode && typeof window.MagicMode.getState === 'function')
        ? window.MagicMode.getState()
        : { preset: 'advanced' };
    const modeTag = modeSt.preset === 'basic' ? 'Basic' : (modeSt.preset === 'custom' ? 'Custom' : 'Adv');
    barEl.innerText = `v${ver}  •  ${modeTag}  •  ${g.projectCode || 'PRJ-001'}  •  ${g.unitSystem || 'SI'}  •  ${g.electricalStd || 'EIT'}  •  ${g.location || 'Bangkok'} (${g.oaDbC ?? 35}°C / ${g.oaWbC ?? 28}°C)  •  ${modCount} Modules Active`;
}

function setGlobalUnitQuick(sys) {
    if (!window.MagicSettings) return;
    const g = window.MagicSettings.getGlobal();
    if (g.unitSystem === sys) return;
    window.MagicSettings.updateGlobal({ unitSystem: sys }, true);
    updateTopBarState();
    window.MagicSecurity.showToast(`Switched global units to ${sys === 'IP' ? 'IP (Imperial)' : 'SI (Metric)'}`, 'success');
}

// Command Palette Controller (Ctrl+K / Cmd+K)
let cmdPaletteItems = [];
let cmdPaletteIndex = 0;

function openCommandPalette() {
    const modal = document.getElementById('commandPaletteModal');
    const input = document.getElementById('commandPaletteInput');
    if (!modal || !input) return;
    modal.classList.remove('hidden');
    input.value = '';
    cmdPaletteIndex = 0;
    renderCommandPalette('');
    setTimeout(() => input.focus(), 20);
}

function closeCommandPalette() {
    const modal = document.getElementById('commandPaletteModal');
    if (modal) modal.classList.add('hidden');
}

function renderCommandPalette(query) {
    const list = document.getElementById('commandPaletteList');
    if (!list) return;
    const q = (query || '').trim().toLowerCase();

    const quickActions = [
        { label: 'Workspace Hub (All Modules)', meta: 'View', run: () => switchView('mainMenuPage') },
        { label: 'View ★ Favorite Modules', meta: 'Favorites', run: () => { switchView('mainMenuPage'); if (window.MagicRegistry) window.MagicRegistry.filterLanding('favorites'); } },
        { label: 'Toggle Arrange / Jiggle Mode', meta: 'Layout', run: () => { switchView('mainMenuPage'); if (window.MagicLayout) window.MagicLayout.toggleArrangeMode(); } },
        { label: 'Global Equipment Schedule', meta: 'SSOT Register', run: () => switchView('equipmentSchedulePage') },
        { label: 'Global Project & Standards Settings', meta: 'Settings', run: () => window.MagicSettings && window.MagicSettings.openGlobalPage() },
        { label: 'SSOT Central Data Hub', meta: 'Live Bus', run: () => window.MagicIO && window.MagicIO.openSSOTModal() },
        { label: 'Master & Separation Report Builder', meta: 'PDF / XLSX', run: () => window.MagicIO && window.MagicIO.openMasterReportModal() },
        { label: 'Switch Global Units to SI (Metric)', meta: 'Command', run: () => setGlobalUnitQuick('SI') },
        { label: 'Switch Global Units to IP (Imperial)', meta: 'Command', run: () => setGlobalUnitQuick('IP') },
        { label: 'Toggle Dark / Light Theme', meta: 'Command', run: () => toggleDarkMode() },
        { label: 'Theme: Original (Slate / Blue)', meta: 'Appearance', run: () => window.MagicTheme && window.MagicTheme.setPalette('original') },
        { label: 'Theme: Pastel (Soft Lavender)', meta: 'Appearance', run: () => window.MagicTheme && window.MagicTheme.setPalette('pastel') },
        { label: 'Theme: Earth Tone (Less Eye Strain)', meta: 'Appearance', run: () => window.MagicTheme && window.MagicTheme.setPalette('earth') },
        { label: 'Theme: Custom Palette Studio (WCAG AA)', meta: 'Appearance', run: () => { if (window.MagicTheme) { window.MagicTheme.setPalette('custom'); window.MagicTheme.togglePopover(true); } } },
        { label: 'Switch to Basic Mode (Quick / Mobile)', meta: 'Mode', run: () => window.MagicMode && window.MagicMode.setMode('basic') },
        { label: 'Switch to Advanced Mode (Full Engineering)', meta: 'Mode', run: () => window.MagicMode && window.MagicMode.setMode('advanced') },
        { label: 'Customize Basic / Advanced Options', meta: 'Mode', run: () => window.MagicMode && window.MagicMode.togglePopover(true) },
        { label: 'Export Project (.magic.json)', meta: 'Backup', run: () => window.MagicIO && window.MagicIO.exportProjectJSON() }
    ];

    const favSet = new Set(getPinnedTools());
    const mods = (window.MagicRegistry ? window.MagicRegistry.getAll() : []).map(m => ({
        label: favSet.has(m.id) ? `★ ${m.title}` : m.title,
        meta: `${m.disciplineLabel} • ${m.standard}`,
        isFav: favSet.has(m.id),
        run: () => switchView(m.id)
    })).sort((a, b) => (b.isFav ? 1 : 0) - (a.isFav ? 1 : 0));

    const combined = mods.concat(quickActions);
    cmdPaletteItems = combined.filter(it => !q || it.label.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q)).slice(0, 12);
    if (cmdPaletteIndex >= cmdPaletteItems.length) cmdPaletteIndex = 0;

    if (cmdPaletteItems.length === 0) {
        list.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">No matching modules or commands found.</div>`;
        return;
    }

    list.innerHTML = cmdPaletteItems.map((it, i) => `
        <button type="button" onclick="window.runCommandPaletteItem(${i})"
            class="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs transition cursor-pointer ${i === cmdPaletteIndex
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70'}">
            <span class="font-bold truncate">${window.escapeHtml(it.label)}</span>
            <span class="text-[10px] font-mono shrink-0 ${i === cmdPaletteIndex ? 'text-blue-100' : 'text-slate-400'}">${window.escapeHtml(it.meta)}</span>
        </button>`).join('');
}

window.runCommandPaletteItem = function (idx) {
    const item = cmdPaletteItems[idx];
    closeCommandPalette();
    if (item && typeof item.run === 'function') item.run();
};

function handleCommandKey(e) {
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdPaletteIndex = (cmdPaletteIndex + 1) % Math.max(1, cmdPaletteItems.length);
        renderCommandPalette(e.target.value);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdPaletteIndex = (cmdPaletteIndex - 1 + Math.max(1, cmdPaletteItems.length)) % Math.max(1, cmdPaletteItems.length);
        renderCommandPalette(e.target.value);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        window.runCommandPaletteItem(cmdPaletteIndex);
    } else if (e.key === 'Escape') {
        closeCommandPalette();
    }
}

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCommandPalette();
        return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        openCommandPalette();
        return;
    }
    if (e.key === 'Escape') {
        closeCommandPalette();
        toggleHamburgerMenu(false);
        if (window.MagicTheme && typeof window.MagicTheme.togglePopover === 'function') {
            window.MagicTheme.togglePopover(false);
        }
        if (window.MagicMode && typeof window.MagicMode.togglePopover === 'function') {
            window.MagicMode.togglePopover(false);
        }
        document.querySelectorAll('[id^="local_settings_panel_"]').forEach(el => el.classList.add('hidden'));
    }
});

// Close open local settings popovers, theme popover & mode popover when clicking/tapping outside
document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#magicThemePopover') && !t.closest('#themePaletteBtn')) {
        const themePop = document.getElementById('magicThemePopover');
        if (themePop && !themePop.classList.contains('hidden') && window.MagicTheme && typeof window.MagicTheme.togglePopover === 'function') {
            window.MagicTheme.togglePopover(false);
        }
    }
    if (!t.closest('#magicModePopover') && !t.closest('#uiModeBtn')) {
        const modePop = document.getElementById('magicModePopover');
        if (modePop && !modePop.classList.contains('hidden') && window.MagicMode && typeof window.MagicMode.togglePopover === 'function') {
            window.MagicMode.togglePopover(false);
        }
    }
    if (t.closest('[id^="local_settings_panel_"]') || t.closest('[onclick*="toggleLocalPanel"]')) return;
    document.querySelectorAll('[id^="local_settings_panel_"]:not(.hidden)').forEach(el => el.classList.add('hidden'));
});

function updateMobileNavActiveState(viewId) {
    const btnMap = {
        mainMenuPage: 'mob_nav_hub',
        equipmentSchedulePage: 'mob_nav_equip',
        globalSettingsPage: 'mob_nav_settings'
    };
    const activeId = btnMap[viewId] || 'mob_nav_hub';
    document.querySelectorAll('#mobileBottomNav .mob-nav-btn').forEach(btn => {
        if (btn.id === activeId) {
            btn.classList.add('text-blue-600', 'dark:text-blue-400', 'bg-blue-50/80', 'dark:bg-blue-900/30');
            btn.classList.remove('text-slate-600', 'dark:text-slate-400');
        } else {
            btn.classList.remove('text-blue-600', 'dark:text-blue-400', 'bg-blue-50/80', 'dark:bg-blue-900/30');
            btn.classList.add('text-slate-600', 'dark:text-slate-400');
        }
    });
}

function toggleDarkMode() {
    if (window.MagicTheme && typeof window.MagicTheme.toggleMode === 'function') {
        window.MagicTheme.toggleMode();
        return;
    }
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
    refreshActiveCharts();
}

function updateThemeIcon() {
    if (window.MagicTheme && typeof window.MagicTheme.syncUI === 'function') {
        window.MagicTheme.syncUI();
        return;
    }
    const isDark = document.documentElement.classList.contains('dark');
    const lightEl = document.getElementById('themeIconLight');
    const darkEl = document.getElementById('themeIconDark');
    if (lightEl) lightEl.style.display = isDark ? 'block' : 'none';
    if (darkEl) darkEl.style.display = isDark ? 'none' : 'block';
}

function switchView(viewId) {
    toggleHamburgerMenu(false);
    if (window.MagicTheme && typeof window.MagicTheme.togglePopover === 'function') {
        window.MagicTheme.togglePopover(false);
    }
    if (window.MagicMode && typeof window.MagicMode.togglePopover === 'function') {
        window.MagicMode.togglePopover(false);
    }
    if (viewId !== 'mainMenuPage' && window.MagicLayout && typeof window.MagicLayout.exitArrangeMode === 'function') {
        window.MagicLayout.exitArrangeMode();
    }
    if (window.innerWidth < 1024) toggleSidebar(false);
    document.querySelectorAll('[id^="local_settings_panel_"]').forEach(el => el.classList.add('hidden'));
    if (typeof updateMobileNavActiveState === 'function') updateMobileNavActiveState(viewId);

    const views = [
        'mainMenuPage', 'globalSettingsPage', 'equipmentSchedulePage', 'analyzerPage', 'loadAnalyzerPage', 'multiStagePage',
        'ductSizerPage', 'pipeSizerPage', 'ctPage', 'roiPage', 'puePage', 'wuePage', 'eqListPage',
        'wiringPage', 'transformerPage', 'motorSizerPage', 'shortCircuitPage',
        'waterDemandPage', 'stormPage', 'pondPage', 'openChannelPage', 'pumpPowerPage', 'affinityLawPage', 'sprinklerPage',
        'warehouseSprinklerPage', 'fireWaterPage', 'fireZoneSummaryPage', 'fuelTankPage', 'starterSimulatorPage'
    ];
    views.forEach(v => {
        const el = document.getElementById(v);
        if (el) {
            el.classList.add('hidden');
            el.classList.remove('block');
        }
    });

    const target = document.getElementById(viewId);
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('block');
        try { sessionStorage.setItem('magic_active_view', viewId); } catch { }
        recordRecentTool(viewId);
    }

    if (viewId === 'globalSettingsPage' && window.MagicSettings && typeof window.MagicSettings.loadGlobalPageUI === 'function') {
        window.MagicSettings.loadGlobalPageUI();
    }
    if (viewId === 'equipmentSchedulePage' && window.MagicEquipment) {
        window.MagicEquipment.render();
    }

    renderAppShellSidebar();
    updateTopBarState(viewId);
    refreshActiveCharts();
    if (viewId === 'multiStagePage' && typeof ms_nodes !== 'undefined' && ms_nodes.length === 0) {
        initMultiStage();
        syncMsState();
    }
    if (window.MagicQuick && typeof window.MagicQuick.sync === 'function') {
        window.MagicQuick.sync(viewId);
    }
    window.scrollTo(0, 0);
}

function copyToClipboard(text, btnElement) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        const originalSvg = btnElement.innerHTML;
        btnElement.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>`;
        setTimeout(() => { btnElement.innerHTML = originalSvg; }, 1500);
    } catch (err) { }
    document.body.removeChild(textArea);
}

function refreshActiveCharts() {
    const activeView = [
        'mainMenuPage', 'analyzerPage', 'loadAnalyzerPage', 'multiStagePage',
        'ductSizerPage', 'pipeSizerPage', 'ctPage', 'roiPage', 'puePage', 'wuePage', 'eqListPage',
        'wiringPage', 'transformerPage', 'waterDemandPage', 'openChannelPage', 'pumpPowerPage', 'affinityLawPage', 'sprinklerPage', 'warehouseSprinklerPage', 'fireWaterPage', 'fireZoneSummaryPage'
    ].find(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });

    if (activeView === 'analyzerPage') updateAll();
    else if (activeView === 'loadAnalyzerPage') updateLoadAnalyzer();
    else if (activeView === 'multiStagePage') {
        syncMsState();
        if (ms_nodes.length > 0) renderMsInputs();
    }
    else if (activeView === 'ductSizerPage') updateDuctSizer();
    else if (activeView === 'pipeSizerPage') {
        if (typeof updatePipeCalc === 'function') updatePipeCalc();
        updatePipeSizer();
    }
    else if (activeView === 'ctPage') updateCoolingTower();
    else if (activeView === 'roiPage') updateROI();
    else if (activeView === 'puePage') {
        if (typeof updatePUE === 'function') updatePUE();
    }
    else if (activeView === 'wuePage') {
        if (typeof updateWUE === 'function') updateWUE();
    }
    else if (activeView === 'wiringPage') calcWiring();
    else if (activeView === 'transformerPage') calcTransformer();
    else if (activeView === 'waterDemandPage') calcWater();
    else if (activeView === 'openChannelPage') { if (typeof calcOpenChannel === 'function') calcOpenChannel(); }
    else if (activeView === 'pumpPowerPage') { if (typeof calcPumpPower === 'function') calcPumpPower(); }
    else if (activeView === 'affinityLawPage') { if (typeof calcAffinityLaw === 'function') calcAffinityLaw(); }
    else if (activeView === 'sprinklerPage') calcFire();
    else if (activeView === 'warehouseSprinklerPage') calcESFR();
    else if (activeView === 'fireWaterPage') calcFireWater();
    else if (activeView === 'fireZoneSummaryPage') { if (typeof calcFireZoneSummary === 'function') calcFireZoneSummary(); }
}

function showInfo(moduleKey) {
    const modal = document.getElementById('infoModal');
    const titleEl = document.getElementById('modalTitle');
    const contentEl = document.getElementById('modalContent');
    if (!modal || !titleEl || !contentEl) return;

    const kb = (window.MagicDB && window.MagicDB.knowledgeBase && window.MagicDB.knowledgeBase[moduleKey]) || {
        title: "Engineering Methodology & Standard Reference",
        standard: "ASHRAE / EIT 2001-64 / IEC / NFPA",
        summary: "Standardized MEP calculation module.",
        formulas: []
    };

    const esc = window.escapeHtml || (s => String(s || ''));
    titleEl.innerText = kb.title;
    contentEl.innerHTML = `
        <div class="space-y-4">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <span>Standard Reference:</span>
                <span>${esc(kb.standard)}</span>
            </div>
            <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">${esc(kb.summary)}</p>
            ${kb.formulas && kb.formulas.length ? `
                <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Governing Equations</div>
                    ${kb.formulas.map(f => `<div class="font-mono text-xs text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700">${esc(f)}</div>`).join('')}
                </div>
            ` : ''}
        </div>
    `;
    modal.classList.remove('hidden');
}

function closeModal() {
    const modal = document.getElementById('infoModal');
    if (modal) modal.classList.add('hidden');
}

function initHoverSounds() {
    // Audio disabled by default for quiet professional workspace; opt-in via localStorage('magic_sound') === 'on'
    if (localStorage.getItem('magic_sound') !== 'on') return;
    const hoverAudio = new Audio('https://raw.githubusercontent.com/kapishdima/soundcn/main/public/sounds/click.mp3');
    hoverAudio.volume = 0.15;
    document.querySelectorAll('#mainMenuPage button.group, .module-card-btn').forEach(btn => {
        if (btn.dataset.soundBound) return;
        btn.dataset.soundBound = 'true';
        btn.addEventListener('mouseenter', () => {
            hoverAudio.currentTime = 0;
            hoverAudio.play().catch(() => {});
        });
    });
}
