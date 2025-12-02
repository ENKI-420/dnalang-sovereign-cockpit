use serde::{Deserialize, Serialize};
use std::process::{Command, Stdio};
use anyhow::{Result, anyhow};

use crate::commands::{Organism, Agent, QuantumJob, CRSMState};

/// Bridge to DNA-Lang runtime (Python backend)
#[derive(Default)]
pub struct DNABridge {
    websocket_url: Option<String>,
    z3bra_path: String,
}

impl DNABridge {
    pub fn initialize(&mut self) -> Result<()> {
        // Detect z3bra path
        let home = std::env::var("HOME")?;
        self.z3bra_path = format!("{}/z3bra", home);

        // Verify z3bra exists
        if !std::path::Path::new(&self.z3bra_path).exists() {
            return Err(anyhow!("z3bra backend not found at {}", self.z3bra_path));
        }

        tracing::info!("DNA-Lang bridge initialized at: {}", self.z3bra_path);
        Ok(())
    }

    // ========================================================================
    // ORGANISM OPERATIONS
    // ========================================================================

    pub fn list_organisms(&self) -> Result<Vec<Organism>> {
        // Execute Python script to list organisms
        let output = Command::new("python3")
            .arg(format!("{}/api/list_organisms.py", self.z3bra_path))
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to list organisms: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let organisms: Vec<Organism> = serde_json::from_str(&json)?;
        Ok(organisms)
    }

    pub fn compile(&self, source: &str) -> Result<String> {
        let output = Command::new("python3")
            .arg(format!("{}/bin/dnac", self.z3bra_path))
            .arg("compile")
            .arg("--stdin")
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .spawn()?
            .wait_with_output()?;

        if !output.status.success() {
            return Err(anyhow!("Compilation failed: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(String::from_utf8(output.stdout)?)
    }

    pub fn run_organism(&self, path: &str) -> Result<String> {
        let output = Command::new("python3")
            .arg(format!("{}/bin/dna", self.z3bra_path))
            .arg("run")
            .arg(path)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Execution failed: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(String::from_utf8(output.stdout)?)
    }

    pub fn mutate_organism(&self, path: &str, mutation_type: &str) -> Result<String> {
        let output = Command::new("python3")
            .arg(format!("{}/bin/dna", self.z3bra_path))
            .arg("mutate")
            .arg(path)
            .arg("--type")
            .arg(mutation_type)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Mutation failed: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(String::from_utf8(output.stdout)?)
    }

    pub fn get_lineage(&self, organism_id: &str) -> Result<Vec<String>> {
        let output = Command::new("python3")
            .arg(format!("{}/api/get_lineage.py", self.z3bra_path))
            .arg(organism_id)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to get lineage: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let lineage: Vec<String> = serde_json::from_str(&json)?;
        Ok(lineage)
    }

    // ========================================================================
    // AGENT OPERATIONS
    // ========================================================================

    pub fn list_agents(&self) -> Result<Vec<Agent>> {
        let output = Command::new("python3")
            .arg(format!("{}/api/list_agents.py", self.z3bra_path))
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to list agents: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let agents: Vec<Agent> = serde_json::from_str(&json)?;
        Ok(agents)
    }

    pub fn spawn_agent(&self, agent_type: &str, config: &str) -> Result<String> {
        let output = Command::new("python3")
            .arg(format!("{}/api/spawn_agent.py", self.z3bra_path))
            .arg(agent_type)
            .arg(config)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to spawn agent: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(String::from_utf8(output.stdout)?.trim().to_string())
    }

    pub fn kill_agent(&self, agent_id: &str) -> Result<()> {
        let output = Command::new("python3")
            .arg(format!("{}/api/kill_agent.py", self.z3bra_path))
            .arg(agent_id)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to kill agent: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(())
    }

    pub fn agent_status(&self, agent_id: &str) -> Result<Agent> {
        let output = Command::new("python3")
            .arg(format!("{}/api/agent_status.py", self.z3bra_path))
            .arg(agent_id)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to get agent status: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let agent: Agent = serde_json::from_str(&json)?;
        Ok(agent)
    }

    pub fn send_agent_command(&self, agent_id: &str, command: &str) -> Result<String> {
        let output = Command::new("python3")
            .arg(format!("{}/api/agent_command.py", self.z3bra_path))
            .arg(agent_id)
            .arg(command)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to send command: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(String::from_utf8(output.stdout)?)
    }

    // ========================================================================
    // QUANTUM OPERATIONS
    // ========================================================================

    pub fn submit_quantum_job(&self, circuit: &str, backend: &str, shots: u32) -> Result<QuantumJob> {
        let output = Command::new("python3")
            .arg(format!("{}/api/submit_quantum.py", self.z3bra_path))
            .arg(circuit)
            .arg(backend)
            .arg(shots.to_string())
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to submit quantum job: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let job: QuantumJob = serde_json::from_str(&json)?;
        Ok(job)
    }

    pub fn get_quantum_status(&self, job_id: &str) -> Result<QuantumJob> {
        let output = Command::new("python3")
            .arg(format!("{}/api/quantum_status.py", self.z3bra_path))
            .arg(job_id)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to get quantum status: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let job: QuantumJob = serde_json::from_str(&json)?;
        Ok(job)
    }

    pub fn list_backends(&self) -> Result<Vec<String>> {
        let output = Command::new("python3")
            .arg(format!("{}/api/list_backends.py", self.z3bra_path))
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to list backends: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let backends: Vec<String> = serde_json::from_str(&json)?;
        Ok(backends)
    }

    // ========================================================================
    // CRSM OPERATIONS
    // ========================================================================

    pub fn get_crsm_state(&self) -> Result<CRSMState> {
        let output = Command::new("python3")
            .arg(format!("{}/api/get_crsm.py", self.z3bra_path))
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to get CRSM state: {}", String::from_utf8_lossy(&output.stderr)));
        }

        let json = String::from_utf8(output.stdout)?;
        let state: CRSMState = serde_json::from_str(&json)?;
        Ok(state)
    }

    pub fn update_crsm(&self, dimensions: CRSMState) -> Result<()> {
        let json = serde_json::to_string(&dimensions)?;
        let output = Command::new("python3")
            .arg(format!("{}/api/update_crsm.py", self.z3bra_path))
            .arg(json)
            .output()?;

        if !output.status.success() {
            return Err(anyhow!("Failed to update CRSM: {}", String::from_utf8_lossy(&output.stderr)));
        }

        Ok(())
    }

    // ========================================================================
    // WEBSOCKET OPERATIONS
    // ========================================================================

    pub fn connect_websocket(&self, url: &str) -> Result<()> {
        // Store URL for future operations
        // In production, this would establish actual WebSocket connection
        tracing::info!("Connecting to WebSocket: {}", url);
        Ok(())
    }

    pub fn disconnect_websocket(&self) -> Result<()> {
        tracing::info!("Disconnecting WebSocket");
        Ok(())
    }

    pub fn send_websocket_message(&self, message: &str) -> Result<()> {
        tracing::info!("Sending WebSocket message: {}", message);
        Ok(())
    }
}
