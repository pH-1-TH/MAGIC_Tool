// ============================================================================
// M.A.G.I.C. Multi-Theme & WCAG 2.1 AA Custom Theme Engine
// File: js/core/magic-theme.js
// Supports: Dark/Light mode + 3 built-in palettes (original, pastel, earth)
//           + 1 user Customisation palette with independent Light/Dark sets
// ============================================================================

(function () {
    const MODE_KEY = 'theme';
    const PALETTE_KEY = 'magic_theme_palette';
    const CUSTOM_KEY = 'magic_custom_theme_v1';
    const VALID_PALETTES = new Set(['original', 'pastel', 'earth', 'custom']);
    const HEX_RE = /^#[0-9a-fA-F]{6}$/;

    const BUILTIN_PALETTES = {
        original: {
            label: 'Original',
            subtitle: 'Slate / Engineering Blue',
            light: { bg: '#f8fafc', surface: '#ffffff', text: '#0f172a', accent: '#2563eb', border: '#cbd5e1' },
            dark: { bg: '#020617', surface: '#1e293b', text: '#f1f5f9', accent: '#2563eb', border: '#334155' }
        },
        pastel: {
            label: 'Pastel',
            subtitle: 'Soft Lavender / Mint',
            light: { bg: '#f3f1fa', surface: '#fcfbff', text: '#1f1a38', accent: '#5b56b8', border: '#d1c8eb' },
            dark: { bg: '#161422', surface: '#211e33', text: '#f3f0ff', accent: '#6b64cf', border: '#3f3961' }
        },
        earth: {
            label: 'Earth Tone',
            subtitle: 'Warm Sand / Less Eye Strain',
            light: { bg: '#f2ece1', surface: '#faf6ee', text: '#29221b', accent: '#8f4a28', border: '#cfc2ad' },
            dark: { bg: '#161310', surface: '#211c17', text: '#f0e9dd', accent: '#a35b32', border: '#443b30' }
        }
    };

    const DEFAULT_CUSTOM = {
        autoWcagAA: true,
        light: { bg: '#f4f7f5', surface: '#ffffff', text: '#162620', accent: '#1e6f5c', border: '#c9dad3' },
        dark: { bg: '#101a17', surface: '#182622', text: '#ebf5f1', accent: '#227d67', border: '#2d443d' }
    };

    const CUSTOM_VAR_NAMES = [
        '--magic-bg', '--magic-surface', '--magic-surface-alt', '--magic-surface-hover',
        '--magic-border', '--magic-border-subtle', '--magic-text', '--magic-text-secondary',
        '--magic-text-muted', '--magic-accent', '--magic-accent-hover', '--magic-accent-on',
        '--magic-accent-soft', '--magic-accent-text', '--magic-canvas-bg', '--magic-canvas-grid',
        '--magic-canvas-text'
    ];

    function isValidHex(val) {
        return typeof val === 'string' && HEX_RE.test(val.trim());
    }

    function sanitizeHex(val, fallback) {
        if (isValidHex(val)) return val.trim().toLowerCase();
        return isValidHex(fallback) ? fallback.trim().toLowerCase() : '#000000';
    }

    function hexToRgb(hex) {
        const clean = sanitizeHex(hex, '#000000').slice(1);
        return {
            r: parseInt(clean.slice(0, 2), 16),
            g: parseInt(clean.slice(2, 4), 16),
            b: parseInt(clean.slice(4, 6), 16)
        };
    }

    function clampByte(n) {
        return Math.max(0, Math.min(255, Math.round(n)));
    }

    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(v => clampByte(v).toString(16).padStart(2, '0')).join('');
    }

    function mixHex(hexA, hexB, weightB) {
        const w = Math.max(0, Math.min(1, Number(weightB) || 0));
        const a = hexToRgb(hexA);
        const b = hexToRgb(hexB);
        return rgbToHex(
            a.r * (1 - w) + b.r * w,
            a.g * (1 - w) + b.g * w,
            a.b * (1 - w) + b.b * w
        );
    }

    function hexToRgba(hex, alpha) {
        const { r, g, b } = hexToRgb(hex);
        const a = Math.max(0, Math.min(1, Number(alpha) || 0));
        return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
    }

    function linearizeChannel(c255) {
        const c = c255 / 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    function relativeLuminance(hex) {
        const { r, g, b } = hexToRgb(hex);
        return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
    }

    function contrastRatio(hexA, hexB) {
        const l1 = relativeLuminance(hexA);
        const l2 = relativeLuminance(hexB);
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        return (lighter + 0.05) / (darker + 0.05);
    }

    function bestOnColor(bgHex) {
        const lightOn = '#ffffff';
        const darkOn = '#0f172a';
        return contrastRatio(lightOn, bgHex) >= contrastRatio(darkOn, bgHex) ? lightOn : darkOn;
    }

    function enforceWcagAA(fgHex, bgHex, minRatio = 4.5) {
        const safeFg = sanitizeHex(fgHex, '#0f172a');
        const safeBg = sanitizeHex(bgHex, '#ffffff');
        if (contrastRatio(safeFg, safeBg) >= minRatio) return safeFg;

        const whiteTarget = '#ffffff';
        const darkTarget = '#09090b';
        const cWhite = contrastRatio(whiteTarget, safeBg);
        const cDark = contrastRatio(darkTarget, safeBg);
        const target = cWhite >= cDark ? whiteTarget : darkTarget;

        if (contrastRatio(target, safeBg) < minRatio) return target;

        let lo = 0;
        let hi = 1;
        let best = target;
        for (let i = 0; i < 18; i++) {
            const mid = (lo + hi) / 2;
            const candidate = mixHex(safeFg, target, mid);
            if (contrastRatio(candidate, safeBg) >= minRatio) {
                best = candidate;
                hi = mid;
            } else {
                lo = mid;
            }
        }
        return best;
    }

    function cloneDefaultCustom() {
        return JSON.parse(JSON.stringify(DEFAULT_CUSTOM));
    }

    function sanitizeColorSet(rawSet, fallbackSet) {
        const src = (rawSet && typeof rawSet === 'object') ? rawSet : {};
        return {
            bg: sanitizeHex(src.bg, fallbackSet.bg),
            surface: sanitizeHex(src.surface, fallbackSet.surface),
            text: sanitizeHex(src.text, fallbackSet.text),
            accent: sanitizeHex(src.accent, fallbackSet.accent),
            border: sanitizeHex(src.border, fallbackSet.border)
        };
    }

    function deriveCustomTokens(rawColors, mode = 'dark', autoWcagAA = true) {
        const isDark = mode === 'dark';
        const fallback = isDark ? DEFAULT_CUSTOM.dark : DEFAULT_CUSTOM.light;
        const base = sanitizeColorSet(rawColors, fallback);

        const rawTextSurface = contrastRatio(base.text, base.surface);
        const rawTextBg = contrastRatio(base.text, base.bg);
        const rawTextRatio = Math.min(rawTextSurface, rawTextBg);
        const rawAccentOn = bestOnColor(base.accent);
        const rawAccentRatio = contrastRatio(rawAccentOn, base.accent);

        let text = base.text;
        let accent = base.accent;
        let textAdjusted = false;
        let accentAdjusted = false;

        if (autoWcagAA) {
            if (contrastRatio(text, base.surface) < 4.5) {
                text = enforceWcagAA(text, base.surface, 4.5);
                textAdjusted = true;
            }
            if (contrastRatio(text, base.bg) < 4.5) {
                const textForBg = enforceWcagAA(base.text, base.bg, 4.5);
                if (contrastRatio(textForBg, base.surface) >= 4.5) {
                    text = textForBg;
                } else {
                    const bgLum = relativeLuminance(base.bg);
                    const surfLum = relativeLuminance(base.surface);
                    const highContrastEnd = (bgLum + surfLum) / 2 > 0.35 ? '#09090b' : '#ffffff';
                    text = enforceWcagAA(text, highContrastEnd === '#ffffff' ? '#09090b' : '#ffffff', 4.5);
                    if (contrastRatio(text, base.surface) < 4.5 || contrastRatio(text, base.bg) < 4.5) {
                        text = bestOnColor(base.surface);
                    }
                }
                textAdjusted = true;
            }

            const candidateOn = bestOnColor(accent);
            if (contrastRatio(candidateOn, accent) < 4.5) {
                accent = enforceWcagAA(accent, candidateOn, 4.5);
                accentAdjusted = true;
            }
        }

        const accentOn = bestOnColor(accent);
        const accentText = autoWcagAA ? enforceWcagAA(accent, base.surface, 4.5) : accent;

        let surfaceAlt = mixHex(base.surface, base.bg, 0.58);
        if (surfaceAlt === base.surface) {
            surfaceAlt = mixHex(base.surface, isDark ? '#ffffff' : '#000000', 0.06);
        }
        const surfaceHover = mixHex(surfaceAlt, text, isDark ? 0.1 : 0.06);
        const borderSubtle = mixHex(base.border, base.surface, 0.48);

        let textSecondary = mixHex(text, base.surface, 0.18);
        let textMuted = mixHex(text, base.surface, 0.36);
        if (autoWcagAA) {
            textSecondary = enforceWcagAA(textSecondary, base.surface, 4.5);
            textMuted = enforceWcagAA(textMuted, base.surface, 4.5);
        }

        const accentHover = mixHex(accent, isDark ? '#ffffff' : '#000000', 0.14);
        const accentSoft = hexToRgba(accent, isDark ? 0.2 : 0.13);
        const canvasBg = mixHex(base.surface, base.bg, 0.35);
        const canvasGrid = hexToRgba(text, isDark ? 0.13 : 0.11);
        const canvasText = textSecondary;

        const effTextRatio = Math.min(contrastRatio(text, base.surface), contrastRatio(text, base.bg));
        const effAccentRatio = contrastRatio(accentOn, accent);

        return {
            bg: base.bg,
            surface: base.surface,
            surfaceAlt,
            surfaceHover,
            border: base.border,
            borderSubtle,
            text,
            textSecondary,
            textMuted,
            accent,
            accentHover,
            accentOn,
            accentSoft,
            accentText,
            canvasBg,
            canvasGrid,
            canvasText,
            metrics: {
                rawTextRatio,
                effTextRatio,
                rawAccentRatio,
                effAccentRatio,
                textAdjusted,
                accentAdjusted
            }
        };
    }

    function loadState() {
        let mode = 'dark';
        let palette = 'original';
        let custom = cloneDefaultCustom();

        try {
            if (typeof localStorage !== 'undefined') {
                if (localStorage.getItem(MODE_KEY) === 'light') mode = 'light';
                const p = localStorage.getItem(PALETTE_KEY);
                if (VALID_PALETTES.has(p)) palette = p;
                const rawCustom = localStorage.getItem(CUSTOM_KEY);
                if (rawCustom) {
                    const parsed = JSON.parse(rawCustom);
                    if (parsed && typeof parsed === 'object') {
                        custom.autoWcagAA = parsed.autoWcagAA !== false;
                        custom.light = sanitizeColorSet(parsed.light, DEFAULT_CUSTOM.light);
                        custom.dark = sanitizeColorSet(parsed.dark, DEFAULT_CUSTOM.dark);
                    }
                }
            }
        } catch (e) { }

        return { mode, palette, custom };
    }

    let state = loadState();

    function saveState() {
        try {
            if (typeof localStorage === 'undefined') return;
            localStorage.setItem(MODE_KEY, state.mode);
            localStorage.setItem(PALETTE_KEY, state.palette);
            localStorage.setItem(CUSTOM_KEY, JSON.stringify(state.custom));
        } catch (e) { }
    }

    function clearInlineVars(rootStyle) {
        if (!rootStyle || typeof rootStyle.removeProperty !== 'function') return;
        CUSTOM_VAR_NAMES.forEach(v => rootStyle.removeProperty(v));
    }

    function applyInlineVars(rootStyle, tokens) {
        if (!rootStyle || typeof rootStyle.setProperty !== 'function') return;
        rootStyle.setProperty('--magic-bg', tokens.bg);
        rootStyle.setProperty('--magic-surface', tokens.surface);
        rootStyle.setProperty('--magic-surface-alt', tokens.surfaceAlt);
        rootStyle.setProperty('--magic-surface-hover', tokens.surfaceHover);
        rootStyle.setProperty('--magic-border', tokens.border);
        rootStyle.setProperty('--magic-border-subtle', tokens.borderSubtle);
        rootStyle.setProperty('--magic-text', tokens.text);
        rootStyle.setProperty('--magic-text-secondary', tokens.textSecondary);
        rootStyle.setProperty('--magic-text-muted', tokens.textMuted);
        rootStyle.setProperty('--magic-accent', tokens.accent);
        rootStyle.setProperty('--magic-accent-hover', tokens.accentHover);
        rootStyle.setProperty('--magic-accent-on', tokens.accentOn);
        rootStyle.setProperty('--magic-accent-soft', tokens.accentSoft);
        rootStyle.setProperty('--magic-accent-text', tokens.accentText);
        rootStyle.setProperty('--magic-canvas-bg', tokens.canvasBg);
        rootStyle.setProperty('--magic-canvas-grid', tokens.canvasGrid);
        rootStyle.setProperty('--magic-canvas-text', tokens.canvasText);
    }

    function getActiveTokens() {
        if (state.palette === 'custom') {
            return deriveCustomTokens(state.custom[state.mode], state.mode, state.custom.autoWcagAA);
        }
        const preset = BUILTIN_PALETTES[state.palette] || BUILTIN_PALETTES.original;
        return deriveCustomTokens(preset[state.mode], state.mode, true);
    }

    function formatRatioBadge(ratio) {
        const val = Number(ratio || 1);
        const tier = val >= 7 ? 'AAA' : (val >= 4.5 ? 'AA' : 'LOW');
        return { text: `${val.toFixed(1)}:1 ${tier}`, ok: val >= 4.5, tier };
    }

    function syncThemeButtonsAndSwatches() {
        if (typeof document === 'undefined') return;
        const isDark = state.mode === 'dark';

        const lightEl = document.getElementById('themeIconLight');
        const darkEl = document.getElementById('themeIconDark');
        if (lightEl) lightEl.style.display = isDark ? 'block' : 'none';
        if (darkEl) darkEl.style.display = isDark ? 'none' : 'block';

        const tokens = getActiveTokens();
        const dotEl = document.getElementById('themePaletteDot');
        if (dotEl) dotEl.style.backgroundColor = tokens.accent;

        // Mode segmented buttons (popover & Global Settings)
        ['theme_mode_dark', 'gsp_theme_mode_dark'].forEach(id => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.className = `flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${isDark ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60'}`;
        });
        ['theme_mode_light', 'gsp_theme_mode_light'].forEach(id => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.className = `flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${!isDark ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60'}`;
        });

        // Palette swatch active rings
        document.querySelectorAll('[data-theme-swatch]').forEach(btn => {
            const p = btn.getAttribute('data-theme-swatch');
            const active = p === state.palette;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            btn.classList.toggle('ring-2', active);
            btn.classList.toggle('ring-blue-500', active);
            btn.classList.toggle('border-blue-500', active);
            btn.classList.toggle('opacity-100', active);
        });

        // Custom sections visibility & values
        const popCustomWrap = document.getElementById('themePopoverCustomWrap');
        if (popCustomWrap) popCustomWrap.classList.toggle('hidden', state.palette !== 'custom');

        const gspCustomWrap = document.getElementById('gsp_theme_custom_wrap');
        if (gspCustomWrap) gspCustomWrap.classList.toggle('hidden', state.palette !== 'custom');

        const modeLabel = isDark ? 'Editing Dark Mode Custom Colors' : 'Editing Light Mode Custom Colors';
        ['theme_custom_mode_label', 'gsp_theme_custom_mode_label'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerText = modeLabel;
        });

        ['theme_auto_wcag', 'gsp_theme_auto_wcag'].forEach(id => {
            const cb = document.getElementById(id);
            if (cb) cb.checked = Boolean(state.custom.autoWcagAA);
        });

        const rawColors = state.custom[state.mode];
        ['bg', 'surface', 'text', 'accent', 'border'].forEach(k => {
            const hex = rawColors[k];
            ['theme_custom_', 'gsp_theme_custom_'].forEach(prefix => {
                const inp = document.getElementById(prefix + k);
                if (inp && inp.value.toLowerCase() !== hex) inp.value = hex;
                const txt = document.getElementById(prefix + k + '_hex');
                if (txt) txt.innerText = hex.toUpperCase();
            });
        });

        const customTokens = deriveCustomTokens(rawColors, state.mode, state.custom.autoWcagAA);
        const textBadge = formatRatioBadge(customTokens.metrics.effTextRatio);
        const accBadge = formatRatioBadge(customTokens.metrics.effAccentRatio);
        const badgeCls = (ok) => ok
            ? 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
            : 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30';

        ['theme_wcag_text_badge', 'gsp_theme_wcag_text_badge'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.className = badgeCls(textBadge.ok);
                el.innerText = `Text ${textBadge.text}`;
            }
        });
        ['theme_wcag_accent_badge', 'gsp_theme_wcag_accent_badge'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.className = badgeCls(accBadge.ok);
                el.innerText = `Accent ${accBadge.text}`;
            }
        });

        // Update live preview card in Global Settings
        const previewCard = document.getElementById('gsp_theme_live_preview');
        if (previewCard) {
            previewCard.style.backgroundColor = customTokens.bg;
            previewCard.style.borderColor = customTokens.border;
            const surf = document.getElementById('gsp_theme_preview_surface');
            const title = document.getElementById('gsp_theme_preview_title');
            const body = document.getElementById('gsp_theme_preview_body');
            const btn = document.getElementById('gsp_theme_preview_btn');
            const pill = document.getElementById('gsp_theme_preview_pill');
            if (surf) {
                surf.style.backgroundColor = customTokens.surface;
                surf.style.borderColor = customTokens.border;
            }
            if (title) title.style.color = customTokens.text;
            if (body) body.style.color = customTokens.textSecondary;
            if (btn) {
                btn.style.backgroundColor = customTokens.accent;
                btn.style.color = customTokens.accentOn;
            }
            if (pill) {
                pill.style.backgroundColor = customTokens.accentSoft;
                pill.style.color = customTokens.accentText;
            }
        }
    }

    function applyTheme({ redrawCharts = true } = {}) {
        if (typeof document !== 'undefined' && document.documentElement) {
            const root = document.documentElement;
            if (state.mode === 'dark') root.classList.add('dark');
            else root.classList.remove('dark');

            root.setAttribute('data-theme-palette', state.palette);

            if (state.palette === 'custom') {
                const tokens = deriveCustomTokens(state.custom[state.mode], state.mode, state.custom.autoWcagAA);
                applyInlineVars(root.style, tokens);
            } else {
                clearInlineVars(root.style);
            }
        }

        syncThemeButtonsAndSwatches();

        if (redrawCharts && typeof window !== 'undefined' && typeof window.refreshActiveCharts === 'function') {
            window.refreshActiveCharts();
        }
    }

    const MagicTheme = {
        BUILTIN_PALETTES,
        DEFAULT_CUSTOM,
        isValidHex,
        sanitizeHex,
        hexToRgb,
        rgbToHex,
        mixHex,
        hexToRgba,
        relativeLuminance,
        contrastRatio,
        bestOnColor,
        enforceWcagAA,
        deriveCustomTokens,

        init() {
            state = loadState();
            applyTheme({ redrawCharts: false });
        },

        getState() {
            return JSON.parse(JSON.stringify(state));
        },

        setMode(mode, { redrawCharts = true } = {}) {
            state.mode = mode === 'light' ? 'light' : 'dark';
            saveState();
            applyTheme({ redrawCharts });
        },

        toggleMode() {
            this.setMode(state.mode === 'dark' ? 'light' : 'dark');
        },

        setPalette(palette) {
            if (!VALID_PALETTES.has(palette)) return;
            state.palette = palette;
            saveState();
            applyTheme({ redrawCharts: true });
        },

        updateCustomColor(key, hex) {
            const allowed = new Set(['bg', 'surface', 'text', 'accent', 'border']);
            if (!allowed.has(key)) return;
            const fallback = DEFAULT_CUSTOM[state.mode][key];
            state.custom[state.mode][key] = sanitizeHex(hex, fallback);
            if (state.palette !== 'custom') state.palette = 'custom';
            saveState();
            applyTheme({ redrawCharts: true });
        },

        setAutoWcagAA(enabled) {
            state.custom.autoWcagAA = Boolean(enabled);
            saveState();
            applyTheme({ redrawCharts: true });
        },

        clonePresetToCustom(presetKey) {
            const preset = BUILTIN_PALETTES[presetKey];
            if (!preset) return;
            state.custom.light = Object.assign({}, preset.light);
            state.custom.dark = Object.assign({}, preset.dark);
            state.palette = 'custom';
            saveState();
            applyTheme({ redrawCharts: true });
            if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast(`Cloned ${preset.label} colors into Custom Theme`, 'success');
            }
        },

        snapCustomToWcagAA() {
            const curr = state.custom[state.mode];
            const tokens = deriveCustomTokens(curr, state.mode, true);
            state.custom[state.mode] = {
                bg: tokens.bg,
                surface: tokens.surface,
                text: tokens.text,
                accent: tokens.accent,
                border: curr.border
            };
            saveState();
            applyTheme({ redrawCharts: true });
            if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast('Adjusted Custom colors to meet WCAG 2.1 AA (4.5:1)', 'success');
            }
        },

        resetCustom() {
            state.custom = cloneDefaultCustom();
            saveState();
            applyTheme({ redrawCharts: true });
            if (window.MagicSecurity && typeof window.MagicSecurity.showToast === 'function') {
                window.MagicSecurity.showToast('Reset Custom Theme to default colors', 'info');
            }
        },

        togglePopover(forceState) {
            if (typeof document === 'undefined') return;
            const pop = document.getElementById('magicThemePopover');
            if (!pop) return;
            const isHidden = pop.classList.contains('hidden');
            const shouldOpen = typeof forceState === 'boolean' ? forceState : isHidden;
            if (shouldOpen) {
                const modePop = document.getElementById('magicModePopover');
                if (modePop && !modePop.classList.contains('hidden')) {
                    modePop.classList.add('hidden');
                }
                syncThemeButtonsAndSwatches();
                pop.classList.remove('hidden');
            } else {
                pop.classList.add('hidden');
            }
        },

        syncUI() {
            syncThemeButtonsAndSwatches();
        },

        exportProfile() {
            return {
                mode: state.mode,
                palette: state.palette,
                custom: {
                    autoWcagAA: Boolean(state.custom.autoWcagAA),
                    light: Object.assign({}, state.custom.light),
                    dark: Object.assign({}, state.custom.dark)
                }
            };
        },

        importProfile(profile) {
            if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return;
            if (profile.mode === 'light' || profile.mode === 'dark') {
                state.mode = profile.mode;
            }
            if (VALID_PALETTES.has(profile.palette)) {
                state.palette = profile.palette;
            }
            if (profile.custom && typeof profile.custom === 'object') {
                if (typeof profile.custom.autoWcagAA === 'boolean') {
                    state.custom.autoWcagAA = profile.custom.autoWcagAA;
                }
                if (profile.custom.light) {
                    state.custom.light = sanitizeColorSet(profile.custom.light, DEFAULT_CUSTOM.light);
                }
                if (profile.custom.dark) {
                    state.custom.dark = sanitizeColorSet(profile.custom.dark, DEFAULT_CUSTOM.dark);
                }
            }
            saveState();
            applyTheme({ redrawCharts: true });
        },

        getChartTheme() {
            const isDark = state.mode === 'dark';
            const t = getActiveTokens();
            return {
                isDark,
                palette: state.palette,
                bg: t.canvasBg,
                surface: t.surface,
                grid: t.canvasGrid,
                gridSubtle: hexToRgba(t.text, isDark ? 0.06 : 0.05),
                axis: hexToRgba(t.text, isDark ? 0.36 : 0.34),
                text: t.textSecondary,
                textStrong: t.text,
                textMuted: t.textMuted,
                accent: t.accent,
                accentText: t.accentText,
                accentSoft: t.accentSoft,
                tooltipBg: hexToRgba(t.surface, 0.96),
                tooltipBorder: t.accentText,
                tooltipText: t.text
            };
        }
    };

    if (typeof window !== 'undefined') {
        window.MagicTheme = MagicTheme;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = MagicTheme;
    }
})();
