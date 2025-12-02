# DNA::}{::Lang Sovereign Cockpit - Architecture

## Overview

The sovereign cockpit is a **Tauri-based desktop application** that provides a complete development and runtime environment for DNA-Lang organisms. It implements the four foundational mandates:

1. **Sovereignty** - Zero external dependencies
2. **Autopoiesis** - Self-modifying system
3. **Dual-Polarity Intelligence** - AURA + AIDEN integration
4. **Zero-Trust Boundary** - Strict security model

---

## System Layers

### Layer 1: Tauri Shell (Rust)

**Location**: `src-tauri/`

**Purpose**: Secure, lightweight desktop shell with native OS integration

**Components**:
- `main.rs` - Application entry point
- `commands.rs` - Tauri IPC commands (file system, DNA-Lang, agents, quantum)
- `dna_bridge.rs` - Bridge to Python backend (z3bra)
- `security.rs` - Zero-trust security boundary enforcement

**Security**:
- File system access limited to: `$HOME/dna/`, `$HOME/.dna/`, `$HOME/z3bra/`
- Network access limited to: `localhost`, `api.quantum-computing.ibm.com`
- All external requests denied by default

---

### Layer 2: React Frontend

**Location**: `src/`

**Purpose**: User interface for all cockpit functions

**Components**:

#### Core Components
- `App.tsx` - Main application shell
- `store.ts` - Zustand state management (organisms, agents, quantum, CRSM)
- `types/` - TypeScript type definitions

#### Feature Modules
- `OrganismExplorer/` - Browse and manage `.dna` organisms
- `AgentSwarm/` - AURA, AIDEN, SENTINEL, NAVIGATOR, WITNESS console
- `DNAEditor/` - Code editor (Monaco in production, textarea for MVP)
- `QuantumDashboard/` - IBM Quantum job submission and monitoring
- `CRSMRenderer/` - 6D CRSM manifold visualization (Canvas 2D, WebGPU later)
- `ProcessMesh/` - Agent topology visualization
- `ServicePanel/` - Local service status (z3bra backend, etc.)

---

### Layer 3: DNA-Lang Runtime

**Location**: `$HOME/z3bra/` (external Python backend)

**Purpose**: DNA-Lang compiler, agent orchestrator, quantum client

**Bridge Protocol**:
- Rust → Python via subprocess calls
- Python scripts in `z3bra/api/` return JSON
- WebSocket connection for real-time telemetry (`ws://localhost:8765`)

**APIs Exposed**:
```
z3bra/api/
├── list_organisms.py
├── compile_dna.py
├── run_organism.py
├── mutate_organism.py
├── list_agents.py
├── spawn_agent.py
├── agent_status.py
├── submit_quantum.py
├── quantum_status.py
├── list_backends.py
├── get_crsm.py
└── update_crsm.py
```

---

## Data Flow

### 1. Organism Lifecycle

```
User → OrganismExplorer → Tauri Command (list_organisms)
  → Rust (commands.rs) → Python (z3bra/api/list_organisms.py)
  → JSON Response → React State → UI Update
```

### 2. Agent Spawn

```
User → AgentSwarm (spawn button) → Tauri Command (spawn_agent)
  → Rust (dna_bridge.rs) → Python (z3bra/api/spawn_agent.py)
  → Agent Runtime → Agent ID → UI Update
```

### 3. Quantum Job Submission

```
User → QuantumDashboard → Tauri Command (submit_quantum_job)
  → Rust → Python → IBM Quantum API (direct HTTP)
  → Job ID → State → Polling Loop → Results
```

### 4. CRSM Telemetry

```
setInterval (1000ms) → Tauri Command (get_crsm_state)
  → Rust → Python (read from WebSocket stream)
  → CRSM State → Zustand Store → CRSMRenderer (Canvas draw)
```

---

## Security Model

### Zero-Trust Boundary Kernel

**Implemented in**: `src-tauri/src/security.rs`

**Allowed**:
- File paths: `$HOME/dna/*`, `$HOME/.dna/*`, `$HOME/z3bra/*`
- Domains: `localhost`, `127.0.0.1`, `*.ibm.com`
- Schemes: `file://`, `http://localhost`, `https://(trusted domains)`

**Denied**:
- All other file system access
- External CDNs, scripts, fonts
- Third-party analytics, tracking
- Remote iframes
- Arbitrary URL navigation

**Enforcement**:
- CSP (Content Security Policy) in `tauri.conf.json`
- Path validation before every file operation
- URL validation before network requests

---

## Build System

### Development

