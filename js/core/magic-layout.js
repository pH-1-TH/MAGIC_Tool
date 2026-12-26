// ============================================================================
// M.A.G.I.C. Workspace Layout, Favorites & iPhone-Style SpringBoard Arrange Engine
// Supports:
//   - Unified ★ Favorites list (synced with Sidebar pins & Ctrl+K palette)
//   - Tactile Long-Press (450 ms) -> Pop + 4-phase Off-Center Jiggle Arrange Mode
//   - 1-Motion Lift & Live Pointer Drag (mouse + touch) with FLIP Card Sliding
//   - Keyboard/Touch ◀/▶ card reordering (with FLIP slide)
//   - ▲/▼ Discipline Section reordering in All Disciplines view
//   - Role Starter Packs when Favorites is empty
//   - Persistence in localStorage ('magic_workspace_layout_v1') & .magic.json
// File: js/core/magic-layout.js
// ============================================================================

(function () {
    const STORAGE_KEY = 'magic_workspace_layout_v1';
    const LEGACY_PIN_KEY = 'magic_pinned_tools';
    const DEFAULT_DISCS = ['mechanical', 'electrical', 'plumbing', 'fire'];
    const LONG_PRESS_MS = 450;
    const MOVE_CANCEL_PX = 16;
    const DRAG_START_PX = 6;
    const SWAP_THROTTLE_MS = 90;

    const ROLE_STARTER_PACKS = {
        hvac: {
            label: 'HVAC Pack',
            ids: ['analyzerPage', 'loadAnalyzerPage', 'ductSizerPage', 'pipeSizerPage', 'ctPage', 'puePage', 'wuePage']
        },
        electrical: {
            label: 'Electrical Pack',
            ids: ['eqListPage', 'wiringPage', 'transformerPage', 'motorSizerPage', 'shortCircuitPage', 'starterSimulatorPage']
        },
        plumbing: {
            label: 'Plumbing Pack',
            ids: ['waterDemandPage', 'stormPage', 'pondPage', 'openChannelPage', 'pumpPowerPage', 'affinityLawPage']
        },
        fire: {
            label: 'Fire Protection Pack',
            ids: ['sprinklerPage', 'warehouseSprinklerPage', 'fireWaterPage', 'fireZoneSummaryPage', 'pumpPowerPage']
        }
    };

    let state = null;
    let isArrangeMode = false;
    let pressTimer = null;
    let pressingCard = null;
    let suppressNextClickUntil = 0;
    let dragCandidate = null; // { card, scope, modId, grid, pointerId, startX, startY, rect }
    let activeDrag = null;    // { ...dragCandidate, ghost, lastSwapAt, lastX, lastY, rafId, dropTimer }
    let listenersBound = false;
    let initialized = false;

    function prefersReducedMotion() {
        try {
            return typeof window !== 'undefined'
                && typeof window.matchMedia === 'function'
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch {
            return false;
        }
    }

    function scheduleFrame(fn) {
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            return window.requestAnimationFrame(fn);
        }
        return setTimeout(fn, 16);
    }

    function cancelFrame(id) {
        if (!id) return;
        if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(id);
        } else {
            clearTimeout(id);
        }
    }

    function getDefaultModuleOrder() {
        const out = { mechanical: [], electrical: [], plumbing: [], fire: [] };
        const mods = (window.MagicRegistry && typeof window.MagicRegistry.getAll === 'function')
            ? window.MagicRegistry.getAll()
            : [];
        mods.forEach(m => {
            if (out[m.discipline]) out[m.discipline].push(m.id);
        });
        return out;
    }

    function isValidModId(id) {
        if (!id || typeof id !== 'string') return false;
        if (!window.MagicRegistry || typeof window.MagicRegistry.getById !== 'function') return true;
        return Boolean(window.MagicRegistry.getById(id));
    }

    function uniqueStrings(arr) {
        const seen = new Set();
        const out = [];
        (Array.isArray(arr) ? arr : []).forEach(v => {
            if (typeof v === 'string' && v && !seen.has(v)) {
                seen.add(v);
                out.push(v);
            }
        });
        return out;
    }

    function normalizeState(raw) {
        const defaults = getDefaultModuleOrder();
        const src = raw && typeof raw === 'object' ? raw : {};

        const favorites = uniqueStrings(src.favorites).filter(isValidModId);

        const discOrder = uniqueStrings(src.disciplineOrder).filter(d => DEFAULT_DISCS.includes(d));
        DEFAULT_DISCS.forEach(d => {
            if (!discOrder.includes(d)) discOrder.push(d);
        });

        const moduleOrder = {};
        DEFAULT_DISCS.forEach(d => {
            const defList = defaults[d] || [];
            const savedList = (src.moduleOrder && Array.isArray(src.moduleOrder[d])) ? src.moduleOrder[d] : [];
            const merged = uniqueStrings(savedList).filter(id => defList.length === 0 || defList.includes(id));
            defList.forEach(id => {
                if (!merged.includes(id)) merged.push(id);
            });
            moduleOrder[d] = merged;
        });

        return { favorites, disciplineOrder: discOrder, moduleOrder };
    }

    function loadState() {
        try {
            if (typeof localStorage !== 'undefined') {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved) return normalizeState(JSON.parse(saved));
                // One-time migration from legacy sidebar pins
                const legacyPins = localStorage.getItem(LEGACY_PIN_KEY);
                if (legacyPins) {
                    const parsed = JSON.parse(legacyPins);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        const migrated = normalizeState({ favorites: parsed });
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
                        return migrated;
                    }
                }
            }
        } catch { }
        return normalizeState({});
    }

    function saveState() {
        try {
            if (typeof localStorage !== 'undefined' && state) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                localStorage.setItem(LEGACY_PIN_KEY, JSON.stringify(state.favorites));
            }
        } catch { }
    }

    function ensureState() {
        if (!state) state = loadState();
        else state = normalizeState(state);
        return state;
    }

    function getGridForScope(scope) {
        if (typeof document === 'undefined') return null;
        if (scope === 'favorites') return document.getElementById('landing_fav_grid');
        const sec = document.getElementById(`landing_sec_${scope}`);
        return sec ? sec.querySelector('.grid') : null;
    }

    function animateGridFlip(grid, mutateDomFn) {
        if (!grid || prefersReducedMotion() || typeof grid.querySelectorAll !== 'function') {
            mutateDomFn();
            return;
        }
        const cards = Array.from(grid.querySelectorAll('[data-module-id]'))
            .filter(c => !c.classList.contains('hidden') && !c.classList.contains('magic-drag-placeholder'));

        const firstRects = new Map();
        let hasMeasurable = false;
        cards.forEach(c => {
            if (typeof c.getBoundingClientRect !== 'function') return;
            const r = c.getBoundingClientRect();
            if (r.width > 0 || r.height > 0) {
                hasMeasurable = true;
                firstRects.set(c, r);
            }
        });

        mutateDomFn();

        if (!hasMeasurable) return;

        const moved = [];
        const updatedCards = Array.from(grid.querySelectorAll('[data-module-id]'))
            .filter(c => !c.classList.contains('hidden') && !c.classList.contains('magic-drag-placeholder'));

        updatedCards.forEach(c => {
            const first = firstRects.get(c);
            if (!first) return;
            const last = c.getBoundingClientRect();
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            if (Math.hypot(dx, dy) > 1) {
                c.style.animation = 'none';
                c.style.transition = 'none';
                c.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                moved.push(c);
            }
        });

        if (moved.length === 0) return;

        // Force synchronous reflow so the inverted positions commit before transitioning
        void grid.offsetWidth;

        moved.forEach(c => {
            c.classList.add('magic-flip-moving');
            c.style.transition = '';
            c.style.transform = '';
        });

        setTimeout(() => {
            moved.forEach(c => {
                c.classList.remove('magic-flip-moving');
                c.style.animation = '';
            });
        }, 250);
    }

    function updateArrangeUI() {
        const page = document.getElementById('mainMenuPage');
        const banner = document.getElementById('magicArrangeBanner');
        const btn = document.getElementById('landingArrangeBtn');
        if (page) page.classList.toggle('magic-jiggle-mode', isArrangeMode);
        if (banner) banner.classList.toggle('hidden', !isArrangeMode);
        if (btn) {
            btn.innerHTML = isArrangeMode
                ? `<span>✓ Done</span>`
                : `<span>⠿ Arrange</span>`;
            btn.className = isArrangeMode
                ? 'shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer'
                : 'shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 transition cursor-pointer';
        }
        document.querySelectorAll('#mainMenuPage [data-module-id]').forEach(card => {
            // Pointer-driven ghost drag replaces native HTML5 drag ghost
            card.setAttribute('draggable', 'false');
        });
    }

    function clearPressVisuals() {
        if (pressingCard) {
            pressingCard.classList.remove('magic-card-pressing');
            pressingCard = null;
        }
        const page = document.getElementById('mainMenuPage');
        if (page) page.classList.remove('magic-press-active');
    }

    function clearPressTimer() {
        if (pressTimer) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }
        clearPressVisuals();
    }

    function enterArrangeMode(silent = false) {
        if (isArrangeMode) return;
        isArrangeMode = true;
        updateArrangeUI();
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try { navigator.vibrate(15); } catch { }
        }
        if (!silent && window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
            window.MagicSecurity.showToast('Arrange Mode: drag cards or tap ◀ ▶ to reorder', 'info');
        }
    }

    function cleanupActiveDragImmediate() {
        if (!activeDrag) return;
        if (activeDrag.rafId) cancelFrame(activeDrag.rafId);
        if (activeDrag.dropTimer) clearTimeout(activeDrag.dropTimer);
        if (activeDrag.ghost && activeDrag.ghost.parentNode) {
            activeDrag.ghost.parentNode.removeChild(activeDrag.ghost);
        }
        if (activeDrag.card) {
            activeDrag.card.classList.remove('magic-drag-placeholder');
        }
        activeDrag = null;
        const page = document.getElementById('mainMenuPage');
        if (page) page.classList.remove('magic-press-active');
    }

    function exitArrangeMode() {
        clearPressTimer();
        dragCandidate = null;
        cleanupActiveDragImmediate();
        if (!isArrangeMode) return;
        isArrangeMode = false;
        document.querySelectorAll('#mainMenuPage .magic-dragging, #mainMenuPage .magic-drag-over, #mainMenuPage .magic-jiggle-pop').forEach(el => {
            el.classList.remove('magic-dragging', 'magic-drag-over', 'magic-jiggle-pop');
        });
        updateArrangeUI();
    }

    function toggleArrangeMode() {
        if (isArrangeMode) exitArrangeMode();
        else enterArrangeMode();
    }

    function updateGhostTransform() {
        if (!activeDrag || !activeDrag.ghost) return;
        const dx = activeDrag.lastX - activeDrag.startX;
        const dy = activeDrag.lastY - activeDrag.startY;
        const scale = prefersReducedMotion() ? 1.02 : 1.045;
        const rot = prefersReducedMotion() ? 0 : -0.8;
        activeDrag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotate(${rot}deg)`;
    }

    function maybeAutoScroll(clientY) {
        if (typeof window === 'undefined' || typeof window.scrollBy !== 'function') return;
        const vh = window.innerHeight || 0;
        if (!vh) return;
        const edge = 75;
        if (clientY < edge) {
            window.scrollBy(0, -Math.max(4, Math.round((edge - clientY) * 0.22)));
        } else if (clientY > vh - edge) {
            window.scrollBy(0, Math.max(4, Math.round((clientY - (vh - edge)) * 0.22)));
        }
    }

    function syncScopeArrayFromDom(scope, grid) {
        if (!grid) return;
        const st = ensureState();
        const ids = Array.from(grid.querySelectorAll('[data-module-id]'))
            .map(el => el.dataset.moduleId)
            .filter(Boolean);
        if (scope === 'favorites') {
            st.favorites = uniqueStrings(ids).filter(isValidModId);
        } else if (DEFAULT_DISCS.includes(scope)) {
            st.moduleOrder[scope] = uniqueStrings(ids);
        }
    }

    function tryLiveSwap(clientX, clientY) {
        if (!activeDrag || !activeDrag.grid) return;
        const now = Date.now();
        if (now - activeDrag.lastSwapAt < SWAP_THROTTLE_MS) return;

        const grid = activeDrag.grid;
        const siblings = Array.from(grid.querySelectorAll('[data-module-id]'))
            .filter(el => el !== activeDrag.card && !el.classList.contains('hidden'));

        let target = null;
        for (let i = 0; i < siblings.length; i++) {
            const r = siblings[i].getBoundingClientRect();
            const padX = Math.min(4, r.width * 0.08);
            const padY = Math.min(4, r.height * 0.08);
            if (clientX >= r.left + padX && clientX <= r.right - padX &&
                clientY >= r.top + padY && clientY <= r.bottom - padY) {
                target = siblings[i];
                break;
            }
        }
        if (!target) return;

        // Compare DOM positions to decide whether to insert before or after target
        const allCards = Array.from(grid.querySelectorAll('[data-module-id]'));
        const dragIdx = allCards.indexOf(activeDrag.card);
        const targetIdx = allCards.indexOf(target);
        if (dragIdx < 0 || targetIdx < 0 || dragIdx === targetIdx) return;

        activeDrag.lastSwapAt = now;
        animateGridFlip(grid, () => {
            if (dragIdx < targetIdx) {
                target.insertAdjacentElement('afterend', activeDrag.card);
            } else {
                target.insertAdjacentElement('beforebegin', activeDrag.card);
            }
            syncScopeArrayFromDom(activeDrag.scope, grid);
        });
    }

    function startPointerDrag(e) {
        if (!dragCandidate || activeDrag) return;
        const { card, scope, modId, grid, pointerId, startX, startY } = dragCandidate;
        if (!card || !grid) {
            dragCandidate = null;
            return;
        }
        const rect = card.getBoundingClientRect();
        const ghost = card.cloneNode(true);
        // Strip duplicate IDs on lifted ghost
        if (ghost.removeAttribute) ghost.removeAttribute('id');
        ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        ghost.classList.remove('magic-card-pressing', 'magic-jiggle-pop', 'magic-flip-moving', 'magic-drag-placeholder');
        ghost.classList.add('magic-drag-ghost');
        ghost.style.left = `${rect.left}px`;
        ghost.style.top = `${rect.top}px`;
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        ghost.style.transform = `translate3d(0px, 0px, 0) scale(${prefersReducedMotion() ? 1.02 : 1.045}) rotate(${prefersReducedMotion() ? 0 : -0.8}deg)`;
        document.body.appendChild(ghost);

        card.classList.remove('magic-card-pressing', 'magic-jiggle-pop');
        card.classList.add('magic-drag-placeholder');

        const page = document.getElementById('mainMenuPage');
        if (page) page.classList.add('magic-press-active');

        activeDrag = {
            card, scope, modId, grid, pointerId, startX, startY, rect,
            ghost,
            lastSwapAt: 0,
            lastX: e.clientX || startX,
            lastY: e.clientY || startY,
            rafId: null,
            dropTimer: null
        };
        dragCandidate = null;
        suppressNextClickUntil = Date.now() + 650;
        updateGhostTransform();
    }

    function onGlobalPointerMove(e) {
        // 1. Pre-jiggle long-press move cancel check
        if (pressTimer && dragCandidate && !activeDrag) {
            const dx = (e.clientX || 0) - dragCandidate.startX;
            const dy = (e.clientY || 0) - dragCandidate.startY;
            if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) {
                clearPressTimer();
                dragCandidate = null;
                return;
            }
        }

        // 2. Active drag update
        if (activeDrag) {
            if (activeDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== activeDrag.pointerId) {
                return;
            }
            if (e.cancelable) e.preventDefault();
            activeDrag.lastX = e.clientX || 0;
            activeDrag.lastY = e.clientY || 0;
            if (!activeDrag.rafId) {
                activeDrag.rafId = scheduleFrame(() => {
                    if (!activeDrag) return;
                    activeDrag.rafId = null;
                    updateGhostTransform();
                    maybeAutoScroll(activeDrag.lastY);
                    tryLiveSwap(activeDrag.lastX, activeDrag.lastY);
                });
            }
            return;
        }

        // 3. Armed inside Arrange Mode (or right after long-press fired for 1-motion lift)
        if (isArrangeMode && dragCandidate) {
            if (dragCandidate.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== dragCandidate.pointerId) {
                return;
            }
            const dx = (e.clientX || 0) - dragCandidate.startX;
            const dy = (e.clientY || 0) - dragCandidate.startY;
            if (Math.hypot(dx, dy) >= DRAG_START_PX) {
                if (e.cancelable) e.preventDefault();
                startPointerDrag(e);
            }
        }
    }

    function finishPointerDrag() {
        clearPressTimer();
        dragCandidate = null;
        if (!activeDrag) return;

        const drag = activeDrag;
        if (drag.rafId) {
            cancelFrame(drag.rafId);
            drag.rafId = null;
        }
        suppressNextClickUntil = Date.now() + 650;

        // Smooth drop ghost directly into the placeholder's final slot
        const targetRect = drag.card.getBoundingClientRect();
        const dropDx = targetRect.left - drag.rect.left;
        const dropDy = targetRect.top - drag.rect.top;
        drag.ghost.classList.add('is-dropping');
        drag.ghost.style.transform = `translate3d(${dropDx}px, ${dropDy}px, 0) scale(1) rotate(0deg)`;
        drag.ghost.style.opacity = '1';
        drag.ghost.style.boxShadow = '0 4px 14px rgba(15, 23, 42, 0.14)';

        const finalize = () => {
            if (drag.ghost && drag.ghost.parentNode) {
                drag.ghost.parentNode.removeChild(drag.ghost);
            }
            drag.card.classList.remove('magic-drag-placeholder');
            if (activeDrag === drag) activeDrag = null;
            const page = document.getElementById('mainMenuPage');
            if (page) page.classList.remove('magic-press-active');
            saveState();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
            if (window.MagicRegistry && typeof window.MagicRegistry.filterLanding === 'function') {
                window.MagicRegistry.filterLanding(undefined, undefined);
            }
        };

        if (prefersReducedMotion()) {
            finalize();
        } else {
            drag.dropTimer = setTimeout(finalize, 210);
        }
    }

    function hydrateCardControls(card, scope) {
        const modId = card.dataset.moduleId;
        if (!modId) return;
        card.dataset.layoutScope = scope;
        card.setAttribute('draggable', 'false');

        // Ensure Star Favorite Button exists
        let favBtn = card.querySelector('.magic-card-fav-btn');
        if (!favBtn) {
            favBtn = document.createElement('span');
            favBtn.className = 'magic-card-fav-btn';
            favBtn.setAttribute('role', 'button');
            favBtn.setAttribute('tabindex', '0');
            favBtn.setAttribute('aria-label', 'Toggle Favorite');
            favBtn.setAttribute('title', 'Add / remove favorite');
            favBtn.innerHTML = '★';
            favBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                api.toggleFavorite(modId, e);
            });
            favBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    api.toggleFavorite(modId, e);
                }
            });
            card.appendChild(favBtn);
        }

        // Ensure Jiggle Arrange Bar (⋮⋮ ◀ ▶) exists (uses role="button" spans since outer cards are <button>)
        let bar = card.querySelector('.magic-card-arrange-bar');
        if (!bar) {
            bar = document.createElement('span');
            bar.className = 'magic-card-arrange-bar';
            bar.innerHTML = `
                <span class="magic-grip" title="Drag to reorder">⋮⋮</span>
                <span role="button" tabindex="0" data-dir="-1" title="Move left / up" aria-label="Move module earlier">◀</span>
                <span role="button" tabindex="0" data-dir="1" title="Move right / down" aria-label="Move module later">▶</span>
            `;
            const triggerDir = (e) => {
                const btn = e.target.closest('[data-dir]');
                if (!btn) return;
                e.preventDefault();
                e.stopPropagation();
                const delta = parseInt(btn.getAttribute('data-dir'), 10);
                api.moveModule(bar.dataset.scope || scope, modId, delta);
            };
            bar.addEventListener('click', triggerDir);
            bar.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') triggerDir(e);
            });
            card.appendChild(bar);
        }
        bar.dataset.scope = scope;

        const isFav = ensureState().favorites.includes(modId);
        favBtn.classList.toggle('is-fav', isFav);
        favBtn.setAttribute('title', isFav ? 'Remove from Favorites' : 'Add to Favorites');
    }

    function hydrateSectionHeaders() {
        DEFAULT_DISCS.forEach(disc => {
            const sec = document.getElementById(`landing_sec_${disc}`);
            if (!sec) return;
            const header = sec.querySelector(':scope > div:first-child');
            if (!header || header.querySelector('.magic-sec-move-controls')) return;
            const ctrl = document.createElement('div');
            ctrl.className = 'magic-sec-move-controls';
            ctrl.innerHTML = `
                <button type="button" onclick="window.MagicLayout.moveDiscipline('${disc}', -1)"
                    title="Move ${disc} section up"
                    class="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white border border-slate-300 dark:border-slate-600 cursor-pointer">▲ Up</button>
                <button type="button" onclick="window.MagicLayout.moveDiscipline('${disc}', 1)"
                    title="Move ${disc} section down"
                    class="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white border border-slate-300 dark:border-slate-600 cursor-pointer">▼ Down</button>
            `;
            header.appendChild(ctrl);
        });
    }

    function bindLongPressAndKeys() {
        if (listenersBound || typeof document === 'undefined') return;
        const page = document.getElementById('mainMenuPage');
        if (!page) return;
        listenersBound = true;

        // Capture-phase click guard: prevents card open right after long-press/drag or while jiggling
        page.addEventListener('click', (e) => {
            if (e.target.closest('.magic-card-fav-btn, .magic-card-arrange-bar, .std-hover-wrap, .magic-sec-move-controls, #magicArrangeBanner, #landingArrangeBtn')) {
                return;
            }
            const card = e.target.closest('[data-module-id]');
            if (!card) return;
            if (isArrangeMode || Date.now() < suppressNextClickUntil) {
                e.preventDefault();
                e.stopImmediatePropagation();
            }
        }, true);

        page.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            if (e.target.closest('.magic-card-fav-btn, [data-dir], .std-hover-wrap, .magic-sec-move-controls')) return;
            const card = e.target.closest('[data-module-id]');
            if (!card) return;

            const scope = card.dataset.layoutScope || (card.closest('#landing_sec_favorites') ? 'favorites' : null);
            const grid = card.parentElement;
            if (!scope || !grid) return;

            const startX = e.clientX || 0;
            const startY = e.clientY || 0;

            dragCandidate = {
                card,
                scope,
                modId: card.dataset.moduleId,
                grid,
                pointerId: e.pointerId,
                startX,
                startY
            };

            if (isArrangeMode) {
                // Already jiggling: dragging moves the card immediately without waiting
                return;
            }

            // Outside Arrange Mode: tactile press-hold -> pop -> jiggle (and arm 1-motion lift-and-drag)
            clearPressTimer();
            pressingCard = card;
            card.classList.add('magic-card-pressing');
            page.classList.add('magic-press-active');

            pressTimer = setTimeout(() => {
                pressTimer = null;
                clearPressVisuals();
                suppressNextClickUntil = Date.now() + 650;
                if (!prefersReducedMotion()) {
                    card.classList.add('magic-jiggle-pop');
                    setTimeout(() => card.classList.remove('magic-jiggle-pop'), 260);
                }
                enterArrangeMode();
                // Re-keep page press-active while finger/mouse stays down for 1-motion drag
                page.classList.add('magic-press-active');
            }, LONG_PRESS_MS);
        });

        page.addEventListener('contextmenu', (e) => {
            if (e.target.closest('[data-module-id]') && (isArrangeMode || pressTimer || activeDrag)) {
                e.preventDefault();
            }
        });

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
            window.addEventListener('pointerup', finishPointerDrag);
            window.addEventListener('pointercancel', finishPointerDrag);
            window.addEventListener('blur', finishPointerDrag);
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isArrangeMode) {
                exitArrangeMode();
            }
        });
    }

    function renderFavoritesGrid() {
        const st = ensureState();
        const countEl = document.getElementById('landing_fav_count');
        if (countEl) countEl.innerText = String(st.favorites.length);

        const favGrid = document.getElementById('landing_fav_grid');
        const emptyBox = document.getElementById('landing_fav_empty');
        if (!favGrid) return;

        if (st.favorites.length === 0) {
            favGrid.innerHTML = '';
            favGrid.classList.add('hidden');
            if (emptyBox) emptyBox.classList.remove('hidden');
            return;
        }

        if (emptyBox) emptyBox.classList.add('hidden');
        favGrid.classList.remove('hidden');
        favGrid.innerHTML = '';

        st.favorites.forEach(modId => {
            const origCard = document.querySelector(`#mainMenuPage section:not(#landing_sec_favorites) [data-module-id="${modId}"]`);
            if (!origCard) return;
            const clone = origCard.cloneNode(true);
            // Prevent duplicate badge DOM IDs
            const badgeEl = clone.querySelector(`#landing_badge_${modId}`);
            if (badgeEl) {
                badgeEl.removeAttribute('id');
                badgeEl.setAttribute('data-fav-badge-for', modId);
                const liveBadge = document.getElementById(`landing_badge_${modId}`);
                if (liveBadge) badgeEl.innerText = liveBadge.innerText;
            }
            // Strip stale injected controls so event listeners bind cleanly
            const oldFav = clone.querySelector('.magic-card-fav-btn');
            if (oldFav) oldFav.remove();
            const oldBar = clone.querySelector('.magic-card-arrange-bar');
            if (oldBar) oldBar.remove();
            clone.classList.remove('hidden', 'magic-card-pressing', 'magic-jiggle-pop', 'magic-drag-placeholder', 'magic-flip-moving');
            favGrid.appendChild(clone);
            hydrateCardControls(clone, 'favorites');
        });
    }

    function applyOrderToDOM() {
        const st = ensureState();
        const page = document.getElementById('mainMenuPage');
        if (!page) return;

        // 1. Reorder Discipline Sections inside #mainMenuPage
        st.disciplineOrder.forEach(disc => {
            const sec = document.getElementById(`landing_sec_${disc}`);
            if (sec && sec.parentElement === page) {
                page.appendChild(sec);
            }
        });

        // 2. Reorder cards within each discipline grid & hydrate controls
        DEFAULT_DISCS.forEach(disc => {
            const sec = document.getElementById(`landing_sec_${disc}`);
            if (!sec) return;
            const grid = sec.querySelector('.grid');
            if (!grid) return;
            const order = st.moduleOrder[disc] || [];
            order.forEach(modId => {
                const card = grid.querySelector(`[data-module-id="${modId}"]`);
                if (card) {
                    grid.appendChild(card);
                    hydrateCardControls(card, disc);
                }
            });
            // Hydrate any remaining cards not listed in order
            grid.querySelectorAll('[data-module-id]').forEach(card => hydrateCardControls(card, disc));
        });

        // 3. Rebuild Favorites grid (using cloned cards without duplicate IDs)
        renderFavoritesGrid();
        updateArrangeUI();
        if (window.MagicRegistry && typeof window.MagicRegistry.filterLanding === 'function') {
            window.MagicRegistry.filterLanding(undefined, undefined);
        }
    }

    const api = {
        ROLE_STARTER_PACKS,

        init() {
            if (initialized && listenersBound) {
                applyOrderToDOM();
                return;
            }
            initialized = true;
            ensureState();
            hydrateSectionHeaders();
            applyOrderToDOM();
            bindLongPressAndKeys();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        },

        isArrangeActive() {
            return isArrangeMode;
        },

        enterArrangeMode,
        exitArrangeMode,
        toggleArrangeMode,

        getFavorites() {
            return ensureState().favorites.slice();
        },

        isFavorite(modId) {
            return ensureState().favorites.includes(modId);
        },

        getOrderedDisciplines() {
            return ensureState().disciplineOrder.slice();
        },

        getOrderedModulesForDiscipline(disc) {
            const mods = (window.MagicRegistry && typeof window.MagicRegistry.getAll === 'function')
                ? window.MagicRegistry.getAll().filter(m => m.discipline === disc)
                : [];
            const order = ensureState().moduleOrder[disc] || [];
            return mods.slice().sort((a, b) => {
                const ia = order.indexOf(a.id);
                const ib = order.indexOf(b.id);
                if (ia === -1 && ib === -1) return 0;
                if (ia === -1) return 1;
                if (ib === -1) return -1;
                return ia - ib;
            });
        },

        toggleFavorite(modId, evt) {
            if (evt) {
                evt.preventDefault && evt.preventDefault();
                evt.stopPropagation && evt.stopPropagation();
            }
            if (!isValidModId(modId)) return;
            const st = ensureState();
            const idx = st.favorites.indexOf(modId);
            if (idx >= 0) st.favorites.splice(idx, 1);
            else st.favorites.push(modId);
            saveState();
            applyOrderToDOM();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        },

        moveModule(scope, modId, delta) {
            const st = ensureState();
            const arr = scope === 'favorites' ? st.favorites : st.moduleOrder[scope];
            if (!Array.isArray(arr)) return;
            const idx = arr.indexOf(modId);
            const target = idx + delta;
            if (idx < 0 || target < 0 || target >= arr.length) return;
            const tmp = arr[idx];
            arr[idx] = arr[target];
            arr[target] = tmp;
            saveState();

            const grid = getGridForScope(scope);
            if (grid) {
                animateGridFlip(grid, () => {
                    const movingEl = grid.querySelector(`[data-module-id="${modId}"]`);
                    const otherId = arr[idx]; // swapped item now at old idx
                    const otherEl = grid.querySelector(`[data-module-id="${otherId}"]`);
                    if (movingEl && otherEl) {
                        if (delta < 0) otherEl.insertAdjacentElement('beforebegin', movingEl);
                        else otherEl.insertAdjacentElement('afterend', movingEl);
                    }
                });
                if (scope === 'favorites') {
                    // Sync favorite badges & filter without tearing down the FLIP transition
                    updateArrangeUI();
                    if (window.MagicRegistry && typeof window.MagicRegistry.filterLanding === 'function') {
                        window.MagicRegistry.filterLanding(undefined, undefined);
                    }
                }
            } else {
                applyOrderToDOM();
            }
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        },

        reorderModule(scope, fromId, toId) {
            if (!fromId || !toId || fromId === toId) return;
            const st = ensureState();
            const arr = scope === 'favorites' ? st.favorites : st.moduleOrder[scope];
            if (!Array.isArray(arr)) return;
            const fromIdx = arr.indexOf(fromId);
            const toIdx = arr.indexOf(toId);
            if (fromIdx < 0 || toIdx < 0) return;
            const [item] = arr.splice(fromIdx, 1);
            arr.splice(toIdx, 0, item);
            saveState();

            const grid = getGridForScope(scope);
            if (grid) {
                animateGridFlip(grid, () => {
                    arr.forEach(id => {
                        const card = grid.querySelector(`[data-module-id="${id}"]`);
                        if (card) grid.appendChild(card);
                    });
                });
                updateArrangeUI();
                if (window.MagicRegistry && typeof window.MagicRegistry.filterLanding === 'function') {
                    window.MagicRegistry.filterLanding(undefined, undefined);
                }
            } else {
                applyOrderToDOM();
            }
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        },

        moveDiscipline(disc, delta) {
            const st = ensureState();
            const idx = st.disciplineOrder.indexOf(disc);
            const target = idx + delta;
            if (idx < 0 || target < 0 || target >= st.disciplineOrder.length) return;
            const tmp = st.disciplineOrder[idx];
            st.disciplineOrder[idx] = st.disciplineOrder[target];
            st.disciplineOrder[target] = tmp;
            saveState();
            applyOrderToDOM();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        },

        applyStarterPack(packKey) {
            const pack = ROLE_STARTER_PACKS[packKey];
            if (!pack) return;
            const st = ensureState();
            st.favorites = uniqueStrings(pack.ids).filter(isValidModId);
            saveState();
            applyOrderToDOM();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
            if (window.MagicRegistry && typeof window.MagicRegistry.filterLanding === 'function') {
                window.MagicRegistry.filterLanding('favorites');
            }
            if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast(`Loaded ${pack.label} into ★ Favorites`, 'success');
            }
        },

        resetDefaultLayout(includeFavorites = false) {
            const st = ensureState();
            const defaults = getDefaultModuleOrder();
            st.disciplineOrder = DEFAULT_DISCS.slice();
            st.moduleOrder = defaults;
            if (includeFavorites) st.favorites = [];
            saveState();
            applyOrderToDOM();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
            if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast('Restored default module arrangement', 'info');
            }
        },

        syncFavoriteBadges() {
            if (typeof document === 'undefined') return;
            document.querySelectorAll('[data-fav-badge-for]').forEach(el => {
                const modId = el.getAttribute('data-fav-badge-for');
                const live = document.getElementById(`landing_badge_${modId}`);
                if (live && el.innerText !== live.innerText) {
                    el.innerText = live.innerText;
                }
            });
        },

        exportLayout() {
            const st = ensureState();
            return JSON.parse(JSON.stringify(st));
        },

        importLayout(raw) {
            state = normalizeState(raw);
            saveState();
            applyOrderToDOM();
            if (typeof renderAppShellSidebar === 'function') renderAppShellSidebar();
        }
    };

    window.MagicLayout = api;

    // Fallback init on DOMContentLoaded so Arrange Mode works immediately even if external CDNs delay window.load
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('DOMContentLoaded', () => {
            if (!initialized && window.MagicRegistry) {
                api.init();
            }
        });
    }
})();
