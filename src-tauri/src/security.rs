use std::path::PathBuf;
use url::Url;

/// Zero-Trust Security Boundary
#[derive(Default)]
pub struct SecurityBoundary {
    allowed_paths: Vec<PathBuf>,
    allowed_domains: Vec<String>,
}

impl SecurityBoundary {
    pub fn new() -> Self {
        let home = std::env::var("HOME").unwrap_or_else(|_| "/home".to_string());

        Self {
            allowed_paths: vec![
                PathBuf::from(format!("{}/dna", home)),
                PathBuf::from(format!("{}/.dna", home)),
                PathBuf::from(format!("{}/z3bra", home)),
            ],
            allowed_domains: vec![
                "localhost".to_string(),
                "127.0.0.1".to_string(),
                "api.quantum-computing.ibm.com".to_string(),
            ],
        }
    }

    /// Validate that a file path is within allowed boundaries
    pub fn validate_path(&self, path: &str) -> bool {
        let path = PathBuf::from(path);

        // Resolve to absolute path
        let abs_path = match path.canonicalize() {
            Ok(p) => p,
            Err(_) => return false,
        };

        // Check if path starts with any allowed prefix
        for allowed in &self.allowed_paths {
            if abs_path.starts_with(allowed) {
                return true;
            }
        }

        false
    }

    /// Check if a URL is within allowed boundaries
    pub fn check_boundary(&self, url_str: &str) -> bool {
        // Parse URL
        let url = match Url::parse(url_str) {
            Ok(u) => u,
            Err(_) => return false,
        };

        // Check scheme
        match url.scheme() {
            "file" => {
                // File URLs must point to allowed paths
                if let Some(path) = url.to_file_path().ok() {
                    return self.validate_path(path.to_str().unwrap_or(""));
                }
                false
            }
            "http" | "https" | "ws" | "wss" => {
                // Network URLs must match allowed domains
                if let Some(host) = url.host_str() {
                    return self.allowed_domains.iter().any(|d| host == d || host.ends_with(&format!(".{}", d)));
                }
                false
            }
            _ => false, // Deny all other schemes
        }
    }

    /// Add a trusted domain (for user configuration)
    pub fn add_trusted_domain(&mut self, domain: String) {
        if !self.allowed_domains.contains(&domain) {
            self.allowed_domains.push(domain);
        }
    }

    /// Add a trusted path (for user configuration)
    pub fn add_trusted_path(&mut self, path: PathBuf) {
        if !self.allowed_paths.contains(&path) {
            self.allowed_paths.push(path);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_validate_allowed_path() {
        let boundary = SecurityBoundary::new();
        let home = std::env::var("HOME").unwrap();
        let test_path = format!("{}/dna/test.dna", home);

        // This would need the path to exist for canonicalize()
        // In production, use mock filesystem
    }

    #[test]
    fn test_check_localhost() {
        let boundary = SecurityBoundary::new();
        assert!(boundary.check_boundary("http://localhost:8765"));
        assert!(boundary.check_boundary("ws://127.0.0.1:8080"));
    }

    #[test]
    fn test_deny_external() {
        let boundary = SecurityBoundary::new();
        assert!(!boundary.check_boundary("https://evil.com"));
        assert!(!boundary.check_boundary("http://malware.net"));
    }

    #[test]
    fn test_allow_ibm_quantum() {
        let boundary = SecurityBoundary::new();
        assert!(boundary.check_boundary("https://api.quantum-computing.ibm.com/api/jobs"));
    }
}
