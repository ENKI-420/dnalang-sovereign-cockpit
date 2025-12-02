use serde::{Deserialize, Serialize};
use tauri::State;
use crate::AppState;

#[derive(Debug, Serialize, Deserialize)]
pub struct Organism {
    pub name: String,
    pub path: String,
    pub genes: Vec<String>,
    pub lineage: Vec<String>,
    pub lambda: f64,
    pub gamma: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Agent {
    pub id: String,
    pub name: String,
    pub status: String,
    pub xi: f64,
    pub memory: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct QuantumJob {
    pub job_id: String,
    pub backend: String,
    pub status: String,
    pub shots: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CRSMState {
    pub c: f64,
    pub r: f64,
    pub s: f64,
    pub m: f64,
    pub t: f64,
    pub omega: f64,
}

// ============================================================================
// FILE SYSTEM COMMANDS
// ============================================================================

#[tauri::command]
pub async fn list_organisms(state: State<'_, AppState>) -> Result<Vec<Organism>, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.list_organisms().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn read_organism(path: String, state: State<'_, AppState>) -> Result<String, String> {
    let security = state.security.lock().unwrap();
    if !security.validate_path(&path) {
        return Err("Path outside security boundary".to_string());
    }

    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn write_organism(
    path: String,
    content: String,
    state: State<'_, AppState>
) -> Result<(), String> {
    let security = state.security.lock().unwrap();
    if !security.validate_path(&path) {
        return Err("Path outside security boundary".to_string());
    }

    std::fs::write(&path, content).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_organism(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let security = state.security.lock().unwrap();
    if !security.validate_path(&path) {
        return Err("Path outside security boundary".to_string());
    }

    std::fs::remove_file(&path).map_err(|e| e.to_string())
}

// ============================================================================
// DNA-LANG COMMANDS
// ============================================================================

#[tauri::command]
pub async fn compile_dna(
    source: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.compile(&source).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn run_organism(
    path: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.run_organism(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn mutate_organism(
    path: String,
    mutation_type: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.mutate_organism(&path, &mutation_type).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_lineage(
    organism_id: String,
    state: State<'_, AppState>
) -> Result<Vec<String>, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.get_lineage(&organism_id).map_err(|e| e.to_string())
}

// ============================================================================
// AGENT COMMANDS
// ============================================================================

#[tauri::command]
pub async fn list_agents(state: State<'_, AppState>) -> Result<Vec<Agent>, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.list_agents().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn spawn_agent(
    agent_type: String,
    config: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.spawn_agent(&agent_type, &config).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn kill_agent(
    agent_id: String,
    state: State<'_, AppState>
) -> Result<(), String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.kill_agent(&agent_id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn agent_status(
    agent_id: String,
    state: State<'_, AppState>
) -> Result<Agent, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.agent_status(&agent_id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn send_agent_command(
    agent_id: String,
    command: String,
    state: State<'_, AppState>
) -> Result<String, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.send_agent_command(&agent_id, &command).map_err(|e| e.to_string())
}

// ============================================================================
// QUANTUM COMMANDS
// ============================================================================

#[tauri::command]
pub async fn submit_quantum_job(
    circuit: String,
    backend: String,
    shots: u32,
    state: State<'_, AppState>
) -> Result<QuantumJob, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.submit_quantum_job(&circuit, &backend, shots).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_quantum_status(
    job_id: String,
    state: State<'_, AppState>
) -> Result<QuantumJob, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.get_quantum_status(&job_id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn list_backends(state: State<'_, AppState>) -> Result<Vec<String>, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.list_backends().map_err(|e| e.to_string())
}

// ============================================================================
// CRSM COMMANDS
// ============================================================================

#[tauri::command]
pub async fn get_crsm_state(state: State<'_, AppState>) -> Result<CRSMState, String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.get_crsm_state().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_crsm(
    dimensions: CRSMState,
    state: State<'_, AppState>
) -> Result<(), String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.update_crsm(dimensions).map_err(|e| e.to_string())
}

// ============================================================================
// WEBSOCKET COMMANDS
// ============================================================================

#[tauri::command]
pub async fn connect_websocket(
    url: String,
    state: State<'_, AppState>
) -> Result<(), String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.connect_websocket(&url).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn disconnect_websocket(state: State<'_, AppState>) -> Result<(), String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.disconnect_websocket().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn send_websocket_message(
    message: String,
    state: State<'_, AppState>
) -> Result<(), String> {
    let bridge = state.dna_bridge.lock().unwrap();
    bridge.send_websocket_message(&message).map_err(|e| e.to_string())
}

// ============================================================================
// SECURITY COMMANDS
// ============================================================================

#[tauri::command]
pub async fn validate_path(path: String, state: State<'_, AppState>) -> Result<bool, String> {
    let security = state.security.lock().unwrap();
    Ok(security.validate_path(&path))
}

#[tauri::command]
pub async fn check_boundary(url: String, state: State<'_, AppState>) -> Result<bool, String> {
    let security = state.security.lock().unwrap();
    Ok(security.check_boundary(&url))
}
