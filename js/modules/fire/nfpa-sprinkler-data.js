// ============================================================================
// NFPA Automatic Sprinkler & Fire Protection Reference Standards Dataset
// Sources:
//   - NFPA 13 (2022 Edition) — Standard for the Installation of Sprinkler Systems
//   - NFPA 14 — Standard for the Installation of Standpipe and Hose Systems
//   - NFPA 20 (2013 Handbook / §6.2) — Stationary Fire Pumps
//   - NFPA 22 — Water Tanks for Private Fire Protection
// File: js/modules/fire/nfpa-sprinkler-data.js
// ============================================================================

(function () {
    const esc = (s) => (window.escapeHtml
        ? window.escapeHtml(s)
        : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

    // ------------------------------------------------------------------------
    // NFPA 13 (2022) Building Sprinkler Tables
    // ------------------------------------------------------------------------

    // Table 19.2.3.1.1 — Density/Area Method (New Systems; formerly Table/Fig. 19.3.3.1.1)
    const densityAreaTable = [
        { code: 'LH',  hazard: 'Light Hazard',        densityGpmFt2: 0.10, areaFt2: 1500, densityMmMin: 4.1,  areaM2: 140, altDensityGpmFt2: 0.07, altAreaFt2: 3000, altMetric: '2.9 / 280',  note: 'Standard new system (Fig. 19.2.3.1.1 for existing)' },
        { code: 'OH1', hazard: 'Ordinary Group 1',    densityGpmFt2: 0.15, areaFt2: 1500, densityMmMin: 6.1,  areaM2: 140, altDensityGpmFt2: 0.12, altAreaFt2: 3000, altMetric: '4.9 / 280',  note: '*3000 ft² option when required by §19.2.3.1.5' },
        { code: 'OH2', hazard: 'Ordinary Group 2',    densityGpmFt2: 0.20, areaFt2: 1500, densityMmMin: 8.1,  areaM2: 140, altDensityGpmFt2: 0.17, altAreaFt2: 3000, altMetric: '6.9 / 280',  note: '*3000 ft² option when required by §19.2.3.1.5' },
        { code: 'EH1', hazard: 'Extra Group 1',       densityGpmFt2: 0.30, areaFt2: 2500, densityMmMin: 12.2, areaM2: 230, altDensityGpmFt2: 0.28, altAreaFt2: 3000, altMetric: '11.4 / 280', note: '§10.2.3: QR not permitted for EH density/area' },
        { code: 'EH2', hazard: 'Extra Group 2',       densityGpmFt2: 0.40, areaFt2: 2500, densityMmMin: 16.3, areaM2: 230, altDensityGpmFt2: 0.38, altAreaFt2: 3000, altMetric: '15.5 / 280', note: '§10.2.3: QR not permitted for EH density/area' }
    ];

    // Table 19.2.3.1.2 — Hose Stream Allowance & Water Supply Duration (Hydraulically Calculated)
    const hoseDurationTable = [
        { group: 'LH', codes: ['LH'],           occupancy: 'Light Hazard',    insideGpm: '0, 50, or 100', insideLpm: '0, 190, or 380', totalGpm: 100, totalLpm: 380,  durationLabel: '30',       minDur: 30, maxDur: 30 },
        { group: 'OH', codes: ['OH1', 'OH2'],   occupancy: 'Ordinary Hazard', insideGpm: '0, 50, or 100', insideLpm: '0, 190, or 380', totalGpm: 250, totalLpm: 950,  durationLabel: '60 or 90', minDur: 60, maxDur: 90 },
        { group: 'EH', codes: ['EH1', 'EH2'],   occupancy: 'Extra Hazard',    insideGpm: '0, 50, or 100', insideLpm: '0, 190, or 380', totalGpm: 500, totalLpm: 1900, durationLabel: '90 or 120', minDur: 90, maxDur: 120 }
    ];

    // Table 10.2.4.2.1(a)–(c) — Standard Pendent & Upright Spray Sprinkler Protection Areas & Spacing
    const spacingTables = {
        LH: {
            tableRef: 'Table 10.2.4.2.1(a)',
            title: 'Protection Areas & Maximum Spacing — Light Hazard (Standard Pendent & Upright)',
            rows: [
                { construction: 'Noncombustible unobstructed / obstructed', sysType: 'Hydraulically calculated', areaFt2: 225, areaM2: 20, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Noncombustible unobstructed / obstructed', sysType: 'Pipe schedule',            areaFt2: 200, areaM2: 18, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Combustible unobstructed (members ≥ 3 ft / 910 mm o.c.)', sysType: 'Hydraulically calculated', areaFt2: 225, areaM2: 20, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Combustible unobstructed (members < 3 ft / 910 mm o.c.)', sysType: 'All',                      areaFt2: 130, areaM2: 12, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Combustible obstructed (members ≥ 3 ft / 910 mm o.c.)',   sysType: 'All',                      areaFt2: 168, areaM2: 16, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Combustible obstructed (members < 3 ft / 910 mm o.c.)',   sysType: 'All',                      areaFt2: 130, areaM2: 12, spacingFt: '15', spacingM: '4.6' },
                { construction: 'Combustible concealed spaces (§10.2.6.1.4)',              sysType: 'All',                      areaFt2: 120, areaM2: 11, spacingFt: '15 par. / 10 perp.', spacingM: '4.6 par. / 3.0 perp.' }
            ]
        },
        OH: {
            tableRef: 'Table 10.2.4.2.1(b)',
            title: 'Protection Areas & Maximum Spacing — Ordinary Hazard (Standard Pendent & Upright)',
            rows: [
                { construction: 'All construction types', sysType: 'All (Pipe schedule & Hyd. calc.)', areaFt2: 130, areaM2: 12, spacingFt: '15', spacingM: '4.6' }
            ]
        },
        EH: {
            tableRef: 'Table 10.2.4.2.1(c)',
            title: 'Protection Areas & Maximum Spacing — Extra Hazard (Standard Pendent & Upright)',
            rows: [
                { construction: 'All construction types', sysType: 'Pipe schedule', areaFt2: 90,  areaM2: 8.4, spacingFt: '12*', spacingM: '3.7*' },
                { construction: 'All construction types', sysType: 'Hyd. calc. (density > 0.25 gpm/ft² / 10.2 mm/min)', areaFt2: 100, areaM2: 9,  spacingFt: '12*', spacingM: '3.7*' },
                { construction: 'All construction types', sysType: 'Hyd. calc. (density ≤ 0.25 gpm/ft² / 10.2 mm/min)', areaFt2: 130, areaM2: 12, spacingFt: '15',  spacingM: '4.6' }
            ],
            note: '*In buildings where solid structural members create bays up to 25 ft (7.6 m) wide, max spacing permitted up to 12 ft 6 in. (3.8 m). §10.2.3: QR sprinklers not permitted for Extra Hazard density/area.'
        }
    };

    // Table 7.2.2.1 — Sprinkler Discharge Characteristics Identification (NFPA 13-2022)
    const kFactors = [
        { k: 5.6,  kSi: 80,  rangeIp: '5.3–5.8',   rangeSi: '76–84',   pctK56: 100, thread: '½ in. (15 mm) NPT' },
        { k: 8.0,  kSi: 115, rangeIp: '7.4–8.2',   rangeSi: '107–118', pctK56: 140, thread: '¾ in. (20 mm) or ½ in. (15 mm) NPT' },
        { k: 11.2, kSi: 160, rangeIp: '10.7–11.7', rangeSi: '159–166', pctK56: 200, thread: '½ in. (15 mm) or ¾ in. (20 mm) NPT' },
        { k: 14.0, kSi: 200, rangeIp: '13.5–14.5', rangeSi: '195–209', pctK56: 250, thread: '¾ in. (20 mm) NPT' },
        { k: 16.8, kSi: 240, rangeIp: '16.0–17.6', rangeSi: '231–254', pctK56: 300, thread: '¾ in. (20 mm) NPT' },
        { k: 19.6, kSi: 280, rangeIp: '18.6–20.6', rangeSi: '272–301', pctK56: 350, thread: '1 in. (25 mm) NPT' },
        { k: 22.4, kSi: 320, rangeIp: '21.3–23.5', rangeSi: '311–343', pctK56: 400, thread: '1 in. (25 mm) NPT' },
        { k: 25.2, kSi: 360, rangeIp: '23.9–26.5', rangeSi: '349–387', pctK56: 450, thread: '1 in. (25 mm) NPT' },
        { k: 28.0, kSi: 400, rangeIp: '26.6–29.4', rangeSi: '389–430', pctK56: 500, thread: '1 in. (25 mm) NPT' },
        { k: 33.6, kSi: 480, rangeIp: '31.9–35.3', rangeSi: '456–504', pctK56: 600, thread: '1¼ in. (32 mm) NPT' }
    ];

    // Table 28.2.4.8.1 — Hazen-Williams C Values (NFPA 13-2022)
    const cValues = [
        { pipe: 'Unlined cast or ductile iron',            sys: 'All',                       c: 100 },
        { pipe: 'Black steel',                             sys: 'Dry / Preaction (Air)',     c: 100 },
        { pipe: 'Black steel',                             sys: 'Wet / Deluge',              c: 120 },
        { pipe: 'Black steel',                             sys: 'Dry / Preaction (Nitrogen)', c: 120 },
        { pipe: 'Galvanized steel',                        sys: 'Dry / Preaction (Air)',     c: 100 },
        { pipe: 'Galvanized steel',                        sys: 'Wet / Deluge',              c: 120 },
        { pipe: 'Galvanized steel',                        sys: 'Dry / Preaction (Nitrogen)', c: 120 },
        { pipe: 'Plastic all (listed) / CPVC',             sys: 'Wet (Listed)',              c: 150 },
        { pipe: 'Cement-lined cast- or ductile iron',      sys: 'Underground / Supply',      c: 140 },
        { pipe: 'Copper tube, brass, or stainless steel',  sys: 'Wet / Deluge',              c: 150 }
    ];

    // Table 7.2.4.1(a) — Glass Bulb Temperature Ratings, Classifications & Color Codings
    const tempRatings = [
        { maxCeilF: '100', maxCeilC: '38',  nomF: '135',     nomC: '57',      cls: 'Ordinary',        color: 'Orange' },
        { maxCeilF: '120', maxCeilC: '49',  nomF: '155',     nomC: '68',      cls: 'Ordinary',        color: 'Red' },
        { maxCeilF: '150', maxCeilC: '66',  nomF: '175',     nomC: '79',      cls: 'Intermediate',    color: 'Yellow' },
        { maxCeilF: '150', maxCeilC: '66',  nomF: '200',     nomC: '93',      cls: 'Intermediate',    color: 'Green' },
        { maxCeilF: '225', maxCeilC: '107', nomF: '250–300', nomC: '121–149', cls: 'High',            color: 'Blue' },
        { maxCeilF: '300', maxCeilC: '149', nomF: '325–375', nomC: '163–191', cls: 'Extra High',      color: 'Purple' },
        { maxCeilF: '375', maxCeilC: '191', nomF: '400–475', nomC: '204–246', cls: 'Very Extra High', color: 'Black' }
    ];

    // NFPA 20 (§6.2 & A.6.2) & NFPA 14 Standpipe Reference Criteria
    const pumpPerformanceCriteria = {
        churnMinPct: 101,
        churnMaxPct: 140,
        ratedPct: 100,
        peakFlowPct: 150,
        peakHeadMinPct: 65,
        maxComponentPsi: 175,
        nfpa14FirstRiserGpm: 500,
        nfpa14AddRiserGpm: 250,
        nfpa14MaxFullySprGpm: 1000,
        nfpa14MinResidualPsi: 100,
        nfpa14MinResidualBar: 6.9
    };

    // ------------------------------------------------------------------------
    // NFPA 13 (2022) Warehouse & Storage Tables (Ch. 10, 14, 20, 23, 25)
    // ------------------------------------------------------------------------

    // Table 23.3.1 — Visually Verified verbatim from PDF p.350 (13-226), 2022 Edition
    const esfrCols = [
        { key: 'p14',  orient: 'pendent', k: 14.0, kStr: '14 (200)',   label: 'Pend K-14.0' },
        { key: 'p168', orient: 'pendent', k: 16.8, kStr: '16.8 (240)', label: 'Pend K-16.8' },
        { key: 'p224', orient: 'pendent', k: 22.4, kStr: '22.4 (320)', label: 'Pend K-22.4' },
        { key: 'p252', orient: 'pendent', k: 25.2, kStr: '25.2 (360)', label: 'Pend K-25.2' },
        { key: 'u14',  orient: 'upright', k: 14.0, kStr: '14 (200)',   label: 'Up K-14.0' },
        { key: 'u168', orient: 'upright', k: 16.8, kStr: '16.8 (240)', label: 'Up K-16.8' }
    ];

    const esfrTable23_3_1 = [
        // Class I–IV & cartoned nonexpanded Group A plastics (commodity '1','2','3')
        { group: 'cls1_4_c_nonexp', groupLabel: 'Class I–IV & Cartoned Nonexpanded Group A Plastics', maxCeilFt: 25, maxCeilM: 7.6,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 }, p224: { psi: 25, bar: 1.7 }, p252: { psi: 15, bar: 1.0 }, u14: { psi: 50, bar: 3.4 }, u168: { psi: 35, bar: 2.4 } } },
        { group: 'cls1_4_c_nonexp', groupLabel: 'Class I–IV & Cartoned Nonexpanded Group A Plastics', maxCeilFt: 30, maxCeilM: 9.1,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 }, p224: { psi: 25, bar: 1.7 }, p252: { psi: 15, bar: 1.0 }, u14: { psi: 50, bar: 3.4 }, u168: { psi: 35, bar: 2.4 } } },
        { group: 'cls1_4_c_nonexp', groupLabel: 'Class I–IV & Cartoned Nonexpanded Group A Plastics', maxCeilFt: 35, maxCeilM: 10.7, cells: { p14: { psi: 75, bar: 5.2 }, p168: { psi: 52, bar: 3.6 }, p224: { psi: 35, bar: 2.4 }, p252: { psi: 20, bar: 1.4 }, u14: { psi: 75, bar: 5.2 }, u168: { psi: 52, bar: 3.6 } } },
        { group: 'cls1_4_c_nonexp', groupLabel: 'Class I–IV & Cartoned Nonexpanded Group A Plastics', maxCeilFt: 40, maxCeilM: 12.2, cells: { p168: { psi: 52, bar: 3.6 }, p252: { psi: 25, bar: 1.7 } } },
        { group: 'cls1_4_c_nonexp', groupLabel: 'Class I–IV & Cartoned Nonexpanded Group A Plastics', maxCeilFt: 45, maxCeilM: 13.7, cells: { p224: { psi: 40, bar: 2.8 }, p252: { psi: 40, bar: 2.8 } } },
        // Cartoned expanded Group A plastics (commodity '4')
        { group: 'c_exp', groupLabel: 'Cartoned Expanded Group A Plastics', maxCeilFt: 25, maxCeilM: 7.6,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 }, u14: { psi: 50, bar: 3.4 }, u168: { psi: 35, bar: 2.4 } } },
        { group: 'c_exp', groupLabel: 'Cartoned Expanded Group A Plastics', maxCeilFt: 30, maxCeilM: 9.1,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 }, u14: { psi: 50, bar: 3.4 }, u168: { psi: 35, bar: 2.4 } } },
        { group: 'c_exp', groupLabel: 'Cartoned Expanded Group A Plastics', maxCeilFt: 35, maxCeilM: 10.7, cells: {} },
        { group: 'c_exp', groupLabel: 'Cartoned Expanded Group A Plastics', maxCeilFt: 40, maxCeilM: 12.2, cells: {} },
        { group: 'c_exp', groupLabel: 'Cartoned Expanded Group A Plastics', maxCeilFt: 45, maxCeilM: 13.7, cells: {} },
        // Exposed nonexpanded Group A plastics (commodity '5')
        { group: 'exp_nonexp', groupLabel: 'Exposed Nonexpanded Group A Plastics', maxCeilFt: 25, maxCeilM: 7.6,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 } } },
        { group: 'exp_nonexp', groupLabel: 'Exposed Nonexpanded Group A Plastics', maxCeilFt: 30, maxCeilM: 9.1,  cells: { p14: { psi: 50, bar: 3.4 }, p168: { psi: 35, bar: 2.4 } } },
        { group: 'exp_nonexp', groupLabel: 'Exposed Nonexpanded Group A Plastics', maxCeilFt: 35, maxCeilM: 10.7, cells: {} },
        { group: 'exp_nonexp', groupLabel: 'Exposed Nonexpanded Group A Plastics', maxCeilFt: 40, maxCeilM: 12.2, cells: { p224: { psi: 75, bar: 5.2 }, p252: { psi: 60, bar: 4.1 } } },
        { group: 'exp_nonexp', groupLabel: 'Exposed Nonexpanded Group A Plastics', maxCeilFt: 45, maxCeilM: 13.7, cells: {}, note: 'In-rack sprinklers required (See Chapter 25)' },
        // Exposed expanded Group A plastics (commodity '6')
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 25, maxCeilM: 7.6,  cells: {} },
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 30, maxCeilM: 9.1,  cells: { p252: { psi: 30, bar: 2.0, fn: 'b' } } },
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 32, maxCeilM: 9.8,  cells: {} },
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 35, maxCeilM: 10.7, cells: {} },
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 40, maxCeilM: 12.2, cells: { p252: { psi: 60, bar: 4.1, fn: 'b,c' } } },
        { group: 'exp_exp', groupLabel: 'Exposed Expanded Group A Plastics', maxCeilFt: 45, maxCeilM: 13.7, cells: {} }
    ];

    // Table 14.2.8.2.1 (ESFR) & Table 10.2.4.2.1(d) (High-Piled Storage CMDA)
    const esfrSpacingTable14_2_8_2_1 = [
        { type: 'ESFR (Table 14.2.8.2.1)', ceilBand: 'Up to 30 ft (9.1 m)', maxCeilM: 9.1,  areaFt2: 100, areaM2: 9, maxSpacingFt: '12', maxSpacingM: '3.7', minNote: 'Min 64 ft² (6 m²), 8 ft (2.4 m)' },
        { type: 'ESFR (Table 14.2.8.2.1)', ceilBand: 'Over 30 ft (9.1 m)',  maxCeilM: 99.0, areaFt2: 100, areaM2: 9, maxSpacingFt: '10', maxSpacingM: '3.0', minNote: 'Min 64 ft² (6 m²), 8 ft (2.4 m)' },
        { type: 'CMDA High-Piled (Table 10.2.4.2.1(d))', ceilBand: 'All heights', maxCeilM: 99.0, areaFt2: 100, areaM2: 9, maxSpacingFt: '12*', maxSpacingM: '3.7*', minNote: '*12 ft 6 in. (3.8 m) for ≤25 ft bays' }
    ];

    // Table 25.3.1.1 — Verified verbatim from PDF p.359 (13-235), 2022 Edition
    const irasTable25_3_1_1 = [
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 6,  gpm: 22, lpm: 83,  note: '6 @ 22 gpm (83 L/min)' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 22, lpm: 83,  note: '10 (5 on top 2 levels) @ 22 gpm' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 6,  gpm: 30, lpm: 114, note: '6 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 30, lpm: 114, note: '10 (5 on top 2 levels) @ 30 gpm' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 6,  gpm: 30, lpm: 114, note: '6 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 30, lpm: 114, note: '10 (5 on top 2 levels) @ 30 gpm' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 6,  gpm: 30, lpm: 114, note: '6 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls1_3',  commodity: 'Class I, II, or III', rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 30, lpm: 114, note: '10 (5 on top 2 levels) @ 30 gpm' },

        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 8,  gpm: 22, lpm: 83,  note: '8 @ 22 gpm (83 L/min)' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 22, lpm: 83,  note: '10 (5 on top 2 levels) @ 22 gpm' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 10, gpm: 30, lpm: 114, note: '10 (5 on top 2 levels) @ 30 gpm' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 30, lpm: 114, note: '14 (7 on top 2 levels) @ 30 gpm' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'cls4',    commodity: 'Class IV',            rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 30, lpm: 114, note: '14 (7 on top 2 levels) @ 30 gpm' },

        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 8,  gpm: 22, lpm: 83,  note: '8 @ 22 gpm (83 L/min)' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Open',         heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 22, lpm: 83,  note: '14 (7 on top 2 levels) @ 22 gpm' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Open',         heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 30, lpm: 114, note: '14 (7 on top 2 levels) @ 30 gpm' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Solid shelves', heightBand: 'Up to 25 ft (7.6 m)', maxStorM: 7.6,  levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 30, lpm: 114, note: '14 (7 on top 2 levels) @ 30 gpm' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: '1',           multi: false, heads: 8,  gpm: 30, lpm: 114, note: '8 @ 30 gpm (114 L/min)' },
        { groupKey: 'plastics', commodity: 'Group A Plastics',   rackType: 'Solid shelves', heightBand: 'Over 25 ft (7.6 m)',  maxStorM: 99.0, levelsBand: 'More than 1', multi: true,  heads: 14, gpm: 30, lpm: 114, note: '14 (7 on top 2 levels) @ 30 gpm' }
    ];

    // Table 20.15.2.6 — Hose Stream Allowance & Water Supply Duration (NFPA 13-2022, p.192 / 13-190)
    const storageHoseTable20_15_2_6 = [
        { type: 'CMDA', spacing: 'Std & EC', areaBand: 'Up to 1,200 ft² (112 m²)',            headsBand: 'NA',         hoseGpm: 250, hoseLpm: 950,  durMin: 60 },
        { type: 'CMDA', spacing: 'Std & EC', areaBand: '1,201–1,500 ft² (112–140 m²)',        headsBand: 'NA',         hoseGpm: 500, hoseLpm: 1900, durMin: 90 },
        { type: 'CMDA', spacing: 'Std & EC', areaBand: '1,501–2,600 ft² (140–240 m²)',        headsBand: 'NA',         hoseGpm: 500, hoseLpm: 1900, durMin: 120 },
        { type: 'CMDA', spacing: 'Std & EC', areaBand: 'Over 2,600 ft² (240 m²)',             headsBand: 'NA',         hoseGpm: 500, hoseLpm: 1900, durMin: 150 },
        { type: 'CMSA', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Up to 12',   hoseGpm: 250, hoseLpm: 950,  durMin: 60 },
        { type: 'CMSA', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 12–15', hoseGpm: 500, hoseLpm: 1900, durMin: 90 },
        { type: 'CMSA', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 15–25', hoseGpm: 500, hoseLpm: 1900, durMin: 120 },
        { type: 'CMSA', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 25',    hoseGpm: 500, hoseLpm: 1900, durMin: 150 },
        { type: 'ESFR', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Up to 12',   hoseGpm: 250, hoseLpm: 950,  durMin: 60 },
        { type: 'ESFR', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 12–15', hoseGpm: 500, hoseLpm: 1900, durMin: 90 },
        { type: 'ESFR', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 15–25', hoseGpm: 500, hoseLpm: 1900, durMin: 120 },
        { type: 'ESFR', spacing: 'Standard', areaBand: 'NA',                                  headsBand: 'Over 25',    hoseGpm: 500, hoseLpm: 1900, durMin: 150 },
        { type: 'Alt. §25.6', spacing: 'NA', areaBand: 'NA',                                  headsBand: 'NA',         hoseGpm: 250, hoseLpm: 950,  durMin: 60 }
    ];

    // ------------------------------------------------------------------------
    // Pure Lookup Helpers
    // ------------------------------------------------------------------------
    function lookupNfpa13BuildingHazard(hazardCode) {
        const code = String(hazardCode || 'LH').toUpperCase();
        const da = densityAreaTable.find(r => r.code === code) || densityAreaTable[0];
        const hd = hoseDurationTable.find(r => r.codes.includes(code)) || hoseDurationTable[0];
        const spKey = code === 'LH' ? 'LH' : (code.startsWith('OH') ? 'OH' : 'EH');
        const sp = spacingTables[spKey] || spacingTables.LH;
        return { densityArea: da, hoseDuration: hd, spacingKey: spKey, spacing: sp };
    }

    function _commodityToEsfrGroup(commodity) {
        const c = String(commodity || '3');
        if (c === '1' || c === '2' || c === '3') return 'cls1_4_c_nonexp';
        if (c === '4') return 'c_exp';
        if (c === '5') return 'exp_nonexp';
        return 'exp_exp';
    }

    function lookupNfpa13EsfrDesign(opts = {}) {
        const group = _commodityToEsfrGroup(opts.commodity);
        const ceilM = Number(opts.ceilingM) || 12.0;
        const ceilFt = ceilM * 3.28084;
        const orient = opts.orient === 'upright' ? 'upright' : 'pendent';
        const kPref = String(opts.ceilKPref || 'auto').replace('EC', '');

        const groupRows = esfrTable23_3_1.filter(r => r.group === group);
        const targetRow = groupRows.find(r => ceilFt <= r.maxCeilFt + 0.35) || groupRows[groupRows.length - 1];
        if (!targetRow) return { found: false, source: 'Table 23.3.1', group };

        let colCandidates = esfrCols.filter(c => targetRow.cells[c.key]);
        if (colCandidates.length === 0) {
            return {
                found: false,
                source: 'Table 23.3.1',
                group,
                groupLabel: targetRow.groupLabel,
                maxCeilFt: targetRow.maxCeilFt,
                maxCeilM: targetRow.maxCeilM,
                note: targetRow.note || 'No ceiling-only ESFR option in Table 23.3.1 (In-rack sprinklers required; see Ch. 25).'
            };
        }

        const oriCands = colCandidates.filter(c => c.orient === orient);
        if (oriCands.length) colCandidates = oriCands;
        if (kPref !== 'auto') {
            const kCands = colCandidates.filter(c => Math.abs(c.k - Number(kPref)) < 0.1);
            if (kCands.length) colCandidates = kCands;
        }
        // Prefer lowest operating pressure, tie-breaker higher K
        const chosenCol = colCandidates.reduce((best, cur) => {
            if (!best) return cur;
            const a = targetRow.cells[cur.key];
            const b = targetRow.cells[best.key];
            if (a.psi < b.psi) return cur;
            if (a.psi === b.psi && cur.k > best.k) return cur;
            return best;
        }, null);

        const cell = targetRow.cells[chosenCol.key];
        return {
            found: true,
            source: 'Table 23.3.1',
            group,
            groupLabel: targetRow.groupLabel,
            maxCeilFt: targetRow.maxCeilFt,
            maxCeilM: targetRow.maxCeilM,
            colKey: chosenCol.key,
            colLabel: chosenCol.label,
            orient: chosenCol.orient,
            k: chosenCol.k,
            psi: cell.psi,
            bar: cell.bar,
            fn: cell.fn || '',
            designHeads: 12 // §23.2.2: 4 sprinklers on each of 3 branch lines
        };
    }

    function lookupNfpa13IrasDesign(commodity, shelfType = 'open', storageM = 9.0, levels = 1) {
        const c = String(commodity || '3');
        const groupKey = c === '1' ? 'cls1_3' : (c === '2' ? 'cls4' : 'plastics');
        const rackType = shelfType === 'solid' ? 'Solid shelves' : 'Open';
        const isOver25 = (Number(storageM) || 0) > 7.62;
        const multi = (Number(levels) || 1) >= 2;
        const row = irasTable25_3_1_1.find(r =>
            r.groupKey === groupKey &&
            r.rackType === rackType &&
            (isOver25 ? r.maxStorM > 10 : r.maxStorM <= 7.6) &&
            r.multi === multi
        ) || irasTable25_3_1_1[0];
        return { source: 'Table 25.3.1.1', ...row };
    }

    function lookupNfpa13StorageHoseDuration(strategy = 'esfr_only', designHeads = 12, areaFt2 = 2000) {
        const isCmda = strategy === 'cmda_iras';
        const isCmsa = strategy === 'cmsa_only';
        if (isCmda) {
            const a = Number(areaFt2) || 2000;
            if (a <= 1200) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[0] };
            if (a <= 1500) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[1] };
            if (a <= 2600) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[2] };
            return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[3] };
        }
        const h = Number(designHeads) || 12;
        const baseIdx = isCmsa ? 4 : 8;
        if (h <= 12) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[baseIdx] };
        if (h <= 15) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[baseIdx + 1] };
        if (h <= 25) return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[baseIdx + 2] };
        return { source: 'Table 20.15.2.6', ...storageHoseTable20_15_2_6[baseIdx + 3] };
    }

    // ------------------------------------------------------------------------
    // WCAG 2.1 AA Report Reference Tables — Building Sprinkler Designer
    // ------------------------------------------------------------------------
    function buildNfpaBuildingRefTablesHtml(res, forPrint = false) {
        if (!res || !res.governing) return '';
        const gov = res.governing;
        const p = res.project || {};
        const pump = res.pump || {};
        const hazCode = gov.hazard.code;
        const lk = lookupNfpa13BuildingHazard(hazCode);
        const sp = lk.spacing;
        const churnPct = pump.ratedPumpPsi > 0 ? (pump.churnPsi / pump.ratedPumpPsi) * 100 : 120;
        const peakPct = pump.ratedPumpPsi > 0 ? (pump.peak150Psi / pump.ratedPumpPsi) * 100 : 68;
        const churnOk = churnPct >= pumpPerformanceCriteria.churnMinPct && churnPct <= pumpPerformanceCriteria.churnMaxPct;
        const peakOk = peakPct >= pumpPerformanceCriteria.peakHeadMinPct;

        const wrapCls = forPrint
            ? 'mt-5 space-y-4 text-[11px] text-slate-800'
            : 'mt-4 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 text-xs';
        const thCls = 'p-2 text-left text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700';
        const tdCls = 'p-2 border-b border-slate-100 dark:border-slate-700/60 text-slate-700 dark:text-slate-200';
        const activeCls = 'bg-red-500/15 font-bold text-red-900 dark:text-red-200';

        const activeK = Number(gov.room.kFactor);
        const activeTempC = String(gov.room.tempC || 68);
        const kRowsDisplay = kFactors.filter(r => r.k <= 16.8 || Math.abs(r.k - activeK) < 0.1 || r.k === 25.2);

        return `
            <div class="${wrapCls}">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">NFPA 13 (2022 Edition) &amp; NFPA 14 / 20 / 22 Reference Tables</h3>
                        <p class="text-[11px] text-slate-600 dark:text-slate-300">Active governing zone highlighted: <strong>${esc(gov.room.name)}</strong> (${esc(hazCode)} &bull; K-${esc(gov.room.kFactor)} &bull; C=${esc(p.cFactor)} &bull; ${esc(gov.room.tempC)}&deg;C bulb)</p>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-800 dark:text-red-200 border border-red-500/30">Active Row Highlighted</span>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 19.2.3.1.1 &mdash; Density/Area (New Systems)</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Hazard</th>
                                        <th class="${thCls}">gpm/ft&sup2; / ft&sup2;</th>
                                        <th class="${thCls}">mm/min / m&sup2;</th>
                                        <th class="${thCls}">Alt.* (3,000 ft&sup2;)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${densityAreaTable.map(r => {
                                        const isAct = r.code === hazCode;
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls}">${esc(r.code)} &mdash; ${esc(r.hazard)}</td>
                                            <td class="${tdCls} font-mono">${r.densityGpmFt2.toFixed(2)} / ${r.areaFt2}</td>
                                            <td class="${tdCls} font-mono">${r.densityMmMin.toFixed(1)} / ${r.areaM2}</td>
                                            <td class="${tdCls} font-mono">${r.altDensityGpmFt2.toFixed(2)} / ${r.altAreaFt2}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                        <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">*When required by &sect;19.2.3.1.5 (adjacent unsprinklered combustible concealed spaces). Existing systems use Fig. 19.2.3.1.1 (formerly Fig. 19.3.3.1.1).</p>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 19.2.3.1.2 &mdash; Hose Stream &amp; Duration</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Occupancy</th>
                                        <th class="${thCls}">Inside Hose (gpm)</th>
                                        <th class="${thCls}">Total Combined</th>
                                        <th class="${thCls}">Duration (min)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${hoseDurationTable.map(r => {
                                        const isAct = r.codes.includes(hazCode);
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls}">${esc(r.occupancy)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.insideGpm)}</td>
                                            <td class="${tdCls} font-mono">${r.totalGpm} gpm (${r.totalLpm} L/m)</td>
                                            <td class="${tdCls} font-mono font-bold">${esc(r.durationLabel)}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                        <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">&sect;19.2.3.1.3: Lower duration permitted when electrically supervised &amp; monitored at an approved constantly attended location.</p>
                    </div>
                </div>

                <div>
                    <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) ${esc(sp.tableRef)} &mdash; ${esc(sp.title)}</div>
                    <div class="overflow-x-auto">
                        <table class="w-full border-collapse text-xs">
                            <thead>
                                <tr>
                                    <th class="${thCls}">Construction Type</th>
                                    <th class="${thCls}">System Type</th>
                                    <th class="${thCls}">Max Area ft&sup2; (m&sup2;)</th>
                                    <th class="${thCls}">Max Spacing ft (m)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${sp.rows.map((r, i) => {
                                    const isAct = (lk.spacingKey === 'EH' && i === 1) || (lk.spacingKey !== 'EH' && i === 0);
                                    return `<tr class="${isAct ? activeCls : ''}">
                                        <td class="${tdCls}">${esc(r.construction)}</td>
                                        <td class="${tdCls}">${esc(r.sysType)}</td>
                                        <td class="${tdCls} font-mono">${r.areaFt2} (${r.areaM2})</td>
                                        <td class="${tdCls} font-mono">${esc(r.spacingFt)} (${esc(r.spacingM)})</td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">${esc(sp.note || '§10.2.5.2.1: Max distance to walls = S/2. §10.2.5.4.1: Min distance between sprinklers = 6 ft (1.8 m). §10.2.5.3: Min distance from wall = 4 in. (100 mm).')}</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 28.2.4.8.1 &mdash; Hazen-Williams C-Values</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Pipe or Tube Material</th>
                                        <th class="${thCls}">System Type</th>
                                        <th class="${thCls}">C-Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${cValues.slice(0, 8).map(r => {
                                        const isAct = Number(p.cFactor) === r.c && (r.c !== 120 || r.pipe === 'Black steel' && r.sys.startsWith('Wet')) && (r.c !== 100 || r.pipe === 'Black steel') && (r.c !== 150 || r.pipe.startsWith('Plastic'));
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls}">${esc(r.pipe)}</td>
                                            <td class="${tdCls}">${esc(r.sys)}</td>
                                            <td class="${tdCls} font-mono font-bold">${r.c}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 7.2.4.1(a) &mdash; Glass Bulb Temp. Ratings</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Max Ceil &deg;F (&deg;C)</th>
                                        <th class="${thCls}">Rating &deg;F (&deg;C)</th>
                                        <th class="${thCls}">Class</th>
                                        <th class="${thCls}">Bulb Color</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${tempRatings.map(r => {
                                        const isAct = r.nomC === activeTempC;
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls} font-mono">${esc(r.maxCeilF)} (${esc(r.maxCeilC)})</td>
                                            <td class="${tdCls} font-mono">${esc(r.nomF)} (${esc(r.nomC)})</td>
                                            <td class="${tdCls}">${esc(r.cls)}</td>
                                            <td class="${tdCls} font-bold">${esc(r.color)}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 7.2.2.1 &mdash; K-Factor Identification</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Nom. K (IP / SI)</th>
                                        <th class="${thCls}">Range (IP)</th>
                                        <th class="${thCls}">% K-5.6</th>
                                        <th class="${thCls}">Thread Type</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${kRowsDisplay.map(r => {
                                        const isAct = Math.abs(r.k - activeK) < 0.1;
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls} font-mono font-bold">K-${r.k.toFixed(1)} (${r.kSi})</td>
                                            <td class="${tdCls} font-mono">${esc(r.rangeIp)}</td>
                                            <td class="${tdCls} font-mono">${r.pctK56}%</td>
                                            <td class="${tdCls}">${esc(r.thread)}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 20 &sect;6.2 Fire Pump 3-Point Check &amp; NFPA 14 Standpipe</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Test Point</th>
                                        <th class="${thCls}">NFPA 20 Rule</th>
                                        <th class="${thCls}">Active Design</th>
                                        <th class="${thCls}">Check</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td class="${tdCls} font-semibold">0% Churn (Shutoff)</td>
                                        <td class="${tdCls} font-mono">101%&ndash;140% H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${(pump.churnPsi || 0).toFixed(0)} psi (${churnPct.toFixed(0)}%)</td>
                                        <td class="${tdCls} font-bold ${churnOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}">${churnOk ? 'PASS' : 'CHECK'}</td>
                                    </tr>
                                    <tr class="${activeCls}">
                                        <td class="${tdCls}">100% Rated Duty</td>
                                        <td class="${tdCls} font-mono">100% Q<sub>r</sub> @ H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${pump.ratedPumpGpm || 0} GPM @ ${pump.ratedPumpPsi || 0} psi</td>
                                        <td class="${tdCls} font-bold text-emerald-700 dark:text-emerald-400">RATED</td>
                                    </tr>
                                    <tr>
                                        <td class="${tdCls} font-semibold">150% Peak Flow</td>
                                        <td class="${tdCls} font-mono">&ge; 65% H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${(pump.peak150Psi || 0).toFixed(0)} psi (${peakPct.toFixed(0)}%)</td>
                                        <td class="${tdCls} font-bold ${peakOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}">${peakOk ? 'PASS' : 'CHECK'}</td>
                                    </tr>
                                    <tr>
                                        <td class="${tdCls} font-semibold">NFPA 14 Standpipe</td>
                                        <td class="${tdCls} font-mono">500 + 250/riser</td>
                                        <td class="${tdCls} font-mono">${res.supply.displayStandpipeGpm || 0} GPM allowance</td>
                                        <td class="${tdCls} font-mono">100 psi res.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">NFPA 13 &sect;7.1.2 / &sect;28.2.4.12: Min working pressure rating 175 psi (12 bar) aboveground; verify Class 250 flanges if churn &gt; 175 psi.</p>
                    </div>
                </div>

                <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-200">
                    <strong>NFPA 13 (2022) &sect;28.4.2 / &sect;29.5 Hydraulic Design Information Sign (Riser Placard):</strong>
                    Location: <strong>${esc(gov.room.name)} (${esc(gov.room.floor)})</strong> |
                    Design Basis: <strong>${gov.hazard.densityGpmFt2.toFixed(2)} gpm/ft&sup2; (${gov.hazard.densityMmMin.toFixed(1)} mm/min) over ${gov.hazard.areaFt2} ft&sup2; (${gov.hazard.areaM2.toFixed(0)} m&sup2;)</strong> |
                    Min Operating Pressure: <strong>&ge; 7 psi (0.5 bar) per &sect;28.2.4.11.1</strong> |
                    Base of Riser Demand: <strong>${Math.round(res.supply.qTotalDemandGpm)} GPM @ ${res.hydraulics.requiredPressurePsi.toFixed(1)} psi</strong> (incl. ${Math.round(res.supply.qHoseAllowanceGpm)} GPM hose/SP) |
                    Water Supply Duration: <strong>${res.supply.activeDurationMin} min (${res.supply.activeDurationHr.toFixed(2)} hr)</strong>
                </div>
            </div>
        `;
    }

    function buildNfpaBuildingRefSheetsRows(res) {
        const gov = res.governing;
        const hazCode = gov.hazard.code;
        const lk = lookupNfpa13BuildingHazard(hazCode);
        const rows = [
            ['NFPA 13 (2022 EDITION) & NFPA 14 / 20 / 22 REFERENCE TABLES'],
            ['Governing Zone', gov.room.name, 'Hazard', hazCode, 'Hazen-Williams C', res.project.cFactor],
            [],
            ['TABLE 19.2.3.1.1 — DENSITY/AREA METHOD (NEW SYSTEMS)'],
            ['Code', 'Hazard Classification', 'Density (gpm/ft²)', 'Area (ft²)', 'Density (mm/min)', 'Area (m²)', 'Alt.* (gpm/ft² / ft²)'],
            ...densityAreaTable.map(r => [r.code, r.hazard, r.densityGpmFt2, r.areaFt2, r.densityMmMin, r.areaM2, `${r.altDensityGpmFt2} / ${r.altAreaFt2}`]),
            [],
            ['TABLE 19.2.3.1.2 — HOSE STREAM ALLOWANCE & WATER SUPPLY DURATION'],
            ['Occupancy', 'Inside Hose (gpm)', 'Inside Hose (L/min)', 'Total Combined (gpm)', 'Total Combined (L/min)', 'Duration (min)'],
            ...hoseDurationTable.map(r => [r.occupancy, r.insideGpm, r.insideLpm, r.totalGpm, r.totalLpm, r.durationLabel]),
            [],
            [lk.spacing.tableRef.toUpperCase() + ' — ' + lk.spacing.title.toUpperCase()],
            ['Construction Type', 'System Type', 'Max Area ft²', 'Max Area m²', 'Max Spacing ft', 'Max Spacing m'],
            ...lk.spacing.rows.map(r => [r.construction, r.sysType, r.areaFt2, r.areaM2, r.spacingFt, r.spacingM]),
            [],
            ['TABLE 7.2.2.1 — SPRINKLER DISCHARGE CHARACTERISTICS (K-FACTOR)'],
            ['Nominal K (IP)', 'Nominal K (SI)', 'Range (IP)', 'Range (SI)', '% of K-5.6', 'Thread Type'],
            ...kFactors.map(r => [r.k, r.kSi, r.rangeIp, r.rangeSi, `${r.pctK56}%`, r.thread]),
            [],
            ['TABLE 28.2.4.8.1 — HAZEN-WILLIAMS C VALUES'],
            ['Pipe or Tube Material', 'System Type', 'C Value'],
            ...cValues.map(r => [r.pipe, r.sys, r.c]),
            [],
            ['TABLE 7.2.4.1(a) — GLASS BULB TEMPERATURE RATINGS'],
            ['Max Ceiling °F (°C)', 'Rating °F (°C)', 'Classification', 'Glass Bulb Color'],
            ...tempRatings.map(r => [`${r.maxCeilF} (${r.maxCeilC})`, `${r.nomF} (${r.nomC})`, r.cls, r.color]),
            [],
            ['NFPA 20 §6.2 — FIRE PUMP 3-POINT PERFORMANCE CHECK'],
            ['Test Point', 'Requirement', 'Active Value (psi)', '% of Rated Head'],
            ['0% Churn (Shutoff)', '101%–140% of Rated Head', Number((res.pump.churnPsi || 0).toFixed(1)), `${((res.pump.churnPsi / res.pump.ratedPumpPsi) * 100).toFixed(0)}%`],
            ['100% Rated Duty Point', '100% Flow @ Rated Head', res.pump.ratedPumpPsi, '100%'],
            ['150% Peak Flow', '>= 65% of Rated Head', Number((res.pump.peak150Psi || 0).toFixed(1)), `${((res.pump.peak150Psi / res.pump.ratedPumpPsi) * 100).toFixed(0)}%`]
        ];
        return rows;
    }

    // ------------------------------------------------------------------------
    // WCAG 2.1 AA Report Reference Tables — Warehouse & In-Rack Designer
    // ------------------------------------------------------------------------
    function buildNfpaWarehouseRefTablesHtml(res, forPrint = false) {
        if (!res || !res.project) return '';
        const p = res.project;
        const nr = res.nfpaRef || {};
        const esfrLk = nr.esfr || lookupNfpa13EsfrDesign({ commodity: p.commodity, ceilingM: p.ceilingM, orient: p.ceilOrient, ceilKPref: p.ceilKPref });
        const irasLk = nr.iras || lookupNfpa13IrasDesign(p.commodity, p.shelfType, p.storageM, res.inRack.levels || 1);
        const hoseLk = nr.hose || lookupNfpa13StorageHoseDuration(res.activeStrategy, res.ceiling.designHeads, 2000);
        const pump = res.pump || {};
        const churnPct = pump.ratedPumpPsi > 0 ? (pump.churnPsi / pump.ratedPumpPsi) * 100 : 120;
        const peakPct = pump.ratedPumpPsi > 0 ? (pump.peak150Psi / pump.ratedPumpPsi) * 100 : 68;

        const wrapCls = forPrint
            ? 'mt-5 space-y-4 text-[11px] text-slate-800'
            : 'mt-4 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 text-xs';
        const thCls = 'p-1.5 text-left text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700';
        const tdCls = 'p-1.5 border-b border-slate-100 dark:border-slate-700/60 text-slate-700 dark:text-slate-200';
        const activeRowCls = 'bg-red-500/15 font-bold text-red-900 dark:text-red-200';
        const activeCellCls = 'bg-red-700 text-white font-extrabold rounded';

        const activeGroup = _commodityToEsfrGroup(p.commodity);
        const t23Rows = esfrTable23_3_1.filter(r => r.group === activeGroup);
        const irasGroupKey = String(p.commodity) === '1' ? 'cls1_3' : (String(p.commodity) === '2' ? 'cls4' : 'plastics');
        const irasRows = irasTable25_3_1_1.filter(r => r.groupKey === irasGroupKey);

        return `
            <div class="${wrapCls}">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">NFPA 13 (2022 Edition) Chapters 14, 20, 23 &amp; 25 Reference Tables</h3>
                        <p class="text-[11px] text-slate-600 dark:text-slate-300">Active lookup: <strong>Table 23.3.1</strong> (${esc(esfrLk.groupLabel || activeGroup)}) &bull; <strong>Table 25.3.1.1</strong> (${esc(irasLk.commodity)}) &bull; <strong>Table 20.15.2.6</strong> (${esc(hoseLk.type)}: ${hoseLk.hoseGpm} gpm / ${hoseLk.durMin} min)</p>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-800 dark:text-red-200 border border-red-500/30">Active Cell / Row Highlighted</span>
                </div>

                <div>
                    <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 23.3.1 &mdash; ESFR Ceiling-Only Options: ${esc(t23Rows[0] ? t23Rows[0].groupLabel : '')} (psi [bar], 12 heads per &sect;23.2.2)</div>
                    <div class="overflow-x-auto">
                        <table class="w-full border-collapse text-[11px]">
                            <thead>
                                <tr>
                                    <th class="${thCls}">Max Ceil ft (m)</th>
                                    ${esfrCols.map(c => `<th class="${thCls} text-center whitespace-nowrap">${esc(c.label)}</th>`).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                ${t23Rows.map(r => {
                                    const isRowAct = esfrLk.maxCeilFt === r.maxCeilFt;
                                    return `<tr class="${isRowAct ? 'bg-red-500/10' : ''}">
                                        <td class="${tdCls} font-mono font-bold whitespace-nowrap">${r.maxCeilFt} (${r.maxCeilM})</td>
                                        ${esfrCols.map(c => {
                                            const cell = r.cells[c.key];
                                            const isCellAct = isRowAct && esfrLk.found && esfrLk.colKey === c.key;
                                            if (r.note && c.key === 'p14') {
                                                return `<td class="${tdCls} text-center text-[10px] italic text-amber-700 dark:text-amber-300">${esc(r.note)}</td>`;
                                            }
                                            return `<td class="${tdCls} text-center font-mono ${isCellAct ? activeCellCls : ''}">${cell ? `${cell.psi} (${cell.bar.toFixed(1)})${cell.fn ? `<sup>${esc(cell.fn)}</sup>` : ''}` : '&mdash;'}</td>`;
                                        }).join('')}
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1"><sup>a</sup>See &sect;20.3.2 for lower hazard commodities protected with higher hazard criteria. <sup>b</sup>Applies when all vertical barrier requirements of &sect;23.4 (printed as &sect;27.4 in 2022 PDF) are applied. <sup>c</sup>Palletized and solid-pile closed array only.</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 25.3.1.1 &mdash; In-Rack (IRAS) Criteria (${esc(irasLk.commodity)})</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Rack Type</th>
                                        <th class="${thCls}">Storage Ht</th>
                                        <th class="${thCls}">IRAS Levels</th>
                                        <th class="${thCls}">Design (Heads @ gpm)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${irasRows.map(r => {
                                        const isAct = res.inRack.active && r.rackType === irasLk.rackType && r.heightBand === irasLk.heightBand && r.levelsBand === irasLk.levelsBand;
                                        return `<tr class="${isAct ? activeRowCls : ''}">
                                            <td class="${tdCls}">${esc(r.rackType)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.heightBand)}</td>
                                            <td class="${tdCls}">${esc(r.levelsBand)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.note)}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 20.15.2.6 &mdash; Storage Hose &amp; Duration</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Type</th>
                                        <th class="${thCls}">Area / Heads</th>
                                        <th class="${thCls}">Hose (gpm / L/m)</th>
                                        <th class="${thCls}">Dur.</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${storageHoseTable20_15_2_6.map(r => {
                                        const isAct = r.type === hoseLk.type && r.areaBand === hoseLk.areaBand && r.headsBand === hoseLk.headsBand;
                                        return `<tr class="${isAct ? activeRowCls : ''}">
                                            <td class="${tdCls} font-semibold">${esc(r.type)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.headsBand !== 'NA' ? r.headsBand + ' hds' : r.areaBand)}</td>
                                            <td class="${tdCls} font-mono">${r.hoseGpm} (${r.hoseLpm})</td>
                                            <td class="${tdCls} font-mono font-bold">${r.durMin} min</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 13 (2022) Table 14.2.8.2.1 (ESFR) &amp; Table 10.2.4.2.1(d) Spacing</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Sprinkler / Table</th>
                                        <th class="${thCls}">Ceiling Band</th>
                                        <th class="${thCls}">Max Area</th>
                                        <th class="${thCls}">Max Spacing</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${esfrSpacingTable14_2_8_2_1.map(r => {
                                        const isEsfr = res.activeStrategy === 'esfr_only' || res.activeStrategy === 'esfr_iras';
                                        const isAct = isEsfr
                                            ? (r.type.startsWith('ESFR') && ((p.ceilingM <= 9.1 && r.maxCeilM === 9.1) || (p.ceilingM > 9.1 && r.maxCeilM > 9.1)))
                                            : r.type.startsWith('CMDA');
                                        return `<tr class="${isAct ? activeRowCls : ''}">
                                            <td class="${tdCls}">${esc(r.type)}</td>
                                            <td class="${tdCls}">${esc(r.ceilBand)}</td>
                                            <td class="${tdCls} font-mono">${r.areaFt2} ft&sup2; (${r.areaM2} m&sup2;)</td>
                                            <td class="${tdCls} font-mono">${esc(r.maxSpacingFt)} ft (${esc(r.maxSpacingM)} m)</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">NFPA 20 &sect;6.2 Warehouse Fire Pump Curve Check</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Point</th>
                                        <th class="${thCls}">NFPA 20 Limit</th>
                                        <th class="${thCls}">Selected Pump</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td class="${tdCls} font-semibold">0% Churn (Shutoff)</td>
                                        <td class="${tdCls} font-mono">101%&ndash;140% H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${(pump.churnPsi || 0).toFixed(0)} psi (${churnPct.toFixed(0)}%)</td>
                                    </tr>
                                    <tr class="${activeRowCls}">
                                        <td class="${tdCls}">100% Rated Duty</td>
                                        <td class="${tdCls} font-mono">100% Q<sub>r</sub> @ H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${pump.ratedPumpGpm || 0} GPM @ ${pump.ratedPumpPsi || 0} psi</td>
                                    </tr>
                                    <tr>
                                        <td class="${tdCls} font-semibold">150% Peak Flow</td>
                                        <td class="${tdCls} font-mono">&ge; 65% H<sub>r</sub></td>
                                        <td class="${tdCls} font-mono">${(pump.peak150Psi || 0).toFixed(0)} psi (${peakPct.toFixed(0)}%)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function buildNfpaWarehouseRefSheetsRows(res) {
        const p = res.project;
        const nr = res.nfpaRef || {};
        const esfrLk = nr.esfr || lookupNfpa13EsfrDesign({ commodity: p.commodity, ceilingM: p.ceilingM, orient: p.ceilOrient, ceilKPref: p.ceilKPref });
        const irasLk = nr.iras || lookupNfpa13IrasDesign(p.commodity, p.shelfType, p.storageM, res.inRack.levels || 1);
        const hoseLk = nr.hose || lookupNfpa13StorageHoseDuration(res.activeStrategy, res.ceiling.designHeads, 2000);
        const rows = [
            ['NFPA 13 (2022 EDITION) CHAPTERS 14, 20, 23 & 25 REFERENCE TABLES'],
            ['Active ESFR Lookup', esfrLk.found ? `Table 23.3.1: ${esfrLk.colLabel} @ ${esfrLk.psi} psi (${esfrLk.bar} bar)` : 'IRAS / CMDA Required', 'Active IRAS', irasLk.note, 'Active Hose/Dur', `${hoseLk.hoseGpm} gpm / ${hoseLk.durMin} min`],
            [],
            ['TABLE 23.3.1 — ESFR CEILING-ONLY OPTIONS (MINIMUM OPERATING PRESSURE psi [bar])'],
            ['Commodity Group', 'Max Ceil ft (m)', ...esfrCols.map(c => c.label), 'Note'],
            ...esfrTable23_3_1.map(r => [
                r.groupLabel,
                `${r.maxCeilFt} (${r.maxCeilM})`,
                ...esfrCols.map(c => r.cells[c.key] ? `${r.cells[c.key].psi} (${r.cells[c.key].bar.toFixed(1)})${r.cells[c.key].fn || ''}` : '-'),
                r.note || ''
            ]),
            [],
            ['TABLE 25.3.1.1 — IN-RACK SPRINKLERS (IRAS) WITH CMDA CEILING SPRINKLERS'],
            ['Commodity', 'Rack Type', 'Storage Height', 'IRAS Levels', 'Design Heads', 'Flow/Head gpm (L/min)'],
            ...irasTable25_3_1_1.map(r => [r.commodity, r.rackType, r.heightBand, r.levelsBand, r.heads, `${r.gpm} (${r.lpm})`]),
            [],
            ['TABLE 20.15.2.6 — STORAGE HOSE STREAM ALLOWANCE & WATER SUPPLY DURATION'],
            ['Sprinkler Type', 'Spacing', 'Design Area', 'Ceiling Heads', 'Hose gpm (L/min)', 'Duration (min)'],
            ...storageHoseTable20_15_2_6.map(r => [r.type, r.spacing, r.areaBand, r.headsBand, `${r.hoseGpm} (${r.hoseLpm})`, r.durMin]),
            [],
            ['TABLE 14.2.8.2.1 (ESFR) & TABLE 10.2.4.2.1(d) (CMDA HIGH-PILED) SPACING'],
            ['Type / Table', 'Ceiling Band', 'Max Area ft² (m²)', 'Max Spacing ft (m)', 'Note'],
            ...esfrSpacingTable14_2_8_2_1.map(r => [r.type, r.ceilBand, `${r.areaFt2} (${r.areaM2})`, `${r.maxSpacingFt} (${r.maxSpacingM})`, r.minNote])
        ];
        return rows;
    }

    window.NFPA_SPRINKLER_DATA = {
        densityAreaTable,
        hoseDurationTable,
        spacingTables,
        kFactors,
        cValues,
        tempRatings,
        pumpPerformanceCriteria,
        esfrCols,
        esfrTable23_3_1,
        esfrSpacingTable14_2_8_2_1,
        irasTable25_3_1_1,
        storageHoseTable20_15_2_6,
        lookupNfpa13BuildingHazard,
        lookupNfpa13EsfrDesign,
        lookupNfpa13IrasDesign,
        lookupNfpa13StorageHoseDuration,
        buildNfpaBuildingRefTablesHtml,
        buildNfpaBuildingRefSheetsRows,
        buildNfpaWarehouseRefTablesHtml,
        buildNfpaWarehouseRefSheetsRows
    };
})();
