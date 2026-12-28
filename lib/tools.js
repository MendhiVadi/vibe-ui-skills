'use strict';

// Registry of AI coding tools and where each one reads skills from.
// docs/TOOLS.md is the source of truth for these paths. Keep both in step.
//
// A tool that reads ~/.agents/skills uses it as its globalDir, so one copy serves all of them and no
// tool sees the same skill twice. Claude Code, Antigravity, Cline and Kiro use their own folders.
// confirmed is true only when the folders were read on the tool's official page (the docs link).
// The detect folders are a best guess for most tools; they decide only which boxes start ticked.

const fs = require('node:fs');
const path = require('node:path');
const paths = require('./paths.js');

const SHARED = '~/.agents/skills';
const SHARED_PROJECT = '.agents/skills';

const TOOLS = [
  {
    id: 'claude',
    label: 'Claude Code',
    detect: ['~/.claude'],
    globalDir: '~/.claude/skills',
    projectDir: '.claude/skills',
    mode: 'skills',
    after: 'Nothing to do: Claude Code picks the skills up while it runs. If a skill does not appear, type /reload-skills.',
    docs: 'https://code.claude.com/docs/en/skills',
    confirmed: true
  },
  {
    id: 'codex',
    label: 'OpenAI Codex (CLI, IDE, app)',
    detect: ['~/.codex'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Nothing to do: Codex finds the skills by itself. If they do not appear, restart Codex.',
    docs: 'https://learn.chatgpt.com/docs/build-skills',
    confirmed: true
  },
  {
    id: 'antigravity',
    label: 'Google Antigravity',
    detect: ['~/.gemini/antigravity', '~/.gemini/config'],
    globalDir: '~/.gemini/config/skills',
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Start a new conversation. In the Antigravity CLI you can type /skills reload instead.',
    docs: 'https://antigravity.google/docs/skills',
    confirmed: true
  },
  {
    id: 'gemini',
    label: 'Gemini CLI',
    detect: ['~/.gemini'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Type /skills reload, or start a new session.',
    docs: 'https://geminicli.com/docs/cli/skills/',
    confirmed: true
  },
  {
    id: 'cursor',
    label: 'Cursor',
    detect: ['~/.cursor'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Restart the app, then type / in the agent chat to check that the skills are listed.',
    docs: 'https://docs.grok.com/build/agents-window/skills',
    confirmed: true
  },
  {
    id: 'copilot',
    label: 'GitHub Copilot (CLI and VS Code)',
    detect: ['~/.copilot'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'In Copilot CLI type /skills reload. In VS Code, start a new chat and check the / menu.',
    docs: 'https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills',
    confirmed: true
  },
  {
    id: 'windsurf',
    label: 'Windsurf (Devin Desktop)',
    detect: ['~/.codeium/windsurf', '~/.config/devin'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Look under Customize, then Skills. If the skills are not listed, restart the app.',
    docs: 'https://docs.devin.ai/desktop/cascade/skills',
    confirmed: true
  },
  {
    id: 'opencode',
    label: 'OpenCode',
    detect: ['~/.config/opencode'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Restart OpenCode so that it finds the skills.',
    docs: 'https://opencode.ai/docs/skills/',
    confirmed: true
  },
  {
    id: 'cline',
    label: 'Cline',
    detect: ['~/.cline'],
    globalDir: '~/.cline/skills',
    projectDir: '.cline/skills',
    mode: 'skills',
    after: 'The skills are on by default. You can switch each one on or off in the Skills tab of Cline.',
    docs: 'https://docs.cline.bot/customization/skills',
    confirmed: true
  },
  {
    id: 'amp',
    label: 'Amp',
    detect: ['~/.config/amp'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'In a thread that is already open, ask Amp to "Reload my skills". New threads have them straight away.',
    docs: 'https://ampcode.com/docs/customize/skills',
    confirmed: true
  },
  {
    id: 'goose',
    label: 'Goose',
    detect: ['~/.config/goose', '%APPDATA%/Block/goose'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Start a new session in Goose.',
    docs: 'https://goose-docs.ai/docs/guides/context-engineering/using-skills',
    confirmed: true
  },
  {
    id: 'kiro',
    label: 'Kiro',
    detect: ['~/.kiro'],
    globalDir: '~/.kiro/skills',
    projectDir: '.kiro/skills',
    mode: 'skills',
    after: 'Restart Kiro if the skills do not appear.',
    docs: 'https://kiro.dev/docs/skills/',
    confirmed: true
  },
  {
    id: 'zed',
    label: 'Zed',
    detect: ['~/.config/zed', '%APPDATA%/Zed'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Nothing to do: Zed picks the skills up while it runs.',
    docs: 'https://zed.dev/docs/ai/skills',
    confirmed: true
  },
  // Always last.
  {
    id: 'agents',
    label: 'Shared folder (~/.agents/skills)',
    detect: ['~/.agents'],
    globalDir: SHARED,
    projectDir: SHARED_PROJECT,
    mode: 'skills',
    after: 'Any tool that reads ~/.agents/skills now has the skills. Restart the tool if they do not appear.',
    docs: 'https://zed.dev/docs/ai/skills',
    confirmed: true
  }
];

for (const tool of TOOLS) {
  Object.freeze(tool.detect);
  Object.freeze(tool);
}
Object.freeze(TOOLS);

function get(id) {
  if (typeof id !== 'string') return null;
  return TOOLS.find((tool) => tool.id === id) || null;
}

// Turns one detect entry into an absolute path, or null when it does not apply on this system.
// '%APPDATA%/' entries are for Windows only. When VIBE_UI_HOME is set, %APPDATA% is taken to be
// <home>/AppData/Roaming so that checks never look at the real profile.
function resolveDetectPath(entry) {
  const prefix = '%APPDATA%/';
  if (entry.startsWith(prefix)) {
    if (process.platform !== 'win32') return null;
    const base = process.env.VIBE_UI_HOME
      ? path.join(paths.home(), 'AppData', 'Roaming')
      : process.env.APPDATA;
    if (!base) return null;
    return path.join(base, ...entry.slice(prefix.length).split('/').filter(Boolean));
  }
  return paths.expand(entry);
}

function isDetected(tool) {
  return tool.detect.some((entry) => {
    const target = resolveDetectPath(entry);
    if (!target) return false;
    try {
      return fs.existsSync(target);
    } catch (err) {
      return false;
    }
  });
}

function detect() {
  return TOOLS.map((tool) => ({ ...tool, detected: isDetected(tool) }));
}

module.exports = { TOOLS, get, detect };
