const vscode = require('vscode');
const { execFile } = require('child_process');

function activate(context) {
  if (vscode.lm && typeof vscode.lm.registerMcpServerDefinitionProvider === 'function') {
    context.subscriptions.push(
      vscode.lm.registerMcpServerDefinitionProvider('vohux.verdictui', {
        provideMcpServerDefinitions: async () => [
          new vscode.McpStdioServerDefinition('VerdictUI', 'npx', ['-y', 'verdictui-mcp'])
        ]
      })
    );
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('verdictui.check', () => {
      const term = vscode.window.createTerminal('VerdictUI');
      term.show();
      term.sendText('verdictui check');
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
