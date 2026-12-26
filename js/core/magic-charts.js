// ============================================================================
// M.A.G.I.C. Unified Interactive Canvas Chart Engine
// File: js/core/magic-charts.js
// Includes: Psychrometric Chart, Log-Log Nomograms, NFPA 13 Graph,
//           Fire Water Consumption, Hunter's Curve, COC Curve, Chiller ROI,
//           Data Center PUE Curve + Multi-Device Touch/Pointer Bridge
// ============================================================================

/**
 * Universal Touch-to-Mouse Event Bridge for Interactive Engineering Canvases
 * Enables finger tap, scrub, and drag-and-drop on iPhone 16 Pro, Samsung Galaxy Ultra,
 * and iPad/tablets across all 9 interactive canvas charts without breaking page scroll.
 */
function isCanvasVisible(canvas) {
    if (!canvas) return false;
    if (window._magicForceDrawCharts) return true;
    return canvas.offsetParent !== null && canvas.getBoundingClientRect().width > 20;
}

function rafThrottle(fn) {
    let rafId = null;
    let lastArgs = null;
    return function (...args) {
        lastArgs = args;
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
            rafId = null;
            fn.apply(this, lastArgs);
        });
    };
}
window.rafThrottle = rafThrottle;

function getMagicChartTheme() {
    if (window.MagicTheme && typeof window.MagicTheme.getChartTheme === 'function') {
        const t = window.MagicTheme.getChartTheme();
        if (t && t.palette && t.palette !== 'original') {
            return t;
        }
    }
    const isDark = document.documentElement.classList.contains('dark');
    return {
        isDark,
        palette: 'original',
        bg: isDark ? '#0f172a' : '#ffffff',
        surface: isDark ? '#1e293b' : '#ffffff',
        grid: isDark ? 'rgba(51, 65, 85, 0.55)' : 'rgba(226, 232, 240, 0.88)',
        gridSubtle: isDark ? 'rgba(51, 65, 85, 0.35)' : '#f1f5f9',
        axis: isDark ? '#475569' : '#94a3b8',
        text: isDark ? '#cbd5e1' : '#334155',
        textStrong: isDark ? '#f8fafc' : '#0f172a',
        textMuted: isDark ? '#94a3b8' : '#64748b',
        accent: isDark ? '#38bdf8' : '#0284c7',
        accentText: isDark ? '#38bdf8' : '#0284c7',
        tooltipBg: isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        tooltipBorder: isDark ? '#38bdf8' : '#0284c7',
        tooltipText: isDark ? '#f8fafc' : '#1e293b'
    };
}

function beginThemedChart(ctx, w, h) {
    const ct = getMagicChartTheme();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ct.bg;
    ctx.fillRect(0, 0, w, h);
    return ct;
}

function getResponsiveCanvasDims(canvas, defaultW, defaultH, desktopMargins, opts = null) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const isFullH = canvas.classList.contains('h-full');
    const dm = Object.assign({ left: 60, right: 24, top: 24, bottom: 40 }, desktopMargins || {});

    let width, height, margins;
    if (rect.width > 120 && rect.width < 520) {
        width = Math.round(rect.width);
        if (!isFullH) {
            height = Math.max(248, Math.round(width * 0.70));
            if (canvas.style) canvas.style.height = height + 'px';
        } else {
            height = rect.height >= 200 ? Math.round(rect.height) : Math.max(248, Math.round(width * 0.72));
        }
        margins = {
            left: Math.min(dm.left, 48),
            right: Math.min(dm.right, dm.right >= 50 ? 54 : 16),
            top: Math.min(dm.top, dm.top >= 40 ? 40 : 26),
            bottom: Math.min(dm.bottom, 38)
        };
    } else if (rect.width >= 520) {
        if (!isFullH && canvas.style && canvas.style.height) {
            canvas.style.height = '';
        }
        width = Math.round(rect.width);
        if (opts && opts.desktopAspect) {
            height = Math.round(width * opts.desktopAspect);
        } else {
            height = rect.height > 120 ? Math.round(rect.height) : defaultH;
        }
        margins = dm;
    } else {
        width = defaultW;
        height = defaultH;
        margins = dm;
    }

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
    }
    canvas._magicMargins = margins;
    return { width, height, dpr, margins, isCompact: width < 520 };
}

function bindCanvasTouchBridge(canvas) {
    if (!canvas || canvas.dataset.touchBridgeBound === 'true') return;
    canvas.dataset.touchBridgeBound = 'true';

    const dispatchSynthMouse = (type, touch, target) => {
        if (!touch) return;
        const evt = new MouseEvent(type, {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: touch.clientX,
            clientY: touch.clientY,
            screenX: touch.screenX,
            screenY: touch.screenY,
            button: 0,
            buttons: type === 'mouseup' ? 0 : 1
        });
        (target || canvas).dispatchEvent(evt);
    };

    const throttledMove = rafThrottle((touch) => dispatchSynthMouse('mousemove', touch, canvas));

    canvas.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const touch = e.touches[0];
        dispatchSynthMouse('mousemove', touch, canvas);
        dispatchSynthMouse('mousedown', touch, canvas);
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const r = canvas.getBoundingClientRect();
        const relX = touch.clientX - r.left;
        const relY = touch.clientY - r.top;
        // Prevent vertical page scroll while actively dragging/scrubbing inside the plot area
        const m = canvas._magicMargins || { left: 36, right: 24, top: 16, bottom: 24 };
        if (relX >= m.left && relX <= r.width - m.right && relY >= m.top && relY <= r.height - m.bottom) {
            if (e.cancelable) e.preventDefault();
        }
        throttledMove({ clientX: touch.clientX, clientY: touch.clientY, screenX: touch.screenX, screenY: touch.screenY });
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        const touch = (e.changedTouches && e.changedTouches[0]) || null;
        if (touch) {
            dispatchSynthMouse('mouseup', touch, window);
            dispatchSynthMouse('click', touch, canvas);
        }
    }, { passive: true });

    canvas.addEventListener('touchcancel', (e) => {
        const touch = (e.changedTouches && e.changedTouches[0]) || null;
        if (touch) dispatchSynthMouse('mouseup', touch, window);
        canvas.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    }, { passive: true });
}

function bindAllCanvasesTouchBridge() {
    document.querySelectorAll('canvas').forEach(bindCanvasTouchBridge);
}
window.bindCanvasTouchBridge = bindCanvasTouchBridge;
window.bindAllCanvasesTouchBridge = bindAllCanvasesTouchBridge;

function setNfpaPoint(density, area) {
    const areaEl = document.getElementById('fire_area');
    const densEl = document.getElementById('fire_density');
    if (areaEl) areaEl.value = Math.round(area);
    if (densEl) densEl.value = Number(density).toFixed(2);
    if (typeof calcFire === 'function') calcFire(true);
}

function drawNfpaChart(area, density) {
    const canvas = document.getElementById('nfpaChart');
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    // High-DPI responsive canvas setup
    const dims = getResponsiveCanvasDims(canvas, 780, 430, { left: 68, right: 64, top: 48, bottom: 50 });
    const logicalW = dims.width;
    const logicalH = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const ct = beginThemedChart(ctx, logicalW, logicalH);
    const isDark = ct.isDark;

    // Margins for dual axes (ft² left, m² right, gpm/ft² bottom, mm/min top)
    const w = logicalW - margins.left - margins.right;
    const h = logicalH - margins.top - margins.bottom;

    // Official NFPA 13 Figure 19.3.3.1.1 bounds
    const minD = 0.05, maxD = 0.40;
    const minA = 1500, maxA = 5000;
    const getX = (d) => margins.left + ((d - minD) / (maxD - minD)) * w;
    const getY = (a) => margins.top + h - ((a - minA) / (maxA - minA)) * h;

    window._nfpaChartState = { area, density, hoverPt: window._nfpaChartState?.hoverPt ?? null };
    // Attach interactive click & hover handlers once
    if (!canvas.dataset.interactiveBound) {
        canvas.dataset.interactiveBound = 'true';
        const getCoords = (evt) => {
            const r = canvas.getBoundingClientRect();
            const mx = evt.clientX - r.left;
            const my = evt.clientY - r.top;
            const m = canvas._magicMargins || { left: 68, right: 64, top: 48, bottom: 50 };
            const pw = r.width - m.left - m.right;
            const ph = r.height - m.top - m.bottom;
            if (mx < m.left || mx > r.width - m.right || my < m.top || my > r.height - m.bottom) return null;
            const dVal = Math.max(minD, Math.min(maxD, minD + ((mx - m.left) / pw) * (maxD - minD)));
            const aVal = Math.max(minA, Math.min(maxA, minA + ((m.top + ph - my) / ph) * (maxA - minA)));
            return { d: Math.round(dVal * 100) / 100, a: Math.round(aVal / 50) * 50 };
        };
        let dragging = false;
        canvas.addEventListener('mousedown', (e) => {
            dragging = true;
            const pt = getCoords(e);
            if (pt) setNfpaPoint(pt.d, pt.a);
        });
        canvas.addEventListener('mousemove', (e) => {
            const pt = getCoords(e);
            if (dragging && pt) {
                setNfpaPoint(pt.d, pt.a);
            } else if (window._nfpaChartState) {
                window._nfpaChartState.hoverPt = pt;
                drawNfpaChart(window._nfpaChartState.area, window._nfpaChartState.density);
            }
        });
        canvas.addEventListener('mouseleave', () => {
            if (window._nfpaChartState && window._nfpaChartState.hoverPt !== null) {
                window._nfpaChartState.hoverPt = null;
                drawNfpaChart(window._nfpaChartState.area, window._nfpaChartState.density);
            }
        });
        window.addEventListener('mouseup', () => { dragging = false; });
    }

    // 1. Minor Gridlines (every 0.01 gpm/ft² and every 200 ft² above 2000 + 100 ft² steps)
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let dStep = 5; dStep <= 40; dStep += 1) {
        const d = dStep / 100;
        const x = getX(d);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
    }
    const minorAreas = [
        1500, 1600, 1700, 1800, 1900, 2000,
        2200, 2400, 2500, 2600, 2800, 3000,
        3200, 3400, 3600, 3800, 4000,
        4200, 4400, 4600, 4800, 5000
    ];
    minorAreas.forEach(a => {
        const y = getY(a);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
    });
    ctx.stroke();

    // 2. Major Gridlines (every 0.05 gpm/ft² and major NFPA area tiers)
    ctx.strokeStyle = ct.axis;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    const majorDensities = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40];
    majorDensities.forEach(d => {
        const x = getX(d);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
    });
    const majorAreas = [
        { ft2: 1500, m2: '140' },
        { ft2: 2000, m2: '185' },
        { ft2: 2500, m2: '230' },
        { ft2: 3000, m2: '280' },
        { ft2: 4000, m2: '370' },
        { ft2: 5000, m2: '465' }
    ];
    majorAreas.forEach(item => {
        const y = getY(item.ft2);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
    });
    ctx.stroke();

    // Outer frame
    ctx.strokeStyle = ct.text;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(margins.left, margins.top, w, h);

    // 3. Axis Tick Labels & Titles
    ctx.fillStyle = ct.text;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';

    // Bottom X-Axis: Density (gpm/ft²) & Top X-Axis: Density (mm/min)
    const mmMinLabels = ['2.0', '4.1', '6.1', '8.2', '10.2', '12.2', '14.3', '16.3'];
    majorDensities.forEach((d, idx) => {
        const x = getX(d);
        ctx.fillText(d.toFixed(2), x, margins.top + h + 18);
        ctx.fillText(mmMinLabels[idx], x, margins.top - 10);
    });

    // Axis Titles (Top & Bottom)
    const isCompactNfpa = logicalW < 480;
    ctx.font = isCompactNfpa ? 'bold 10px Inter, sans-serif' : 'bold 12px Inter, sans-serif';
    ctx.fillText('Density (gpm/ft²)', margins.left + w / 2, margins.top + h + (isCompactNfpa ? 32 : 38));
    ctx.fillText('Density (mm/min)', margins.left + w / 2, Math.max(10, margins.top - (isCompactNfpa ? 24 : 28)));

    // Left Y-Axis: Area (ft²) & Right Y-Axis: Area (m²)
    ctx.font = '600 11px Inter, sans-serif';
    majorAreas.forEach(item => {
        const y = getY(item.ft2);
        ctx.textAlign = 'right';
        ctx.fillText(item.ft2.toString(), margins.left - 8, y + 4);
        ctx.textAlign = 'left';
        ctx.fillText(item.m2, margins.left + w + 8, y + 4);
    });

    // Vertical Axis Titles (Left & Right)
    ctx.save();
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.translate(18, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Area of sprinkler operation (ft²)', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.translate(logicalW - 14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Area of sprinkler operation (m²)', 0, 0);
    ctx.restore();

    // 4. Official NFPA 13 Sloped Hazard Curves (Figure 19.3.3.1.1)
    const curves = [
        { l: 'Light', pts: [{ d: 0.10, a: 1500 }, { d: 0.07, a: 3000 }], c: '#3b82f6' },
        { l: 'Ordinary 1', pts: [{ d: 0.15, a: 1500 }, { d: 0.10, a: 4000 }], c: '#10b981' },
        { l: 'Ordinary 2', pts: [{ d: 0.20, a: 1500 }, { d: 0.15, a: 4000 }], c: '#f59e0b' },
        { l: 'Extra hazard Group 1', pts: [{ d: 0.30, a: 2500 }, { d: 0.20, a: 5000 }], c: '#ef4444' },
        { l: 'Extra hazard Group 2', pts: [{ d: 0.40, a: 2500 }, { d: 0.30, a: 5000 }], c: '#e11d48' }
    ];

    curves.forEach(curve => {
        const x1 = getX(curve.pts[0].d);
        const y1 = getY(curve.pts[0].a);
        const x2 = getX(curve.pts[1].d);
        const y2 = getY(curve.pts[1].a);

        // Draw sloped line
        ctx.beginPath();
        ctx.strokeStyle = curve.c;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Endpoint nodes
        [ [x1, y1], [x2, y2] ].forEach(([px, py]) => {
            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, 2 * Math.PI);
            ctx.fillStyle = curve.c;
            ctx.fill();
        });

        // Draw label rotated parallel to the sloped curve
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        let angle = Math.atan2(y2 - y1, x2 - x1);
        if (angle < -Math.PI / 2 || angle > Math.PI / 2) {
            angle += Math.PI;
        }
        ctx.save();
        ctx.translate(midX, midY);
        ctx.rotate(angle);
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        // Background pill for readability over grid
        const textW = ctx.measureText(curve.l).width + 8;
        ctx.fillStyle = ct.tooltipBg;
        ctx.fillRect(-textW / 2, -16, textW, 13);
        ctx.fillStyle = curve.c;
        ctx.fillText(curve.l, 0, -6);
        ctx.restore();
    });

    // 5. Operating Point Crosshair & Marker
    if (area > 0 && density > 0) {
        const clampedD = Math.max(minD, Math.min(maxD, density));
        const clampedA = Math.max(minA, Math.min(maxA, area));
        const px = getX(clampedD);
        const py = getY(clampedA);

        // Dashed crosshair lines
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, margins.top + h);
        ctx.lineTo(px, py);
        ctx.lineTo(margins.left, py);
        ctx.stroke();
        ctx.restore();

        // Outer glow & main marker
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        // Coordinate callout tag
        const label = `${density.toFixed(2)} gpm/ft² @ ${Math.round(area)} ft²`;
        ctx.font = 'bold 11px Inter, sans-serif';
        const tagW = ctx.measureText(label).width + 12;
        const tagX = Math.min(margins.left + w - tagW - 4, Math.max(margins.left + 4, px + 10));
        const tagY = Math.max(margins.top + 18, py - 10);
        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(tagX, tagY - 14, tagW, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.fillText(label, tagX + 6, tagY);
    }

    // 6. Hover Crosshair & Tooltip
    const hPt = window._nfpaChartState?.hoverPt;
    if (hPt) {
        const hx = getX(hPt.d);
        const hy = getY(hPt.a);
        const hFlow = hPt.d * hPt.a * 1.15;

        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, margins.top + h);
        ctx.moveTo(margins.left, hy);
        ctx.lineTo(margins.left + w, hy);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(hx, hy, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#06b6d4';
        ctx.fill();

        const l1 = `Density: ${hPt.d.toFixed(2)} gpm/ft² (${(hPt.d * 40.746).toFixed(1)} mm/min)`;
        const l2 = `Area: ${hPt.a} ft² (${Math.round(hPt.a * 0.092903)} m²)`;
        const l3 = `Est. Demand (+15%): ${Math.round(hFlow)} GPM (${Math.round(hFlow * 3.785)} LPM)`;
        ctx.font = '600 10.5px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, ctx.measureText(l3).width) + 18;
        const bh = 56;
        let tx = hx + 12;
        if (tx + bw > margins.left + w) tx = hx - bw - 12;
        let ty = hy - bh - 8;
        if (ty < margins.top + 4) ty = hy + 10;

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tx, ty, bw, bh, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.fillText(l1, tx + 9, ty + 6);
        ctx.fillStyle = ct.tooltipText;
        ctx.fillText(l2, tx + 9, ty + 22);
        ctx.fillStyle = '#10b981';
        ctx.fillText(l3, tx + 9, ty + 38);
    }

    ctx.restore();
}


