// ============================================================================
// FM Global Automatic Sprinkler Reference Standards Dataset & Lookup Engine
// Sources:
//   - FM Global Property Loss Prevention Data Sheet 2-0 (Oct 2021, Rev. Apr 2026)
//   - FM Global Property Loss Prevention Data Sheet 8-9 (Mar 2010, Rev. Oct 2026)
// File: js/modules/fire/fm-sprinkler-data.js
// ============================================================================

(function () {
    const esc = (s) => (window.escapeHtml
        ? window.escapeHtml(s)
        : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

    // ------------------------------------------------------------------------
    // FM DS 2-0 Tables
    // ------------------------------------------------------------------------
    const cValues = [
        { sys: 'Wet', pipe: 'Black Steel', cond: 'None', c: 120 },
        { sys: 'Wet', pipe: 'Polymer-Enhanced Steel', cond: 'None', c: 140 },
        { sys: 'Wet', pipe: 'Plastic / CPVC', cond: 'Listed Nonstorage', c: 150 },
        { sys: 'Dry or Pre-Action', pipe: 'Black Steel', cond: 'Compressed Air / Standard', c: 100 },
        { sys: 'Dry or Pre-Action', pipe: 'Black Steel', cond: 'Inert Gas (Nitrogen)', c: 120 },
        { sys: 'Dry or Pre-Action', pipe: 'Internally Galvanized Steel', cond: 'None', c: 120 },
        { sys: 'Dry or Pre-Action', pipe: 'Polymer-Enhanced Steel', cond: 'None', c: 140 },
        { sys: 'Refrigerated-Area', pipe: 'Black Steel', cond: 'Standard / > -7°C (20°F)', c: 100 },
        { sys: 'Refrigerated-Area', pipe: 'Black Steel', cond: 'Always ≤ -7°C (20°F) or N₂', c: 120 }
    ];

    const tempRatings = [
        { maxAmbientF: 100, maxAmbientC: 40, nomF: 135, nomC: 55, cls: 'Ordinary', color: 'Orange' },
        { maxAmbientF: 100, maxAmbientC: 40, nomF: 160, nomC: 70, cls: 'Ordinary', color: 'Red' },
        { maxAmbientF: 150, maxAmbientC: 65, nomF: 175, nomC: 80, cls: 'Ordinary', color: 'Yellow' },
        { maxAmbientF: 150, maxAmbientC: 65, nomF: 212, nomC: 100, cls: 'Intermediate', color: 'Green' },
        { maxAmbientF: 225, maxAmbientC: 110, nomF: 280, nomC: 140, cls: 'High', color: 'Blue' },
        { maxAmbientF: 300, maxAmbientC: 150, nomF: 350, nomC: 175, cls: 'Extra High', color: 'Mauve' },
        { maxAmbientF: 375, maxAmbientC: 190, nomF: 425, nomC: 220, cls: 'Very Extra High', color: 'Black' }
    ];

    const minPressures = [
        { k: 5.6, kSi: 80, cov: 'Standard', orient: 'Pendent / Sidewall / Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 7, minBar: 0.5 },
        { k: 5.6, kSi: 80, cov: 'Dry-Upright', orient: 'Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 10, minBar: 0.7 },
        { k: 8.0, kSi: 115, cov: 'Standard', orient: 'Pendent or Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 7, minBar: 0.5 },
        { k: 8.0, kSi: 115, cov: 'Dry-Upright', orient: 'Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 10, minBar: 0.7 },
        { k: 11.2, kSi: 160, cov: 'Standard', orient: 'Pendent or Upright', rti: 'QR or SR', app: 'Nonstorage / Storage', minPsi: 7, minBar: 0.5 },
        { k: 11.2, kSi: 160, cov: 'Extended', orient: 'Pendent or Upright', rti: 'Quick', app: 'Nonstorage', minPsi: 12, minBar: 0.8 },
        { k: 14.0, kSi: 200, cov: 'Standard', orient: 'Pendent or Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 7, minBar: 0.5 },
        { k: 14.0, kSi: 200, cov: 'Standard', orient: 'Pendent', rti: 'Quick', app: 'Storage', minPsi: 10, minBar: 0.7 },
        { k: 14.0, kSi: 200, cov: 'Standard', orient: 'Pendent (SR) / Upright', rti: 'QR or SR', app: 'Storage', minPsi: 7, minBar: 0.5 },
        { k: 14.0, kSi: 200, cov: 'Extended', orient: 'Pendent or Upright', rti: 'Quick', app: 'Nonstorage', minPsi: 18, minBar: 1.2 },
        { k: 16.8, kSi: 240, cov: 'Standard', orient: 'Pendent / Upright', rti: 'QR or SR', app: 'Nonstorage', minPsi: 7, minBar: 0.5 },
        { k: 16.8, kSi: 240, cov: 'Standard', orient: 'Pendent', rti: 'Quick', app: 'Storage', minPsi: 10, minBar: 0.7 },
        { k: 16.8, kSi: 240, cov: 'Standard', orient: 'Upright', rti: 'QR or SR', app: 'Storage', minPsi: 7, minBar: 0.5 },
        { k: 19.6, kSi: 280, cov: 'Standard', orient: 'Pendent', rti: 'Standard', app: 'Nonstorage / Storage', minPsi: 7, minBar: 0.5 },
        { k: 22.4, kSi: 320, cov: 'Standard', orient: 'Pendent', rti: 'Quick', app: 'Storage (10 Nonstorage)', minPsi: 15, minBar: 1.0 },
        { k: 25.2, kSi: 360, cov: 'Standard', orient: 'Pendent', rti: 'Quick', app: 'Storage (10 Nonstorage)', minPsi: 15, minBar: 1.0 },
        { k: 25.2, kSi: 360, cov: 'Standard', orient: 'Upright', rti: 'QR or SR', app: 'Storage (7 Nonstorage)', minPsi: 10, minBar: 0.7 }
    ];

    const minKNonstorage = [
        { maxDensityGpm: 0.10, band: 'Density ≤ 0.10 gpm/ft² (4 mm/min)', stdK: 5.6, stdLabel: 'K5.6 (K80)', ecK: 5.6, ecLabel: 'K5.6EC (K80EC)' },
        { maxDensityGpm: 0.30, band: '0.10 (4) < Density ≤ 0.30 gpm/ft² (12 mm/min)', stdK: 5.6, stdLabel: 'K5.6 (K80)', ecK: 11.2, ecLabel: 'K11.2EC (K160EC)' },
        { maxDensityGpm: 9.99, band: 'Density > 0.30 gpm/ft² (12 mm/min)', stdK: 11.2, stdLabel: 'K11.2 (K160)', ecK: 25.2, ecLabel: 'K25.2EC (K360EC)' }
    ];

    const nonstorageSpacing = {
        'HC-1': [
            { ceilBand: 'Up to 30 ft (9.1 m)', maxCeilM: 9.1, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: 'DNA', minLinearM: 2.1, maxLinearM: 4.6, linearFt: '7–15 (2.1–4.6)', minAreaM2: 6.0, maxAreaM2: 20.9, areaFt2: '64–225 (6.0–20.9)' },
            { ceilBand: '30 to 60 ft (9.1–18.3 m)', maxCeilM: 18.3, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: '4:12 (18.5°)', minLinearM: 2.1, maxLinearM: 4.6, linearFt: '7–15 (2.1–4.6)', minAreaM2: 6.0, maxAreaM2: 12.1, areaFt2: '64–130 (6.0–12.1)' },
            { ceilBand: 'Over 60 ft (18.3 m)', maxCeilM: 99.0, minK: 14.0, kLabel: '≥ K14.0 (K200)', orient: 'Pendent or Upright', rti: 'Quick', maxSlope: '4:12 (18.5°)', minLinearM: 2.4, maxLinearM: 3.7, linearFt: '8–12 (2.4–3.7)', minAreaM2: 6.0, maxAreaM2: 11.1, areaFt2: '64–120 (6.0–11.1)' }
        ],
        'HC-2': [
            { ceilBand: 'Up to 30 ft (9.1 m)', maxCeilM: 9.1, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: '4:12 (18.5°)', minLinearM: 2.1, maxLinearM: 4.6, linearFt: '7–15 (2.1–4.6)', minAreaM2: 6.0, maxAreaM2: 12.1, areaFt2: '64–130 (6.0–12.1)' },
            { ceilBand: '30 to 60 ft (9.1–18.3 m)', maxCeilM: 18.3, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: '4:12 (18.5°)', minLinearM: 2.1, maxLinearM: 4.6, linearFt: '7–15 (2.1–4.6)', minAreaM2: 6.0, maxAreaM2: 12.1, areaFt2: '64–130 (6.0–12.1)' },
            { ceilBand: 'Over 60 ft (18.3 m)', maxCeilM: 99.0, minK: 14.0, kLabel: '≥ K14.0 (K200)', orient: 'Pendent or Upright', rti: 'Quick', maxSlope: '4:12 (18.5°)', minLinearM: 2.4, maxLinearM: 3.0, linearFt: '8–10 (2.4–3.0)', minAreaM2: 6.0, maxAreaM2: 9.3, areaFt2: '64–100 (6.0–9.3)' }
        ],
        'HC-3': [
            { ceilBand: 'Up to 30 ft (9.1 m)', maxCeilM: 9.1, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: '4:12 (18.5°)', minLinearM: 2.1, maxLinearM: 3.7, linearFt: '7–12 (2.1–3.7)', minAreaM2: 6.0, maxAreaM2: 9.3, areaFt2: '64–100 (6.0–9.3)' },
            { ceilBand: '30 to 45 ft (9.1–13.7 m)', maxCeilM: 13.7, minK: 5.6, kLabel: '≥ K5.6 (K80)', orient: 'Pendent or Upright', rti: 'QR or SR', maxSlope: '4:12 (18.5°)', minLinearM: 2.1, maxLinearM: 3.0, linearFt: '7–10 (2.1–3.0)', minAreaM2: 6.0, maxAreaM2: 9.3, areaFt2: '64–100 (6.0–9.3)' }
        ]
    };

    const storageSpacing = [
        { ceilBand: 'Up to 30 ft (9.0 m)', maxCeilM: 9.0, kLabel: 'K11.2, 14.0, 16.8, 19.6, 22.4, 25.2, 33.6', orient: 'Pendent or Upright', rti: 'QR or SR', linearFt: '8–12 (2.4–3.7)', areaFt2: '64–100 (6.0–9.3)', maxLinearM: 3.7, maxAreaM2: 9.3 },
        { ceilBand: 'Up to 30 ft (9.0 m)', maxCeilM: 9.0, kLabel: 'K25.2EC (K360EC)', orient: 'Pendent or Upright', rti: 'Quick', linearFt: '10–14 (3.0–4.3)', areaFt2: '100–196 (9.3–18.2)', maxLinearM: 4.3, maxAreaM2: 18.2 },
        { ceilBand: 'Over 30 ft (9.0 m)', maxCeilM: 99.0, kLabel: 'K11.2, 14.0, 16.8, 19.6, 22.4, 25.2, 33.6', orient: 'Pendent or Upright', rti: 'QR or SR', linearFt: '8–10 (2.4–3.0)', areaFt2: '64–100 (6.0–9.3)', maxLinearM: 3.0, maxAreaM2: 9.3 },
        { ceilBand: 'Over 30 ft (9.0 m)', maxCeilM: 99.0, kLabel: 'K25.2EC (K360EC)', orient: 'Pendent or Upright', rti: 'Quick', linearFt: '10–14 (3.0–4.3)', areaFt2: '100–196 (9.3–18.2)', maxLinearM: 4.3, maxAreaM2: 18.2 }
    ];

    // ------------------------------------------------------------------------
    // FM DS 8-9 Tables (Columns aligned to Wet/Dry × Orient × RTI × K)
    // ------------------------------------------------------------------------
    const FM89_COLS = [
        { key: 'wqp_11', sys: 'wet', orient: 'pendent', rti: 'QR', k: '11.2', kNum: 11.2, ec: false, label: 'Wet QR Pend K11.2' },
        { key: 'wqp_14', sys: 'wet', orient: 'pendent', rti: 'QR', k: '14.0', kNum: 14.0, ec: false, label: 'Wet QR Pend K14.0' },
        { key: 'wqp_16', sys: 'wet', orient: 'pendent', rti: 'QR', k: '16.8', kNum: 16.8, ec: false, label: 'Wet QR Pend K16.8' },
        { key: 'wqp_22', sys: 'wet', orient: 'pendent', rti: 'QR', k: '22.4', kNum: 22.4, ec: false, label: 'Wet QR Pend K22.4' },
        { key: 'wqp_25', sys: 'wet', orient: 'pendent', rti: 'QR', k: '25.2', kNum: 25.2, ec: false, label: 'Wet QR Pend K25.2' },
        { key: 'wqp_25ec', sys: 'wet', orient: 'pendent', rti: 'QR', k: '25.2EC', kNum: 25.2, ec: true, label: 'Wet QR Pend K25.2EC' },
        { key: 'wsp_11', sys: 'wet', orient: 'pendent', rti: 'SR', k: '11.2', kNum: 11.2, ec: false, label: 'Wet SR Pend K11.2' },
        { key: 'wsp_14', sys: 'wet', orient: 'pendent', rti: 'SR', k: '14.0', kNum: 14.0, ec: false, label: 'Wet SR Pend K14.0' },
        { key: 'wsp_19', sys: 'wet', orient: 'pendent', rti: 'SR', k: '19.6', kNum: 19.6, ec: false, label: 'Wet SR Pend K19.6' },
        { key: 'wsp_25', sys: 'wet', orient: 'pendent', rti: 'SR', k: '25.2', kNum: 25.2, ec: false, label: 'Wet SR Pend K25.2' },
        { key: 'wqu_11', sys: 'wet', orient: 'upright', rti: 'QR', k: '11.2', kNum: 11.2, ec: false, label: 'Wet QR Up K11.2' },
        { key: 'wqu_14', sys: 'wet', orient: 'upright', rti: 'QR', k: '14.0', kNum: 14.0, ec: false, label: 'Wet QR Up K14.0' },
        { key: 'wqu_16', sys: 'wet', orient: 'upright', rti: 'QR', k: '16.8', kNum: 16.8, ec: false, label: 'Wet QR Up K16.8' },
        { key: 'wqu_25ec', sys: 'wet', orient: 'upright', rti: 'QR', k: '25.2EC', kNum: 25.2, ec: true, label: 'Wet QR Up K25.2EC' },
        { key: 'wsu_11', sys: 'wet', orient: 'upright', rti: 'SR', k: '11.2', kNum: 11.2, ec: false, label: 'Wet SR Up K11.2' },
        { key: 'wsu_16', sys: 'wet', orient: 'upright', rti: 'SR', k: '16.8', kNum: 16.8, ec: false, label: 'Wet SR Up K16.8' },
        { key: 'wsu_25', sys: 'wet', orient: 'upright', rti: 'SR', k: '25.2', kNum: 25.2, ec: false, label: 'Wet SR Up K25.2' },
        { key: 'dsu_11', sys: 'dry', orient: 'upright', rti: 'SR', k: '11.2', kNum: 11.2, ec: false, label: 'Dry SR Up K11.2' },
        { key: 'dsu_16', sys: 'dry', orient: 'upright', rti: 'SR', k: '16.8', kNum: 16.8, ec: false, label: 'Dry SR Up K16.8' },
        { key: 'dsu_25', sys: 'dry', orient: 'upright', rti: 'SR', k: '25.2', kNum: 25.2, ec: false, label: 'Dry SR Up K25.2' }
    ];

    function mapRow(arr) {
        const obj = {};
        FM89_COLS.forEach((col, i) => {
            const v = arr[i];
            if (v) obj[col.key] = { heads: v[0], psi: v[1] };
        });
        return obj;
    }

    const ceilingTables = {
        2: {
            num: 2,
            title: 'Table 2. Ceiling-Level Protection: Class 1, 2 & 3 (Solid-Piled / Palletized / Shelf)',
            rows: {
                10: mapRow([[12,7],[9,7],[9,7],[9,20],[9,20],[6,20],[12,7],[9,7],[9,16],[9,7],[12,7],[9,7],[9,7],[6,20],[12,7],[9,7],[9,7],[16,7],[16,7],[16,7]]),
                20: mapRow([[12,10],[12,7],[12,7],[9,20],[9,20],[6,20],[12,10],[12,7],[9,16],[9,7],[12,10],[12,7],[12,7],[6,20],[12,10],[12,7],[9,7],[16,10],[16,7],[16,7]]),
                25: mapRow([[10,30],[10,20],[10,13],[9,20],[9,20],[6,20],[10,30],[10,20],[9,16],[10,7],[10,30],[10,20],[10,13],[6,20],[10,30],[10,13],[10,7],[20,16],[20,7],[20,7]]),
                30: mapRow([[18,50],[12,50],[12,35],[9,20],[9,20],[6,25],[18,50],[18,32],[9,16],[9,10],[18,50],[12,50],[12,35],[6,25],[18,50],[18,22],[12,20],[25,50],[25,22],[25,10]]),
                35: mapRow([null,[9,75],[9,52],[9,28],[9,22],[6,60],null,null,[15,25],[9,30],null,[9,75],[9,52],[8,40],null,null,null,null,null,null]),
                40: mapRow([null,[9,75],[9,52],[9,28],[9,22],null,null,null,null,[9,30],null,null,null,null,null,null,null,null,null,null])
            }
        },
        3: {
            num: 3,
            title: 'Table 3. Ceiling-Level Protection: Class 4 & Cartoned Unexpanded Plastics (Solid-Piled / Palletized)',
            rows: {
                10: mapRow([[12,7],[9,7],[9,7],[9,20],[9,20],[6,20],[12,7],[9,7],[9,16],[9,7],[12,7],[9,7],[9,7],[6,20],[12,7],[9,7],[9,7],[16,7],[16,7],[16,7]]),
                15: mapRow([[12,15],[12,10],[12,7],[9,20],[9,20],[6,20],[12,15],[12,10],[9,16],[10,7],[12,15],[12,10],[12,7],[6,20],[12,15],[12,7],[10,7],[16,20],[16,7],[16,7]]),
                20: mapRow([[10,30],[10,20],[10,13],[9,20],[9,20],[6,20],[10,30],[10,20],[9,16],[10,7],[10,30],[10,20],[10,13],[6,20],[10,30],[10,13],[10,7],[16,30],[16,13],[16,7]]),
                25: mapRow([[10,30],[10,20],[10,13],[9,20],[9,20],[6,20],[10,30],[10,20],[9,16],[10,7],[10,30],[10,20],[10,13],[6,20],[10,30],[10,13],[10,7],[20,30],[20,13],[20,7]]),
                30: mapRow([[25,50],[12,50],[12,35],[9,20],[9,20],[6,30],[25,50],[25,32],[9,16],[9,10],[25,50],[12,50],[12,35],[6,30],[25,50],[25,22],[12,20],[30,50],[30,22],[30,10]]),
                35: mapRow([null,[9,75],[9,52],[9,28],[9,22],[6,60],null,null,[15,25],[9,30],null,[12,75],[12,52],[8,40],null,null,null,null,null,null]),
                40: mapRow([null,[9,75],[9,52],[9,28],[9,22],null,null,null,null,[9,30],null,null,null,null,null,null,null,null,null,null])
            }
        },
        4: {
            num: 4,
            title: 'Table 4. Ceiling-Level Protection: Cartoned Expanded Plastics (Solid-Piled / Palletized)',
            rows: {
                10: mapRow([[12,10],[12,7],[12,7],[9,20],[9,20],[6,20],[12,10],[12,7],[12,16],[12,7],[12,10],[12,7],[12,7],[6,20],[12,10],[12,7],[12,7],[16,10],[16,7],[16,7]]),
                20: mapRow([[12,40],[12,18],[12,13],[9,20],[9,20],[6,20],[12,40],[12,18],[12,16],[12,7],[12,40],[12,26],[12,18],[6,20],[12,40],[12,18],[12,8],[16,40],[16,18],[16,8]]),
                25: mapRow([[12,50],[9,50],[9,35],[9,20],[9,20],[6,20],[12,50],[12,32],[12,16],[12,10],[12,50],[12,32],[12,22],[6,20],[12,50],[12,22],[12,10],[20,50],[20,22],[20,10]]),
                30: mapRow([[25,50],[12,50],[12,35],[12,25],[12,20],[12,38],[25,50],[25,32],[25,20],[25,10],[25,50],[12,50],[12,35],[12,38],[25,50],[25,22],[25,10],[30,50],[30,22],[30,10]]),
                35: mapRow([null,null,null,[12,63],[12,50],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,[12,75],[12,60],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        },
        5: {
            num: 5,
            title: 'Table 5. Ceiling-Level Protection: Uncartoned Unexpanded Plastics (Solid-Piled / Palletized)',
            rows: {
                10: mapRow([[12,10],[12,7],[12,7],[9,20],[9,20],[6,20],[12,10],[12,7],[12,16],[12,7],[12,10],[12,7],[12,7],[6,20],[12,10],[12,7],[12,7],[16,10],[16,7],[16,7]]),
                20: mapRow([[12,40],[12,26],[12,18],[9,20],[9,20],[6,30],[12,40],[12,26],[12,16],[12,8],[12,40],[12,26],[12,18],[6,30],[12,40],[12,18],[12,8],[16,40],[16,18],[16,8]]),
                25: mapRow([[12,50],[9,50],[9,35],[9,20],[9,20],[6,38],[12,50],[12,32],[12,16],[12,10],[12,50],[12,32],[12,22],[6,38],[12,50],[12,22],[12,10],[20,50],[20,22],[20,10]]),
                30: mapRow([[25,50],[9,100],[9,70],[9,50],[9,40],[12,38],[25,50],[25,32],[25,16],[25,10],[25,50],[25,32],[25,22],[12,38],[25,50],[25,22],[25,10],[30,50],[30,22],[30,10]]),
                35: mapRow([null,null,null,[12,63],[12,50],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,[12,75],[12,60],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        },
        6: {
            num: 6,
            title: 'Table 6. Ceiling-Level Protection: Uncartoned Expanded Plastics (Solid-Piled / Palletized)',
            rows: {
                10: mapRow([[12,10],[12,7],[12,7],[9,20],[9,20],[6,20],[12,10],[12,7],[12,16],[12,7],[12,10],[12,7],[12,7],[6,20],[12,10],[12,7],[12,7],[20,10],[20,7],[20,7]]),
                20: mapRow([[12,40],[12,26],[12,18],[9,20],[9,20],[6,30],[12,40],[12,26],[12,16],[12,8],[12,40],[12,26],[12,18],[6,30],[12,40],[12,18],[12,8],[20,40],[20,18],[20,8]]),
                25: mapRow([[12,50],[9,75],[9,52],[9,32],[9,25],[6,38],[12,50],[12,32],[12,16],[12,10],[12,50],[12,32],[12,22],[6,38],[12,50],[12,22],[12,10],[20,50],[20,22],[20,10]]),
                30: mapRow([null,[9,100],[9,70],[9,50],[9,40],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,null,[20,75],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        },
        7: {
            num: 7,
            title: 'Table 7. Ceiling-Level Protection: Class 1, 2 & 3 (Open-Frame Racks, Min 4 ft / 1.2 m Aisles)',
            rows: {
                10: mapRow([[12,7],[9,7],[9,7],[9,20],[9,20],[6,20],[12,7],[9,7],[9,16],[9,7],[12,7],[9,7],[9,7],[6,20],[12,7],[9,7],[9,7],[16,7],[16,7],[16,7]]),
                20: mapRow([[12,10],[12,7],[12,7],[9,20],[9,20],[6,20],[12,10],[12,7],[9,16],[9,10],[12,10],[12,7],[12,7],[6,20],[12,10],[12,7],[12,7],[16,10],[16,7],[16,7]]),
                25: mapRow([[15,16],[12,16],[12,11],[9,20],[9,20],[6,22],[15,16],[15,10],[9,16],[9,10],[15,16],[12,16],[12,11],[6,22],[15,16],[15,7],[10,20],[20,16],[20,7],[20,7]]),
                30: mapRow([[18,50],[12,50],[12,35],[9,20],[9,20],[6,30],[18,50],[18,32],[9,16],[9,10],[18,50],[12,50],[12,35],[6,30],[18,50],[18,22],[12,20],[25,50],[25,22],[25,10]]),
                35: mapRow([null,[12,75],[12,52],[12,29],[12,23],[6,60],null,null,[15,25],[9,30],null,null,null,[8,40],null,null,null,null,null,null]),
                40: mapRow([null,[12,75],[12,52],[9,50],[9,40],null,null,null,null,[9,30],null,null,null,null,null,null,null,null,null,null])
            }
        },
        8: {
            num: 8,
            title: 'Table 8. Ceiling-Level Protection: Class 4 & Cartoned Unexpanded Plastics (Open-Frame Racks)',
            rows: {
                10: mapRow([[12,7],[9,7],[9,7],[9,20],[9,20],[6,20],[12,7],[9,7],[9,16],[9,7],[12,7],[9,7],[9,7],[6,20],[12,7],[9,7],[9,7],[16,7],[16,7],[16,7]]),
                15: mapRow([[15,16],[12,16],[12,11],[9,20],[9,20],[6,20],[15,16],[12,16],[9,16],[10,7],[15,16],[12,16],[12,11],[6,20],[15,16],[12,11],[10,7],[20,16],[20,7],[20,7]]),
                20: mapRow([[12,30],[12,18],[12,13],[9,20],[9,20],[6,22],[12,30],[12,18],[9,16],[12,7],[12,30],[12,18],[12,13],[6,22],[12,30],[12,13],[12,7],[20,30],[20,13],[20,7]]),
                25: mapRow([[15,65],[9,35],[9,24],[9,20],[9,20],[6,22],[15,65],[15,42],[9,16],[12,10],[15,65],[12,50],[12,35],[6,22],[15,65],[15,29],[12,20],[20,65],[20,29],[20,13]]),
                30: mapRow([null,[12,50],[12,35],[9,20],[9,20],[6,30],null,null,[9,16],[12,15],null,null,null,[6,30],null,null,[12,20],null,null,[30,20]]),
                35: mapRow([null,[12,75],[12,52],[12,29],[12,23],[6,60],null,null,[15,25],[9,30],null,null,null,[8,40],null,null,null,null,null,null]),
                40: mapRow([null,[12,75],[12,52],[9,50],[9,40],null,null,null,null,[9,30],null,null,null,null,null,null,null,null,null,null])
            }
        },
        9: {
            num: 9,
            title: 'Table 9. Ceiling-Level Protection: Cartoned Expanded Plastics (Open-Frame Racks)',
            rows: {
                10: mapRow([[15,10],[15,7],[15,7],[9,20],[9,20],[6,20],[15,10],[15,7],[12,16],[15,7],[15,10],[15,7],[15,7],[6,20],[15,10],[15,7],[15,7],[20,10],[20,7],[20,7]]),
                20: mapRow([[18,28],[12,18],[12,13],[9,20],[9,20],[9,21],[18,28],[15,18],[15,16],[15,7],[15,50],[12,50],[12,35],[8,35],[15,50],[15,22],[15,10],[20,50],[20,22],[20,10]]),
                25: mapRow([null,[12,35],[12,24],[10,20],[9,20],[8,60],null,[15,50],[15,25],[15,15],null,[12,50],[12,35],null,null,null,null,null,null,null]),
                30: mapRow([null,[12,50],[12,35],[12,25],[12,20],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,[12,75],[12,60],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        },
        10: {
            num: 10,
            title: 'Table 10. Ceiling-Level Protection: Uncartoned Unexpanded Plastics (Open-Frame Racks)',
            rows: {
                10: mapRow([[15,10],[15,7],[15,7],[9,20],[9,20],[6,20],[15,10],[15,7],[12,16],[15,7],[15,10],[15,7],[15,7],[6,20],[15,10],[15,7],[15,7],[20,10],[20,7],[20,7]]),
                15: mapRow([[15,50],[12,32],[12,22],[9,25],[9,20],[6,60],[15,50],[12,50],[12,25],[12,15],[15,50],[15,32],[15,22],[8,35],[15,50],[15,22],[15,10],[20,50],[20,22],[20,10]]),
                20: mapRow([null,[9,50],[9,35],[9,25],[9,20],[6,60],null,[12,50],[12,25],[12,15],null,null,null,null,null,null,null,null,null,null]),
                25: mapRow([null,[10,50],[10,35],[10,25],[10,20],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                30: mapRow([null,[15,50],[15,35],[10,50],[10,40],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,[12,75],[12,60],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        },
        11: {
            num: 11,
            title: 'Table 11. Ceiling-Level Protection: Uncartoned Expanded Plastics (Open-Frame Racks)',
            rows: {
                10: mapRow([[15,10],[15,7],[15,7],[9,20],[9,20],[6,20],[15,10],[15,7],[12,16],[15,7],[15,10],[15,7],[15,7],[6,20],[15,10],[15,7],[15,7],[25,10],[25,7],[25,7]]),
                15: mapRow([[15,50],[12,32],[12,22],[9,25],[9,20],[8,35],[15,50],[15,32],[15,16],[15,10],[15,50],[15,32],[15,22],[8,35],[15,50],[15,22],[15,10],[25,50],[25,22],[25,10]]),
                25: mapRow([null,[12,75],[12,52],[9,32],[9,25],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                30: mapRow([null,[12,100],[12,70],[12,50],[12,40],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]),
                40: mapRow([null,null,null,null,[20,75],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null])
            }
        }
    };

    const table17b = [
        { maxCeilFt: 50, maxCeilM: 15.2, k: 22.4, kSi: 320, kLabel: '22.4 (320)', elemIn: 13, elemMm: 325, minAisleFt: 6, minAisleM: 1.8, heads: 10, psi: 63, bar: 4.3, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 50, maxCeilM: 15.2, k: 25.2, kSi: 360, kLabel: '25.2 (360)', elemIn: 13, elemMm: 325, minAisleFt: 6, minAisleM: 1.8, heads: 10, psi: 50, bar: 3.5, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 50, maxCeilM: 15.2, k: 25.2, kSi: 360, kLabel: '25.2 (360)', elemIn: 17, elemMm: 425, minAisleFt: 6, minAisleM: 1.8, heads: 10, psi: 75, bar: 5.2, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 50, maxCeilM: 15.2, k: 28.0, kSi: 400, kLabel: '28.0 (400)', elemIn: 13, elemMm: 325, minAisleFt: 6, minAisleM: 1.8, heads: 10, psi: 40, bar: 2.8, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 50, maxCeilM: 15.2, k: 33.6, kSi: 480, kLabel: '33.6 (480)', elemIn: 17, elemMm: 425, minAisleFt: 4, minAisleM: 1.2, heads: 9, psi: 55, bar: 3.8, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 55, maxCeilM: 16.8, k: 28.0, kSi: 400, kLabel: '28.0 (400)', elemIn: 13, elemMm: 325, minAisleFt: 8, minAisleM: 2.4, heads: 9, psi: 80, bar: 5.5, hoseGpm: 250, durMin: 60 },
        { maxCeilFt: 55, maxCeilM: 16.8, k: 33.6, kSi: 480, kLabel: '33.6 (480)', elemIn: 17, elemMm: 425, minAisleFt: 6, minAisleM: 1.8, heads: 9, psi: 55, bar: 3.8, hoseGpm: 250, durMin: 60 }
    ];

    const table1 = [
        { cov: 'Extended-Coverage', headsBand: '6 or less', slope: '4 in 12 (18.5°)', spacing: 'Any', maxPerLine: '3' },
        { cov: 'Extended-Coverage', headsBand: '8', slope: '1 in 12 (5°)', spacing: '< 12 ft (3.7 m) / ≥ 12 ft', maxPerLine: '4 / 3' },
        { cov: 'Extended-Coverage', headsBand: '9', slope: '4 in 12 (18.5°)', spacing: 'Any', maxPerLine: '4' },
        { cov: 'Extended-Coverage', headsBand: '10 or more', slope: '1 in 12 (5°) to 4 in 12', spacing: 'Any', maxPerLine: 'Equation 1 / 2' },
        { cov: 'Standard-Coverage', headsBand: '9 or less', slope: '2 in 12 (10°)', spacing: 'Any', maxPerLine: '3' },
        { cov: 'Standard-Coverage', headsBand: '10 or 12', slope: '1 in 12 (5°)', spacing: '< 9 ft (2.7 m) / ≥ 9 ft', maxPerLine: '4 / 3' },
        { cov: 'Standard-Coverage', headsBand: '10 or 12', slope: '2 in 12 (10°)', spacing: '< 10 ft (3.0 m) / ≥ 10 ft', maxPerLine: '4 / 3' },
        { cov: 'Standard-Coverage', headsBand: '10 or 12', slope: '4 in 12 (18.5°)', spacing: 'Any', maxPerLine: '4' },
        { cov: 'Standard-Coverage', headsBand: '13 or more', slope: '1 in 12 to 4 in 12', spacing: 'Any', maxPerLine: 'Equation 1 / 2' }
    ];

    const table12 = [
        { group: 'Class 1–3', maxAboveFt: '≤ 10 (3.0 m)', levels: '1 Level', activeHeads: 6, flowGpm: 22, flowLpm: 85, minPsi: 7 },
        { group: 'Class 1–3', maxAboveFt: '≤ 10 (3.0 m)', levels: '2 or more Levels', activeHeads: 10, note: '10 (5 on 2 levels)', flowGpm: 22, flowLpm: 85, minPsi: 7 },
        { group: 'Class 4 & Plastics', maxAboveFt: '≤ 10 (3.0 m)', levels: '1 Level', activeHeads: 8, flowGpm: 30, flowLpm: 115, minPsi: 7 },
        { group: 'Class 4 & Plastics', maxAboveFt: '≤ 10 (3.0 m)', levels: '2 or more Levels', activeHeads: 14, note: '14 (7 on 2 levels)', flowGpm: 30, flowLpm: 115, minPsi: 7 }
    ];

    const table13 = [
        { group: 'Class 1, 2 & 3', arr: 'IRAS (EO)', aboveFt: '5 (1.5)', clrFt: '20 (6.0)', tableNum: 7, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Class 1, 2 & 3', arr: 'IRAS (EO)', aboveFt: '10 (3.0)', clrFt: '20 (6.0)', tableNum: 7, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Class 1, 2 & 3', arr: 'IRAS (E) / Barrier', aboveFt: '5 (1.5)', clrFt: '10 (3.0)', tableNum: 7, effCeilFt: 10, effCeilM: 3.0 },
        { group: 'Class 1, 2 & 3', arr: 'IRAS (E) / Barrier', aboveFt: '10 (3.0)', clrFt: '20 (6.0)', tableNum: 7, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Class 4 & Cartoned Plastics', arr: 'IRAS (EO)', aboveFt: '5 (1.5)', clrFt: '20 (6.0)', tableNum: 8, effCeilFt: 15, effCeilM: 4.5 },
        { group: 'Class 4 & Cartoned Plastics', arr: 'IRAS (EO)', aboveFt: '10 (3.0)', clrFt: '15 (4.5)', tableNum: 8, effCeilFt: 15, effCeilM: 4.5 },
        { group: 'Class 4 & Cartoned Plastics', arr: 'IRAS (EO)', aboveFt: '10 (3.0)', clrFt: '20 (6.0)', tableNum: 8, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Class 4 & Cartoned Plastics', arr: 'IRAS (E) / Barrier', aboveFt: '5 (1.5)', clrFt: '10 (3.0)', tableNum: 8, effCeilFt: 10, effCeilM: 3.0 },
        { group: 'Class 4 & Cartoned Plastics', arr: 'IRAS (E) / Barrier', aboveFt: '10 (3.0)', clrFt: '20 (6.0)', tableNum: 8, effCeilFt: 15, effCeilM: 4.5 },
        { group: 'Uncartoned Plastics', arr: 'IRAS (EO)', aboveFt: '5 (1.5)', clrFt: '20 (6.0)', tableNum: 8, effCeilFt: 15, effCeilM: 4.5 },
        { group: 'Uncartoned Plastics', arr: 'IRAS (EO)', aboveFt: '10 (3.0)', clrFt: '5 (1.5)', tableNum: 8, effCeilFt: 15, effCeilM: 4.5 },
        { group: 'Uncartoned Plastics', arr: 'IRAS (EO)', aboveFt: '15–20 (4.5–6.0)', clrFt: '20 (6.0)', tableNum: 10, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Uncartoned Plastics', arr: 'IRAS (E) / Barrier', aboveFt: '10 (3.0)', clrFt: '10 (3.0)', tableNum: 8, effCeilFt: 20, effCeilM: 6.0 },
        { group: 'Uncartoned Plastics', arr: 'IRAS (E) / Barrier', aboveFt: '15–20 (4.5–6.0)', clrFt: '20 (6.0)', tableNum: 10, effCeilFt: 20, effCeilM: 6.0 }
    ];

    const table14 = [
        { cov: 'Standard-Coverage', headsBand: 'Up to 12', minH: 1, maxH: 12, hoseGpm: 250, hoseLpm: 950, durMin: 60 },
        { cov: 'Standard-Coverage', headsBand: '13 to 19', minH: 13, maxH: 19, hoseGpm: 500, hoseLpm: 1900, durMin: 90 },
        { cov: 'Standard-Coverage', headsBand: '20 or more', minH: 20, maxH: 999, hoseGpm: 500, hoseLpm: 1900, durMin: 120 },
        { cov: 'Extended-Coverage', headsBand: 'Up to 6', minH: 1, maxH: 6, hoseGpm: 250, hoseLpm: 950, durMin: 60 },
        { cov: 'Extended-Coverage', headsBand: '7 to 9', minH: 7, maxH: 9, hoseGpm: 500, hoseLpm: 1900, durMin: 90, note: '250 gpm / 60 min if max spacing ≤ 12 ft (3.7 m)' },
        { cov: 'Extended-Coverage', headsBand: '10 or more', minH: 10, maxH: 999, hoseGpm: 500, hoseLpm: 1900, durMin: 120 }
    ];

    // ------------------------------------------------------------------------
    // Pure Lookup Helpers
    // ------------------------------------------------------------------------
    function hazardToFmHc(hazardCode) {
        if (hazardCode === 'LH') return 'HC-1';
        if (hazardCode === 'OH1' || hazardCode === 'OH2') return 'HC-2';
        return 'HC-3';
    }

    function lookupFm20NonstorageSpacing(hcCode, ceilingM) {
        const list = nonstorageSpacing[hcCode] || nonstorageSpacing['HC-2'];
        const cM = Math.max(2.0, Number(ceilingM) || 3.2);
        return list.find(row => cM <= row.maxCeilM + 1e-6) || list[list.length - 1];
    }

    function lookupFm20MinK(densityGpmFt2) {
        const d = Number(densityGpmFt2) || 0.10;
        return minKNonstorage.find(r => d <= r.maxDensityGpm + 1e-6) || minKNonstorage[minKNonstorage.length - 1];
    }

    function lookupFm20MinPressure(kFactor, orientation = 'Pendent', response = 'QR', isStorage = false) {
        const k = Number(kFactor) || 5.6;
        const app = isStorage ? 'Storage' : 'Nonstorage';
        if (isStorage) {
            if (k >= 22.4) return orientation === 'Upright' ? 10 : 15;
            if (k >= 14.0 && orientation === 'Pendent' && response === 'QR') return 10;
            return 7;
        }
        if (k >= 22.4) return orientation === 'Upright' ? 7 : 10;
        return 7;
    }

    function selectCeilingTableNumber(commodity, rackType) {
        const comm = String(commodity || '3');
        const isSolid = rackType === 'solid_pile';
        if (isSolid) {
            if (comm === '1') return 2;
            if (comm === '2' || comm === '3') return 3;
            if (comm === '4') return 4;
            if (comm === '5') return 5;
            return 6;
        }
        if (comm === '1') return 7;
        if (comm === '2' || comm === '3') return 8;
        if (comm === '4') return 9;
        if (comm === '5') return 10;
        return 11;
    }

    function lookupFm89CeilingDesign(opts = {}) {
        const comm = String(opts.commodity || '3');
        const rackType = opts.rackType || 'double';
        const ceilingM = Number(opts.ceilingM) || 12.0;
        const ceilingFt = ceilingM * 3.28084;
        const sys = opts.systemType === 'dry_preaction' ? 'dry' : 'wet';
        const orient = opts.orient === 'upright' ? 'upright' : 'pendent';
        const rtiPref = opts.rti ? String(opts.rti).toUpperCase() : 'QR';
        const kPref = String(opts.ceilKPref || 'auto');
        const aisleFt = (Number(opts.aisleWidthM) || 2.4) * 3.28084;

        // Check Table 17b when ceiling > 40 ft (12.2 m), wet, open-frame/solid-pile, commodity 1..3
        if (!opts.overrideTableNum && ceilingFt > 40.05 && sys === 'wet' && (comm === '1' || comm === '2' || comm === '3')) {
            const matchRows = table17b.filter(r => ceilingFt <= r.maxCeilFt + 0.2);
            if (matchRows.length > 0) {
                let picked = matchRows.find(r => kPref === 'auto' ? (aisleFt + 0.1 >= r.minAisleFt && r.elemIn === 13) : (String(r.k) === kPref && aisleFt + 0.1 >= r.minAisleFt));
                if (!picked) picked = matchRows.find(r => kPref !== 'auto' && String(r.k) === kPref) || matchRows[0];
                return {
                    found: true,
                    source: 'Table 17b',
                    tableNum: '17b',
                    tableTitle: 'Table 17b. Quick-Response Pendent Ceiling-Only Designs for Ceilings > 40 ft (12.2 m)',
                    effCeilFt: picked.maxCeilFt,
                    effCeilM: picked.maxCeilM,
                    colKey: `t17b_${picked.maxCeilFt}_${picked.k}_${picked.elemIn}`,
                    colLabel: `Wet QR Pend K${picked.k}`,
                    k: picked.k,
                    ec: false,
                    orient: 'pendent',
                    rti: 'QR',
                    heads: picked.heads,
                    psi: picked.psi,
                    hoseGpm: picked.hoseGpm,
                    durMin: picked.durMin,
                    rowObj: picked
                };
            }
        }

        const tNum = opts.overrideTableNum || selectCeilingTableNumber(comm, rackType);
        const tbl = ceilingTables[tNum] || ceilingTables[8];
        const heights = Object.keys(tbl.rows).map(Number).sort((a, b) => a - b);
        const targetFt = opts.overrideCeilFt || ceilingFt;
        const hFt = heights.find(h => targetFt <= h + 0.35) || heights[heights.length - 1];
        const rowCells = tbl.rows[hFt] || {};

        let candidates = FM89_COLS.filter(c => rowCells[c.key]);
        if (sys === 'dry') {
            const dryCands = candidates.filter(c => c.sys === 'dry');
            if (dryCands.length) candidates = dryCands;
        } else {
            const wetCands = candidates.filter(c => c.sys === 'wet');
            if (wetCands.length) candidates = wetCands;
            const oriCands = candidates.filter(c => c.orient === orient);
            if (oriCands.length) candidates = oriCands;
        }

        if (kPref !== 'auto') {
            const kCands = candidates.filter(c => c.k === kPref || c.k.replace('EC', '') === kPref);
            if (kCands.length) candidates = kCands;
        }
        if (sys !== 'dry' && (rtiPref === 'QR' || rtiPref === 'SR')) {
            const rtiCands = candidates.filter(c => c.rti === rtiPref && (kPref !== 'auto' || !c.ec));
            if (rtiCands.length) candidates = rtiCands;
        } else if (kPref === 'auto') {
            const stdCands = candidates.filter(c => !c.ec && c.rti === 'QR');
            if (stdCands.length) candidates = stdCands;
        }

        const chosenCol = candidates.reduce((best, cur) => {
            if (!best) return cur;
            const a = rowCells[cur.key];
            const b = rowCells[best.key];
            const flowA = a.heads * cur.kNum * Math.sqrt(a.psi);
            const flowB = b.heads * best.kNum * Math.sqrt(b.psi);
            // Prefer reasonable pressure <= 55 psi and lower demand flow
            if (a.psi <= 55 && b.psi > 55) return cur;
            if (b.psi <= 55 && a.psi > 55) return best;
            return flowA < flowB ? cur : best;
        }, null) || candidates[0];

        if (!chosenCol || !rowCells[chosenCol.key]) {
            return { found: false, source: `Table ${tNum}`, tableNum: tNum, tableTitle: tbl.title, effCeilFt: hFt, effCeilM: Number((hFt * 0.3048).toFixed(1)) };
        }

        const cell = rowCells[chosenCol.key];
        return {
            found: true,
            source: `Table ${tNum}`,
            tableNum: tNum,
            tableTitle: tbl.title,
            effCeilFt: hFt,
            effCeilM: Number((hFt * 0.3048).toFixed(1)),
            colKey: chosenCol.key,
            colLabel: chosenCol.label,
            k: chosenCol.kNum,
            kStr: chosenCol.k,
            ec: chosenCol.ec,
            orient: chosenCol.orient,
            rti: chosenCol.rti,
            heads: cell.heads,
            psi: cell.psi
        };
    }

    function lookupFm89IrasDesign(commodity, levels = 1) {
        const isCls13 = String(commodity) === '1';
        const multi = Number(levels) >= 2;
        return {
            group: isCls13 ? 'Class 1–3' : 'Class 4 & Plastics',
            levels: multi ? '2 or more Levels' : '1 Level',
            activeHeads: isCls13 ? (multi ? 10 : 6) : (multi ? 14 : 8),
            flowGpm: isCls13 ? 22 : 30,
            flowLpm: isCls13 ? 85 : 115,
            minPsi: 7
        };
    }

    function lookupFm89Table13(commodity, hasBarrier = false, clearanceM = 3.0) {
        const c = String(commodity || '3');
        const arr = hasBarrier ? 'IRAS (E) / Barrier' : 'IRAS (EO)';
        if (c === '1') {
            return { tableNum: 7, effCeilFt: clearanceM <= 3.0 && hasBarrier ? 10 : 20, arr, group: 'Class 1, 2 & 3' };
        }
        if (c === '2' || c === '3' || c === '4') {
            return { tableNum: 8, effCeilFt: clearanceM <= 3.0 && hasBarrier ? 10 : 15, arr, group: 'Class 4 & Cartoned Plastics' };
        }
        return { tableNum: 8, effCeilFt: clearanceM > 4.5 ? 20 : 15, arr, group: 'Uncartoned Plastics' };
    }

    function lookupFm89Table14(designHeads, isExtended = false, maxLinearM = 3.0) {
        const h = Math.max(1, Number(designHeads) || 12);
        if (isExtended) {
            if (h <= 6) return table14[3];
            if (h <= 9) return maxLinearM <= 3.7 ? { ...table14[4], hoseGpm: 250, hoseLpm: 950, durMin: 60 } : table14[4];
            return table14[5];
        }
        if (h <= 12) return table14[0];
        if (h <= 19) return table14[1];
        return table14[2];
    }

    function lookupFm89Table1(designHeads, isExtended = false, slopePct = 4, onLineSpacingM = 3.0) {
        const h = Math.max(1, Number(designHeads) || 12);
        if (isExtended) {
            if (h <= 6) return '3';
            if (h <= 9) return slopePct <= 8.5 && onLineSpacingM >= 3.7 && h === 8 ? '3' : '4';
            return 'Eq. 1 / 2';
        }
        if (h <= 9) return slopePct <= 16.7 ? '3' : 'Eq. 1';
        if (h <= 12) return slopePct <= 16.7 && onLineSpacingM >= 3.0 ? '3' : '4';
        return 'Eq. 1 / 2';
    }

    // ------------------------------------------------------------------------
    // WCAG 2.1 AA Report Reference Tables & Excel Sheet Builders
    // ------------------------------------------------------------------------
    function buildFmDs20RefTablesHtml(res, forPrint = false) {
        if (!res || !res.governing) return '';
        const gov = res.governing;
        const p = res.project || {};
        const hc = hazardToFmHc(gov.hazard.code);
        const ceilM = gov.room.ceilingM || 3.2;
        const densGpm = gov.hazard.densityGpmFt2;
        const activeSpacing = lookupFm20NonstorageSpacing(hc, ceilM);
        const activeMinK = lookupFm20MinK(densGpm);

        const wrapCls = forPrint
            ? 'mt-5 space-y-4 text-[11px] text-slate-800'
            : 'mt-4 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 text-xs';
        const thCls = 'p-2 text-left text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700';
        const tdCls = 'p-2 border-b border-slate-100 dark:border-slate-700/60 text-slate-700 dark:text-slate-200';
        const activeCls = 'bg-blue-500/15 font-bold text-blue-800 dark:text-blue-200';

        const spacingRows = nonstorageSpacing[hc] || nonstorageSpacing['HC-2'];
        const tblTitleMap = {
            'HC-1': 'Table 2.5.2.3.1.1(a). Nonstorage Pendent & Upright Spacing — Hazard Category 1 (HC-1)',
            'HC-2': 'Table 2.5.2.3.1.1(b). Nonstorage Pendent & Upright Spacing — Hazard Category 2 (HC-2)',
            'HC-3': 'Table 2.5.2.3.1.1(c). Nonstorage Pendent & Upright Spacing — Hazard Category 3 (HC-3)'
        };

        return `
            <div class="${wrapCls}">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">FM Global DS 2-0 Reference Tables (Oct 2021, Rev. Apr 2026)</h3>
                        <p class="text-[11px] text-slate-600 dark:text-slate-300">Active governing design highlighted: <strong>${esc(gov.room.name)}</strong> (${esc(hc)} • ${ceilM.toFixed(1)} m ceiling • K-${gov.room.kFactor} • C=${p.cFactor})</p>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-800 dark:text-blue-200 border border-blue-500/30">Active Row Highlighted</span>
                </div>

                <div>
                    <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">${esc(tblTitleMap[hc])}</div>
                    <div class="overflow-x-auto">
                        <table class="w-full border-collapse text-xs">
                            <thead>
                                <tr>
                                    <th class="${thCls}">Ceiling Height</th>
                                    <th class="${thCls}">K-Factor</th>
                                    <th class="${thCls}">Orientation / RTI</th>
                                    <th class="${thCls}">Max Slope</th>
                                    <th class="${thCls}">Linear Spacing ft (m)</th>
                                    <th class="${thCls}">Area Spacing ft&sup2; (m&sup2;)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${spacingRows.map(r => {
                                    const isAct = r.ceilBand === activeSpacing.ceilBand;
                                    return `<tr class="${isAct ? activeCls : ''}">
                                        <td class="${tdCls}">${esc(r.ceilBand)}</td>
                                        <td class="${tdCls} font-mono">${esc(r.kLabel)}</td>
                                        <td class="${tdCls}">${esc(r.orient)} (${esc(r.rti)})</td>
                                        <td class="${tdCls} font-mono">${esc(r.maxSlope)}</td>
                                        <td class="${tdCls} font-mono">${esc(r.linearFt)}</td>
                                        <td class="${tdCls} font-mono">${esc(r.areaFt2)}</td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">Table 2.5.2.1.1(b). Min. Nonstorage K-Factors &amp; Table 2.5.1.1.2 Min. Pressures</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Design Density</th>
                                        <th class="${thCls}">Min. Std K</th>
                                        <th class="${thCls}">Min. EC K</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${minKNonstorage.map(r => {
                                        const isAct = r.band === activeMinK.band;
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls}">${esc(r.band)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.stdLabel)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.ecLabel)}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">Table 2.2.1.3.3. Default Hazen-Williams C-Values &amp; Table 2.5.1.1.1 Temp Ratings</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">System / Pipe</th>
                                        <th class="${thCls}">Condition</th>
                                        <th class="${thCls}">C-Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${cValues.slice(0, 6).map(r => {
                                        const isAct = Number(p.cFactor) === r.c && (p.cFactor !== 120 || r.sys === 'Wet');
                                        return `<tr class="${isAct ? activeCls : ''}">
                                            <td class="${tdCls}">${esc(r.sys)} &bull; ${esc(r.pipe)}</td>
                                            <td class="${tdCls}">${esc(r.cond)}</td>
                                            <td class="${tdCls} font-mono font-bold">${r.c}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-200">
                    <strong>FM DS 2-0 &sect;2.2.1.3.5 Riser Design Placard Data:</strong>
                    Area: <strong>${esc(gov.room.name)}</strong> | Occupancy: <strong>${esc(hc)} (${esc(gov.hazard.code)})</strong> |
                    Max Spacing: <strong>${activeSpacing.maxLinearM} m / ${activeSpacing.maxAreaM2} m&sup2;</strong> |
                    Design Heads: <strong>${gov.designHeadsRemote}</strong> @ Min <strong>${gov.pHeadPsi.toFixed(1)} psi</strong> |
                    Base of Riser: <strong>${Math.round(res.supply.qTotalDemandGpm)} GPM @ ${res.hydraulics.requiredPressurePsi.toFixed(1)} psi</strong> (+${Math.round(res.supply.qHoseAllowanceGpm)} GPM hose)
                </div>
            </div>
        `;
    }

    function buildFmDs20RefSheetsRows(res) {
        const gov = res.governing;
        const hc = hazardToFmHc(gov.hazard.code);
        const rows = [
            ['FM GLOBAL DS 2-0 (REV. APR 2026) DESIGN REFERENCE TABLES'],
            ['Governing Zone', gov.room.name, 'FM Hazard Category', hc, 'Hazen-Williams C', res.project.cFactor],
            [],
            ['TABLE 2.5.2.3.1.1 — NONSTORAGE UNOBSTRUCTED SPACING (' + hc + ')'],
            ['Ceiling Height', 'Min K-Factor', 'Orientation / RTI', 'Max Slope', 'Linear Spacing ft (m)', 'Area Spacing ft² (m²)'],
            ...(nonstorageSpacing[hc] || []).map(r => [r.ceilBand, r.kLabel, `${r.orient} (${r.rti})`, r.maxSlope, r.linearFt, r.areaFt2]),
            [],
            ['TABLE 2.5.2.1.1(b) — MINIMUM ALLOWABLE NONSTORAGE K-FACTORS'],
            ['Density Band', 'Min Standard K', 'Min Extended-Coverage K'],
            ...minKNonstorage.map(r => [r.band, r.stdLabel, r.ecLabel]),
            [],
            ['TABLE 2.2.1.3.3 — DEFAULT HAZEN-WILLIAMS C-VALUES'],
            ['System Type', 'Pipe Type', 'Condition', 'C-Value'],
            ...cValues.map(r => [r.sys, r.pipe, r.cond, r.c]),
            [],
            ['TABLE 2.5.1.1.1 — NOMINAL SPRINKLER TEMPERATURE RATINGS'],
            ['Max Ambient °F (°C)', 'Nominal Rating °F (°C)', 'Class', 'Glass Bulb Color'],
            ...tempRatings.map(r => [`${r.maxAmbientF} (${r.maxAmbientC})`, `${r.nomF} (${r.nomC})`, r.cls, r.color])
        ];
        return rows;
    }

    function buildFmDs89RefTablesHtml(res, forPrint = false) {
        if (!res || !res.project) return '';
        const p = res.project;
        const fm = res.fmRef || {};
        const wrapCls = forPrint
            ? 'mt-5 space-y-4 text-[11px] text-slate-800'
            : 'mt-4 p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-4 text-xs';
        const thCls = 'p-1.5 text-left text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700';
        const tdCls = 'p-1.5 border-b border-slate-100 dark:border-slate-700/60 text-slate-700 dark:text-slate-200';
        const activeRowCls = 'bg-orange-500/15 font-bold text-orange-900 dark:text-orange-200';
        const activeCellCls = 'bg-orange-600 text-white font-extrabold rounded';

        const ceilTableNum = fm.tableNum || selectCeilingTableNumber(p.commodity, p.rackType);
        let ceilTableHtml = '';

        if (ceilTableNum === '17b') {
            ceilTableHtml = `
                <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">FM DS 8-9 Table 17b. Wet QR Pendent Ceiling-Only Designs (&gt; 40 ft / 12.2 m Ceiling)</div>
                <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-xs">
                        <thead>
                            <tr>
                                <th class="${thCls}">Max Ceiling ft (m)</th>
                                <th class="${thCls}">K-Factor</th>
                                <th class="${thCls}">Max Drop in. (mm)</th>
                                <th class="${thCls}">Min Aisle ft (m)</th>
                                <th class="${thCls}">Design (Heads @ psi [bar])</th>
                                <th class="${thCls}">Hose / Dur.</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${table17b.map(r => {
                                const isAct = fm.colKey === `t17b_${r.maxCeilFt}_${r.k}_${r.elemIn}`;
                                return `<tr class="${isAct ? activeRowCls : ''}">
                                    <td class="${tdCls} font-mono">${r.maxCeilFt} (${r.maxCeilM})</td>
                                    <td class="${tdCls} font-mono">K${r.kLabel}</td>
                                    <td class="${tdCls} font-mono">${r.elemIn} (${r.elemMm})</td>
                                    <td class="${tdCls} font-mono">${r.minAisleFt} (${r.minAisleM})</td>
                                    <td class="${tdCls} font-mono ${isAct ? 'underline font-black' : ''}">${r.heads} @ ${r.psi} (${r.bar})</td>
                                    <td class="${tdCls} font-mono">${r.hoseGpm} gpm / ${r.durMin} min</td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            const tbl = ceilingTables[ceilTableNum] || ceilingTables[8];
            const showCols = FM89_COLS.filter(c => Object.values(tbl.rows).some(rw => rw[c.key]) && (p.systemType === 'dry_preaction' ? true : c.sys === 'wet'));
            const heights = Object.keys(tbl.rows).map(Number).sort((a, b) => a - b);
            ceilTableHtml = `
                <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">FM DS 8-9 ${esc(tbl.title)} — Format: Heads @ psi</div>
                <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-[11px]">
                        <thead>
                            <tr>
                                <th class="${thCls}">Ceil ft (m)</th>
                                ${showCols.map(c => `<th class="${thCls} text-center whitespace-nowrap">${esc(c.sys === 'dry' ? 'Dry ' : '')}${esc(c.rti)} ${esc(c.orient === 'pendent' ? 'Pend' : 'Up')}<br/>K${esc(c.k)}</th>`).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${heights.map(hFt => {
                                const hM = (hFt * 0.3048).toFixed(1);
                                const isRowAct = Number(fm.effCeilFt) === hFt;
                                const rw = tbl.rows[hFt] || {};
                                return `<tr class="${isRowAct ? 'bg-orange-500/10' : ''}">
                                    <td class="${tdCls} font-mono font-bold whitespace-nowrap">${hFt} (${hM})</td>
                                    ${showCols.map(c => {
                                        const cell = rw[c.key];
                                        const isCellAct = isRowAct && fm.colKey === c.key;
                                        return `<td class="${tdCls} text-center font-mono ${isCellAct ? activeCellCls : ''}">${cell ? `${cell.heads}@${cell.psi}` : '&mdash;'}</td>`;
                                    }).join('')}
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        const activeT14 = fm.table14 || lookupFm89Table14(res.ceiling.designHeads, false, 3.0);

        return `
            <div class="${wrapCls}">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">FM Global DS 8-9 &amp; DS 2-0 Reference Tables (Rev. 2026)</h3>
                        <p class="text-[11px] text-slate-600 dark:text-slate-300">Active lookup: <strong>${esc(fm.source || 'Table 8')}</strong> @ <strong>${fm.effCeilFt || '--'} ft</strong> (${fm.colLabel || res.ceiling.spec}) &bull; Branch line heads (Table 1): <strong>${fm.table1BranchHeads || 3}</strong></p>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/15 text-orange-800 dark:text-orange-200 border border-orange-500/30">Active Design Cell Highlighted</span>
                </div>

                ${ceilTableHtml}

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">FM DS 8-9 Table 12. Hydraulic Design for In-Rack Sprinklers (IRAS)</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Commodity</th>
                                        <th class="${thCls}">IRAS Levels</th>
                                        <th class="${thCls}">Design Heads</th>
                                        <th class="${thCls}">Min Flow/Head</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${table12.map(r => {
                                        const isClsMatch = (p.commodity === '1') ? (r.group === 'Class 1–3') : (r.group === 'Class 4 & Plastics');
                                        const isLvlMatch = res.inRack.active && ((res.inRack.levels >= 2) ? r.levels.startsWith('2') : r.levels.startsWith('1'));
                                        const isAct = isClsMatch && isLvlMatch;
                                        return `<tr class="${isAct ? activeRowCls : ''}">
                                            <td class="${tdCls}">${esc(r.group)}</td>
                                            <td class="${tdCls}">${esc(r.levels)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.note || String(r.activeHeads))}</td>
                                            <td class="${tdCls} font-mono">${r.flowGpm} gpm (${r.flowLpm} L/min)</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">FM DS 8-9 Table 14. Hose Demand &amp; Water Supply Duration</div>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse text-xs">
                                <thead>
                                    <tr>
                                        <th class="${thCls}">Coverage</th>
                                        <th class="${thCls}">Ceiling Heads</th>
                                        <th class="${thCls}">Hose Demand</th>
                                        <th class="${thCls}">Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${table14.map(r => {
                                        const isAct = activeT14.cov === r.cov && activeT14.headsBand === r.headsBand;
                                        return `<tr class="${isAct ? activeRowCls : ''}">
                                            <td class="${tdCls}">${esc(r.cov)}</td>
                                            <td class="${tdCls} font-mono">${esc(r.headsBand)}</td>
                                            <td class="${tdCls} font-mono">${r.hoseGpm} gpm (${r.hoseLpm} L/m)</td>
                                            <td class="${tdCls} font-mono font-bold">${r.durMin} min</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div>
                    <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">FM DS 2-0 Table 2.5.4.3.1.1. Ceiling Storage Sprinkler Spacing (Unobstructed)</div>
                    <div class="overflow-x-auto">
                        <table class="w-full border-collapse text-xs">
                            <thead>
                                <tr>
                                    <th class="${thCls}">Ceiling Height</th>
                                    <th class="${thCls}">K-Factor</th>
                                    <th class="${thCls}">Orientation / RTI</th>
                                    <th class="${thCls}">Linear Spacing ft (m)</th>
                                    <th class="${thCls}">Area Spacing ft&sup2; (m&sup2;)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${storageSpacing.map(r => {
                                    const isCeilBand = (p.ceilingM <= 9.0 && r.maxCeilM === 9.0) || (p.ceilingM > 9.0 && r.maxCeilM > 9.0);
                                    const isEc = String(res.ceiling.k).includes('EC') || (fm.ec === true);
                                    const isAct = isCeilBand && (isEc ? r.kLabel.includes('EC') : !r.kLabel.includes('EC'));
                                    return `<tr class="${isAct ? activeRowCls : ''}">
                                        <td class="${tdCls}">${esc(r.ceilBand)}</td>
                                        <td class="${tdCls} font-mono">${esc(r.kLabel)}</td>
                                        <td class="${tdCls}">${esc(r.orient)} (${esc(r.rti)})</td>
                                        <td class="${tdCls} font-mono">${esc(r.linearFt)}</td>
                                        <td class="${tdCls} font-mono">${esc(r.areaFt2)}</td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    function buildFmDs89RefSheetsRows(res) {
        const fm = res.fmRef || {};
        const ceilTableNum = fm.tableNum || selectCeilingTableNumber(res.project.commodity, res.project.rackType);
        const rows = [
            ['FM GLOBAL DS 8-9 (REV. OCT 2026) & DS 2-0 REFERENCE TABLES'],
            ['Active Ceiling Table', fm.source || `Table ${ceilTableNum}`, 'Active Design', `${res.ceiling.designHeads} @ ${res.ceiling.psi} psi`, 'Branch Heads (Table 1)', fm.table1BranchHeads || 3],
            []
        ];
        if (ceilTableNum === '17b') {
            rows.push(['TABLE 17b — CEILING-ONLY WET QR PENDENT (> 40 ft / 12.2 m)']);
            rows.push(['Max Ceil ft (m)', 'K-Factor', 'Max Drop in (mm)', 'Min Aisle ft (m)', 'Heads @ psi (bar)', 'Hose / Dur']);
            table17b.forEach(r => rows.push([`${r.maxCeilFt} (${r.maxCeilM})`, r.kLabel, `${r.elemIn} (${r.elemMm})`, `${r.minAisleFt} (${r.minAisleM})`, `${r.heads}@${r.psi} (${r.bar})`, `${r.hoseGpm} gpm / ${r.durMin} min`]));
        } else {
            const tbl = ceilingTables[ceilTableNum] || ceilingTables[8];
            const showCols = FM89_COLS.filter(c => Object.values(tbl.rows).some(rw => rw[c.key]));
            rows.push([tbl.title.toUpperCase()]);
            rows.push(['Ceiling ft (m)', ...showCols.map(c => c.label)]);
            Object.keys(tbl.rows).map(Number).sort((a, b) => a - b).forEach(hFt => {
                const rw = tbl.rows[hFt] || {};
                rows.push([`${hFt} (${(hFt * 0.3048).toFixed(1)})`, ...showCols.map(c => rw[c.key] ? `${rw[c.key].heads}@${rw[c.key].psi}` : '-')]);
            });
        }
        rows.push([], ['TABLE 12 — HYDRAULIC DESIGN FOR IN-RACK SPRINKLERS']);
        rows.push(['Commodity', 'Levels', 'Design Heads', 'Min Flow gpm (L/min)', 'Min Pressure psi']);
        table12.forEach(r => rows.push([r.group, r.levels, r.note || r.activeHeads, `${r.flowGpm} (${r.flowLpm})`, r.minPsi]));
        rows.push([], ['TABLE 14 — HOSE DEMAND & WATER SUPPLY DURATION']);
        rows.push(['Coverage Type', 'Ceiling Design Heads', 'Hose Demand gpm (L/min)', 'Duration (min)']);
        table14.forEach(r => rows.push([r.cov, r.headsBand, `${r.hoseGpm} (${r.hoseLpm})`, r.durMin]));
        rows.push([], ['FM DS 2-0 TABLE 2.5.4.3.1.1 — STORAGE SPRINKLER SPACING']);
        rows.push(['Ceiling Height', 'K-Factor', 'Orientation / RTI', 'Linear ft (m)', 'Area ft² (m²)']);
        storageSpacing.forEach(r => rows.push([r.ceilBand, r.kLabel, `${r.orient} (${r.rti})`, r.linearFt, r.areaFt2]));
        return rows;
    }

    window.FM_SPRINKLER_DATA = {
        cValues,
        tempRatings,
        minPressures,
        minKNonstorage,
        nonstorageSpacing,
        storageSpacing,
        FM89_COLS,
        ceilingTables,
        table17b,
        table1,
        table12,
        table13,
        table14,
        hazardToFmHc,
        lookupFm20NonstorageSpacing,
        lookupFm20MinK,
        lookupFm20MinPressure,
        selectCeilingTableNumber,
        lookupFm89CeilingDesign,
        lookupFm89IrasDesign,
        lookupFm89Table13,
        lookupFm89Table14,
        lookupFm89Table1,
        buildFmDs20RefTablesHtml,
        buildFmDs20RefSheetsRows,
        buildFmDs89RefTablesHtml,
        buildFmDs89RefSheetsRows
    };
})();