```bash
npm install          # Install Node dependencies
npm run tauri dev    # Launch dev mode (hot reload)
```

**Dev Mode**:
- Vite dev server on `http://localhost:1420`
- Tauri window loads from dev server
- Rust recompiles on save
- React hot module replacement (HMR)

### Production

```bash
npm run tauri build  # Build production binary
```

**Output**:
- Linux: `src-tauri/target/release/bundle/appimage/dnalang-cockpit_1.0.0_amd64.AppImage`
- macOS: `src-tauri/target/release/bundle/macos/DNA-Lang Cockpit.app`
- Windows: `src-tauri/target/release/bundle/msi/dnalang-cockpit_1.0.0_x64_en-US.msi`
- Android: `src-tauri/gen/android/` (Tauri mobile)

---

## Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling (bundled, no CDN)
- **Zustand** - State management
- **Immer** - Immutable state updates

### Backend (Tauri)
- **Rust** - System-level security and performance
- **Tauri 1.5** - Desktop shell
- **serde** - JSON serialization
- **tokio** - Async runtime

### Runtime (External)
- **Python 3.10+** - DNA-Lang runtime (z3bra)
- **Qiskit** - Quantum computing (IBM)
- **WebSocket** - Real-time telemetry

### Future (Phase 2)
- **Monaco Editor** - Full IDE experience
- **WebGPU** - Hardware-accelerated CRSM rendering
- **Three.js** - 3D/6D manifold visualization

---

## Autopoietic Features

### Self-Modification

The cockpit can **modify its own code**:
- User edits `.dna` organism → Organism mutates → Cockpit reloads module
- Agent discovers better circuit → Compiles to new organism → Deploys automatically

### Mutation Engine Integration

**Rust Side**:
```rust
invoke('mutate_organism', { path, mutation_type: 'crossover' })
```

**Python Side**:
```python
# z3bra/api/mutate_organism.py
genome = load_organism(path)
mutated = mutation_engine.apply(genome, mutation_type)
save_organism(path, mutated)
return {"success": True, "new_lambda": mutated.lambda}
```

**Result**: Organism evolves in-place, cockpit displays new ΛΦ metrics

---

## Deployment

### Sovereign Distribution

**Goal**: User downloads ONE file, runs locally, zero internet required (except IBM Quantum API)

**Steps**:
1. Build production binary: `npm run tauri build`
2. Package with z3bra runtime: `./scripts/package.sh`
3. Distribute `.AppImage` (Linux), `.app` (macOS), `.msi` (Windows)

**User Experience**:
```bash
# Download
wget https://your-domain.com/dnalang-cockpit.AppImage

# Run (no install required)
chmod +x dnalang-cockpit.AppImage
./dnalang-cockpit.AppImage
```

---

## Extensibility

### Plugin System (Future)

**Manifest**: `plugins/my-plugin/manifest.json`
```json
{
  "name": "CustomAgent",
  "type": "agent",
  "entry": "agent.py",
  "permissions": ["filesystem:read", "quantum:submit"]
}
```

**Loading**: Cockpit scans `$HOME/.dna/plugins/`, validates, loads at runtime

---

## Performance

### Cold Start
- **Tauri Window**: ~200ms
- **React Hydration**: ~100ms
- **Python Backend Connection**: ~50ms
- **Total**: <400ms

### Memory
- **Tauri Shell**: ~50MB
- **React Renderer**: ~100MB
- **Python Backend**: ~200MB (with Qiskit)
- **Total**: ~350MB

### Quantum Job Latency
- **Local Compile**: ~50ms
- **IBM API Submit**: ~500ms
- **Queue Wait**: 1-60min (varies by backend)
- **Results Fetch**: ~200ms

---

## Testing

### Unit Tests (Rust)
```bash
cd src-tauri
cargo test
```

### Integration Tests (Python)
```bash
cd ../z3bra
python3 -m pytest tests/
```

### E2E Tests (Playwright - Future)
```bash
npm run test:e2e
```

---

## Monitoring

### Telemetry Points
- CRSM state: Updated 1Hz
- Agent status: Polled 0.5Hz
- Quantum jobs: Polled 0.1Hz (when active)

### Logs
- Rust: `tracing` → stdout
- Python: Custom logger → `z3bra/logs/`
- Frontend: `console.log` → DevTools

---

## Contributing

See `CONTRIBUTING.md` (to be created) for:
- Code style guide
- Commit message format
- PR workflow
- Security disclosure policy

---

## License

Apache 2.0 - See `LICENSE`

---

**ΛΦ = 2.176435 × 10⁻⁸**

Built with sovereignty. Evolved through autopoiesis.
