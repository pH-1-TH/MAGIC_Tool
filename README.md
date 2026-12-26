# M.A.G.I.C. Engineering Tools Suite (`v3.1.0`)

**Mechanical And Guests In Ceilings (M.A.G.I.C.) Engineering Tools Suite** is a client-side, multi-disciplinary **MEP (Mechanical, Electrical, Plumbing) & Fire Protection** engineering workbench supporting **26 integrated calculation modules**, dual **SI (Metric) / IP (Imperial)** units, interactive Canvas/SVG engineering diagrams, **Single Source of Truth (SSOT)** cross-module parameter syncing, customizable **`★ Favorites`** with iPhone-style long-press jiggle reordering, and print-ready PDF / Excel calculation books.

---

## Key Capabilities

- **Zero-Build Static Web App**: Runs directly in any modern browser from `index.html` or any static HTTP server — no backend, bundler, or installation required.
- **Dual Unit System (`SI` / `IP`)**: Instant 1-click Top Bar global unit switcher with per-module local override support (`magic_settings_v3`).
- **SSOT Equipment Schedule & Parameter Bus**: Central Equipment Register (`MagicEquipment`) and reactive parameter bus (`MagicStore`) share calculated loads, flows, pump capacities, and pipe/cable sizes across disciplines.
- **Interactive Engineering Visuals**: High-DPI HTML5 Canvas charts (Psychrometric Charts, Log-Log Duct/Pipe Nomograms with Schedule 40 IDs & `Re < 4000` transition overlay, NFPA 13 Density-Area, NFPA 20 H-Q Pump Curves, Hunter's Curve, Open Channel Rating Curve, Chiller ROI, Cooling Tower COC, Data Center PUE & WUE) plus scaled SVG blueprints/elevations.
- **Multi-Theme Studio & WCAG 2.1 AA Guard (`MagicTheme`)**: Supports **Dark** and **Light** modes across 3 built-in palettes (**Original**, **Pastel**, **Earth Tone — Less Eye Strain**) and 1 **User Custom Theme** with independent Light/Dark color sets, zero-FOUC pre-render restoration, harmonized Canvas charts, and automatic WCAG 2.1 AA (`>= 4.5:1`) contrast enforcement.
- **Customizable Workspace & `★ Favorites` (`MagicLayout`)**: Unified **`★ Favorites`** tab (synced with Sidebar pins & `Ctrl+K`), Role Starter Packs (HVAC, Electrical, Plumbing, Fire Protection), **iPhone-style long-press (`480 ms`) organic jiggle arrange mode** with drag-and-drop & `◀`/`▶` card reordering, `▲`/`▼` discipline section reordering, reduced-motion fallback, and persistence via `localStorage` + `.magic.json`.
- **Project Persistence & Reporting (`MagicIO`)**: Export/import complete workspaces as `.magic.json` (with sanitized inputs, layout preferences & theme profiles), export Excel workbooks (`.xlsx` via SheetJS with formula-injection protection), or compile per-module Separation Reports and Multi-Discipline Master Calculation Books (`Ctrl+P` / PDF).
- **Security Hardening (`MagicSecurity`)**: Content Security Policy (CSP), strict HTML escaping (`escapeHtml`), spreadsheet cell sanitization (`sanitizeSpreadsheetCell`), prototype-pollution guard (`sanitizePlainObject`), and strict `#rrggbb` hex validation for custom themes.

---

## 26 Calculation Modules

### Mechanical & HVAC (`10` Modules)

| Module | Governing Standard / Method | Purpose |
| :--- | :--- | :--- |
| **System Analyzer** | ASHRAE Fundamentals 2021 | 4-state AHU forward psychrometric & coil load analysis |
| **Room Load Analyzer** | ASHRAE Psychrometrics | Reverse supply air & coil sizing from room sensible/latent loads |
| **Multi-Stage Analyzer** | ASHRAE Process Model | Dynamic multi-node psychrometric states, mixing & sequential coils |
| **Duct Sizer** | Darcy-Weisbach / Haaland | Equal-friction & velocity duct sizing with interactive log-log nomogram |
| **Hydraulic Pipe Sizer** | Darcy-Weisbach Hydronics | Multi-fluid piping (`Water`, `PG25`, `EG30`, `Diesel`, `Oils`), Schedule 40 IDs, fittings `K`/`Leq`, and log-log nomogram |
| **Cooling Tower Make-up** | CTI / ASHRAE Equipment | Evaporation, drift, blowdown, safety factor (%), `m³/h` demand & COC curve |
| **Chiller ROI Calculator** | ASHRAE LCCA Financial | CapEx vs. 10-year OpEx comparison, payback & CO₂ estimation |
| **Generator Fuel Tank Sizer** | NFPA 110 Standby Power | Standby diesel storage sizing by consumption rate & runtime autonomy |
| **Data Center PUE Estimator** | ISO/IEC 30134-2 / ASHRAE TC 9.9 | Total PUE, Cooling pPUE, MLC, ELC, DCiE & part-load efficiency curve |
| **Data Center WUE Calculator** | ISO/IEC 30134-9 / Green Grid | Site & Source WUE (`L/kWh`), hybrid air/water/DLC split & PUE trade-off |

### Electrical Engineering (`6` Modules)

| Module | Governing Standard / Method | Purpose |
| :--- | :--- | :--- |
| **Electrical Load Estimator** | EIT 2001-64 / IEEE 141 | Multi-zone equipment load schedules, MCC totals & Excel export |
| **Wiring & Breaker Sizer** | EIT 2001-64 (`40°C`) & IEC 60364-5-52 (`30°C`) | Cable ampacity derating (`Ca`, `Cg`), breaker selection & raceways (IMC, Wireway, Tray) |
| **Transformer Sizer** | MEA / PEA / EIT Standard | Secondary full-load amps, main breaker & bolted short-circuit current (`Isc`) |
| **Motor & Starter Selector** | EIT 2001-64 / IEC 60947 | IEC/EIT motor step catalog, branch protection, AC-3 contactor & overload |
| **Short Circuit Calculator** | IEEE 242 Point-to-Point | Symmetrical and peak 3-phase fault currents along LV feeders |
| **Starter Type Simulator** | IEC 60034 Starting Model | Inrush current & starting torque comparison for DOL, Star-Delta (`Y-Δ`) & Soft Starter |

### Plumbing & Sanitary (`6` Modules)

| Module | Governing Standard / Method | Purpose |
| :--- | :--- | :--- |
| **Cold/Hot Water & Hunter Curve** | EIT / IPC Table E103.3(3) / UPC / ASPE / ASHRAE Ch.51 / BS EN 806-3 | Public/Private CW+HW WSFU schedule, true Hunter's Curve A & B, CW/HW/HWR pipes, EIT Ground/Roof reserve tanks & ASHRAE hot water recovery/storage |
| **Storm Drainage Sizer** | Rational Method / Thailand IDF | Pipe & leader sizing using localized rainfall data across 77 Thailand provinces |
| **Retention Pond Volume** | Pre/Post-Dev Runoff Volume | On-site stormwater detention volume from pre- vs. post-development runoff |
| **Open Channel & Roof Gutter** | EIT / IPC / UPC / ASPE / BS EN 12056-3 | Guided 5-step sloped Manning channel & `0%` level roof gutter, downspouts, overflow scuppers & SVG cross-section |
| **Pump Power & Motor Sizer** | HI 9.6.3 / ISO 9906 / IEC 60034 | Hydraulic water power (WHP), shaft brake horsepower (BHP/kW), non-overloading motor sizing & efficiency sensitivity |
| **Pump & Fan Affinity Laws** | HI 14.3 / ASHRAE Ch. 44 | VFD speed scaling (Hz/RPM), impeller trim (mm/in), reverse target-flow sizing & cubic power savings |

### Fire Protection (`4` Modules)

| Module | Governing Standard / Method | Purpose |
| :--- | :--- | :--- |
| **Building Sprinkler Designer** | EIT 3002-51 / NFPA 13 (2022), 14, 20, 22 | Guided 5-step room layout SVG, Hazen-Williams hydraulics, NFPA 13/20 reference tables, H-Q curve, water tank & storage time (`hr`) |
| **Warehouse & In-Rack Sprinkler** | EIT 3002-51 / NFPA 13 (2022) Ch.20–25 / FM DS 8-9 | Guided 5-step ESFR / CMDA / CMSA + multi-level IRAS riser balancing, NFPA 13 Ch.20–25 ref tables, scaled SVG rack elevation & pump/tank sizing |
| **Fire Water Consumption** | NFPA 13 / 14 / 20 / 22 | Combined sprinkler, hose stream & standpipe pump capacity and tank volume breakdown |
| **Fire Zone Summary Table** | NFPA 13 (2022) / 14 / 20 / 22 / EIT 3002-51 / FM DS 2-0 & 8-9 | Consolidated Building, Warehouse, In-Rack & Custom zones with ZCV riser tags, `§4.5.1` area check, `Q_actual` PRV tank savings, Dual/SI/IP toggle, trim checklist, printable `§28.4.2 / §29.5` placards, BOM spares & 11-rule advisories |

---

## Quick Start

1. **Direct Browser Launch**: Open [`index.html`](index.html) directly in Chrome, Edge, Firefox, or Safari.
2. **Local Static Server (Optional)**:
   ```bash
   python -m http.server 8765
   ```
   Then open `http://127.0.0.1:8765/index.html`.
3. **Keyboard Shortcuts**:
   - `Ctrl + K` / `/` — Open Command Palette (jump to any of the 26 modules, themes, or exports)
   - `Esc` — Close open modals, drawers, popovers, or exit Arrange Mode

---

## Project Structure

```text
.
├── index.html                                  # Single Page Application shell & 26 module views
├── css/
│   └── magic-theme.css                         # Multi-theme CSS tokens, jiggle arrange mode, responsive rules & print styles
├── js/
│   ├── core/
│   │   ├── magic-db.js                         # Version (3.1.0), regional standards & lookup catalogs
│   │   ├── magic-store.js                      # Cross-module SSOT reactive state bus
│   │   ├── magic-settings.js                   # Global & per-module override settings engine
│   │   ├── magic-equipment.js                  # Shared Global Equipment Schedule manager
│   │   ├── magic-theme.js                      # Light/Dark, Original/Pastel/Earth/Custom & WCAG 2.1 AA engine
│   │   ├── magic-mode.js                       # Basic / Advanced / Custom UI complexity controller
│   │   ├── magic-layout.js                     # Unified ★ Favorites, Starter Packs & iPhone-style jiggle arrange engine
│   │   ├── magic-ui.js                         # Navigation, sidebar, command palette & security helpers
│   │   ├── magic-charts.js                     # Unified high-DPI Canvas chart & touch-bridge engine
│   │   ├── magic-registry.js                   # 26-module metadata registry & landing page controller
│   │   ├── magic-io.js                         # .magic.json backup, .xlsx export & Master Report builder
│   │   └── magic-init.js                       # Application bootstrap & idle-frame initialization
│   └── modules/
│       ├── mechanical/
│       │   ├── psychro-analyzers.js            # System, Room Load & Multi-Stage psychrometric solvers
│       │   ├── duct-pipe-sizers.js             # Duct & multi-fluid Sch 40 Pipe sizers + fittings loss
│       │   └── plant-tools.js                  # Cooling Tower, Chiller ROI, Fuel Tank, PUE & WUE
│       ├── electrical/
│       │   ├── load-transformer.js             # Load list, transformer, MCC & short-circuit helpers
│       │   └── wiring-motor-sc.js              # Wiring, EIT/IEC derating, motor, SC & starter simulator
│       ├── plumbing/
│       │   ├── plumbing-tools.js               # Hunter's Curve CW/HW, Storm, Pond & Open Channel solvers
│       │   └── pump-affinity-tools.js          # Pump Power/Motor Sizer & Pump/Fan Affinity Laws
│       └── fire/
│           ├── nfpa-sprinkler-data.js          # NFPA 13 (2022), NFPA 14, 20 & 22 lookup tables
│           ├── fm-sprinkler-data.js            # FM Global DS 2-0 / 8-9 reference tables
│           ├── fire-tools.js                   # Building Sprinkler, Warehouse/IRAS & Fire Water solvers
│           └── fire-zone-summary.js            # Fire Zone Summary Table, ZCV trim checklist & Riser Placards
├── Project_Datalog.md                          # Engineering formulas, tables & implementation log
├── Bug_Log.md                                  # QA findings & resolution history
├── Project_Chat.md                             # Development activity milestone log
└── M.A.G.I.C._Project_Plan.md                  # Roadmap & module status tracking
```

---

## Engineering Verification & Disclaimer

- Calculation methods follow **ASHRAE Fundamentals**, **EIT Standards (2001-64 / 3002-51)**, **IEC 60364**, **IPC / UPC / ASPE**, **BS EN 12056-3 / 806-3**, **NFPA 13 / 14 / 20 / 22 / 110**, **FM Global DS 8-9**, and **ISO/IEC 30134**.
- All results should be reviewed and stamped by a licensed Professional Engineer prior to final construction issue, especially where local AHJ amendments apply.
