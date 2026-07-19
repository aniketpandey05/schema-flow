# SchemaFlow — Visual Data Contract & JSON Schema Chaining Studio

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61dafb?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6.1-646cff?style=for-the-badge&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/React%20Flow-@xyflow/react-ff0072?style=for-the-badge" alt="React Flow" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

`schema-flow` is a modern, client-side visual engineering studio for designing, visualizing, and statically verifying data contracts between sequential API steps, microservices, and AI tool pipelines.

---

## Key Features

- **Interactive Visual Canvas**: Powered by `@xyflow/react`, featuring custom dark mode pipeline nodes, minimap, background grid, and automated Dagre layout.
- **Dynamic Data Contract Compatibility Engine**:
  - 🟢 **Valid Contract (Emerald Glowing Edge)**: Source Output Schema strictly satisfies all required target fields with covariant data types.
  - 🔴 **Breaking Contract (Rose Pulsing Edge & Warning Badge)**: Detects missing required keys, type mismatches (e.g. `string` vs `number`), or incompatible array item schemas.
  - 🟡 **Lenient / Partial Contract (Amber Edge)**: Required properties match, with optional property variations.
- **Diagnostic Popover & One-Click Auto-Fix**: Inspect exact schema diffs and click "Auto-Fix All Issues" to instantly synthesize schema patches.
- **Dual Schema Inspector**:
  - **Visual Schema Tree**: Add/remove fields, modify types (`string`, `number`, `integer`, `boolean`, `object`, `array`), toggle `required` checkboxes, and edit field descriptions.
  - **Raw JSON Schema Code Editor**: Bidirectional real-time synchronization with JSON syntax linting and formatting.
- **Live Pipeline Simulation Runner**: Generates mock payloads conforming to JSON schemas and traces end-to-end payload execution step-by-step.
- **Comprehensive Exporters**:
  - OpenAPI 3.0 Specification (`.json` & `.yaml`)
  - TypeScript Interfaces (`.d.ts`)
  - Full Pipeline State JSON (`.json`)
  - High-Resolution Canvas Diagram (`.png` & `.svg`)
- **Preloaded Industry Presets**:
  - *Multi-Agent AI Tool Chaining* (Web Scraper $\rightarrow$ Summarizer & Sentiment $\rightarrow$ Slack / Vector DB)
  - *E-Commerce Order Fulfillment* (Webhook $\rightarrow$ Fraud Detection $\rightarrow$ Stripe Payment $\rightarrow$ Invoice PDF)
  - *Broken Contract Demo* (Intentional type mismatch and missing required key with interactive resolution)

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/aniketpandey25092005/schema-flow.git

# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```

---

## Project Architecture

```
src/
├── components/
│   ├── canvas/
│   │   ├── nodes/
│   │   │   └── PipelineStepNode.tsx       # Custom React Flow pipeline step node
│   │   ├── edges/
│   │   │   └── ContractEdge.tsx           # Glowing dynamic contract compatibility edge
│   │   ├── ContractMismatchPopover.tsx    # Diagnostic modal & auto-fix trigger
│   │   ├── NodePaletteModal.tsx           # Insert step palette (AI Agent, REST, Webhook, DB)
│   │   └── PipelineCanvas.tsx             # Main canvas container with controls & minimap
│   ├── editor/
│   │   ├── VisualSchemaTree.tsx           # Visual schema property builder & editor
│   │   ├── RawJsonSchemaEditor.tsx        # Bidirectional JSON editor with validation
│   │   ├── NodeMetadataEditor.tsx         # Node title, category & description editor
│   │   └── SchemaInspectorPanel.tsx       # Collapsible right inspection drawer
│   ├── simulation/
│   │   └── SimulationPanel.tsx            # Live step-by-step test payload execution
│   └── toolbar/
│       ├── HeaderToolbar.tsx              # Top navigation bar with preset switcher
│       ├── ExportModal.tsx                # OpenAPI, TypeScript, JSON & PNG export
│       └── ContractReportModal.tsx        # Pipeline-wide contract health audit report
├── engine/
│   ├── schemaValidator.ts                 # Pure TypeScript JSON Schema validator
│   ├── contractEvaluator.ts               # Deep schema covariance & compatibility engine
│   ├── autoFixer.ts                       # Automated schema patch generator
│   ├── mockDataGen.ts                     # Schema-aware mock payload generator
│   ├── typeScriptGen.ts                   # Schema to TypeScript interface generator
│   └── openApiGen.ts                      # Pipeline to OpenAPI 3.0 specification generator
├── presets/
│   └── index.ts                           # Preloaded industry pipeline presets
├── store/
│   └── usePipelineStore.ts                # Central reactive store with contract evaluation
├── types/
│   ├── schema.ts                          # JSON Schema & Contract evaluation types
│   └── pipeline.ts                        # Nodes, edges, categories & simulation types
├── App.tsx                                # Main application layout
├── index.css                              # Tailwind CSS & custom dark theme styling
└── main.tsx                               # Application mount point
```

---

## License
MIT License © 2026 Aniket Pandey