function drawChart(canvasId, points, lines, boundary = null) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    // High-DPI responsive canvas setup
    const defaultH = canvasId === 'ms_psyChart' ? 480 : 410;
    const dims = getResponsiveCanvasDims(
        canvas,
        900,
        defaultH,
        { left: 66, right: 34, top: 24, bottom: 44 },
        { desktopAspect: defaultH / 900 }
    );
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const isDark = ct.isDark;
    const chartW = width - margins.left - margins.right;
    const chartH = height - margins.top - margins.bottom;

    const maxTdb = 50, maxW = 0.030;
    const getX = (Tdb) => margins.left + (Tdb / maxTdb) * chartW;
    const getY = (W) => height - margins.bottom - (W / maxW) * chartH;

    const prevState = window._psyChartStates[canvasId] || { hoverInfo: null, dragIndex: null };
    window._psyChartStates[canvasId] = {
        ...prevState,
        points, lines, boundary,
        margins, maxTdb, maxW
    };

    // Bind interactive Drag-and-Drop & Hover listeners once per canvas
    if (!canvas.dataset.psyInteractiveBound) {
        canvas.dataset.psyInteractiveBound = 'true';

        const getEventCoords = (evt) => {
            const r = canvas.getBoundingClientRect();
            const mx = evt.clientX - r.left;
            const my = evt.clientY - r.top;
            const st = window._psyChartStates[canvasId];
            const m = st.margins;
            const cw = r.width - m.left - m.right;
            const ch = r.height - m.top - m.bottom;

            // Convert pixel to (Tdb, W)
            let rawTdb = ((mx - m.left) / cw) * st.maxTdb;
            let rawW = ((r.height - m.bottom - my) / ch) * st.maxW;
            const inBounds = (mx >= m.left - 10 && mx <= r.width - m.right + 10 && my >= m.top - 10 && my <= r.height - m.bottom + 10);

            const clampedTdb = Math.max(0, Math.min(st.maxTdb, rawTdb));
            const pws = 0.61078 * Math.exp((17.27 * clampedTdb) / (clampedTdb + 237.3));
            const wSat = 0.621945 * (pws / (Patm - pws));
            const clampedW = Math.max(0, Math.min(Math.min(st.maxW, wSat), rawW));

            // Hit-test existing state points (within 14px radius)
            let hitIndex = null;
            let minDist = 14;
            (st.points || []).forEach((pt, idx) => {
                if (!pt.s) return;
                const px = m.left + (pt.s.Tdb / st.maxTdb) * cw;
                const py = r.height - m.bottom - (pt.s.W / st.maxW) * ch;
                const dist = Math.hypot(mx - px, my - py);
                if (dist <= minDist) {
                    minDist = dist;
                    hitIndex = idx;
                }
            });

            return { mx, my, inBounds, tdb: clampedTdb, w: clampedW, hitIndex };
        };

        canvas.addEventListener('mousedown', (evt) => {
            const info = getEventCoords(evt);
            const st = window._psyChartStates[canvasId];
            if (info.hitIndex !== null && st.points[info.hitIndex]?.onDrag) {
                st.dragIndex = info.hitIndex;
                canvas.style.cursor = 'grabbing';
                evt.preventDefault();
            }
        });

        canvas.addEventListener('mousemove', (evt) => {
            const info = getEventCoords(evt);
            const st = window._psyChartStates[canvasId];
            if (!st) return;

            if (st.dragIndex !== null) {
                const pt = st.points[st.dragIndex];
                canvas.style.cursor = 'grabbing';
                if (pt && typeof pt.onDrag === 'function') {
                    pt.onDrag(info.tdb, info.w);
                }
                // Update hoverInfo to follow the dragged point
                const updatedSt = window._psyChartStates[canvasId];
                const updatedPt = updatedSt.points[st.dragIndex];
                if (updatedPt && updatedPt.s) {
                    updatedSt.hoverInfo = {
                        tdb: updatedPt.s.Tdb,
                        w: updatedPt.s.W,
                        props: updatedPt.s,
                        ptIndex: st.dragIndex,
                        ptLabel: updatedPt.name || `Point ${updatedPt.l}`,
                        ptColor: updatedPt.c,
                        isDragging: true
                    };
                    drawChart(canvasId, updatedSt.points, updatedSt.lines, updatedSt.boundary);
                }
                return;
            }

            if (!info.inBounds) {
                if (st.hoverInfo !== null) {
                    st.hoverInfo = null;
                    canvas.style.cursor = 'default';
                    drawChart(canvasId, st.points, st.lines, st.boundary);
                }
                return;
            }

            if (info.hitIndex !== null) {
                const hitPt = st.points[info.hitIndex];
                canvas.style.cursor = hitPt.onDrag ? 'grab' : 'pointer';
                st.hoverInfo = {
                    tdb: hitPt.s.Tdb,
                    w: hitPt.s.W,
                    props: hitPt.s,
                    ptIndex: info.hitIndex,
                    ptLabel: hitPt.name || `Point ${hitPt.l}`,
                    ptColor: hitPt.c,
                    canDrag: !!hitPt.onDrag
                };
            } else {
                canvas.style.cursor = 'crosshair';
                const cursorProps = calcProperties(info.tdb, info.w, 'W');
                st.hoverInfo = {
                    tdb: cursorProps.Tdb,
                    w: cursorProps.W,
                    props: cursorProps,
                    ptIndex: null,
                    ptLabel: 'Cursor Air State',
                    ptColor: '#06b6d4',
                    canDrag: false
                };
            }
            drawChart(canvasId, st.points, st.lines, st.boundary);
        });

        canvas.addEventListener('mouseleave', () => {
            const st = window._psyChartStates[canvasId];
            if (st && st.dragIndex === null && st.hoverInfo !== null) {
                st.hoverInfo = null;
                canvas.style.cursor = 'default';
                drawChart(canvasId, st.points, st.lines, st.boundary);
            }
        });

        window.addEventListener('mouseup', () => {
            const st = window._psyChartStates[canvasId];
            if (st && st.dragIndex !== null) {
                st.dragIndex = null;
                canvas.style.cursor = 'grab';
                drawChart(canvasId, st.points, st.lines, st.boundary);
            }
        });
    }

    // 1. Background Grid (Tdb & W)
    ctx.beginPath();
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;

    const isCompact = width < 460;
    for (let t = 0; t <= maxTdb; t += 5) {
        const x = getX(t);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, height - margins.bottom);
        if (!isCompact || t % 10 === 0) {
            ctx.fillStyle = ct.textMuted;
            ctx.font = isCompact ? '600 10px Inter, sans-serif' : '600 11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(`${t}°`, x, height - margins.bottom + 8);
        }
    }

    for (let w = 0; w <= maxW + 0.0001; w += 0.005) {
        const y = getY(w);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(width - margins.right, y);
        ctx.fillStyle = ct.textMuted;
        ctx.font = '600 11px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.toFixed(3), margins.left - 8, y);
    }
    ctx.stroke();

    // Axis Titles
    ctx.fillStyle = ct.text;
    ctx.font = 'bold 11.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Dry Bulb Temperature Tdb (°C)', margins.left + chartW / 2, height - margins.bottom + 25);

    ctx.save();
    ctx.translate(14, margins.top + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Humidity Ratio W (kg/kg)', 0, 0);
    ctx.restore();

    // 2. Smooth Relative Humidity Curves (20%, 40%, 60%, 80%, 100%)
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach((rh) => {
        ctx.beginPath();
        ctx.strokeStyle = rh === 1.0 ? (isDark ? '#38bdf8' : '#0284c7') : (isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(14, 165, 233, 0.30)');
        ctx.lineWidth = rh === 1.0 ? 2.2 : 1.4;
        let started = false;
        let labelPos = null;
        for (let t = 0; t <= maxTdb; t += 0.25) {
            const pws = 0.61078 * Math.exp((17.27 * t) / (t + 237.3));
            const pw = rh * pws;
            let W = 0.621945 * (pw / (Patm - pw));
            if (W > maxW) W = maxW;

            const x = getX(t), y = getY(W);
            if (!started) {
                ctx.moveTo(x, y);
                started = true;
            } else {
                ctx.lineTo(x, y);
            }
            if (Math.abs(t - 32) < 0.15 && W < maxW * 0.95) {
                labelPos = { x, y };
            }
        }
        ctx.stroke();

        if (labelPos) {
            const collidesWithPoint = points.some(pt => {
                if (!pt || !pt.s) return false;
                const px = getX(pt.s.Tdb);
                const py = getY(pt.s.W);
                return Math.abs((labelPos.x + 12) - (px + 10)) < 26 && Math.abs((labelPos.y - 8) - (py - 10)) < 20;
            });
            if (!collidesWithPoint) {
                ctx.fillStyle = rh === 1.0 ? (isDark ? '#38bdf8' : '#0284c7') : (ct.textMuted);
                ctx.font = '600 9.5px Inter, sans-serif';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${Math.round(rh * 100)}%`, labelPos.x + 2, labelPos.y - 2);
            }
        }
    });

    // 3. Draw Operating Boundary Zone
    if (boundary && boundary.show) {
        ctx.beginPath();
        if (boundary.humType === 'Tdp') {
            let pwMin = 0.61078 * Math.exp((17.27 * boundary.hMin) / (boundary.hMin + 237.3));
            let wMin = 0.621945 * (pwMin / (Patm - pwMin));

            let pwMax = 0.61078 * Math.exp((17.27 * boundary.hMax) / (boundary.hMax + 237.3));
            let wMax = 0.621945 * (pwMax / (Patm - pwMax));

            ctx.moveTo(getX(boundary.tMin), getY(wMin));
            ctx.lineTo(getX(boundary.tMin), getY(wMax));
            ctx.lineTo(getX(boundary.tMax), getY(wMax));
            ctx.lineTo(getX(boundary.tMax), getY(wMin));
            ctx.closePath();
        } else if (boundary.humType === 'RH') {
            let rhMin = boundary.hMin / 100;
            let rhMax = boundary.hMax / 100;

            let pwsL = 0.61078 * Math.exp((17.27 * boundary.tMin) / (boundary.tMin + 237.3));
            let wLMin = 0.621945 * ((rhMin * pwsL) / (Patm - (rhMin * pwsL)));
            let wLMax = 0.621945 * ((rhMax * pwsL) / (Patm - (rhMax * pwsL)));

            ctx.moveTo(getX(boundary.tMin), getY(wLMin));
            ctx.lineTo(getX(boundary.tMin), getY(wLMax));

            for (let t = boundary.tMin; t <= boundary.tMax; t += 0.25) {
                let pws = 0.61078 * Math.exp((17.27 * t) / (t + 237.3));
                let w = 0.621945 * ((rhMax * pws) / (Patm - (rhMax * pws)));
                ctx.lineTo(getX(t), getY(w));
            }

            let pwsR = 0.61078 * Math.exp((17.27 * boundary.tMax) / (boundary.tMax + 237.3));
            let wRMax = 0.621945 * ((rhMax * pwsR) / (Patm - (rhMax * pwsR)));
            let wRMin = 0.621945 * ((rhMin * pwsR) / (Patm - (rhMin * pwsR)));

            ctx.lineTo(getX(boundary.tMax), getY(wRMax));
            ctx.lineTo(getX(boundary.tMax), getY(wRMin));

            for (let t = boundary.tMax; t >= boundary.tMin; t -= 0.25) {
                let pws = 0.61078 * Math.exp((17.27 * t) / (t + 237.3));
                let w = 0.621945 * ((rhMin * pws) / (Patm - (rhMin * pws)));
                ctx.lineTo(getX(t), getY(w));
            }
            ctx.closePath();
        }

        ctx.fillStyle = isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.22)';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(34, 197, 94, 0.55)' : 'rgba(34, 197, 94, 0.75)';
        ctx.lineWidth = 1.5;
        if (isDark) ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // 4. Process Lines
    lines.forEach(line => {
        if (!line.p1 || !line.p2) return;
        ctx.beginPath();
        ctx.moveTo(getX(line.p1.Tdb), getY(line.p1.W));
        ctx.lineTo(getX(line.p2.Tdb), getY(line.p2.W));
        ctx.strokeStyle = line.c;
        ctx.lineWidth = 2.4;
        if (line.d) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
    });

    const activeHover = window._psyChartStates[canvasId]?.hoverInfo;

    // 5. Draggable State Points
    const placedPointLabels = [];
    points.forEach((pt, idx) => {
        if (!pt.s) return;
        const px = getX(pt.s.Tdb), py = getY(pt.s.W);
        const isHoveredPt = activeHover && activeHover.ptIndex === idx;

        if (isHoveredPt) {
            ctx.beginPath();
            ctx.arc(px, py, 12, 0, 2 * Math.PI);
            ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.12)';
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(px, py, isHoveredPt ? 7.5 : 6.2, 0, 2 * Math.PI);
        ctx.fillStyle = pt.c;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = ct.bg;
        ctx.stroke();

        ctx.fillStyle = ct.textStrong;
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        let lx = px + 8;
        let ly = py - 4;
        for (const [dx, dy] of [[8, -4], [-16, -4], [8, 16], [-16, 16], [8, -18]]) {
            const cx = Math.max(margins.left + 4, Math.min(width - margins.right - 14, px + dx));
            const cy = Math.max(margins.top + 14, Math.min(height - margins.bottom - 4, py + dy));
            const hits = placedPointLabels.some(p => Math.abs(p.x - cx) < 14 && Math.abs(p.y - cy) < 14);
            if (!hits) {
                lx = cx;
                ly = cy;
                break;
            }
        }
        placedPointLabels.push({ x: lx, y: ly });
        ctx.fillText(pt.l, lx, ly);
    });

    // 6. Interactive Hover Crosshairs & Psychrometric Parameter Tooltip
    if (activeHover && activeHover.props) {
        const hp = activeHover.props;
        const hx = getX(hp.Tdb);
        const hy = getY(hp.W);

        // Crosshair lines to Tdb and W axes
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = activeHover.ptColor || (isDark ? '#38bdf8' : '#0284c7');
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, height - margins.bottom);
        ctx.moveTo(margins.left, hy);
        ctx.lineTo(width - margins.right, hy);
        ctx.stroke();
        ctx.restore();

        // If hovering arbitrary chart point (not snapped to an existing state node), draw probe dot
        if (activeHover.ptIndex === null) {
            ctx.beginPath();
            ctx.arc(hx, hy, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#06b6d4';
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = ct.textStrong;
            ctx.stroke();
        }

        const dragTag = activeHover.isDragging
            ? ' [Dragging...]'
            : (activeHover.canDrag ? ' [Drag to Move]' : '');
        const title = `${activeHover.ptLabel}${dragTag}`;
        const row1 = `Tdb: ${hp.Tdb.toFixed(1)} °C   |   Twb: ${(hp.Twb ?? calcWetBulb(hp.Tdb, hp.Tdp, hp.W)).toFixed(1)} °C`;
        const row2 = `RH:  ${hp.RH.toFixed(1)} %    |   Tdp: ${hp.Tdp.toFixed(1)} °C`;
        const row3 = `W:   ${hp.W.toFixed(5)} kg/kg (${(hp.W * 1000).toFixed(2)} g/kg)`;
        const row4 = `h:   ${hp.H.toFixed(2)} kJ/kg  |   v: ${hp.V.toFixed(4)} m³/kg`;
        const row5 = `Pw:  ${hp.Pw.toFixed(4)} kPa`;

        ctx.font = 'bold 11.5px Inter, sans-serif';
        const wTitle = ctx.measureText(title).width;
        ctx.font = '600 10.5px Inter, sans-serif';
        const boxW = Math.max(
            wTitle,
            ctx.measureText(row1).width,
            ctx.measureText(row2).width,
            ctx.measureText(row3).width,
            ctx.measureText(row4).width
        ) + 24;
        const boxH = 108;

        let tx = hx + 14;
        if (tx + boxW > width - margins.right) tx = hx - boxW - 14;
        if (tx < margins.left + 4) tx = margins.left + 4;
        let ty = hy - boxH - 10;
        if (ty < margins.top + 4) ty = Math.min(height - margins.bottom - boxH - 4, hy + 12);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = activeHover.ptColor || '#06b6d4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(tx, ty, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.fillStyle = activeHover.ptColor || (isDark ? '#38bdf8' : '#0284c7');
        ctx.fillText(title, tx + 11, ty + 8);

        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillStyle = ct.tooltipText;
        ctx.fillText(row1, tx + 11, ty + 27);
        ctx.fillText(row2, tx + 11, ty + 43);
        ctx.fillStyle = ct.text;
        ctx.fillText(row3, tx + 11, ty + 59);
        ctx.fillText(row4, tx + 11, ty + 75);
        ctx.fillStyle = ct.textMuted;
        ctx.fillText(row5, tx + 11, ty + 90);
    }

    ctx.restore();
}




function drawLogLogNomogram(canvasId, inputFlow, flowUnit, Q_m3s, D_m, rho, mu, epsilon, maxFric, maxVel, isPipe, opts = null) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    // High-DPI responsive canvas setup
    const dims = getResponsiveCanvasDims(
        canvas,
        1000,
        420,
        { left: 68, right: 32, top: 24, bottom: 44 },
        { desktopAspect: 0.42 }
    );
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const isDark = ct.isDark;
    const sys = isPipe ? currentPipeSys : currentDuctSys;

    const chartW = width - margins.left - margins.right;
    const chartH = height - margins.top - margins.bottom;

    const isValidOP = (inputFlow > 0 && D_m > 0 && Q_m3s > 0 && !isNaN(inputFlow));
    const plotFlow = isValidOP ? inputFlow : (isPipe ? (sys === 'IP' ? 150 : 50) : (sys === 'IP' ? 2000 : 1000));
    const plotQ = isValidOP ? Q_m3s : (isPipe ? (sys === 'IP' ? 0.0094 : 0.000833) : (sys === 'IP' ? 0.943 : 1.0));
    const plotD = isValidOP ? D_m : (isPipe ? 0.032 : 0.4);
    const flowToM3s = plotQ / plotFlow;

    const currentF_si = calcFlowProps(plotQ, plotD, rho, mu, epsilon).F;

    // Unit conversions for chart display labels
    const f_conv = sys === 'IP' ? (isPipe ? (1 / 98.0665) : (1 / 8.1722)) : 1;
    const v_conv = sys === 'IP' ? (isPipe ? 3.28084 : 196.85) : 1;
    const f_label = sys === 'IP' ? (isPipe ? 'ft/100ft' : 'in.wg/100ft') : 'Pa/m';
    const v_label = sys === 'IP' ? (isPipe ? 'ft/s' : 'FPM') : 'm/s';

    const displayF = currentF_si * f_conv;
    const displayMaxFric = maxFric * f_conv;

    // Lock grid bounds while dragging so the axes don't jump mid-drag
    const prevSt = window._nomogramStates[canvasId] || { hoverPt: null, isDragging: false, lockedBounds: null };
    let pStartQ, pEndQ, pStartF, pEndF;
    if (prevSt.isDragging && prevSt.lockedBounds) {
        ({ pStartQ, pEndQ, pStartF, pEndF } = prevSt.lockedBounds);
    } else {
        const logQ = Math.log10(Math.max(plotFlow, 1e-10));
        const logF = Math.log10(Math.max(displayF, 1e-5));
        pStartQ = Math.floor(logQ) - 1;
        pEndQ = Math.ceil(logQ) + 1;
        if (pEndQ - pStartQ < 2) pEndQ = pStartQ + 2;
        pStartF = Math.floor(logF) - 1;
        pEndF = Math.ceil(logF) + 1;
        if (pEndF - pStartF < 2) pEndF = pStartF + 2;
    }

    const qMin = Math.pow(10, pStartQ);
    const qMax = Math.pow(10, pEndQ);
    const fMin = Math.pow(10, pStartF);
    const fMax = Math.pow(10, pEndF);

    const getX = (q) => margins.left + ((Math.log10(q) - pStartQ) / (pEndQ - pStartQ)) * chartW;
    const getY = (f) => height - margins.bottom - ((Math.log10(f) - pStartF) / (pEndF - pStartF)) * chartH;

    // Standard commercial sizes (Pipe uses real Schedule 40 ID from PIPE_SCHEDULE_LIST; Duct uses mm)
    const stdCatalog = isPipe
        ? ((typeof PIPE_SCHEDULE_LIST !== 'undefined' && Array.isArray(PIPE_SCHEDULE_LIST))
            ? PIPE_SCHEDULE_LIST.map(p => ({
                dn: p.dn,
                id_mm: p.id_mm,
                label: sys === 'IP' ? p.inch : `DN${p.dn}`
            }))
            : [
                { dn: 15, id_mm: 15.8 }, { dn: 20, id_mm: 20.9 }, { dn: 25, id_mm: 26.6 },
                { dn: 32, id_mm: 35.1 }, { dn: 40, id_mm: 40.9 }, { dn: 50, id_mm: 52.5 },
                { dn: 65, id_mm: 62.7 }, { dn: 80, id_mm: 77.9 }, { dn: 100, id_mm: 102.3 },
                { dn: 125, id_mm: 128.2 }, { dn: 150, id_mm: 154.1 }, { dn: 200, id_mm: 202.7 },
                { dn: 250, id_mm: 254.5 }, { dn: 300, id_mm: 303.2 }, { dn: 350, id_mm: 333.4 },
                { dn: 400, id_mm: 381.0 }, { dn: 500, id_mm: 477.8 }, { dn: 600, id_mm: 574.6 }
            ].map(p => ({ dn: p.dn, id_mm: p.id_mm, label: sys === 'IP' ? `${(p.id_mm / 25.4).toFixed(1)}"` : `DN${p.dn}` })))
        : [80, 100, 125, 150, 200, 250, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900, 1000, 1250, 1600]
            .map(d => ({ dn: d, id_mm: d, label: sys === 'IP' ? `Ø${Math.round(d / 25.4)}"` : `Ø${d}` }));

    const exactReqD_m = (opts && opts.exactD_m > 0) ? opts.exactD_m : plotD;
    const exactD_mm = exactReqD_m * 1000;
    const activeStdItem = (isPipe && opts && opts.activePipe)
        ? (stdCatalog.find(s => s.dn === opts.activePipe.dn) || { dn: opts.activePipe.dn, id_mm: opts.activePipe.id_mm, label: `DN${opts.activePipe.dn}` })
        : (stdCatalog.find(s => s.id_mm >= exactD_mm - 0.1) || stdCatalog[stdCatalog.length - 1]);
    const autoRecItem = (isPipe && opts && opts.autoPipe)
        ? (stdCatalog.find(s => s.dn === opts.autoPipe.dn) || activeStdItem)
        : activeStdItem;
    const isManualPipe = Boolean(isPipe && opts && opts.isManualPipe);
    const recStdMm = isPipe ? autoRecItem.dn : activeStdItem.dn;
    const recStdD_m = (isPipe ? autoRecItem.id_mm : activeStdItem.id_mm) / 1000;

    window._nomogramStates[canvasId] = {
        ...prevSt,
        margins, pStartQ, pEndQ, pStartF, pEndF,
        flowToM3s, f_conv, v_conv, f_label, v_label, flowUnit,
        rho, mu, epsilon, isPipe, sys, stdCatalog,
        opX: getX(plotFlow), opY: getY(displayF)
    };

    // Interactive Hover & Drag-and-Drop Binding
    if (!canvas.dataset.nomoInteractiveBound) {
        canvas.dataset.nomoInteractiveBound = 'true';

        const getNomoEvent = (evt) => {
            const r = canvas.getBoundingClientRect();
            const mx = evt.clientX - r.left;
            const my = evt.clientY - r.top;
            const st = window._nomogramStates[canvasId];
            const m = st.margins;
            const cw = r.width - m.left - m.right;
            const ch = r.height - m.top - m.bottom;
            const inBounds = (mx >= m.left && mx <= r.width - m.right && my >= m.top && my <= r.height - m.bottom);

            const fracX = Math.max(0, Math.min(1, (mx - m.left) / cw));
            const fracY = Math.max(0, Math.min(1, (r.height - m.bottom - my) / ch));
            const qVal = Math.pow(10, st.pStartQ + fracX * (st.pEndQ - st.pStartQ));
            const fVal = Math.pow(10, st.pStartF + fracY * (st.pEndF - st.pStartF));

            const opPx = m.left + ((Math.log10(Math.max(1e-9, parseFloat(document.getElementById(st.isPipe ? 'pipe_flow' : 'duct_flow').value) || 1)) - st.pStartQ) / (st.pEndQ - st.pStartQ)) * cw;
            const nearOP = Math.hypot(mx - st.opX * (r.width / width), my - st.opY * (r.height / height)) <= 16;

            return { mx, my, inBounds, qVal, fVal, nearOP };
        };

        canvas.addEventListener('mousedown', (evt) => {
            const info = getNomoEvent(evt);
            const st = window._nomogramStates[canvasId];
            if (info.inBounds) {
                st.isDragging = true;
                st.lockedBounds = { pStartQ: st.pStartQ, pEndQ: st.pEndQ, pStartF: st.pStartF, pEndF: st.pEndF };
                canvas.style.cursor = 'grabbing';
                const flowEl = document.getElementById(st.isPipe ? 'pipe_flow' : 'duct_flow');
                const fricEl = document.getElementById(st.isPipe ? 'pipe_maxFric' : 'duct_maxFric');
                if (flowEl) flowEl.value = info.qVal >= 10 ? Math.round(info.qVal) : Number(info.qVal.toPrecision(3));
                if (fricEl) fricEl.value = info.fVal >= 10 ? Math.round(info.fVal) : Number(info.fVal.toPrecision(3));
                if (st.isPipe) updatePipeSizer();
                else updateDuctSizer();
                evt.preventDefault();
            }
        });

        canvas.addEventListener('mousemove', (evt) => {
            const info = getNomoEvent(evt);
            const st = window._nomogramStates[canvasId];
            if (!st) return;

            if (st.isDragging) {
                canvas.style.cursor = 'grabbing';
                const flowEl = document.getElementById(st.isPipe ? 'pipe_flow' : 'duct_flow');
                const fricEl = document.getElementById(st.isPipe ? 'pipe_maxFric' : 'duct_maxFric');
                if (flowEl) flowEl.value = info.qVal >= 10 ? Math.round(info.qVal) : Number(info.qVal.toPrecision(3));
                if (fricEl) fricEl.value = info.fVal >= 10 ? Math.round(info.fVal) : Number(info.fVal.toPrecision(3));
                st.hoverPt = { q: info.qVal, f: info.fVal };
                if (st.isPipe) updatePipeSizer();
                else updateDuctSizer();
                return;
            }

            if (!info.inBounds) {
                if (st.hoverPt !== null) {
                    st.hoverPt = null;
                    canvas.style.cursor = 'default';
                    if (st.isPipe) updatePipeSizer();
                    else updateDuctSizer();
                }
                return;
            }

            canvas.style.cursor = info.nearOP ? 'grab' : 'crosshair';
            st.hoverPt = { q: info.qVal, f: info.fVal };
            if (st.isPipe) updatePipeSizer();
            else updateDuctSizer();
        });

        canvas.addEventListener('mouseleave', () => {
            const st = window._nomogramStates[canvasId];
            if (st && !st.isDragging && st.hoverPt !== null) {
                st.hoverPt = null;
                canvas.style.cursor = 'default';
                if (st.isPipe) updatePipeSizer();
                else updateDuctSizer();
            }
        });

        window.addEventListener('mouseup', () => {
            const st = window._nomogramStates[canvasId];
            if (st && st.isDragging) {
                st.isDragging = false;
                st.lockedBounds = null;
                canvas.style.cursor = 'grab';
                if (st.isPipe) updatePipeSizer();
                else updateDuctSizer();
            }
        });
    }

    // 1. Draw Log-Log Grid
    ctx.lineWidth = 1;
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (let p = pStartQ; p <= pEndQ; p++) {
        for (let i = 1; i <= 9; i++) {
            const val = i * Math.pow(10, p);
            if (val > qMax * 1.0001) break;
            const x = getX(val);
            ctx.beginPath();
            ctx.moveTo(x, margins.top);
            ctx.lineTo(x, height - margins.bottom);
            ctx.strokeStyle = (i === 1) ? ct.axis : ct.gridSubtle;
            ctx.stroke();

            if (i === 1 || i === 2 || i === 5) {
                ctx.fillStyle = ct.textMuted;
                const displayVal = val >= 1 ? val.toFixed(0) : val.toPrecision(1);
                ctx.fillText(displayVal, x, height - margins.bottom + 6);
            }
        }
    }
    ctx.fillStyle = ct.text;
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`Volumetric Flow Rate (${flowUnit})`, margins.left + chartW / 2, height - margins.bottom + 24);

    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let p = pStartF; p <= pEndF; p++) {
        for (let i = 1; i <= 9; i++) {
            const val = i * Math.pow(10, p);
            if (val > fMax * 1.0001) break;
            const y = getY(val);
            ctx.beginPath();
            ctx.moveTo(margins.left, y);
            ctx.lineTo(width - margins.right, y);
            ctx.strokeStyle = (i === 1) ? ct.axis : ct.gridSubtle;
            ctx.stroke();

            if (i === 1 || i === 2 || i === 5) {
                ctx.fillStyle = ct.textMuted;
                const displayVal = val >= 1 ? val.toFixed(0) : val.toPrecision(1);
                ctx.fillText(displayVal, margins.left - 8, y);
            }
        }
    }
    ctx.save();
    ctx.translate(16, margins.top + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = ct.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`Pressure Drop (${f_label})`, 0, 0);
    ctx.restore();

    // Clip inside plot frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(margins.left, margins.top, chartW, chartH);
    ctx.clip();

    // Helper: Draw segmented polyline separating Turbulent (Re >= 4000) vs Transition/Laminar (Re < 4000)
    const drawRegimeCurve = (pts, strokeTurb, strokeLam, lw, turbDash = []) => {
        if (!pts || pts.length < 2) return;
        let run = [pts[0]];
        const flushRun = (segPts, isTurb) => {
            if (segPts.length < 2) return;
            ctx.beginPath();
            ctx.moveTo(segPts[0].x, segPts[0].y);
            for (let k = 1; k < segPts.length; k++) ctx.lineTo(segPts[k].x, segPts[k].y);
            ctx.strokeStyle = isTurb ? strokeTurb : strokeLam;
            ctx.lineWidth = lw;
            ctx.setLineDash(isTurb ? turbDash : [3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
        };
        for (let i = 1; i < pts.length; i++) {
            const prevTurb = pts[i - 1].re >= 4000;
            const currTurb = pts[i].re >= 4000;
            run.push(pts[i]);
            if (currTurb !== prevTurb) {
                flushRun(run, prevTurb);
                run = [pts[i]];
            }
        }
        flushRun(run, run[0].re >= 4000);
    };

    // Helper: Local tangent angle & clean pill label along a visible curve segment
    const drawCurvePillLabel = (vis, lpIdx, text, color, font, offsetY = -3) => {
        if (!vis || vis.length < 2) return;
        const lp = vis[lpIdx];
        const i1 = Math.max(0, lpIdx - 2);
        const i2 = Math.min(vis.length - 1, lpIdx + 2);
        let angle = Math.atan2(vis[i2].y - vis[i1].y, vis[i2].x - vis[i1].x);
        if (angle > Math.PI / 2) angle -= Math.PI;
        if (angle < -Math.PI / 2) angle += Math.PI;

        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(angle);
        ctx.font = font;
        const tw = ctx.measureText(text).width + 8;
        ctx.fillStyle = ct.bg;
        ctx.fillRect(-tw / 2, offsetY - 11, tw, 12);
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, 0, offsetY);
        ctx.restore();
    };

    const yMaxFric = getY(displayMaxFric);

    // 1.5 Laminar / Transitional Zone Shading (Re < 4000 boundary)
    if (rho > 0 && mu > 0) {
        const critPts = [];
        for (let i = 0; i <= 60; i++) {
            const q_in = qMin * Math.pow(qMax / qMin, i / 60);
            const q_si = q_in * flowToM3s;
            const d_crit = (4 * rho * q_si) / (Math.PI * mu * 4000);
            if (d_crit > 0) {
                const f_crit = calcFlowProps(q_si, d_crit, rho, mu, epsilon).F * f_conv;
                if (f_crit > 0) critPts.push({ x: getX(q_in), y: getY(f_crit) });
            }
        }
        if (critPts.length >= 2) {
            const plotBot = height - margins.bottom;
            const plotTop = margins.top;
            const anyBelowTop = critPts.some(p => p.y > plotTop);
            const allAboveTop = critPts.every(p => p.y <= plotTop);

            if (allAboveTop) {
                ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.05)' : 'rgba(245, 158, 11, 0.06)';
                ctx.fillRect(margins.left, plotTop, chartW, chartH);
                ctx.font = '600 10px Inter, sans-serif';
                ctx.fillStyle = isDark ? 'rgba(251, 191, 36, 0.78)' : 'rgba(180, 83, 9, 0.85)';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.fillText('Laminar / Transition Zone (Re < 4000)', margins.left + 8, plotBot - 6);
            } else if (anyBelowTop && critPts.some(p => p.y < plotBot)) {
                ctx.beginPath();
                ctx.moveTo(critPts[0].x, Math.max(plotTop, critPts[0].y));
                for (let i = 1; i < critPts.length; i++) {
                    ctx.lineTo(critPts[i].x, Math.max(plotTop, critPts[i].y));
                }
                ctx.lineTo(critPts[critPts.length - 1].x, plotBot);
                ctx.lineTo(critPts[0].x, plotBot);
                ctx.closePath();
                ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.045)' : 'rgba(245, 158, 11, 0.055)';
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(critPts[0].x, critPts[0].y);
                for (let i = 1; i < critPts.length; i++) ctx.lineTo(critPts[i].x, critPts[i].y);
                ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.38)' : 'rgba(180, 83, 9, 0.35)';
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1.1;
                ctx.stroke();
                ctx.setLineDash([]);

                const visCrit = critPts.filter(p =>
                    p.x >= margins.left + 70 && p.x <= width - margins.right - 70 &&
                    p.y >= margins.top + 16 && p.y <= plotBot - 16 &&
                    Math.abs(p.y - yMaxFric) > 18
                );
                if (visCrit.length > 3) {
                    const cIdx = Math.floor(visCrit.length * 0.35);
                    drawCurvePillLabel(
                        visCrit,
                        cIdx,
                        'Transition (Re < 4000)',
                        isDark ? 'rgba(251, 191, 36, 0.72)' : 'rgba(180, 83, 9, 0.78)',
                        '600 9px Inter, sans-serif',
                        12
                    );
                }
            }
        }
    }

    // 2. Family of Standard Commercial Diameter Curves (upward-sloping reference lines)
    stdCatalog.forEach(item => {
        const dMm = item.dn;
        const dM = item.id_mm / 1000;
        const isActiveStd = isPipe && isValidOP && (dMm === activeStdItem.dn);
        const isAutoHighlight = isPipe
            ? (isManualPipe && autoRecItem && dMm === autoRecItem.dn && dMm !== activeStdItem.dn)
            : (dMm === recStdMm && isValidOP);
        const pts = [];
        for (let i = 0; i <= 80; i++) {
            const q_in = qMin * Math.pow(qMax / qMin, i / 80);
            const q_si = q_in * flowToM3s;
            const props = calcFlowProps(q_si, dM, rho, mu, epsilon);
            const f_val = props.F * f_conv;
            if (f_val > 0) pts.push({ x: getX(q_in), y: getY(f_val), re: props.Re });
        }
        const strokeTurb = isAutoHighlight
            ? '#10b981'
            : (isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(14, 165, 233, 0.30)');
        const strokeLam = isAutoHighlight
            ? 'rgba(16, 185, 129, 0.55)'
            : (isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(14, 165, 233, 0.18)');
        drawRegimeCurve(pts, strokeTurb, strokeLam, isAutoHighlight ? 2.2 : 1.05, isAutoHighlight ? [6, 4] : []);

        if (isActiveStd) return; // Active blue curve renders its own crisp label without collision

        const vis = pts.filter(p =>
            p.x >= margins.left + 26 && p.x <= width - margins.right - 26 &&
            p.y >= margins.top + 16 && p.y <= height - margins.bottom - 16 &&
            Math.abs(p.y - yMaxFric) > 15
        );
        if (vis.length > 4) {
            const lpIdx = Math.floor(vis.length * 0.72);
            drawCurvePillLabel(
                vis,
                lpIdx,
                item.label,
                isAutoHighlight ? '#10b981' : (isDark ? 'rgba(125, 211, 252, 0.68)' : 'rgba(2, 132, 199, 0.75)'),
                isAutoHighlight ? 'bold 10.5px Inter, sans-serif' : '600 9.5px Inter, sans-serif',
                -3
            );
        }
    });

    // 3. Family of Constant Velocity Lines (downward-sloping reference lines)
    const velocities = isPipe
        ? (sys === 'IP' ? [1.5, 2.0, 3.0, 5.0, 7.0, 10.0, 15.0] : [0.4, 0.6, 1.0, 1.5, 2.0, 3.0, 4.0, 6.0])
        : (sys === 'IP' ? [400, 600, 800, 1000, 1500, 2000, 3000, 4000] : [2.0, 3.0, 4.0, 6.0, 8.0, 10.0, 15.0, 20.0]);
    const displayMaxVel = maxVel * v_conv;

    velocities.forEach(v => {
        if (maxVel > 0 && Math.abs(v - displayMaxVel) < Math.max(0.05, displayMaxVel * 0.03)) {
            return; // Avoid double-rendering directly over the amber dashed Max Velocity limit line
        }
        const pts = [];
        const v_si = v / v_conv;
        for (let i = 0; i <= 80; i++) {
            const q_in = qMin * Math.pow(qMax / qMin, i / 80);
            const q_si = q_in * flowToM3s;
            const req_D = Math.sqrt((4 * q_si) / (Math.PI * v_si));
            const props = calcFlowProps(q_si, req_D, rho, mu, epsilon);
            const f_val = props.F * f_conv;
            if (f_val > 0) pts.push({ x: getX(q_in), y: getY(f_val), re: props.Re });
        }
        drawRegimeCurve(
            pts,
            isDark ? 'rgba(148, 163, 184, 0.34)' : 'rgba(100, 116, 139, 0.34)',
            isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.18)',
            1.0
        );

        const visAll = pts.filter(p =>
            p.x >= margins.left + 28 && p.x <= width - margins.right - 28 &&
            p.y >= margins.top + 16 && p.y <= height - margins.bottom - 16 &&
            Math.abs(p.y - yMaxFric) > 16
        );
        const visTurb = visAll.filter(p => p.re >= 4000);
        const vis = visTurb.length > 4 ? visTurb : visAll;
        if (vis.length > 4) {
            const lpIdx = Math.floor(vis.length * 0.28);
            drawCurvePillLabel(vis, lpIdx, `${v} ${v_label}`, ct.textMuted, '600 9.5px Inter, sans-serif', -3);
        }
    });

    // 4. Draw Both Design Limits: Max Friction Limit (red dashed) & Max Velocity Limit (amber dashed)
    if (yMaxFric >= margins.top && yMaxFric <= height - margins.bottom) {
        ctx.beginPath();
        ctx.moveTo(margins.left, yMaxFric);
        ctx.lineTo(width - margins.right, yMaxFric);
        ctx.strokeStyle = '#ef4444';
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`Max Friction: ${displayMaxFric.toFixed(2)} ${f_label}`, margins.left + 8, yMaxFric - 4);
    }

    if (maxVel > 0) {
        const maxVelPts = [];
        for (let i = 0; i <= 80; i++) {
            const q_in = qMin * Math.pow(qMax / qMin, i / 80);
            const q_si = q_in * flowToM3s;
            const req_D = Math.sqrt((4 * q_si) / (Math.PI * maxVel));
            const props = calcFlowProps(q_si, req_D, rho, mu, epsilon);
            const f_val = props.F * f_conv;
            if (f_val > 0) maxVelPts.push({ x: getX(q_in), y: getY(f_val), re: props.Re });
        }
        drawRegimeCurve(maxVelPts, '#f59e0b', 'rgba(245, 158, 11, 0.55)', 1.8, [5, 4]);
        const visMV = maxVelPts.filter(p =>
            p.x >= margins.left + 40 && p.x <= width - margins.right - 40 &&
            p.y >= margins.top + 16 && p.y <= height - margins.bottom - 16 &&
            Math.abs(p.y - yMaxFric) > 18
        );
        if (visMV.length > 4) {
            const mvIdx = Math.floor(visMV.length * 0.25);
            drawCurvePillLabel(
                visMV,
                mvIdx,
                `Max Vel: ${displayMaxVel.toFixed(isPipe ? 2 : 0)} ${v_label}`,
                '#f59e0b',
                'bold 9.5px Inter, sans-serif',
                -3
            );
        }
    }

    // 5. Draw Active Pipe / Exact Calculated Diameter Curve & Operating Points
    if (isValidOP) {
        if (isPipe && !isManualPipe && Math.abs(exactReqD_m - plotD) > 0.0004) {
            const minPts = [];
            for (let i = 0; i <= 80; i++) {
                const q_in = qMin * Math.pow(qMax / qMin, i / 80);
                const q_si = q_in * flowToM3s;
                const props = calcFlowProps(q_si, exactReqD_m, rho, mu, epsilon);
                const f_val = props.F * f_conv;
                if (f_val > 0) minPts.push({ x: getX(q_in), y: getY(f_val), re: props.Re });
            }
            drawRegimeCurve(minPts, '#10b981', 'rgba(16, 185, 129, 0.5)', 1.8, [6, 4]);
        }

        const dPts = [];
        for (let i = 0; i <= 100; i++) {
            const q_in = qMin * Math.pow(qMax / qMin, i / 100);
            const q_si = q_in * flowToM3s;
            const props = calcFlowProps(q_si, D_m, rho, mu, epsilon);
            const f_val = props.F * f_conv;
            if (f_val > 0) dPts.push({ x: getX(q_in), y: getY(f_val), re: props.Re });
        }
        drawRegimeCurve(
            dPts,
            isDark ? '#60a5fa' : '#2563eb',
            isDark ? 'rgba(96, 165, 250, 0.55)' : 'rgba(37, 99, 235, 0.55)',
            2.8
        );

        const validDPts = dPts.filter(pt =>
            pt.y <= height - margins.bottom - 16 && pt.y >= margins.top + 16 &&
            pt.x >= margins.left + 40 && pt.x <= width - margins.right - 40 &&
            Math.abs(pt.y - yMaxFric) > 16
        );
        if (validDPts.length > 5) {
            const dIdx = Math.floor(validDPts.length * 0.78);
            const dLabel = isPipe
                ? (sys === 'IP'
                    ? `${isManualPipe ? 'Manual' : 'Active'} ${activeStdItem.label} (ID ${(D_m * 39.3701).toFixed(2)}")`
                    : `${isManualPipe ? 'Manual' : 'Active'} DN${activeStdItem.dn} (ID ${(D_m * 1000).toFixed(1)}mm)`)
                : (sys === 'IP' ? `Exact Ø${(D_m * 39.3701).toFixed(1)}"` : `Exact Ø${Math.round(D_m * 1000)} mm`);
            drawCurvePillLabel(
                validDPts,
                dIdx,
                dLabel,
                isDark ? '#93c5fd' : '#1d4ed8',
                'bold 11px Inter, sans-serif',
                -5
            );
        }

        const currentX = getX(inputFlow);
        const currentY = getY(displayF);
        let altRefD_m = recStdD_m;
        if (isPipe) {
            altRefD_m = (isManualPipe && autoRecItem && autoRecItem.dn !== activeStdItem.dn)
                ? (autoRecItem.id_mm / 1000)
                : exactReqD_m;
        }
        const altProps = calcFlowProps(Q_m3s, altRefD_m, rho, mu, epsilon);
        const altF_disp = altProps.F * f_conv;
        const altY = getY(altF_disp);

        if (Math.abs(altY - currentY) > 3 && altY >= margins.top && altY <= height - margins.bottom) {
            ctx.beginPath();
            ctx.arc(currentX, altY, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#10b981';
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = ct.bg;
            ctx.stroke();
        }

        // Operating Point Crosshairs & Draggable Marker
        ctx.beginPath();
        ctx.moveTo(currentX, margins.top); ctx.lineTo(currentX, height - margins.bottom);
        ctx.moveTo(margins.left, currentY); ctx.lineTo(width - margins.right, currentY);
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(15, 23, 42, 0.25)';
        ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(currentX, currentY, 10, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.22)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(currentX, currentY, 6, 0, 2 * Math.PI);
        ctx.fillStyle = ct.tooltipText;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#3b82f6';
        ctx.stroke();

        ctx.restore();

        // Operating Point Callout Badge (positioned to avoid yMaxFric overlap & mobile clipping)
        const isCompactNomo = width < 480;
        const currV = calcFlowProps(Q_m3s, D_m, rho, mu, epsilon).V * v_conv;
        const altV = altProps.V * v_conv;
        const opLine1 = isCompactNomo
            ? (isPipe
                ? `${isManualPipe ? 'Man' : 'Act'} DN${activeStdItem.dn}: ${displayF >= 10 ? displayF.toFixed(0) : displayF.toFixed(1)} ${f_label} | ${currV.toFixed(1)} ${v_label}`
                : `OP: ${displayF.toFixed(2)} ${f_label} | ${currV.toFixed(1)} ${v_label}`)
            : (isPipe
                ? `${isManualPipe ? 'Manual' : 'Active'} DN${activeStdItem.dn} (ID ${(D_m * 1000).toFixed(1)}mm): ${displayF >= 10 ? displayF.toFixed(0) : displayF.toFixed(1)} ${f_label} | V: ${currV.toFixed(2)} ${v_label}`
                : `Exact OP: ${displayF.toFixed(2)} ${f_label} | V: ${currV.toFixed(2)} ${v_label}`);
        const opLine2 = isCompactNomo
            ? (isPipe
                ? ((isManualPipe && autoRecItem && autoRecItem.dn !== activeStdItem.dn)
                    ? `Rec DN${autoRecItem.dn}: ${altF_disp >= 10 ? altF_disp.toFixed(0) : altF_disp.toFixed(1)} ${f_label}`
                    : `Req ID: ${(exactReqD_m * 1000).toFixed(1)}mm @ ${altF_disp >= 10 ? altF_disp.toFixed(0) : altF_disp.toFixed(1)}`)
                : `Std Ø${recStdMm}mm: ${altF_disp.toFixed(2)} ${f_label} | ${altV.toFixed(1)} ${v_label}`)
            : (isPipe
                ? ((isManualPipe && autoRecItem && autoRecItem.dn !== activeStdItem.dn)
                    ? `Auto Rec DN${autoRecItem.dn}: ${altF_disp >= 10 ? altF_disp.toFixed(0) : altF_disp.toFixed(1)} ${f_label} | V: ${altV.toFixed(2)} ${v_label}`
                    : `Min Req ID: ${(exactReqD_m * 1000).toFixed(1)}mm @ Limit: ${altF_disp >= 10 ? altF_disp.toFixed(0) : altF_disp.toFixed(1)} ${f_label}`)
                : `Std Ø${recStdMm}mm: ${altF_disp.toFixed(2)} ${f_label} | V: ${altV.toFixed(2)} ${v_label}`);

        ctx.font = isCompactNomo ? 'bold 9.5px Inter, sans-serif' : 'bold 11px Inter, sans-serif';
        const maxBoxW = Math.max(100, chartW - 8);
        const bw = Math.min(maxBoxW, Math.max(ctx.measureText(opLine1).width, ctx.measureText(opLine2).width) + 18);
        const bh = isCompactNomo ? 34 : 38;
        let bx = currentX + 12;
        if (bx + bw > width - margins.right - 4) bx = currentX - bw - 12;
        bx = Math.max(margins.left + 4, Math.min(width - margins.right - bw - 4, bx));

        let by = currentY - bh - 10;
        const hitsFricLine = (boxY) => Math.abs(boxY + bh / 2 - yMaxFric) < (bh / 2 + 8);
        if (by < margins.top + 6 || hitsFricLine(by)) {
            const belowY = currentY + 14;
            if (belowY + bh <= height - margins.bottom - 4 && !hitsFricLine(belowY)) {
                by = belowY;
            } else if (yMaxFric - bh - 10 >= margins.top + 6) {
                by = yMaxFric - bh - 10;
            } else {
                by = Math.min(height - margins.bottom - bh - 4, yMaxFric + 10);
            }
        }
        by = Math.max(margins.top + 6, Math.min(height - margins.bottom - bh - 4, by));

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(opLine1, bx + 8, by + 4, bw - 16);
        ctx.fillStyle = '#10b981';
        ctx.fillText(opLine2, bx + 8, by + (isCompactNomo ? 18 : 20), bw - 16);
    } else {
        ctx.restore();
        ctx.fillStyle = ct.textMuted;
        ctx.textAlign = 'center';
        ctx.font = 'italic 14px Inter, sans-serif';
        ctx.fillText('Enter a valid Flow Rate > 0 to plot operating point.', margins.left + chartW / 2, margins.top + chartH / 2);
    }

    // 6. Interactive Hover Crosshair & Parameter Readout Tooltip
    const hPt = window._nomogramStates[canvasId]?.hoverPt;
    if (hPt) {
        const hx = getX(hPt.q);
        const hy = getY(hPt.f);
        const hQ_m3s = hPt.q * flowToM3s;
        const hF_si = hPt.f / f_conv;
        const solved = solveFluidDiameter(hQ_m3s, hF_si, 999, rho, mu, epsilon);
        const hD_mm = solved.D * 1000;
        const catalog = window._nomogramStates[canvasId]?.stdCatalog || stdCatalog;
        const hStdItem = catalog.find(s => s.id_mm >= hD_mm - 0.05) || catalog[catalog.length - 1];
        const hVelDisp = solved.V * v_conv;

        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, height - margins.bottom);
        ctx.moveTo(margins.left, hy);
        ctx.lineTo(width - margins.right, hy);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(hx, hy, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#06b6d4';
        ctx.fill();

        const l1 = `Flow (Q): ${hPt.q >= 10 ? hPt.q.toFixed(1) : hPt.q.toPrecision(3)} ${flowUnit}`;
        const l2 = `Friction (ΔP/L): ${hPt.f >= 10 ? hPt.f.toFixed(1) : hPt.f.toFixed(2)} ${f_label}`;
        const l3 = isPipe
            ? `Diameter: ${hD_mm.toFixed(1)} mm (${(hD_mm / 25.4).toFixed(2)}") → Std ${hStdItem.label}`
            : `Diameter: Ø${hD_mm.toFixed(0)} mm (${(hD_mm / 25.4).toFixed(1)}") → Std ${hStdItem.label}`;
        const l4 = `Velocity (V): ${hVelDisp.toFixed(2)} ${v_label}`;

        ctx.font = '600 10.5px Inter, sans-serif';
        const tw = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, ctx.measureText(l3).width, ctx.measureText(l4).width) + 20;
        const th = 72;
        let tx = hx + 14;
        if (tx + tw > width - margins.right) tx = hx - tw - 14;
        let ty = hy - th - 10;
        if (ty < margins.top + 4) ty = Math.min(height - margins.bottom - th - 4, hy + 12);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, th, 7);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(l1, tx + 10, ty + 7);
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillStyle = ct.tooltipText;
        ctx.fillText(l2, tx + 10, ty + 23);
        ctx.fillStyle = '#10b981';
        ctx.fillText(l3, tx + 10, ty + 39);
        ctx.fillStyle = '#f59e0b';
        ctx.fillText(l4, tx + 10, ty + 54);
    }

    ctx.restore();
}

