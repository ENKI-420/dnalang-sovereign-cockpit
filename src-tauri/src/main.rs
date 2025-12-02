// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{Manager, State};
use std::sync::Mutex;
use serde::{Deserialize, Serialize};

mod commands;
mod dna_bridge;
mod security;

use commands::*;
use dna_bridge::DNABridge;
use security::SecurityBoundary;

#[derive(Default)]
struct AppState {
    dna_bridge: Mutex<DNABridge>,
    security: Mutex<SecurityBoundary>,
}

fn main() {
    // Initialize tracing
    tracing_subscriber::fmt::init();

    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            // File System Commands
            list_organisms,
            read_organism,
            write_organism,
            delete_organism,

            // DNA-Lang Commands
            compile_dna,
            run_organism,
            mutate_organism,
            get_lineage,

            // Agent Commands
            list_agents,
            spawn_agent,
            kill_agent,
            agent_status,
            send_agent_command,

            // Quantum Commands
            submit_quantum_job,
            get_quantum_status,
            list_backends,

            // CRSM Commands
            get_crsm_state,
            update_crsm,

            // WebSocket Bridge
            connect_websocket,
            disconnect_websocket,
            send_websocket_message,

            // Security
            validate_path,
            check_boundary,
        ])
        .setup(|app| {
            // Initialize DNA bridge
            let state: State<AppState> = app.state();
            let mut bridge = state.dna_bridge.lock().unwrap();

            match bridge.initialize() {
                Ok(_) => tracing::info!("DNA-Lang bridge initialized"),
                Err(e) => tracing::error!("Failed to initialize DNA bridge: {}", e),
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
