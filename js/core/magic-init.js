// ============================================================================
// M.A.G.I.C. Application Bootstrap & Non-Blocking Lifecycle Controller
// File: js/core/magic-init.js
// ============================================================================

window.addEventListener('load', () => {
    try {
        if (window.MagicTheme && typeof window.MagicTheme.init === 'function') window.MagicTheme.init();
        if (window.MagicMode && typeof window.MagicMode.init === 'function') window.MagicMode.init();
        if (typeof updateThemeIcon === 'function') updateThemeIcon();
        if (typeof updateStatusBar === 'function') updateStatusBar();
        if (typeof populateCategories === 'function') populateCategories();
        if (typeof populateWiringTable === 'function') populateWiringTable();
        if (typeof populateWSFUTable === 'function') populateWSFUTable();
        if (typeof populateProvinceDropdowns === 'function') populateProvinceDropdowns();

        // Set SI Defaults explicitly where needed
        if (document.getElementById('flowUnit')) document.getElementById('flowUnit').value = 'LPS';
        if (document.getElementById('duct_unit')) document.getElementById('duct_unit').value = 'LPS';
        if (document.getElementById('pipe_unit')) document.getElementById('pipe_unit').value = 'LPM';

        // Subscribe Landing Page Badges & App Shell to SSOT Store
        if (window.MagicStore && typeof window.updateLandingBadges === 'function') {
            window.MagicStore.subscribe(() => {
                window.updateLandingBadges();
                if (typeof updateTopBarState === 'function') updateTopBarState();
                if (window.MagicQuick && typeof window.MagicQuick.syncAll === 'function') window.MagicQuick.syncAll();
            });
        }

        // Inject Module Toolbars & Hydrate App Shell Sidebar
        if (window.MagicRegistry && typeof window.MagicRegistry.injectModuleToolbars === 'function') {
            window.MagicRegistry.injectModuleToolbars();
        }
        if (window.MagicLayout && typeof window.MagicLayout.init === 'function') {
            window.MagicLayout.init();
        }
        if (window.MagicMode && typeof window.MagicMode.syncUI === 'function') {
            window.MagicMode.syncUI();
        }
        if (window.MagicSettings && typeof window.MagicSettings.renderGlobalHeaderBadges === 'function') {
            window.MagicSettings.renderGlobalHeaderBadges();
        }
        if (localStorage.getItem('magic_sidebar_collapsed') === '1' && window.innerWidth >= 1024) {
            document.body.classList.add('sidebar-collapsed');
        }
        if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        if (typeof updateTopBarState === 'function') updateTopBarState();

        // Restore active session view if available so refresh keeps workspace context
        let savedView = null;
        try { savedView = sessionStorage.getItem('magic_active_view'); } catch { }
        if (savedView && document.getElementById(savedView) && savedView !== 'mainMenuPage') {
            switchView(savedView);
        } else {
            if (typeof updateMobileNavActiveState === 'function') updateMobileNavActiveState('mainMenuPage');
        }

        // Defer non-blocking initial SSOT badge population across idle frames
        const backgroundTasks = [
            () => typeof updateAll === 'function' && updateAll(),
            () => typeof updateLoadAnalyzer === 'function' && updateLoadAnalyzer(),
            () => typeof updateDuctSizer === 'function' && updateDuctSizer(),
            () => typeof updatePipeCalc === 'function' && updatePipeCalc(),
            () => typeof updatePipeSizer === 'function' && updatePipeSizer(),
            () => typeof updateCoolingTower === 'function' && updateCoolingTower(),
            () => typeof updateROI === 'function' && updateROI(),
            () => typeof renderEqTables === 'function' && renderEqTables(),
            () => typeof calcWiring === 'function' && calcWiring(),
            () => typeof calcTransformer === 'function' && calcTransformer(),
            () => typeof calcMotor === 'function' && calcMotor(),
            () => typeof calcSC === 'function' && calcSC(),
            () => typeof calcWater === 'function' && calcWater(),
            () => typeof calcStorm === 'function' && calcStorm(),
            () => typeof calcPond === 'function' && calcPond(),
            () => typeof calcOpenChannel === 'function' && calcOpenChannel(),
            () => typeof calcPumpPower === 'function' && calcPumpPower(),
            () => typeof calcAffinityLaw === 'function' && calcAffinityLaw(),
            () => typeof calcFire === 'function' && calcFire(),
            () => typeof calcFireWater === 'function' && calcFireWater(),
            () => typeof calcFireZoneSummary === 'function' && calcFireZoneSummary(),
            () => typeof calcESFR === 'function' && calcESFR(),
            () => typeof updateFuel === 'function' && updateFuel(),
            () => typeof updatePUE === 'function' && updatePUE(),
            () => typeof updateWUE === 'function' && updateWUE(),
            () => typeof calcStarter === 'function' && calcStarter()
        ];

        const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 15 }), 16));
        const runBatch = () => {
            scheduleIdle((deadline) => {
                while (backgroundTasks.length && (deadline.timeRemaining() > 2)) {
                    const fn = backgroundTasks.shift();
                    try { fn(); } catch { }
                }
                if (backgroundTasks.length) {
                    runBatch();
                } else {
                    if (typeof window.updateLandingBadges === 'function') window.updateLandingBadges();
                    if (window.MagicQuick && typeof window.MagicQuick.syncAll === 'function') window.MagicQuick.syncAll();
                    if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
                    if (typeof refreshActiveCharts === 'function') refreshActiveCharts();
                }
            });
        };
        runBatch();

        if (typeof initHoverSounds === 'function') initHoverSounds();
        if (typeof window.bindAllCanvasesTouchBridge === 'function') {
            window.bindAllCanvasesTouchBridge();
        }

        let resizeTimer = null;
        const handleViewportChange = () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (typeof refreshActiveCharts === 'function') refreshActiveCharts();
            }, 80);
        };
        window.addEventListener('resize', handleViewportChange);
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                if (typeof refreshActiveCharts === 'function') refreshActiveCharts();
            }, 180);
        });
    } catch (err) {
        console.error('M.A.G.I.C. initialization error:', err);
    }
});