// Global state for Duct Unit System
let currentDuctSys = 'SI';


function setCtCoc(val) {
    const el = document.getElementById('ct_coc');
    if (el) {
        el.value = Number(val).toFixed(1);
        updateCoolingTower();
    }
}

function hoverCtCoc(val) {
    if (!window._ctChartState) return;
    window._ctChartState.hoverCoc = val;
    drawCtChart('ctChart', window._ctChartState.data, window._ctChartState.currentCoc, window._ctChartState.currentMy);
}

function drawCtChart(canvasId, data, currentCoc, currentM) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    // High-DPI responsive canvas sizing (prevents oval stretching & blurry text)
    const dims = getResponsiveCanvasDims(canvas, 640, 350, { top: 24, bottom: 44, left: 74, right: 20 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const state = window._ctChartState || {
        E_m3h: 1.5, D_m3h: 0.01, hrs: 24, days: 365, sfPct: 0, sfMult: 1,
        currentCoc: currentCoc || 4, currentMh: 2.0, currentMy: currentM || 18000,
        data: data || [], hoverCoc: null
    };
    const sfMult = state.sfMult || 1;
    const sfPct = state.sfPct || 0;

    const evalAtCoc = (c) => {
        const safeC = Math.max(1.2, c);
        const b_h = Math.max(0, (state.E_m3h / (safeC - 1)) - state.D_m3h);
        const m_h = (state.E_m3h + state.D_m3h + b_h) * sfMult;
        const md = m_h * state.hrs;
        const my = md * state.days;
        const bd = b_h * state.hrs;
        return { coc: safeC, mh: m_h, md, my, bd };
    };

    const isDark = ct.isDark;
    const chartW = width - margins.left - margins.right;
    const chartH = height - margins.top - margins.bottom;

    const fmtAxisVal = (v) => {
        if (v === 0) return '0';
        if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
        if (v >= 10000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
        return Math.round(v).toLocaleString();
    };

    const minCoc = 1.35, maxCoc = 10.2;
    const maxDataY = Math.max(evalAtCoc(1.5).my, currentM || 0, ...data.map(d => d.y));
    const maxY = Math.max(100, Math.ceil((maxDataY * 1.12) / 1000) * 1000);

    const getX = (coc) => margins.left + ((coc - minCoc) / (maxCoc - minCoc)) * chartW;
    const getY = (val) => margins.top + chartH - (val / maxY) * chartH;

    // Bind interactive hover & click events once
    if (!canvas.dataset.hoverBound) {
        canvas.dataset.hoverBound = 'true';
        const getCocFromEvent = (evt) => {
            const r = canvas.getBoundingClientRect();
            const mx = evt.clientX - r.left;
            const my = evt.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            const ch = r.height - m.top - m.bottom;
            if (mx < m.left - 8 || mx > r.width - m.right + 8 || my < m.top - 8 || my > r.height - m.bottom + 8) {
                return null;
            }
            let rawCoc = minCoc + ((mx - m.left) / cw) * (maxCoc - minCoc);
            rawCoc = Math.max(1.5, Math.min(10.0, rawCoc));
            // Snap to standard COC tiers or active COC when cursor is within 0.14 COC
            const snapTargets = [1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, window._ctChartState?.currentCoc || 4.0];
            for (const t of snapTargets) {
                if (Math.abs(rawCoc - t) < 0.14) return t;
            }
            return Math.round(rawCoc * 10) / 10;
        };

        canvas.addEventListener('mousemove', (e) => {
            if (!window._ctChartState) return;
            const hCoc = getCocFromEvent(e);
            if (window._ctChartState.hoverCoc !== hCoc) {
                window._ctChartState.hoverCoc = hCoc;
                drawCtChart(canvasId, window._ctChartState.data, window._ctChartState.currentCoc, window._ctChartState.currentMy);
            }
        });

        canvas.addEventListener('mouseleave', () => {
            if (!window._ctChartState) return;
            window._ctChartState.hoverCoc = null;
            drawCtChart(canvasId, window._ctChartState.data, window._ctChartState.currentCoc, window._ctChartState.currentMy);
        });

        canvas.addEventListener('click', (e) => {
            const c = getCocFromEvent(e);
            if (c !== null) setCtCoc(c);
        });
    }

    // 1. Background Grid (Major & Minor)
    ctx.beginPath();
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;

    const xTicks = [1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    xTicks.forEach(c => {
        const x = getX(c);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + chartH);
    });

    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
        const val = (maxY / ySteps) * i;
        const y = getY(val);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + chartW, y);
    }
    ctx.stroke();

    // 2. Theoretical Minimum Make-up Asymptote (Evaporation + Drift only, COC -> infinity)
    const minAsymptoteY = (state.E_m3h + state.D_m3h) * sfMult * state.hrs * state.days;
    if (minAsymptoteY > 0 && minAsymptoteY < maxY) {
        const ay = getY(minAsymptoteY);
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.55)' : 'rgba(5, 150, 105, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(margins.left, ay);
        ctx.lineTo(margins.left + chartW, ay);
        ctx.stroke();

        // Place asymptote label cleanly BELOW the dashed line inside a subtle pill so it never overlaps curve/dots
        const asymText = `Min Evap+Drift: ${Math.round(minAsymptoteY).toLocaleString()} m³/yr`;
        ctx.font = '600 10px Inter, sans-serif';
        const asymW = ctx.measureText(asymText).width + 12;
        const asymX = margins.left + chartW - asymW - 8;
        const asymY = Math.min(margins.top + chartH - 20, ay + 5);
        ctx.setLineDash([]);
        ctx.fillStyle = ct.tooltipBg;
        ctx.beginPath();
        ctx.roundRect(asymX, asymY, asymW, 17, 4);
        ctx.fill();

        ctx.fillStyle = isDark ? '#34d399' : '#059669';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(asymText, asymX + 6, asymY + 8.5);
        ctx.restore();
    }

    // 3. Generate High-Resolution Smooth Curve Points (200 steps from COC 1.45 to 10.0)
    const smoothPts = [];
    const minCurveCoc = Math.min(1.45, Math.max(1.25, currentCoc));
    const totalSteps = 220;
    for (let i = 0; i <= totalSteps; i++) {
        // Use non-linear spacing so high-curvature region (1.45 - 3.5) has ultra-dense points
        const t = i / totalSteps;
        const c = minCurveCoc + (10.0 - minCurveCoc) * Math.pow(t, 1.35);
        const pt = evalAtCoc(c);
        smoothPts.push({ x: getX(c), y: getY(pt.my), coc: c, ...pt });
    }

    // 4. Area Gradient Fill Under Smooth Curve
    if (smoothPts.length > 1) {
        const grad = ctx.createLinearGradient(0, margins.top, 0, margins.top + chartH);
        grad.addColorStop(0, isDark ? 'rgba(129, 140, 248, 0.30)' : 'rgba(99, 102, 241, 0.24)');
        grad.addColorStop(1, isDark ? 'rgba(129, 140, 248, 0.01)' : 'rgba(99, 102, 241, 0.01)');

        ctx.beginPath();
        ctx.moveTo(smoothPts[0].x, margins.top + chartH);
        smoothPts.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(smoothPts[smoothPts.length - 1].x, margins.top + chartH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Smooth Continuous Curve Stroke
        ctx.beginPath();
        ctx.moveTo(smoothPts[0].x, smoothPts[0].y);
        for (let i = 1; i < smoothPts.length; i++) {
            ctx.lineTo(smoothPts[i].x, smoothPts[i].y);
        }
        ctx.strokeStyle = isDark ? '#818cf8' : '#4f46e5';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
    }

    // 5. Axes Frame & Labels
    ctx.strokeStyle = ct.textMuted;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(margins.left, margins.top, chartW, chartH);

    ctx.fillStyle = ct.textMuted;
    ctx.font = '600 11px Inter, sans-serif';
    for (let i = 0; i <= ySteps; i++) {
        const val = (maxY / ySteps) * i;
        const y = getY(val);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(fmtAxisVal(val), margins.left - 10, y);
    }

    xTicks.forEach(c => {
        const x = getX(c);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(c === 1.5 ? '1.5' : c.toString(), x, margins.top + chartH + 8);
    });

    ctx.font = 'bold 11.5px Inter, sans-serif';
    ctx.fillStyle = ct.text;
    ctx.textAlign = 'center';
    ctx.fillText('Cycles of Concentration (COC)', margins.left + chartW / 2, margins.top + chartH + 26);

    ctx.save();
    ctx.translate(14, margins.top + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Annual Water (m³/year)', 0, 0);
    ctx.restore();

    // 6. Plot Standard Table Tier Markers (1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0)
    data.forEach(d => {
        const dx = getX(d.x);
        const dy = getY(d.y);
        ctx.beginPath();
        ctx.arc(dx, dy, 3.8, 0, 2 * Math.PI);
        ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isDark ? '#818cf8' : '#4f46e5';
        ctx.stroke();
    });

    // 7. Active Operating Point Marker
    const clampedCurCoc = Math.max(minCurveCoc, Math.min(10.0, currentCoc));
    const px = getX(clampedCurCoc);
    const py = getY(currentM);

    // Subtle dashed guide lines for active COC
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.5)' : 'rgba(79, 70, 229, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, margins.top + chartH);
    ctx.lineTo(px, py);
    ctx.lineTo(margins.left, py);
    ctx.stroke();
    ctx.restore();

    // Outer glow + solid active dot
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, 2 * Math.PI);
    ctx.fillStyle = isDark ? 'rgba(129, 140, 248, 0.25)' : 'rgba(79, 70, 229, 0.20)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, 2 * Math.PI);
    ctx.fillStyle = isDark ? '#a5b4fc' : '#4f46e5';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ct.bg;
    ctx.stroke();

    // 8. Interactive Hover Crosshair & Floating Data Tooltip
    const targetCoc = state.hoverCoc !== null ? state.hoverCoc : null;
    if (targetCoc !== null) {
        const hInfo = evalAtCoc(targetCoc);
        const hx = getX(hInfo.coc);
        const hy = getY(hInfo.my);

        // Hover crosshair lines
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, margins.top + chartH);
        ctx.moveTo(margins.left, hy);
        ctx.lineTo(margins.left + chartW, hy);
        ctx.stroke();
        ctx.restore();

        // Hover node marker
        ctx.beginPath();
        ctx.arc(hx, hy, 6.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#06b6d4';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        // Floating Tooltip Card
        const isActiveTier = Math.abs(hInfo.coc - currentCoc) < 0.08;
        const line1 = `COC: ${hInfo.coc.toFixed(1)}${isActiveTier ? ' (Active)' : ''}${sfPct > 0 ? ` • +${sfPct}% SF` : ''}`;
        const line2 = `Hourly: ${hInfo.mh.toFixed(2)} m³/h • Daily: ${hInfo.md.toFixed(1)} m³/d`;
        const line3 = `Annual: ${Math.round(hInfo.my).toLocaleString('en-US')} m³/yr`;
        const line4 = `Blowdown (net): ${hInfo.bd.toFixed(1)} m³/day`;

        ctx.font = 'bold 11.5px Inter, sans-serif';
        const w1 = ctx.measureText(line1).width;
        ctx.font = '600 11px Inter, sans-serif';
        const boxW = Math.max(w1, ctx.measureText(line2).width, ctx.measureText(line3).width, ctx.measureText(line4).width) + 24;
        const boxH = 78;

        let tx = hx + 14;
        if (tx + boxW > width - margins.right) tx = hx - boxW - 14;
        let ty = hy - boxH - 10;
        if (ty < margins.top + 4) ty = Math.min(margins.top + chartH - boxH - 4, hy + 12);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(tx, ty, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.fillText(line1, tx + 11, ty + 8);

        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillStyle = ct.tooltipText;
        ctx.fillText(line2, tx + 11, ty + 26);
        ctx.fillText(line3, tx + 11, ty + 43);
        ctx.fillStyle = ct.textMuted;
        ctx.fillText(line4, tx + 11, ty + 60);
    } else {
        // Default Callout Pill anchored in clean upper-right space above the decaying curve with leader line
        const curMh = state.currentMh ?? ((state.currentMd || (currentM / (state.days || 365))) / (state.hrs || 24));
        const pillText = `COC ${currentCoc.toFixed(1)}: ${curMh.toFixed(2)} m³/h • ${(state.currentMd || (currentM / (state.days || 365))).toFixed(1)} m³/d${sfPct > 0 ? ` (+${sfPct}%)` : ''}`;
        ctx.font = 'bold 11px Inter, sans-serif';
        const pw = ctx.measureText(pillText).width + 16;
        const bx = Math.max(margins.left + 8, margins.left + chartW - pw - 8);
        const by = margins.top + 10;

        // Subtle dashed leader line connecting callout pill to active operating dot
        const anchorX = Math.max(bx + 12, Math.min(bx + pw - 12, px));
        const anchorY = by + 24;
        if (py > anchorY + 8) {
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.55)' : 'rgba(79, 70, 229, 0.45)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(anchorX, anchorY);
            ctx.lineTo(px, py - 8);
            ctx.stroke();
            ctx.restore();
        }

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = isDark ? '#818cf8' : '#4f46e5';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, pw, 24, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDark ? '#e0e7ff' : '#312e81';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(pillText, bx + 8, by + 12);
    }

    ctx.restore();
}



