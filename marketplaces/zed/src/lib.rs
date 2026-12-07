use std::path::Path;
use zed_extension_api as zed;

struct VerdictUIMcpExtension;

impl zed::Extension for VerdictUIMcpExtension {
    fn new() -> Self {
        Self
    }

    fn context_server_command(
        &mut self,
        _context_server_id: &zed::ContextServerId,
        _project: &zed::Project,
    ) -> zed::Result<zed::Command> {
        for candidate in [
            "/opt/homebrew/bin/verdictui",
            "/usr/local/bin/verdictui",
            "/Applications/VerdictUI.app/Contents/Helpers/verdictui",
        ] {
            if Path::new(candidate).exists() {
                return Ok(zed::Command {
                    command: candidate.to_string(),
                    args: vec!["mcp".to_string()],
                    env: vec![],
                });
            }
        }
        Ok(zed::Command {
            command: "verdictui".to_string(),
            args: vec!["mcp".to_string()],
            env: vec![],
        })
    }
}

zed::register_extension!(VerdictUIMcpExtension);
