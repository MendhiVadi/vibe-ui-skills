# Security

## The local site

`vibe-ui start` runs a small web server built on Node's own modules, with no third-party packages.

- It listens on `127.0.0.1` only, so other computers cannot reach it.
- It refuses a request whose `Host` is not `127.0.0.1` or `localhost` on its own port, which stops DNS rebinding.
- It refuses requests whose `Origin` is another site, or that the browser marks as cross-site. The API accepts only the site itself or an address you typed.
- Nothing is served without signing in. When the site starts it makes a random launch secret and opens your browser at a one-off looking link, `http://127.0.0.1:<port>/open/<secret>`. That link gives the browser a session cookie (`HttpOnly`, `SameSite=Strict`), and every page and every API route needs it. Another user or program on the computer that only knows the port gets a page saying to open Vibe UI from the setup tool, and nothing else.
- The launch secret is kept in `~/.vibe-ui/server.json`, a file only your account can read, so that `vibe-ui start` can open the running site again and `vibe-ui stop` can stop it. It is new each time the site starts.
- On top of the cookie, every request that changes something needs a random token, also new each time the site starts. This stops other web pages from acting through your browser.
- No CORS headers are sent. Responses carry a Content Security Policy that limits the pages to the local site, plus `nosniff`, no-referrer, no-store, same-origin framing and same-origin resource headers. Inline scripts and styles are allowed because the demo pages use them.
- It serves only the files in `app/`, `app/gallery/` and the `.html` and `.md` files of the skills. Paths that try to leave those folders are refused.
- Request sizes are limited (100 KB for JSON, 20 KB for an assistant question, 10 MB for audio), slow requests time out, and only two recordings are transcribed at once.
- It keeps no request log.

### What this does not protect against

A program running under your own account can read `~/.vibe-ui/server.json`, take the launch secret and use the site as you would: install or remove the skills, change settings, ask the assistant questions with your Gemini key, or have recordings transcribed with your speech-to-text key. Nothing on one computer can stop that, because such a program can already read your files. The API never returns a key. The launch link also stays in your browser's history until the site is stopped; after that it opens nothing. Stop the site when you are not using it.

## Your API keys

There are two, both optional and separate: the Google Gemini key for the [assistant](ASSISTANT.md) and the speech-to-text key for [voice search](VOICE.md).

- Stored in plain text in `~/.vibe-ui/config.json`, or read from `VIBE_UI_GEMINI_KEY` and `VIBE_UI_VOICE_KEY`, which take priority.
- The file is written with owner-only modes (file 600, folder 700) where the system supports them. Windows does not.
- Never logged, never sent to the browser, never put in a web address. Error messages from speech providers have it blanked out before they are shown. For the assistant, only fixed sentences are shown and Google's own error text is never passed on.
- The Gemini key is sent only to `generativelanguage.googleapis.com`, in a request header, and redirects are not followed. `VIBE_UI_GEMINI_ENDPOINT` exists for tests and is honoured only for an address on `127.0.0.1` or `localhost`; leave it unset.
- The speech-to-text key is sent only over `https`, or over plain `http` to `localhost` or `127.0.0.1`. OpenAI and Groq always use their own addresses, and redirects are not followed.

## What the app writes

| Where | What |
|---|---|
| A tool's skills folder, or the folder you give | The skill folders, each with a `.vibe-ui.json` file holding its name, version, checksum and install time |
| `~/.vibe-ui/config.json` | Voice and assistant settings and the saved keys |
| `~/.vibe-ui/assistant-usage.json` | The date and the number of assistant requests made that day, so the daily limit survives a restart. No questions or answers |
| `~/.vibe-ui/app/` | A copy of this app, so `/inspo` works offline. Saved when the `inspo` skill is installed, removed with the last user-level copy of it. Replaced or removed only if it carries our marker file |
| `~/.vibe-ui/review.json` | The last project review your AI tool sent to the fourth `/inspo` page. The site shows known fields only, as plain text |
| `~/.vibe-ui/server.json` | Process number, version, port, address, launch secret and start time of the running site, removed when it stops |

No tool settings are edited. Uninstall removes only folders that carry the marker file, and a folder without it is replaced only if you pass `--force`. The `--force` option of `install.ps1` and `install.sh` replaces any folder with a skill's name.

If the `VIBE_UI_HOME` environment variable is set, it is used in place of your home folder.

## What leaves your computer

- An assistant question, sent to Google when you ask: your question, the recent conversation (at most 12 messages) and the list of gallery tiles (number, page, section, name, description and tags), with the model name, fixed instructions and your Gemini key. The request asks Google not to store it.
- A recording, sent to your chosen speech provider after you use the top bar microphone, or the assistant's microphone in a browser without speech recognition.
- A request with your key to that provider, or a few fixed words with your Gemini key to Google, when you press **Test**.

The `/inspo` pages load nothing from the web. Copying puts text or a picture on your clipboard and sends nothing. A copied prompt names the app's folder in the short form `~/...` when it is inside your home folder, and otherwise by its full path. If the `inspo` skill cannot find its saved copy of the app, it runs `npx`, which downloads this repo from GitHub.

That is all the app itself sends. Your browser's own features are separate: its speech recognition, and some of its reading voices, may use the browser maker's servers.

The assistant's conversation is kept in the browser's session storage until you press **Clear** or close the tab. The site limits it to 20 requests a minute and 300 a day, which caps what a mistake or another program can spend with your key through the site. Downloading it with `npx` or Git contacts npm or GitHub as those tools normally do. Links to documentation open in your browser when you choose them. Skills are instructions your AI tool reads; what that tool sends is covered by its own terms.

## Reporting a problem

Open an issue at <https://github.com/MendhiVadi/vibe-ui-skills/issues> with your system, Node version and the steps to reproduce it. Do not include API keys or your `config.json`. For a security problem, use private vulnerability reporting on the repository's **Security** tab if it is offered; otherwise open an issue asking for a private way to send the details, without the details themselves.