function drawRoiChart(canvasId, cA, cB, oA, oB, curr) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 800, 300, { top: 42, bottom: 34, left: 76, right: 26 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    window._roiChartState = { cA, cB, oA, oB, curr, hoverYr: window._roiChartState?.hoverYr ?? null };

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const isDark = ct.isDark;
    const chartW = width - margins.left - margins.right;
    const chartH = height - margins.top - margins.bottom;

    const years = 10;
    const maxCost = Math.max(1000, Math.max(cA + oA * years, cB + oB * years) * 1.1);

    const getX = (yr) => margins.left + (yr / years) * chartW;
    const getY = (val) => margins.top + chartH - (val / maxCost) * chartH;

    if (!canvas.dataset.hoverBound) {
        canvas.dataset.hoverBound = 'true';
        canvas.style.cursor = 'crosshair';
        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            if (mx < m.left - 8 || mx > r.width - m.right + 8 || my < m.top - 8 || my > r.height - m.bottom + 8) {
                if (window._roiChartState.hoverYr !== null) {
                    window._roiChartState.hoverYr = null;
                    const s = window._roiChartState;
                    drawRoiChart(canvasId, s.cA, s.cB, s.oA, s.oB, s.curr);
                }
                return;
            }
            let yr = Math.max(0, Math.min(years, ((mx - m.left) / cw) * years));
            if (Math.abs(yr - Math.round(yr)) < 0.18) yr = Math.round(yr);
            else yr = Math.round(yr * 10) / 10;
            if (window._roiChartState.hoverYr !== yr) {
                window._roiChartState.hoverYr = yr;
                const s = window._roiChartState;
                drawRoiChart(canvasId, s.cA, s.cB, s.oA, s.oB, s.curr);
            }
        });
        canvas.addEventListener('mouseleave', () => {
            if (window._roiChartState && window._roiChartState.hoverYr !== null) {
                window._roiChartState.hoverYr = null;
                const s = window._roiChartState;
                drawRoiChart(canvasId, s.cA, s.cB, s.oA, s.oB, s.curr);
            }
        });
    }

    // Grid
    ctx.beginPath();
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= years; i++) {
        const x = getX(i);
        ctx.moveTo(x, margins.top); ctx.lineTo(x, height - margins.bottom);
        ctx.fillStyle = ct.textMuted;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillText(`Yr ${i}`, x, height - margins.bottom + 8);
    }
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
        const val = (maxCost / ySteps) * i;
        const y = getY(val);
        ctx.moveTo(margins.left, y); ctx.lineTo(width - margins.right, y);
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(`${curr}${(val / 1000).toFixed(0)}k`, margins.left - 8, y);
    }
    ctx.stroke();

    // Shaded Net Savings Zone after ROI Break-even
    const premium = cB - cA;
    const savings = oA - oB;
    let intersectYr = null;
    if (premium > 0 && savings > 0 && (premium / savings) <= years) {
        intersectYr = premium / savings;
        ctx.beginPath();
        ctx.moveTo(getX(intersectYr), getY(cA + oA * intersectYr));
        ctx.lineTo(getX(years), getY(cA + oA * years));
        ctx.lineTo(getX(years), getY(cB + oB * years));
        ctx.closePath();
        ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.12)';
        ctx.fill();
    }

    // Chiller A Line & Nodes
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(cA));
    ctx.lineTo(getX(years), getY(cA + oA * years));
    ctx.strokeStyle = ct.textMuted;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Chiller B Line & Nodes
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(cB));
    ctx.lineTo(getX(years), getY(cB + oB * years));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let i = 0; i <= years; i++) {
        ctx.beginPath();
        ctx.arc(getX(i), getY(cA + oA * i), 3, 0, 2 * Math.PI);
        ctx.fillStyle = ct.textMuted;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(getX(i), getY(cB + oB * i), 3, 0, 2 * Math.PI);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
    }

    // Intersection point (ROI)
    if (intersectYr !== null) {
        const ix = getX(intersectYr);
        const iy = getY(cA + oA * intersectYr);

        ctx.beginPath();
        ctx.moveTo(ix, iy + 8);
        ctx.lineTo(ix, height - margins.bottom);
        ctx.strokeStyle = '#10b981';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(ix, iy, 6.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#10b981';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ct.bg;
        ctx.stroke();
    }

    // Legend
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = ct.textMuted;
    ctx.fillText('● Chiller A (Baseline)', margins.left + 8, margins.top - 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('● Chiller B (Proposed)', margins.left + 150, margins.top - 14);

    // Hover Tooltip
    const hYr = window._roiChartState?.hoverYr;
    if (hYr !== null && hYr !== undefined) {
        const hx = getX(hYr);
        const costA = cA + oA * hYr;
        const costB = cB + oB * hYr;
        const netDiff = costA - costB;
        const hyA = getY(costA);
        const hyB = getY(costB);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, height - margins.bottom);
        ctx.stroke();
        ctx.restore();

        [[hx, hyA, ct.textMuted], [hx, hyB, '#ef4444']].forEach(([px, py, col]) => {
            ctx.beginPath();
            ctx.arc(px, py, 5.5, 0, 2 * Math.PI);
            ctx.fillStyle = col;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = ct.bg;
            ctx.stroke();
        });

        const l1 = `Year ${hYr.toFixed(1)}`;
        const l2 = `Chiller A: ${curr}${Math.round(costA).toLocaleString()}`;
        const l3 = `Chiller B: ${curr}${Math.round(costB).toLocaleString()}`;
        const l4 = netDiff >= 0
            ? `Net Savings: +${curr}${Math.round(netDiff).toLocaleString()}`
            : `Unrecovered Capex: -${curr}${Math.round(Math.abs(netDiff)).toLocaleString()}`;

        ctx.font = '600 11px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(l2).width, ctx.measureText(l3).width, ctx.measureText(l4).width) + 22;
        const bh = 76;
        let tx = hx + 14;
        if (tx + bw > width - margins.right) tx = hx - bw - 14;
        const ty = Math.max(margins.top + 6, Math.min(hyA, hyB) - 20);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = netDiff >= 0 ? '#10b981' : '#ef4444';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(tx, ty, bw, bh, 7);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(l1, tx + 10, ty + 8);
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillStyle = ct.text;
        ctx.fillText(l2, tx + 10, ty + 25);
        ctx.fillStyle = '#ef4444';
        ctx.fillText(l3, tx + 10, ty + 41);
        ctx.fillStyle = netDiff >= 0 ? '#10b981' : '#f59e0b';
        ctx.fillText(l4, tx + 10, ty + 57);
    }

    ctx.restore();
}



function drawWsfuChart(totalWsfu, currentGpm, activeCurve, extraPoints = null) {
    const canvas = document.getElementById('wsfuChart');
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 700, 340, { left: 62, right: 56, top: 30, bottom: 44 });
    const logicalW = dims.width;
    const logicalH = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const ct = beginThemedChart(ctx, logicalW, logicalH);
    const isDark = ct.isDark;

    const w = logicalW - margins.left - margins.right;
    const h = logicalH - margins.top - margins.bottom;

    const evalCurve = (u, c) => {
        if (typeof window.evalHunterCurveGpm === 'function') return window.evalHunterCurveGpm(u, c);
        if (u <= 0) return 0;
        return c === 'A' ? (10 + 0.35 * u) : (5 + 0.25 * u);
    };

    const maxW = Math.max(250, Math.ceil((Math.max(100, totalWsfu) * 1.25) / 50) * 50);
    const maxG = Math.max(80, Math.ceil(Math.max(evalCurve(maxW, 'A'), currentGpm) * 1.12 / 20) * 20);

    const getX = (u) => margins.left + (Math.min(maxW, Math.max(0, u)) / maxW) * w;
    const getY = (g) => margins.top + h - (Math.min(maxG, Math.max(0, g)) / maxG) * h;

    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
        const u = (maxW / 5) * i;
        const x = getX(u);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
    }
    for (let j = 0; j <= 4; j++) {
        const g = (maxG / 4) * j;
        const y = getY(g);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
    }
    ctx.stroke();

    ctx.strokeStyle = ct.text;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(margins.left, margins.top, w, h);

    // True Hunter Curve A (Flush Valves) & Curve B (Flush Tanks)
    ctx.beginPath();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = activeCurve === 'A' ? 3 : 1.8;
    for (let i = 0; i <= 90; i++) {
        const u = (maxW * i) / 90;
        const x = getX(u), y = getY(evalCurve(u, 'A'));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = activeCurve === 'B' ? 3 : 1.8;
    for (let i = 0; i <= 90; i++) {
        const u = (maxW * i) / 90;
        const x = getX(u), y = getY(evalCurve(u, 'B'));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = ct.text;
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
        const u = (maxW / 5) * i;
        ctx.fillText(Math.round(u).toString(), getX(u), margins.top + h + 16);
    }
    ctx.fillText("IPC Table E103.3(3) / ASPE / EIT Hunter's Curve — Total WSFU", margins.left + w / 2, margins.top + h + 34);

    for (let j = 0; j <= 4; j++) {
        const g = (maxG / 4) * j;
        const py = getY(g) + 4;
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(g)} GPM`, margins.left - 7, py);
        ctx.textAlign = 'left';
        ctx.fillText(`${(g * 0.06309).toFixed(1)} L/s`, margins.left + w + 7, py);
    }

    ctx.font = 'bold 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ef4444';
    ctx.fillText('● Curve A (Flush Valve)', margins.left + 10, margins.top + 16);
    ctx.fillStyle = '#06b6d4';
    ctx.fillText('● Curve B (Flush Tank / HW)', margins.left + 150, margins.top + 16);

    window._wsfuChartState = { totalWsfu, currentGpm, activeCurve, extraPoints, maxW, maxG, hoverU: window._wsfuChartState?.hoverU ?? null };
    if (!canvas.dataset.hoverBound) {
        canvas.dataset.hoverBound = 'true';
        canvas.style.cursor = 'crosshair';
        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            const s = window._wsfuChartState;
            if (!s) return;
            if (mx < m.left || mx > r.width - m.right || my < m.top || my > r.height - m.bottom) {
                if (s.hoverU !== null) {
                    s.hoverU = null;
                    drawWsfuChart(s.totalWsfu, s.currentGpm, s.activeCurve, s.extraPoints);
                }
                return;
            }
            const u = Math.max(0, Math.min(s.maxW, Math.round(((mx - m.left) / cw) * s.maxW)));
            if (s.hoverU !== u) {
                s.hoverU = u;
                drawWsfuChart(s.totalWsfu, s.currentGpm, s.activeCurve, s.extraPoints);
            }
        });
        canvas.addEventListener('mouseleave', () => {
            const s = window._wsfuChartState;
            if (s && s.hoverU !== null) {
                s.hoverU = null;
                drawWsfuChart(s.totalWsfu, s.currentGpm, s.activeCurve, s.extraPoints);
            }
        });
    }

    // Helper for markers (Total, Cold, Hot)
    const drawMarker = (u, g, color, label, dy = -10) => {
        if (!(u > 0 && g > 0)) return;
        const px = getX(u), py = getY(g);
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        ctx.font = 'bold 10px Inter, sans-serif';
        const tw = ctx.measureText(label).width + 10;
        const bx = Math.max(margins.left + 4, Math.min(margins.left + w - tw - 4, px - tw / 2));
        const by = Math.max(margins.top + 24, Math.min(margins.top + h - 20, py + dy - 8));
        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 17, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + 5, by + 8.5);
    };

    if (totalWsfu > 0 && currentGpm > 0) {
        const px = getX(totalWsfu), py = getY(currentGpm);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.beginPath();
        ctx.moveTo(px, margins.top + h);
        ctx.lineTo(px, py);
        ctx.lineTo(margins.left, py);
        ctx.stroke();
        ctx.restore();

        const placedMarkers = [];
        const placeMarkerOffset = (wsfuVal, gpmVal, preferredOff) => {
            const mx = getX(wsfuVal);
            const my = getY(gpmVal);
            const candidates = [preferredOff, 18, -18, 36, -36];
            for (const off of candidates) {
                const cy = Math.max(margins.top + 10, Math.min(margins.top + h - 10, my + off));
                const hits = placedMarkers.some(pm => Math.abs(pm.x - mx) < 105 && Math.abs(pm.y - cy) < 19);
                if (!hits) {
                    placedMarkers.push({ x: mx, y: cy });
                    return off;
                }
            }
            const fallback = preferredOff + placedMarkers.length * 18;
            placedMarkers.push({ x: mx, y: my + fallback });
            return fallback;
        };

        const totOff = placeMarkerOffset(totalWsfu, currentGpm, -16);
        drawMarker(totalWsfu, currentGpm, activeCurve === 'A' ? '#ef4444' : '#06b6d4', `Total ${currentGpm.toFixed(1)} GPM`, totOff);

        if (extraPoints && extraPoints.cwWsfu > 0 && Math.abs(extraPoints.cwWsfu - totalWsfu) > 2) {
            const cwOff = placeMarkerOffset(extraPoints.cwWsfu, extraPoints.cwGpm, 18);
            drawMarker(extraPoints.cwWsfu, extraPoints.cwGpm, '#3b82f6', `CW ${extraPoints.cwGpm.toFixed(1)} GPM`, cwOff);
        }
        if (extraPoints && extraPoints.hwWsfu > 0) {
            const hwOff = placeMarkerOffset(extraPoints.hwWsfu, extraPoints.hwGpm, 18);
            drawMarker(extraPoints.hwWsfu, extraPoints.hwGpm, '#f97316', `HW ${extraPoints.hwGpm.toFixed(1)} GPM`, hwOff);
        }
    }

    const hU = window._wsfuChartState?.hoverU;
    if (hU !== null && hU !== undefined) {
        const hx = getX(hU);
        const gA = evalCurve(hU, 'A');
        const gB = evalCurve(hU, 'B');
        const hyA = getY(gA);
        const hyB = getY(gB);

        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = ct.textMuted;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, margins.top + h);
        ctx.stroke();
        ctx.restore();

        [[hx, hyA, '#ef4444'], [hx, hyB, '#06b6d4']].forEach(([px, py, col]) => {
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = col;
            ctx.fill();
        });

        const t1 = `WSFU: ${hU} Units`;
        const t2 = `Curve A: ${gA.toFixed(1)} GPM (${(gA * 0.06309).toFixed(2)} L/s)`;
        const t3 = `Curve B: ${gB.toFixed(1)} GPM (${(gB * 0.06309).toFixed(2)} L/s)`;
        ctx.font = '600 10.5px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(t2).width, ctx.measureText(t3).width) + 20;
        const bh = 58;
        let tx = hx + 12;
        if (tx + bw > margins.left + w) tx = hx - bw - 12;
        const ty = Math.max(margins.top + 8, Math.min(margins.top + h - bh - 8, Math.min(hyA, hyB) - 18));

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = activeCurve === 'A' ? '#ef4444' : '#06b6d4';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tx, ty, bw, bh, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = 'bold 10.5px Inter, sans-serif';
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(t1, tx + 10, ty + 7);
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillStyle = '#ef4444';
        ctx.fillText(t2, tx + 10, ty + 23);
        ctx.fillStyle = '#06b6d4';
        ctx.fillText(t3, tx + 10, ty + 39);
    }

    ctx.restore();
}



function drawFireWaterChart(duration, volSprM3, volHoseM3, volSpM3, volMarginM3, volTotalM3, volTotalGal) {
    const canvas = document.getElementById('fireWaterChart');
    if (!isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 760, 320, { left: 64, right: 70, top: 32, bottom: 44 });
    const logicalW = dims.width;
    const logicalH = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const ct = beginThemedChart(ctx, logicalW, logicalH);
    const isDark = ct.isDark;

    const w = logicalW - margins.left - margins.right;
    const h = logicalH - margins.top - margins.bottom;

    const maxT = Math.max(30, duration);
    const maxV = Math.max(10, Math.ceil(volTotalM3 * 1.12 / 10) * 10);

    const getX = (t) => margins.left + (t / maxT) * w;
    const getY = (v) => margins.top + h - (v / maxV) * h;

    // Gridlines
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
        const v = (maxV / yTicks) * i;
        const y = getY(v);
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
    }
    const tStep = maxT <= 60 ? 10 : (maxT <= 120 ? 15 : 30);
    for (let t = 0; t <= maxT; t += tStep) {
        const x = getX(t);
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
    }
    ctx.stroke();

    // Stacked area fills from t = 0 to t = maxT
    const layers = [
        { label: 'Sprinkler', vEnd: volSprM3, fill: 'rgba(59, 130, 246, 0.28)', stroke: '#3b82f6' },
        { label: '+ Hose Stream', vEnd: volSprM3 + volHoseM3, fill: 'rgba(249, 115, 22, 0.25)', stroke: '#f97316' },
        { label: '+ Standpipe', vEnd: volSprM3 + volHoseM3 + volSpM3, fill: 'rgba(168, 85, 247, 0.25)', stroke: '#a855f7' },
        { label: 'Total w/ Tank Margin', vEnd: volTotalM3, fill: 'rgba(16, 185, 129, 0.22)', stroke: '#10b981' }
    ];

    let prevEnd = 0;
    layers.forEach(layer => {
        if (layer.vEnd <= prevEnd + 0.01) return;
        ctx.beginPath();
        ctx.moveTo(getX(0), getY(0));
        ctx.lineTo(getX(maxT), getY(layer.vEnd));
        ctx.lineTo(getX(maxT), getY(prevEnd));
        ctx.closePath();
        ctx.fillStyle = layer.fill;
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = 2.5;
        ctx.moveTo(getX(0), getY(0));
        ctx.lineTo(getX(maxT), getY(layer.vEnd));
        ctx.stroke();

        prevEnd = layer.vEnd;
    });

    // Axes Frame
    ctx.strokeStyle = ct.text;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(margins.left, margins.top, w, h);

    // Labels
    ctx.fillStyle = ct.text;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let t = 0; t <= maxT; t += tStep) {
        ctx.fillText(`${t}m`, getX(t), margins.top + h + 18);
    }
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText('Fire Duration Time (minutes)', margins.left + w / 2, margins.top + h + 36);

    // Left Y-Axis (m³) & Right Y-Axis (US Gallons)
    const isCompactFw = logicalW < 480;
    ctx.font = isCompactFw ? '600 9.5px Inter, sans-serif' : '600 11px Inter, sans-serif';
    for (let i = 0; i <= yTicks; i++) {
        const vM3 = (maxV / yTicks) * i;
        const vGal = Math.round((vM3 / 0.00378541178) / 100) * 100;
        const y = getY(vM3);
        ctx.textAlign = 'right';
        ctx.fillText(`${vM3.toFixed(0)} m³`, margins.left - 6, y + 4, margins.left - 8);
        ctx.textAlign = 'left';
        const galLabel = (isCompactFw && vGal >= 1000) ? `${(vGal / 1000).toFixed(1)}k` : `${vGal} gal`;
        ctx.fillText(galLabel, margins.left + w + 6, y + 4, Math.max(24, margins.right - 8));
    }

    // Final Total Endpoint Marker
    const endX = getX(maxT);
    const endY = getY(volTotalM3);
    ctx.beginPath();
    ctx.arc(endX, endY, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ct.textStrong;
    ctx.stroke();

    // Callout badge
    const badgeText = isCompactFw
        ? `Tank: ${volTotalM3.toFixed(1)} m³ (${(volTotalGal / 1000).toFixed(1)}k gal)`
        : `Required Tank: ${volTotalM3.toFixed(1)} m³ (${Math.round(volTotalGal).toLocaleString()} gal)`;
    ctx.font = isCompactFw ? 'bold 9.5px Inter, sans-serif' : 'bold 11px Inter, sans-serif';
    const bw = Math.min(Math.max(100, w - 12), ctx.measureText(badgeText).width + 16);
    const bx = Math.max(margins.left + 4, Math.min(margins.left + w - bw - 4, endX - bw - 12));
    const by = Math.max(margins.top + 8, endY - 12);
    ctx.fillStyle = ct.tooltipBg;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'left';
    ctx.fillText(badgeText, bx + 8, by + 15, bw - 14);

    window._fwChartState = { duration, volSprM3, volHoseM3, volSpM3, volMarginM3, volTotalM3, volTotalGal, hoverT: window._fwChartState?.hoverT ?? null };
    if (!canvas.dataset.hoverBound) {
        canvas.dataset.hoverBound = 'true';
        canvas.style.cursor = 'crosshair';
        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            if (mx < m.left || mx > r.width - m.right || my < m.top || my > r.height - m.bottom) {
                if (window._fwChartState?.hoverT !== null) {
                    window._fwChartState.hoverT = null;
                    const s = window._fwChartState;
                    drawFireWaterChart(s.duration, s.volSprM3, s.volHoseM3, s.volSpM3, s.volMarginM3, s.volTotalM3, s.volTotalGal);
                }
                return;
            }
            const s = window._fwChartState;
            const curMaxT = Math.max(30, s.duration);
            const t = Math.max(0, Math.min(curMaxT, Math.round(((mx - m.left) / cw) * curMaxT)));
            if (s.hoverT !== t) {
                s.hoverT = t;
                drawFireWaterChart(s.duration, s.volSprM3, s.volHoseM3, s.volSpM3, s.volMarginM3, s.volTotalM3, s.volTotalGal);
            }
        });
        canvas.addEventListener('mouseleave', () => {
            if (window._fwChartState && window._fwChartState.hoverT !== null) {
                window._fwChartState.hoverT = null;
                const s = window._fwChartState;
                drawFireWaterChart(s.duration, s.volSprM3, s.volHoseM3, s.volSpM3, s.volMarginM3, s.volTotalM3, s.volTotalGal);
            }
        });
    }

    const hT = window._fwChartState?.hoverT;
    if (hT !== null && hT !== undefined) {
        const frac = hT / maxT;
        const hx = getX(hT);
        const vTotAtT = volTotalM3 * frac;
        const vSprAtT = volSprM3 * frac;
        const vHoseAtT = volHoseM3 * frac;
        const hy = getY(vTotAtT);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, margins.top + h);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(hx, hy, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#10b981';
        ctx.fill();

        const l1 = `Elapsed: ${hT} min`;
        const l2 = `Total: ${vTotAtT.toFixed(1)} m³ (${Math.round(volTotalGal * frac).toLocaleString()} gal)`;
        const l3 = `Sprinkler: ${vSprAtT.toFixed(1)} m³ | Hose: ${vHoseAtT.toFixed(1)} m³`;
        ctx.font = '600 10.5px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(l2).width, ctx.measureText(l3).width) + 18;
        const bh = 54;
        let tx = hx + 12;
        if (tx + bw > margins.left + w) tx = hx - bw - 12;
        const ty = Math.max(margins.top + 28, hy - 30);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tx, ty, bw, bh, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(l1, tx + 9, ty + 6);
        ctx.fillStyle = '#10b981';
        ctx.fillText(l2, tx + 9, ty + 22);
        ctx.fillStyle = ct.textMuted;
        ctx.fillText(l3, tx + 9, ty + 37);
    }

    ctx.restore();
}

function drawPueChart(canvasId, curvePoints, activePoint) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas) || !Array.isArray(curvePoints) || curvePoints.length === 0) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(
        canvas,
        1000,
        380,
        { top: 34, right: 64, bottom: 48, left: 68 },
        { desktopAspect: 0.38 }
    );
    const logicalW = dims.width;
    const logicalH = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    let ct;

    ctx.save();
    ctx.scale(dpr, dpr);
    ct = beginThemedChart(ctx, logicalW, logicalH);
    const isDark = ct.isDark;

    const w = logicalW - margins.left - margins.right;
    const h = logicalH - margins.top - margins.bottom;

    const minX = 10, maxX = 100;
    const rawMaxPue = Math.max(...curvePoints.map(p => p.pue), 1.85);
    const minY = 1.00;
    const maxY = Math.max(1.80, Math.ceil(rawMaxPue * 10) / 10 + 0.10);

    const getX = (lf) => margins.left + ((lf - minX) / (maxX - minX)) * w;
    const getY = (val) => margins.top + h - ((val - minY) / (maxY - minY)) * h;

    // 1. Background Efficiency Tier Bands
    const tiers = [
        { from: 1.00, to: 1.20, label: 'World-Class / Hyperscale (≤ 1.20)', fill: isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.07)', text: '#10b981' },
        { from: 1.20, to: 1.40, label: 'High-Efficiency Modern DC (1.21–1.40)', fill: isDark ? 'rgba(20, 184, 166, 0.07)' : 'rgba(20, 184, 166, 0.06)', text: '#14b8a6' },
        { from: 1.40, to: 1.65, label: 'Standard Enterprise DC (1.41–1.65)', fill: isDark ? 'rgba(245, 158, 11, 0.07)' : 'rgba(245, 158, 11, 0.06)', text: '#f59e0b' },
        { from: 1.65, to: maxY, label: 'Legacy Facility (> 1.65)', fill: isDark ? 'rgba(244, 63, 94, 0.07)' : 'rgba(244, 63, 94, 0.05)', text: '#f43f5e' }
    ];

    tiers.forEach(t => {
        if (t.from >= maxY) return;
        const yTop = getY(Math.min(maxY, t.to));
        const yBot = getY(Math.max(minY, t.from));
        ctx.fillStyle = t.fill;
        ctx.fillRect(margins.left, yTop, w, Math.max(0, yBot - yTop));

        if (yBot - yTop >= 18) {
            ctx.font = '600 10px Inter, sans-serif';
            ctx.fillStyle = t.text;
            ctx.textAlign = 'right';
            ctx.fillText(t.label, margins.left + w - 8, yTop + 13);
        }
    });

    // 2. Gridlines & Axes
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = ct.textMuted;

    const yStep = (maxY - minY) > 1.2 ? 0.20 : 0.10;
    for (let yVal = minY; yVal <= maxY + 0.001; yVal += yStep) {
        const py = getY(yVal);
        ctx.beginPath();
        ctx.moveTo(margins.left, py);
        ctx.lineTo(margins.left + w, py);
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillText(yVal.toFixed(2), margins.left - 8, py + 4);

        // Right axis: DCiE (%)
        const dcie = (100 / yVal).toFixed(0) + '%';
        ctx.textAlign = 'left';
        ctx.fillText(dcie, margins.left + w + 8, py + 4);
    }

    for (let xVal = 10; xVal <= 100; xVal += 10) {
        const px = getX(xVal);
        ctx.beginPath();
        ctx.moveTo(px, margins.top);
        ctx.lineTo(px, margins.top + h);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillText(`${xVal}%`, px, margins.top + h + 18);
    }

    // Axis Titles
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'center';
    ctx.fillText('IT Equipment Load Factor (%)', margins.left + w / 2, margins.top + h + 38);

    ctx.save();
    ctx.translate(18, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Power Usage Effectiveness (PUE)', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(logicalW - 14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('DCiE Efficiency (%)', 0, 0);
    ctx.restore();

    // 3. Draw Partial Cooling PUE (pPUE) Dashed Curve
    ctx.beginPath();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.lfPct);
        const py = getY(Math.min(maxY, pt.pPUE));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Draw Total Facility PUE Solid Curve + Area Fill
    const grad = ctx.createLinearGradient(0, margins.top, 0, margins.top + h);
    grad.addColorStop(0, 'rgba(139, 92, 246, 0.26)');
    grad.addColorStop(1, 'rgba(139, 92, 246, 0.02)');

    ctx.beginPath();
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.lfPct);
        const py = getY(Math.min(maxY, pt.pue));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.lineTo(getX(curvePoints[curvePoints.length - 1].lfPct), margins.top + h);
    ctx.lineTo(getX(curvePoints[0].lfPct), margins.top + h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3.2;
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.lfPct);
        const py = getY(Math.min(maxY, pt.pue));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // 5. Active Operating Point Marker
    if (activePoint) {
        const ax = getX(activePoint.lfPct);
        const ay = getY(Math.min(maxY, activePoint.pue));

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, margins.top + h);
        ctx.lineTo(ax, ay);
        ctx.lineTo(margins.left, ay);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(ax, ay, 9, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(139, 92, 246, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ax, ay, 5.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#8b5cf6';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        const isCompactPue = logicalW < 480;
        const callout = isCompactPue
            ? `OP: ${activePoint.lfPct.toFixed(0)}% → PUE ${activePoint.pue.toFixed(2)}`
            : `Operating Point: ${activePoint.lfPct.toFixed(0)}% Load → PUE ${activePoint.pue.toFixed(2)} (pPUE ${activePoint.pue !== undefined ? activePoint.pPUE.toFixed(2) : ''})`;
        ctx.font = isCompactPue ? 'bold 9.5px Inter, sans-serif' : 'bold 11px Inter, sans-serif';
        const cw = Math.min(Math.max(100, w - 12), ctx.measureText(callout).width + 16);
        let cx = ax + 12;
        if (cx + cw > margins.left + w - 4) cx = ax - cw - 12;
        cx = Math.max(margins.left + 4, Math.min(margins.left + w - cw - 4, cx));
        const cy = Math.max(margins.top + 8, ay - 28);

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, 22, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.fillText(callout, cx + 8, cy + 15, cw - 14);
    }

    // 6. Interactive Hover & Click-to-Select Load Factor
    window._pueChartState = {
        curvePoints,
        activePoint,
        hoverLf: window._pueChartState?.hoverLf ?? null
    };

    if (!canvas.dataset.pueBound) {
        canvas.dataset.pueBound = 'true';
        canvas.style.cursor = 'pointer';

        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            if (mx < m.left || mx > r.width - m.right || my < m.top || my > r.height - m.bottom) {
                if (window._pueChartState?.hoverLf !== null) {
                    window._pueChartState.hoverLf = null;
                    drawPueChart(canvasId, window._pueChartState.curvePoints, window._pueChartState.activePoint);
                }
                return;
            }
            const rawLf = minX + ((mx - m.left) / cw) * (maxX - minX);
            const snappedLf = Math.max(10, Math.min(100, Math.round(rawLf / 2) * 2));
            if (window._pueChartState.hoverLf !== snappedLf) {
                window._pueChartState.hoverLf = snappedLf;
                drawPueChart(canvasId, window._pueChartState.curvePoints, window._pueChartState.activePoint);
            }
        });

        canvas.addEventListener('mouseleave', () => {
            if (window._pueChartState && window._pueChartState.hoverLf !== null) {
                window._pueChartState.hoverLf = null;
                drawPueChart(canvasId, window._pueChartState.curvePoints, window._pueChartState.activePoint);
            }
        });

        canvas.addEventListener('click', () => {
            const hLf = window._pueChartState?.hoverLf;
            if (hLf && typeof setPueLoadFactor === 'function') {
                setPueLoadFactor(hLf);
            }
        });
    }

    const hLf = window._pueChartState?.hoverLf;
    if (hLf !== null && hLf !== undefined) {
        const hPt = curvePoints.find(p => Math.abs(p.lfPct - hLf) < 1.1);
        if (hPt) {
            const hx = getX(hPt.lfPct);
            const hy = getY(Math.min(maxY, hPt.pue));

            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
            ctx.beginPath();
            ctx.moveTo(hx, margins.top);
            ctx.lineTo(hx, margins.top + h);
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.arc(hx, hy, 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();

            const t1 = `IT Load Factor: ${hPt.lfPct.toFixed(0)}% (${hPt.pItActualKw.toFixed(0)} kW IT)`;
            const t2 = `Total PUE: ${hPt.pue.toFixed(2)} • Cooling pPUE: ${hPt.pPUE.toFixed(2)} • DCiE: ${hPt.dciePct.toFixed(1)}%`;
            const t3 = `Cooling: ${hPt.pCoolingTotalKw.toFixed(1)} kW • Elec Loss: ${hPt.pElecOverheadKw.toFixed(1)} kW (Click to set)`;

            ctx.font = '600 10.5px Inter, sans-serif';
            const bw = Math.max(ctx.measureText(t2).width, ctx.measureText(t3).width) + 18;
            const bh = 54;
            let bx = hx + 12;
            if (bx + bw > margins.left + w) bx = hx - bw - 12;
            const by = Math.max(margins.top + 6, Math.min(margins.top + h - bh - 6, hy - 28));

            ctx.fillStyle = ct.tooltipBg;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillStyle = ct.textStrong;
            ctx.fillText(t1, bx + 9, by + 6);
            ctx.fillStyle = '#8b5cf6';
            ctx.fillText(t2, bx + 9, by + 22);
            ctx.fillStyle = ct.textMuted;
            ctx.fillText(t3, bx + 9, by + 37);
        }
    }

    ctx.restore();
}

function drawWueChart(canvasId, curvePoints, activePoint) {
    const canvas = document.getElementById(canvasId);
    if (!isCanvasVisible(canvas) || !Array.isArray(curvePoints) || curvePoints.length === 0) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(
        canvas,
        1000,
        380,
        { top: 34, right: 68, bottom: 48, left: 68 },
        { desktopAspect: 0.38 }
    );
    const logicalW = dims.width;
    const logicalH = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    let ct;

    ctx.save();
    ctx.scale(dpr, dpr);
    ct = beginThemedChart(ctx, logicalW, logicalH);
    const isDark = ct.isDark;

    const w = logicalW - margins.left - margins.right;
    const h = logicalH - margins.top - margins.bottom;

    const minX = 0, maxX = 100;
    const rawMaxWue = Math.max(...curvePoints.map(p => p.wueSite), 1.85);
    const minWue = 0.0;
    const maxWue = Math.max(2.0, Math.ceil(rawMaxWue * 5) / 5 + 0.20);

    const rawMaxPue = Math.max(...curvePoints.map(p => p.pueEst), 1.65);
    const minPue = 1.00;
    const maxPue = Math.max(1.70, Math.ceil(rawMaxPue * 10) / 10 + 0.10);

    const getX = (share) => margins.left + ((share - minX) / (maxX - minX)) * w;
    const getYWue = (val) => margins.top + h - ((val - minWue) / (maxWue - minWue)) * h;
    const getYPue = (val) => margins.top + h - ((val - minPue) / (maxPue - minPue)) * h;

    // 1. Background WUE Efficiency Tier Bands
    const tiers = [
        { from: 0.00, to: 0.50, label: 'Ultra-Low Water (≤ 0.50 L/kWh)', fill: isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.07)', text: '#10b981' },
        { from: 0.50, to: 1.20, label: 'Water-Efficient (0.51–1.20)', fill: isDark ? 'rgba(14, 165, 233, 0.07)' : 'rgba(14, 165, 233, 0.06)', text: '#0ea5e9' },
        { from: 1.20, to: 1.80, label: 'Typical Cooling Tower (1.21–1.80)', fill: isDark ? 'rgba(245, 158, 11, 0.07)' : 'rgba(245, 158, 11, 0.06)', text: '#f59e0b' },
        { from: 1.80, to: maxWue, label: 'Water-Intensive (> 1.80)', fill: isDark ? 'rgba(244, 63, 94, 0.07)' : 'rgba(244, 63, 94, 0.05)', text: '#f43f5e' }
    ];

    tiers.forEach(t => {
        if (t.from >= maxWue) return;
        const yTop = getYWue(Math.min(maxWue, t.to));
        const yBot = getYWue(Math.max(minWue, t.from));
        ctx.fillStyle = t.fill;
        ctx.fillRect(margins.left, yTop, w, Math.max(0, yBot - yTop));
        if (yBot - yTop >= 18) {
            ctx.font = '600 10px Inter, sans-serif';
            ctx.fillStyle = t.text;
            ctx.textAlign = 'right';
            ctx.fillText(t.label, margins.left + w - 8, yTop + 13);
        }
    });

    // 2. Gridlines & Dual Axes (Left: Site WUE, Right: Est. PUE)
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.font = '600 11px Inter, sans-serif';

    const yDivs = 5;
    for (let i = 0; i <= yDivs; i++) {
        const frac = i / yDivs;
        const wueVal = minWue + frac * (maxWue - minWue);
        const pueVal = minPue + frac * (maxPue - minPue);
        const py = getYWue(wueVal);

        ctx.beginPath();
        ctx.moveTo(margins.left, py);
        ctx.lineTo(margins.left + w, py);
        ctx.stroke();

        ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.textAlign = 'right';
        ctx.fillText(wueVal.toFixed(2), margins.left - 8, py + 4);

        ctx.fillStyle = isDark ? '#a78bfa' : '#7c3aed';
        ctx.textAlign = 'left';
        ctx.fillText(pueVal.toFixed(2), margins.left + w + 8, py + 4);
    }

    ctx.fillStyle = ct.textMuted;
    for (let xVal = 0; xVal <= 100; xVal += 10) {
        const px = getX(xVal);
        ctx.beginPath();
        ctx.moveTo(px, margins.top);
        ctx.lineTo(px, margins.top + h);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillText(`${xVal}%`, px, margins.top + h + 18);
    }

    // Axis Titles
    const isCompactWue = logicalW < 480;
    ctx.font = isCompactWue ? 'bold 10px Inter, sans-serif' : 'bold 12px Inter, sans-serif';
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'center';
    ctx.fillText(
        isCompactWue ? 'Water-Cooled Share (% — Remainder Air)' : 'Water-Cooled Share of Room Load (% — Remainder is Air-Cooled)',
        margins.left + w / 2,
        margins.top + h + (isCompactWue ? 34 : 38),
        Math.max(140, logicalW - 16)
    );

    ctx.save();
    ctx.translate(18, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
    ctx.fillText('Site WUE (L / kWh IT)', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(logicalW - 14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = isDark ? '#a78bfa' : '#7c3aed';
    ctx.fillText('Estimated PUE (Energy)', 0, 0);
    ctx.restore();

    // 3. Draw Estimated PUE Dashed Curve (Right Axis)
    ctx.beginPath();
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 4]);
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.xSharePct);
        const py = getYPue(Math.min(maxPue, Math.max(minPue, pt.pueEst)));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Draw Site WUE Solid Curve + Area Fill (Left Axis)
    const grad = ctx.createLinearGradient(0, margins.top, 0, margins.top + h);
    grad.addColorStop(0, 'rgba(14, 165, 233, 0.28)');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0.02)');

    ctx.beginPath();
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.xSharePct);
        const py = getYWue(Math.min(maxWue, pt.wueSite));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.lineTo(getX(curvePoints[curvePoints.length - 1].xSharePct), margins.top + h);
    ctx.lineTo(getX(curvePoints[0].xSharePct), margins.top + h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 3.2;
    curvePoints.forEach((pt, idx) => {
        const px = getX(pt.xSharePct);
        const py = getYWue(Math.min(maxWue, pt.wueSite));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // 5. Active Operating Point Marker
    if (activePoint) {
        const ax = getX(activePoint.xSharePct);
        const ayWue = getYWue(Math.min(maxWue, activePoint.wueSite));
        const ayPue = getYPue(Math.min(maxPue, Math.max(minPue, activePoint.pueEst)));

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ct.textStrong;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, margins.top + h);
        ctx.lineTo(ax, Math.min(ayWue, ayPue));
        ctx.stroke();
        ctx.restore();

        // PUE active dot
        ctx.beginPath();
        ctx.arc(ax, ayPue, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#8b5cf6';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        // WUE active glow + dot
        ctx.beginPath();
        ctx.arc(ax, ayWue, 9, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ax, ayWue, 5.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#0ea5e9';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        const callout = `Active: WUE ${activePoint.wueSite.toFixed(2)} L/kWh • PUE ${activePoint.pueEst.toFixed(2)} (${activePoint.totalM3h.toFixed(2)} m³/h)`;
        ctx.font = 'bold 11px Inter, sans-serif';
        const cw = ctx.measureText(callout).width + 16;
        let cx = ax + 12;
        if (cx + cw > margins.left + w - 6) cx = ax - cw - 12;
        cx = Math.max(margins.left + 6, Math.min(margins.left + w - cw - 6, cx));
        const cy = Math.max(margins.top + 8, Math.min(margins.top + h - 28, ayWue - 28));

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, 22, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.fillText(callout, cx + 8, cy + 15);
    }

    // 6. Interactive Hover & Click-to-Set Water-Cooled Ratio
    window._wueChartState = {
        curvePoints,
        activePoint,
        hoverShare: window._wueChartState?.hoverShare ?? null
    };

    if (!canvas.dataset.wueBound) {
        canvas.dataset.wueBound = 'true';
        canvas.style.cursor = 'pointer';

        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const m = canvas._magicMargins || margins;
            const cw = r.width - m.left - m.right;
            if (mx < m.left || mx > r.width - m.right || my < m.top || my > r.height - m.bottom) {
                if (window._wueChartState?.hoverShare !== null) {
                    window._wueChartState.hoverShare = null;
                    drawWueChart(canvasId, window._wueChartState.curvePoints, window._wueChartState.activePoint);
                }
                return;
            }
            const rawShare = minX + ((mx - m.left) / cw) * (maxX - minX);
            const snapped = Math.max(0, Math.min(100, Math.round(rawShare / 5) * 5));
            if (window._wueChartState.hoverShare !== snapped) {
                window._wueChartState.hoverShare = snapped;
                drawWueChart(canvasId, window._wueChartState.curvePoints, window._wueChartState.activePoint);
            }
        });

        canvas.addEventListener('mouseleave', () => {
            if (window._wueChartState && window._wueChartState.hoverShare !== null) {
                window._wueChartState.hoverShare = null;
                drawWueChart(canvasId, window._wueChartState.curvePoints, window._wueChartState.activePoint);
            }
        });

        canvas.addEventListener('click', () => {
            const hShare = window._wueChartState?.hoverShare;
            if (hShare !== null && hShare !== undefined && typeof setWueWaterShareOfRoom === 'function') {
                setWueWaterShareOfRoom(hShare);
            }
        });
    }

    const hShare = window._wueChartState?.hoverShare;
    if (hShare !== null && hShare !== undefined) {
        const hPt = curvePoints.find(p => Math.abs(p.xSharePct - hShare) < 2.6);
        if (hPt) {
            const hx = getX(hPt.xSharePct);
            const hy = getYWue(Math.min(maxWue, hPt.wueSite));

            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
            ctx.beginPath();
            ctx.moveTo(hx, margins.top);
            ctx.lineTo(hx, margins.top + h);
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.arc(hx, hy, 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();

            const t1 = `Mix: ${Math.round(hPt.pctWater)}% Water / ${Math.round(hPt.pctAir)}% Air / ${Math.round(hPt.pctDlc)}% DLC`;
            const t2 = `Site WUE: ${hPt.wueSite.toFixed(2)} L/kWh • Source WUE: ${hPt.wueSource.toFixed(2)} • Est. PUE: ${hPt.pueEst.toFixed(2)}`;
            const t3 = `Flow: ${hPt.totalM3h.toFixed(2)} m³/h • ${Math.round(hPt.totalM3y).toLocaleString('en-US')} m³/yr (Click to apply)`;

            ctx.font = '600 10.5px Inter, sans-serif';
            const bw = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width, ctx.measureText(t3).width) + 18;
            const bh = 54;
            let bx = hx + 12;
            if (bx + bw > margins.left + w) bx = hx - bw - 12;
            const by = Math.max(margins.top + 6, Math.min(margins.top + h - bh - 6, hy - 28));

            ctx.fillStyle = ct.tooltipBg;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillStyle = ct.textStrong;
            ctx.fillText(t1, bx + 9, by + 6);
            ctx.fillStyle = '#0ea5e9';
            ctx.fillText(t2, bx + 9, by + 22);
            ctx.fillStyle = ct.textMuted;
            ctx.fillText(t3, bx + 9, by + 37);
        }
    }

    ctx.restore();
}

function drawFirePumpCurve(canvasId, res) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !res || !isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 680, 330, { left: 66, right: 24, top: 28, bottom: 48 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const isDark = ct.isDark;
    const w = width - margins.left - margins.right;
    const h = height - margins.top - margins.bottom;

    const qRated = res.pump.ratedPumpGpm || 500;
    const pRated = res.pump.ratedPumpPsi || 80;
    const pChurn = res.pump.churnPsi || (pRated * 1.2);
    const p150 = res.pump.peak150Psi || (pRated * 0.68);
    const qReq = res.supply.qTotalDemandGpm || (qRated * 0.85);
    const pReq = res.hydraulics.requiredPressurePsi || (pRated * 0.9);
    const pStatic = res.hydraulics.elevPsi || 0;

    const maxQ = Math.max(qRated * 1.65, qReq * 1.25);
    const maxP = Math.max(res.pump.maxChurnLimitPsi * 1.12, pReq * 1.25, 100);

    const getX = (q) => margins.left + (Math.min(maxQ, Math.max(0, q)) / maxQ) * w;
    const getY = (p) => margins.top + h - (Math.min(maxP, Math.max(0, p)) / maxP) * h;

    // Smooth quadratic through (0, pChurn), (qRated, pRated), (1.5*qRated, p150)
    const pumpHeadAt = (q) => {
        const u = q / qRated;
        if (u <= 0) return pChurn;
        // Lagrange interpolation at u = 0, 1, 1.5
        const l0 = ((u - 1) * (u - 1.5)) / ((0 - 1) * (0 - 1.5));
        const l1 = ((u - 0) * (u - 1.5)) / ((1 - 0) * (1 - 1.5));
        const l2 = ((u - 0) * (u - 1)) / ((1.5 - 0) * (1.5 - 1));
        return Math.max(0, pChurn * l0 + pRated * l1 + p150 * l2);
    };
    const kSys = qReq > 0 ? Math.max(0, pReq - pStatic) / Math.pow(qReq, 1.85) : 0;
    const sysHeadAt = (q) => pStatic + kSys * Math.pow(Math.max(0, q), 1.85);

    // 1. Gridlines
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
        const pv = (maxP / yTicks) * i;
        const py = getY(pv);
        ctx.moveTo(margins.left, py);
        ctx.lineTo(margins.left + w, py);
        ctx.fillStyle = ct.textMuted;
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${Math.round(pv)} psi`, margins.left - 8, py);
    }
    const xTicks = 5;
    for (let i = 0; i <= xTicks; i++) {
        const qv = (maxQ / xTicks) * i;
        const px = getX(qv);
        ctx.moveTo(px, margins.top);
        ctx.lineTo(px, margins.top + h);
        ctx.fillStyle = ct.textMuted;
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`${Math.round(qv)}`, px, margins.top + h + 7);
    }
    ctx.stroke();

    ctx.strokeStyle = ct.textMuted;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(margins.left, margins.top, w, h);

    // Axis titles
    ctx.fillStyle = ct.text;
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Flow Rate (US GPM)', margins.left + w / 2, margins.top + h + 27);

    // 2. NFPA 20 Churn Limit Dashed Line (140%)
    const churnLimY = getY(res.pump.maxChurnLimitPsi);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(margins.left, churnLimY);
    ctx.lineTo(margins.left + w, churnLimY);
    ctx.stroke();
    ctx.restore();
    const isCompactPump = width < 480;
    ctx.fillStyle = '#f59e0b';
    ctx.font = isCompactPump ? 'bold 9.5px Inter, sans-serif' : 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
        isCompactPump ? `Max 140% Churn (${Math.round(res.pump.maxChurnLimitPsi)} psi)` : `NFPA 20 Max 140% Churn (${Math.round(res.pump.maxChurnLimitPsi)} psi)`,
        margins.left + w - 6,
        Math.max(margins.top + 12, churnLimY - 3)
    );

    // 3. System Resistance Curve
    ctx.beginPath();
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2.4;
    for (let i = 0; i <= 40; i++) {
        const q = (maxQ * 0.92 * i) / 40;
        const p = sysHeadAt(q);
        if (p > maxP * 1.05 && i > 0) break;
        const x = getX(q);
        const y = getY(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 4. NFPA 20 Pump Curve (0 to 150%+ flow)
    ctx.beginPath();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 50; i++) {
        const q = (qRated * 1.55 * i) / 50;
        const p = pumpHeadAt(q);
        const x = getX(q);
        const y = getY(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 5. Key Markers (100% Rated, 150% Peak, Required Demand Point) with collision-avoidance
    const placedPumpLabels = [];
    const drawDot = (q, p, color, label, alignRight = false) => {
        const x = getX(q);
        const y = getY(p);
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        ctx.font = isCompactPump ? 'bold 9.5px Inter, sans-serif' : 'bold 10px Inter, sans-serif';
        const tw = Math.min(w - 12, ctx.measureText(label).width);
        const lh = 13;
        let lx = alignRight ? (x - 8 - tw) : (x + 8);
        if (lx + tw > margins.left + w - 4) lx = x - 8 - tw;
        lx = Math.max(margins.left + 4, Math.min(margins.left + w - tw - 4, lx));

        const yOffsets = [-18, 8, -32, 22, -46];
        let ly = Math.max(margins.top + 4, y - 18);
        for (const dy of yOffsets) {
            const candY = Math.max(margins.top + 4, Math.min(margins.top + h - lh - 2, y + dy));
            const overlaps = placedPumpLabels.some(r =>
                Math.min(lx + tw, r.x + r.w) - Math.max(lx, r.x) > 2 &&
                Math.min(candY + lh, r.y + r.h) - Math.max(candY, r.y) > 2
            );
            if (!overlaps) {
                ly = candY;
                break;
            }
        }
        placedPumpLabels.push({ x: lx, y: ly, w: tw, h: lh });

        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, lx, ly, w - 12);
    };

    drawDot(0, pChurn, '#ef4444', `Churn ${Math.round(pChurn)} psi`);
    drawDot(qRated, pRated, '#ef4444', isCompactPump ? `Rated: ${qRated} GPM @ ${pRated}` : `100% Rated: ${qRated} GPM @ ${pRated} psi`, isCompactPump);
    drawDot(qRated * 1.5, p150, '#ef4444', isCompactPump ? `150%: ${Math.round(qRated * 1.5)} @ ${Math.round(p150)}` : `150%: ${Math.round(qRated * 1.5)} GPM @ ${Math.round(p150)} psi`, true);
    drawDot(qReq, pReq, '#0ea5e9', isCompactPump ? `Req: ${Math.round(qReq)} @ ${Math.round(pReq)} psi` : `Req: ${Math.round(qReq)} GPM @ ${Math.round(pReq)} psi`);

    // 6. Interactive Hover State
    window._sprinklerPumpChartState = {
        res, pumpHeadAt, sysHeadAt, maxQ, maxP, margins, w, h,
        hoverQ: window._sprinklerPumpChartState?.hoverQ ?? null
    };

    if (!canvas.dataset.pumpBound) {
        canvas.dataset.pumpBound = 'true';
        canvas.style.cursor = 'crosshair';
        canvas.addEventListener('mousemove', (e) => {
            const st = window._sprinklerPumpChartState;
            if (!st) return;
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const cw = r.width - st.margins.left - st.margins.right;
            if (mx < st.margins.left || mx > r.width - st.margins.right || my < st.margins.top || my > r.height - st.margins.bottom) {
                if (st.hoverQ !== null) {
                    st.hoverQ = null;
                    drawFirePumpCurve(canvasId, st.res);
                }
                return;
            }
            const qHover = Math.max(0, Math.min(st.res.pump.ratedPumpGpm * 1.55, ((mx - st.margins.left) / cw) * st.maxQ));
            st.hoverQ = qHover;
            drawFirePumpCurve(canvasId, st.res);
        });
        canvas.addEventListener('mouseleave', () => {
            const st = window._sprinklerPumpChartState;
            if (st && st.hoverQ !== null) {
                st.hoverQ = null;
                drawFirePumpCurve(canvasId, st.res);
            }
        });
    }

    const hq = window._sprinklerPumpChartState?.hoverQ;
    if (hq !== null && hq !== undefined) {
        const hx = getX(hq);
        const hpPump = pumpHeadAt(hq);
        const hpSys = sysHeadAt(hq);
        const hy = getY(hpPump);

        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = ct.textMuted;
        ctx.beginPath();
        ctx.moveTo(hx, margins.top);
        ctx.lineTo(hx, margins.top + h);
        ctx.stroke();
        ctx.restore();

        const line1 = `Flow: ${Math.round(hq)} GPM (${Math.round(hq * 3.785)} LPM)`;
        const line2 = `Pump: ${hpPump.toFixed(1)} psi (${(hpPump * 0.06895).toFixed(2)} bar) | Sys: ${hpSys.toFixed(1)} psi`;
        ctx.font = '600 10.5px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 16;
        const bh = 38;
        let bx = hx + 10;
        if (bx + bw > margins.left + w) bx = hx - bw - 10;
        const by = Math.max(margins.top + 6, Math.min(margins.top + h - bh - 6, hy - 20));

        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(line1, bx + 8, by + 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillText(line2, bx + 8, by + 20);
    }

    ctx.restore();
}

function drawOpenChannelChart(canvasId, res) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !res || !isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 680, 330, { left: 66, right: 60, top: 30, bottom: 48 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const isDark = ct.isDark;
    const w = width - margins.left - margins.right;
    const h = height - margins.top - margins.bottom;

    const p = res.project;
    const widthM = p.widthMm / 1000;
    const depthM = p.depthMm / 1000;
    const isLevel = res.hydraulics.isLevelGutter;

    const pts = [];
    let maxQ = Math.max(5, res.rainfall.qDesignLps * 1.15, res.hydraulics.qFullLps * 1.1);
    let maxV = Math.max(1.2, res.hydraulics.velMs * 1.2);

    for (let i = 1; i <= 40; i++) {
        const pct = (i / 40) * 100;
        const yM = (pct / 100) * depthM;
        const geom = typeof calcSectionGeomAtDepth === 'function' ? calcSectionGeomAtDepth(p.shape, widthM, depthM, p.sideSlopeZ, yM) : { areaM2: 0.01 };
        let q = 0;
        if (isLevel) {
            if (typeof calcBsEnLevelGutterCap === 'function') {
                q = calcBsEnLevelGutterCap(p.shape, p.widthMm, p.depthMm, p.sideSlopeZ, p.lengthM, yM * 1000).QL;
            }
        } else if (typeof calcManningFlowLps === 'function') {
            q = calcManningFlowLps(p.shape, widthM, depthM, p.sideSlopeZ, yM, p.slopePct, p.manningN);
        }
        const v = geom.areaM2 > 0 ? (q / 1000) / geom.areaM2 : 0;
        maxQ = Math.max(maxQ, q * 1.08);
        maxV = Math.max(maxV, v * 1.15);
        pts.push({ pct, depthMm: yM * 1000, q, v });
    }

    const getX = (pct) => margins.left + (Math.min(100, Math.max(0, pct)) / 100) * w;
    const getYQ = (q) => margins.top + h - (Math.min(maxQ, Math.max(0, q)) / maxQ) * h;
    const getYV = (v) => margins.top + h - (Math.min(maxV, Math.max(0, v)) / maxV) * h;

    // 1. Gridlines
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
        const qv = (maxQ / 5) * i;
        const vv = (maxV / 5) * i;
        const py = getYQ(qv);
        ctx.moveTo(margins.left, py);
        ctx.lineTo(margins.left + w, py);

        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillStyle = '#0ea5e9';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${qv >= 100 ? Math.round(qv) : qv.toFixed(1)}`, margins.left - 8, py);

        ctx.fillStyle = '#f59e0b';
        ctx.textAlign = 'left';
        ctx.fillText(`${vv.toFixed(2)}`, margins.left + w + 8, py);
    }
    for (let pct = 0; pct <= 100; pct += 20) {
        const px = getX(pct);
        ctx.moveTo(px, margins.top);
        ctx.lineTo(px, margins.top + h);
        ctx.fillStyle = ct.textMuted;
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`${pct}%`, px, margins.top + h + 7);
    }
    ctx.stroke();

    ctx.strokeStyle = ct.textMuted;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(margins.left, margins.top, w, h);

    // Axis Titles
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillStyle = ct.text;
    ctx.textAlign = 'center';
    ctx.fillText('Water Fill Depth Ratio (y / H %)', margins.left + w / 2, margins.top + h + 27);

    ctx.save();
    ctx.fillStyle = '#0ea5e9';
    ctx.translate(16, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Discharge Capacity Q (L/s)', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#f59e0b';
    ctx.translate(width - 14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Velocity V (m/s)', 0, 0);
    ctx.restore();

    // 2. Vertical Allowable Fill Limit
    const allowPct = Math.min(100, (res.hydraulics.yAllowLimitMm / p.depthMm) * 100);
    const allowX = getX(allowPct);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(allowX, margins.top);
    ctx.lineTo(allowX, margins.top + h);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`Max Fill (${Math.round(allowPct)}%)`, Math.max(margins.left + 80, allowX - 4), margins.top + 5);

    // 3. Self-Cleansing Velocity Reference (0.60 m/s)
    if (!isLevel && 0.60 <= maxV) {
        const vMinY = getYV(0.60);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(margins.left, vMinY);
        ctx.lineTo(margins.left + w, vMinY);
        ctx.stroke();
        ctx.restore();
    }

    // 4. Velocity Curve (Amber)
    ctx.beginPath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.4;
    pts.forEach((pt, idx) => {
        const x = getX(pt.pct);
        const y = getYV(pt.v);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 5. Discharge Q Curve (Cyan)
    ctx.beginPath();
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 3;
    pts.forEach((pt, idx) => {
        const x = getX(pt.pct);
        const y = getYQ(pt.q);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 6. Active Operating Point
    const actPct = Math.min(100, Math.max(0, res.hydraulics.fillPct));
    const ax = getX(actPct);
    const ayQ = getYQ(res.rainfall.qDesignLps);
    const ayV = getYV(res.hydraulics.velMs);

    ctx.beginPath();
    ctx.arc(ax, ayV, 4.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ax, ayQ, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#0ea5e9';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ct.textStrong;
    ctx.stroke();

    // Active Callout Pill (clamped safely inside plot bounds)
    const activeTxt = `Design: ${Math.round(actPct)}% (${Math.round(res.hydraulics.yNormalMm)} mm) • ${res.rainfall.qDesignLps.toFixed(1)} L/s • ${res.hydraulics.velMs.toFixed(2)} m/s`;
    ctx.font = 'bold 10.5px Inter, sans-serif';
    const aw = ctx.measureText(activeTxt).width + 14;
    const axBox = Math.max(margins.left + 6, Math.min(margins.left + w - aw - 6, ax - aw / 2));
    const ayBox = margins.top + h - 28;
    ctx.fillStyle = ct.tooltipBg;
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(axBox, ayBox, aw, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeTxt, axBox + 7, ayBox + 11);

    // 7. Interactive Hover Tooltip
    window._openChannelChartState = { res, pts, margins, w, h, maxQ, maxV, hoverPct: window._openChannelChartState?.hoverPct ?? null };
    if (!canvas.dataset.ocBound) {
        canvas.dataset.ocBound = 'true';
        canvas.style.cursor = 'crosshair';
        canvas.addEventListener('mousemove', (e) => {
            const st = window._openChannelChartState;
            if (!st) return;
            const r = canvas.getBoundingClientRect();
            const mx = e.clientX - r.left;
            const my = e.clientY - r.top;
            const cw = r.width - st.margins.left - st.margins.right;
            if (mx < st.margins.left || mx > r.width - st.margins.right || my < st.margins.top || my > r.height - st.margins.bottom) {
                if (st.hoverPct !== null) {
                    st.hoverPct = null;
                    drawOpenChannelChart(canvasId, st.res);
                }
                return;
            }
            st.hoverPct = Math.max(2.5, Math.min(100, ((mx - st.margins.left) / cw) * 100));
            drawOpenChannelChart(canvasId, st.res);
        });
        canvas.addEventListener('mouseleave', () => {
            const st = window._openChannelChartState;
            if (st && st.hoverPct !== null) {
                st.hoverPct = null;
                drawOpenChannelChart(canvasId, st.res);
            }
        });
    }

    const hp = window._openChannelChartState?.hoverPct;
    if (hp !== null && hp !== undefined) {
        const nearest = pts.reduce((a, b) => Math.abs(b.pct - hp) < Math.abs(a.pct - hp) ? b : a, pts[0]);
        if (nearest) {
            const hx = getX(nearest.pct);
            const hy = getYQ(nearest.q);
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = ct.textMuted;
            ctx.beginPath();
            ctx.moveTo(hx, margins.top);
            ctx.lineTo(hx, margins.top + h);
            ctx.stroke();
            ctx.restore();

            const t1 = `Fill: ${Math.round(nearest.pct)}% (y = ${Math.round(nearest.depthMm)} mm)`;
            const t2 = `Q = ${nearest.q.toFixed(1)} L/s (${(nearest.q * 3.6).toFixed(1)} m³/h) | V = ${nearest.v.toFixed(2)} m/s`;
            ctx.font = '600 10.5px Inter, sans-serif';
            const bw = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width) + 16;
            const bh = 38;
            let bx = hx + 10;
            if (bx + bw > margins.left + w) bx = hx - bw - 10;
            const by = Math.max(margins.top + 6, Math.min(margins.top + h - bh - 34, hy - 20));
            ctx.fillStyle = ct.tooltipBg;
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 6);
            ctx.fill();
            ctx.stroke();
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillStyle = ct.textStrong;
            ctx.fillText(t1, bx + 8, by + 5);
            ctx.fillStyle = '#0ea5e9';
            ctx.fillText(t2, bx + 8, by + 20);
        }
    }

    ctx.restore();
}

function drawPumpPowerChart(canvasId, sol) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !sol || !isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 760, 320, { left: 58, right: 24, top: 28, bottom: 44 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;
    const isCompact = dims.isCompact;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);
    const isDark = ct.isDark;

    const w = width - margins.left - margins.right;
    const h = height - margins.top - margins.bottom;

    const qBase = Math.max(0.5, sol.qLps || 25);
    const maxQ = qBase * 1.40;
    const maxP = Math.max(2, (sol.recMotor?.kw || 15) * 1.18, (sol.brakeKw || 10) * 1.45);

    const getX = (q) => margins.left + (q / maxQ) * w;
    const getY = (p) => margins.top + h - (p / maxP) * h;

    // 1. Gridlines & Ticks
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.font = isCompact ? '600 9.5px Inter, sans-serif' : '600 11px Inter, sans-serif';
    ctx.fillStyle = ct.textMuted;

    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
        const pv = (maxP / yTicks) * i;
        const y = getY(pv);
        ctx.beginPath();
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(pv >= 10 ? pv.toFixed(0) : pv.toFixed(1), margins.left - 6, y);
    }

    const xTicks = isCompact ? 4 : 6;
    for (let i = 0; i <= xTicks; i++) {
        const qv = (maxQ / xTicks) * i;
        const x = getX(qv);
        ctx.beginPath();
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(qv >= 10 ? qv.toFixed(0) : qv.toFixed(1), x, margins.top + h + 8);
    }

    ctx.font = isCompact ? 'bold 10px Inter, sans-serif' : 'bold 11.5px Inter, sans-serif';
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Pump Flow Rate Q (L/s)', margins.left + w / 2, margins.top + h + (isCompact ? 24 : 26));

    ctx.save();
    ctx.translate(14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Power (kW)', 0, 0);
    ctx.restore();

    // 2. Installed Motor Ceiling Line
    const mKw = sol.recMotor?.kw || 15;
    const yMot = getY(mKw);
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margins.left, yMot);
    ctx.lineTo(margins.left + w, yMot);
    ctx.stroke();
    ctx.restore();

    ctx.font = isCompact ? 'bold 9.5px Inter, sans-serif' : 'bold 10.5px Inter, sans-serif';
    ctx.fillStyle = isDark ? '#34d399' : '#047857';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
        isCompact ? `Motor: ${mKw} kW` : `Installed Motor: ${mKw} kW (${sol.recMotor?.hp || '--'} HP)`,
        margins.left + w - 6,
        Math.max(margins.top + 12, yMot - 3),
        w - 12
    );

    // 3. Hydraulic Power (WHP/kW) & Shaft Brake Power Curves vs Flow Ratio
    const steps = 40;
    const plotPowerCurve = (baseP, stroke, fillAlpha) => {
        if (fillAlpha) {
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const frac = (1.40 * i) / steps;
                const q = qBase * frac;
                const p = Math.min(maxP, baseP * Math.pow(frac, 1.35));
                if (i === 0) ctx.moveTo(getX(q), getY(p));
                else ctx.lineTo(getX(q), getY(p));
            }
            ctx.lineTo(getX(maxQ), margins.top + h);
            ctx.lineTo(margins.left, margins.top + h);
            ctx.closePath();
            ctx.fillStyle = fillAlpha;
            ctx.fill();
        }
        ctx.beginPath();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.6;
        for (let i = 0; i <= steps; i++) {
            const frac = (1.40 * i) / steps;
            const q = qBase * frac;
            const p = Math.min(maxP, baseP * Math.pow(frac, 1.35));
            if (i === 0) ctx.moveTo(getX(q), getY(p));
            else ctx.lineTo(getX(q), getY(p));
        }
        ctx.stroke();
    };

    plotPowerCurve(sol.brakeKw || 0, '#f59e0b', 'rgba(245, 158, 11, 0.14)');
    plotPowerCurve(sol.waterKw || 0, '#0284c7', 'rgba(2, 132, 199, 0.16)');

    // 4. Design Duty Point Marker
    const dx = getX(qBase);
    const dyBhp = getY(sol.brakeKw || 0);
    const dyWhp = getY(sol.waterKw || 0);

    [
        { y: dyBhp, c: '#f59e0b', txt: isCompact ? `BHP: ${sol.bhp.toFixed(1)}` : `Brake: ${sol.brakeKw.toFixed(2)} kW (${sol.bhp.toFixed(2)} BHP)` },
        { y: dyWhp, c: '#0284c7', txt: isCompact ? `WHP: ${sol.whp.toFixed(1)}` : `Water: ${sol.waterKw.toFixed(2)} kW (${sol.whp.toFixed(2)} WHP)` }
    ].forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(dx, pt.y, 5.5, 0, 2 * Math.PI);
        ctx.fillStyle = pt.c;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = ct.textStrong;
        ctx.stroke();

        ctx.font = isCompact ? 'bold 9.5px Inter, sans-serif' : 'bold 10.5px Inter, sans-serif';
        const tw = Math.min(w - 12, ctx.measureText(pt.txt).width + 12);
        const bx = Math.max(margins.left + 4, Math.min(margins.left + w - tw - 4, dx - tw - 10));
        const by = idx === 0
            ? Math.max(margins.top + 4, Math.min(dyWhp - 22, pt.y - 16))
            : Math.min(margins.top + h - 22, Math.max(margins.top + 26, pt.y + 6));
        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = pt.c;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.txt, bx + 6, by + 9, tw - 10);
    });

    ctx.restore();
}
window.drawPumpPowerChart = drawPumpPowerChart;

function drawAffinityChart(canvasId, sol) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !sol || !isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const dims = getResponsiveCanvasDims(canvas, 760, 320, { left: 58, right: 24, top: 28, bottom: 44 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;
    const isCompact = dims.isCompact;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    const ct = beginThemedChart(ctx, width, height);

    const w = width - margins.left - margins.right;
    const h = height - margins.top - margins.bottom;

    const q1 = Math.max(1, sol.q1 || 25);
    const h1 = Math.max(1, sol.h1 || 35);
    const r = Math.max(0.1, sol.r || 0.8);
    const shutoff1 = h1 * 1.28;
    const qMax1 = q1 * 1.55;
    const maxQ = Math.max(q1, sol.q2 || q1) * 1.55;
    const maxH = Math.max(shutoff1, (sol.h2 || h1) * 1.35, shutoff1 * r * r * 1.05);

    const getX = (q) => margins.left + (q / maxQ) * w;
    const getY = (hv) => margins.top + h - (hv / maxH) * h;

    // 1. Gridlines
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    ctx.font = isCompact ? '600 9.5px Inter, sans-serif' : '600 11px Inter, sans-serif';
    ctx.fillStyle = ct.textMuted;

    for (let i = 0; i <= 5; i++) {
        const hv = (maxH / 5) * i;
        const y = getY(hv);
        ctx.beginPath();
        ctx.moveTo(margins.left, y);
        ctx.lineTo(margins.left + w, y);
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(hv >= 10 ? hv.toFixed(0) : hv.toFixed(1), margins.left - 6, y);
    }

    const xTicks = isCompact ? 4 : 6;
    for (let i = 0; i <= xTicks; i++) {
        const qv = (maxQ / xTicks) * i;
        const x = getX(qv);
        ctx.beginPath();
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(qv >= 10 ? qv.toFixed(0) : qv.toFixed(1), x, margins.top + h + 8);
    }

    ctx.font = isCompact ? 'bold 10px Inter, sans-serif' : 'bold 11.5px Inter, sans-serif';
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`Flow (${sol.qUnit || 'L/s'})`, margins.left + w / 2, margins.top + h + (isCompact ? 24 : 26));

    ctx.save();
    ctx.translate(14, margins.top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`Head / Pressure (${sol.hUnit || 'm'})`, 0, 0);
    ctx.restore();

    // 2. Parabolic H-Q Curves: H(q) = shutoff * r^2 - k*(q)^2 passing through (q1*r, h1*r^2)
    const kPump = (shutoff1 - h1) / (q1 * q1);
    const drawHqCurve = (scaleR, stroke, dashed) => {
        ctx.save();
        if (dashed) ctx.setLineDash([6, 4]);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = dashed ? 2.0 : 2.8;
        ctx.beginPath();
        const qEnd = Math.min(maxQ, qMax1 * scaleR);
        for (let i = 0; i <= 40; i++) {
            const q = (qEnd * i) / 40;
            const hv = Math.max(0, shutoff1 * scaleR * scaleR - kPump * q * q);
            if (i === 0) ctx.moveTo(getX(q), getY(hv));
            else ctx.lineTo(getX(q), getY(hv));
        }
        ctx.stroke();
        ctx.restore();
    };

    drawHqCurve(1.0, '#64748b', true);   // Baseline 100% Curve
    drawHqCurve(r, '#06b6d4', false);    // Scaled Affinity Curve

    // 3. System Resistance Curve: Hs + k_sys * Q^2 passing through Operating Point 1 (q1, h1)
    const hs = Math.min(h1 * 0.9, sol.staticHead || 0);
    const kSys = (h1 - hs) / (q1 * q1);
    ctx.beginPath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.0;
    for (let i = 0; i <= 40; i++) {
        const q = (maxQ * 0.88 * i) / 40;
        const hv = hs + kSys * q * q;
        if (hv > maxH) break;
        if (i === 0) ctx.moveTo(getX(q), getY(hv));
        else ctx.lineTo(getX(q), getY(hv));
    }
    ctx.stroke();

    // 4. Operating Points OP1 -> OP2 with Callout Tag
    const x1 = getX(q1), y1 = getY(h1);
    const x2 = getX(sol.q2), y2 = getY(sol.h2);

    ctx.beginPath();
    ctx.arc(x1, y1, 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ct.textStrong;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x2, y2, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#06b6d4';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ct.textStrong;
    ctx.stroke();

    const pTag = isCompact
        ? `OP2: ${sol.p2Kw.toFixed(1)}kW (${(-sol.powerChangePct).toFixed(0)}%)`
        : `OP2 (${(r * 100).toFixed(0)}%): ${sol.q2.toFixed(1)} ${sol.qUnit} • ${sol.p2Kw.toFixed(2)} kW (${sol.powerChangePct > 0 ? '+' : ''}${sol.powerChangePct.toFixed(1)}%)`;
    ctx.font = isCompact ? 'bold 9.5px Inter, sans-serif' : 'bold 10.5px Inter, sans-serif';
    const bw = Math.min(w - 12, ctx.measureText(pTag).width + 14);
    const bx = Math.max(margins.left + 4, Math.min(margins.left + w - bw - 4, x2 - bw / 2));
    const by = Math.max(margins.top + 6, Math.min(margins.top + h - 24, margins.top + 8));
    ctx.fillStyle = ct.tooltipBg;
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ct.textStrong;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(pTag, bx + 7, by + 10, bw - 12);

    ctx.restore();
}
window.drawAffinityChart = drawAffinityChart;

// ============================================================================
// Fire Zone Summary Stacked Differential Pressure & Flow Comparison Chart
// ============================================================================
function drawFireZoneChart(canvasId, summary) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !summary || !isCanvasVisible(canvas)) return;
    bindCanvasTouchBridge(canvas);

    const zones = (summary.zones || []).slice().sort((a, b) => b.pReqPsi - a.pReqPsi).slice(0, 12);
    const dims = getResponsiveCanvasDims(canvas, 760, Math.max(260, Math.min(440, 76 + zones.length * 32)), { left: 168, right: 86, top: 38, bottom: 38 });
    const width = dims.width;
    const height = dims.height;
    const dpr = dims.dpr;
    const margins = dims.margins;
    const isCompact = width < 520;
    if (isCompact) {
        margins.left = 108;
        margins.right = 58;
    }
    const w = Math.max(120, width - margins.left - margins.right);
    const h = Math.max(120, height - margins.top - margins.bottom);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ct = getMagicChartTheme();
    ctx.fillStyle = ct.surface;
    ctx.fillRect(0, 0, width, height);

    if (!zones.length) {
        ctx.fillStyle = ct.textMuted;
        ctx.font = '600 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('No active fire zones to display', width / 2, height / 2);
        return;
    }

    const unitMode = (summary.config && summary.config.unitMode) || 'DUAL';
    const isSi = unitMode === 'SI';
    const pFactor = isSi ? 0.0689476 : 1;
    const pUnit = isSi ? 'bar' : 'psi';
    const maxRawP = Math.max(...zones.map(z => z.pReqPsi * pFactor), isSi ? 8 : 100);
    const maxP = isSi
        ? Math.max(8, Math.ceil((maxRawP * 1.15) / 2) * 2)
        : Math.max(100, Math.ceil((maxRawP * 1.15) / 25) * 25);
    const toX = (pDisp) => margins.left + (Math.max(0, Math.min(maxP, pDisp)) / maxP) * w;

    // Gridlines
    ctx.strokeStyle = ct.grid;
    ctx.lineWidth = 1;
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
        const pv = (maxP * i) / ticks;
        const x = toX(pv);
        ctx.beginPath();
        ctx.moveTo(x, margins.top);
        ctx.lineTo(x, margins.top + h);
        ctx.stroke();
        ctx.fillStyle = ct.textMuted;
        ctx.font = isCompact ? '600 9px Inter, sans-serif' : '600 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(isSi ? `${pv.toFixed(1)} bar` : `${Math.round(pv)} psi`, x, margins.top + h + 6);
    }

    // 175 psi (12.1 bar) NFPA 13 §7.1.2 working pressure reference line
    const limitVal = isSi ? 12.1 : 175;
    if (maxP >= limitVal * 0.9) {
        const xLim = toX(Math.min(maxP, limitVal));
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(xLim, margins.top);
        ctx.lineTo(xLim, margins.top + h);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ef4444';
        ctx.font = '700 9.5px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(isSi ? '12.1 bar Rating' : '175 psi Rating', xLim - 3, margins.top - 4);
    }

    // Legend
    const legendItems = [
        { lbl: 'P_end (Head)', col: '#3b82f6' },
        { lbl: 'ΔP Pipe/Valve', col: '#f59e0b' },
        { lbl: 'ΔP Elevation', col: '#e11d48' }
    ];
    let lx = margins.left;
    ctx.font = '600 10px Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    legendItems.forEach(it => {
        ctx.fillStyle = it.col;
        ctx.fillRect(lx, 12, 10, 10);
        ctx.fillStyle = ct.textStrong;
        ctx.fillText(it.lbl, lx + 14, 17);
        lx += ctx.measureText(it.lbl).width + 28;
    });

    // Draw stacked horizontal bars
    const rowStep = h / zones.length;
    const barH = Math.max(10, Math.min(22, rowStep * 0.62));
    const barRects = [];

    zones.forEach((z, idx) => {
        const cy = margins.top + (idx + 0.5) * rowStep;
        const y0 = cy - barH / 2;

        // Zone label
        const rawLbl = z.zoneName.length > (isCompact ? 15 : 23) ? z.zoneName.slice(0, isCompact ? 14 : 22) + '…' : z.zoneName;
        ctx.fillStyle = z.isGoverning ? '#ef4444' : ct.textStrong;
        ctx.font = z.isGoverning ? '700 10px Inter, sans-serif' : '600 10px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(rawLbl, margins.left - 8, cy);

        // Segment 1: End-Head P
        const w1 = Math.max(0, toX(z.pEndHeadPsi * pFactor) - margins.left);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(margins.left, y0, w1, barH);

        // Segment 2: Pipe + Valve/Safety ΔP
        const pMid = (z.pEndHeadPsi + z.dpPipePsi + z.dpValveSafetyPsi) * pFactor;
        const w2 = Math.max(0, toX(pMid) - (margins.left + w1));
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(margins.left + w1, y0, w2, barH);

        // Segment 3: Elevation ΔP
        const w3 = Math.max(0, toX(z.pReqPsi * pFactor) - (margins.left + w1 + w2));
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(margins.left + w1 + w2, y0, w3, barH);

        // Right-side Flow & Total P callout
        const xEnd = margins.left + w1 + w2 + w3;
        ctx.fillStyle = ct.textStrong;
        ctx.font = '700 9.5px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const tag = isSi
            ? (isCompact ? `${(z.pReqPsi * pFactor).toFixed(1)}b` : `${(z.pReqPsi * pFactor).toFixed(1)} bar • ${Math.round(z.flowZoneLpm)} LPM`)
            : (isCompact ? `${Math.round(z.pReqPsi)}p` : `${z.pReqPsi.toFixed(0)} psi • ${Math.round(z.flowZoneGpm)} GPM`);
        ctx.fillText(tag, Math.min(margins.left + w + 4, xEnd + 5), cy);

        barRects.push({ y0, y1: y0 + barH, z, xEnd });
    });

    // Axis title
    ctx.fillStyle = ct.textMuted;
    ctx.font = '700 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`Required Base Pressure Breakdown (${pUnit})`, margins.left + w / 2, height - 4);

    // Interactive Hover Tooltip
    window._fireZoneChartState = { summary, barRects, hoverIdx: window._fireZoneChartState?.hoverIdx ?? -1 };
    if (!canvas.dataset.fzsBound) {
        canvas.dataset.fzsBound = '1';
        canvas.addEventListener('mousemove', (e) => {
            const st = window._fireZoneChartState;
            if (!st) return;
            const r = canvas.getBoundingClientRect();
            const my = e.clientY - r.top;
            const hit = st.barRects.findIndex(b => my >= b.y0 - 3 && my <= b.y1 + 3);
            if (hit !== st.hoverIdx) {
                st.hoverIdx = hit;
                drawFireZoneChart(canvasId, st.summary);
            }
        });
        canvas.addEventListener('mouseleave', () => {
            const st = window._fireZoneChartState;
            if (st && st.hoverIdx !== -1) {
                st.hoverIdx = -1;
                drawFireZoneChart(canvasId, st.summary);
            }
        });
    }

    const hIdx = window._fireZoneChartState?.hoverIdx ?? -1;
    if (hIdx >= 0 && barRects[hIdx]) {
        const b = barRects[hIdx];
        const z = b.z;
        const l1 = `${z.zoneName} [${z.zcvTag || 'ZCV'}] (${z.source} • ${z.floor})`;
        const l2 = isSi
            ? `P_end ${(z.pEndHeadPsi * pFactor).toFixed(2)} + Pipe/Val ${((z.dpPipePsi + z.dpValveSafetyPsi) * pFactor).toFixed(2)} + Elev ${(z.dpElevPsi * pFactor).toFixed(2)} = ${(z.pReqPsi * pFactor).toFixed(2)} bar`
            : `P_end ${z.pEndHeadPsi.toFixed(1)} + Pipe/Val ${(z.dpPipePsi + z.dpValveSafetyPsi).toFixed(1)} + Elev ${z.dpElevPsi.toFixed(1)} = ${z.pReqPsi.toFixed(1)} psi`;
        const qActStr = z.flowActualGpm !== undefined ? ` | Q_act: ${isSi ? Math.round(z.flowActualLpm) + ' LPM' : Math.round(z.flowActualGpm) + ' GPM'} (+${Math.round(z.overDischargePct || 0)}%)` : '';
        const l3 = isSi
            ? `Q_req: ${Math.round(z.flowZoneLpm)} LPM${qActStr}`
            : `Q_req: ${Math.round(z.flowZoneGpm)} GPM${qActStr}`;
        ctx.font = '600 10px Inter, sans-serif';
        const bw = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, ctx.measureText(l3).width) + 16;
        const bh = 48;
        const bx = Math.max(margins.left + 4, Math.min(width - bw - 6, margins.left + w / 2 - bw / 2));
        const by = Math.max(margins.top + 4, Math.min(margins.top + h - bh - 4, b.y0 > margins.top + h / 2 ? b.y0 - bh - 6 : b.y1 + 6));
        ctx.fillStyle = ct.tooltipBg;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ct.textStrong;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(l1, bx + 8, by + 6);
        ctx.fillStyle = '#f59e0b';
        ctx.fillText(l2, bx + 8, by + 20);
        ctx.fillStyle = '#3b82f6';
        ctx.fillText(l3, bx + 8, by + 34);
    }
}
window.drawFireZoneChart = drawFireZoneChart;


