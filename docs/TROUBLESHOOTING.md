# Troubleshooting

`vibe-ui` below stands for `npx github:MendhiVadi/vibe-ui-skills`, or `node bin/vibe-ui.js` inside a downloaded folder.

## Node is missing or too old

Run `node --version`. You need 18 or newer. Install it from <https://nodejs.org>, close the terminal, open a new one and try again. To install the skills without Node, see [setup](SETUP.md#skills-only-without-node).

If `npx` reports that `git` cannot be found, install Git or [download the ZIP](SETUP.md#route-2-download-and-double-click) instead.

## The port is in use

The site uses port 4747. If it is taken, it tries the next 20 and prints the address it used. To choose one:

```sh
vibe-ui start --port 5050
```

If all of them are taken, pick a number further away.

## A tool is not detected

Detection only checks whether the tool's settings folder exists (see [supported tools](TOOLS.md)). Open the tool once so it creates the folder, or simply name it:

```sh
vibe-ui install cursor
```

For a tool that is not listed, use `vibe-ui install --dir <its skills folder>`.

## The skills do not show up in a tool

1. Run `vibe-ui status` and check the count for the tool.
2. Reload it:

| Tool | What to do |
|---|---|
| Claude Code, Zed | They pick skills up while running. Restart if they do not appear |
| GitHub Copilot CLI | Type `/skills reload` |
| GitHub Copilot in VS Code | Reload the window |
| Goose | Turn on the Summon extension, then start a new session |
| Gemini CLI | Restart it. Project skills load only in folders you have marked as trusted |
| Other tools | Restart the tool |

3. If they still do not appear, the tool may read a different folder now. Check its documentation, linked from [supported tools](TOOLS.md), and install there with `--dir`.

## Each skill appears twice

Some tools read more than one skills folder. OpenCode, and Copilot in VS Code, also read `~/.claude/skills`. Keep one copy: for example run `vibe-ui uninstall agents` if Claude Code's folder already serves the tool. That also removes them for every other tool using the shared folder.

## "Not ours" or "left alone" folders

A folder with a skill's name exists but the setup tool did not create it: you made it, or it came from `install.ps1`, `install.sh` or `npx skills`. It is not changed. If you are happy to lose what is in it:

```sh
vibe-ui install claude --force
```

The local site cannot do this; use the command line.

## The assistant

| Message | What to do |
|---|---|
| Add your Gemini key in Settings, then ask again. | Save a key under **Assistant** in Settings. The panel may also say "Add your Gemini key in Settings, then try again." |
| Google did not accept the Gemini key, so check the key in Settings. | Paste the whole key again, or create a new one in Google AI Studio. Check that `VIBE_UI_GEMINI_KEY`, if set, is current |
| The Gemini quota for this key is used up for now, so try again later. | Wait, or check the quota and billing for your key with Google |
| Gemini is having trouble right now, so try again in a moment. | Try again shortly |
| Gemini took too long to answer, so try again. | Try again. The limit is 20 seconds |
| I could not reach Gemini, so check the internet connection. | Check your connection, and that a firewall or proxy allows `generativelanguage.googleapis.com` |
| Gemini returned nothing I could use, so try saying it another way. | Reword the question |
| Gemini rejected the request. The model name or request format may be out of date. | Clear **Model** in Settings to use the default. If it still happens, update Vibe UI |
| That is a lot of requests in one minute, so wait a moment and try again. | The site allows 20 a minute |
| Today's request limit has been reached, so try again tomorrow. | The site allows 300 a day; the count starts again at midnight |
| The tile list is still being built, so try again in a few seconds. | Try again. If it stays, `app/gallery/search-index.json` is missing or damaged: download or update Vibe UI again |
| I could not read that message, so try again. | Press **Clear**, then ask again |
| That answer was interrupted. Send it again. | The page changed or reloaded while waiting. Send the question again |
| The assistant could not answer. Try again. | Try again; if it stays, stop the site and start it again |

"This request did not come from the local site. Reload the page and try again." usually means the site was restarted while the page was open: reload it.

**Speaking.** "Microphone access was blocked. You can type instead.": see the next section. "I did not hear anything. Press the microphone to try again.": speak closer to the microphone. "Voice input did not work. You can type instead.": type, or use another browser; some browsers offer speech recognition that does not work. "This browser cannot take voice input. Typing still works.": the browser can neither recognise speech nor record it. "This browser has no built-in speech recognition. Typing still works, or add a speech-to-text key in Settings.": see [voice search](VOICE.md).

**Reading aloud.** If answers are silent, check the speaker button at the top of the panel, your computer's volume, and that the panel is open. The button is hidden in browsers that cannot read aloud.

## The microphone is blocked

- In the browser, open the site settings (the icon beside the address) and allow the microphone, then reload.
- Windows: Settings, Privacy & security, Microphone. Let desktop apps use it.
- macOS: System Settings, Privacy & Security, Microphone. Tick your browser.
- Check that no other app is holding the microphone.
- If the page says the browser cannot record audio, try another browser, or type your search.

## The provider returns an error

| Message | What to check |
|---|---|
| Did not accept the API key | The key is complete and belongs to the chosen provider |
| Did not recognise the request | Base URL and model name |
| Limiting requests or out of credit | Wait, or check your account with the provider |
| Recording is too large | Record something shorter |
| Having trouble at the moment | Try again later |
| Could not reach | Your internet connection, or that your local server is running |
| Took longer than 60 seconds | Try again; a local model may be slow |

"No words were heard" means the recording came back empty: speak closer to the microphone, or set the language in Settings.

## Windows or macOS warns me about the script

The double-click scripts are not signed, so your system cannot say who wrote them. They are short text files: open one and read it first. Run it only if you got it from the repository you meant to.

**Windows SmartScreen** ("Windows protected your PC"): choose **More info**, then **Run anyway**. You can also right-click the downloaded ZIP before unzipping, choose **Properties** and tick **Unblock**. A work computer may not allow this.

**macOS Gatekeeper**: try to open `setup.command` once, then go to System Settings, Privacy & Security, and choose **Open Anyway**. On older versions, right-click the file and choose **Open**. Or run it from Terminal in the folder:

```sh
bash setup.command
```

If macOS says you do not have permission to run it, the command above works too. The same applies to `start.command`.

## The page says "Open Vibe UI from the setup tool"

The site only opens through the private link Vibe UI makes when it starts. You see this page when you typed the address yourself, used an old bookmark, or the site was restarted while a tab was open.

Double-click `start.cmd` (Windows) or `start.command` (macOS), or run `sh start.sh` (Linux). If the site is already running, this opens it again in your browser. With `--no-open`, the link to use is printed in the terminal.

The assistant or a button may show "This tab is not connected to the local site any more" for the same reason: open the site again the same way.

## The window closes or the site stops

The site runs only while its window is open. Double-click the start script again, or run `vibe-ui start`. Unzip the whole download first; a script run from inside a ZIP cannot find the other files.

## The fourth page stays empty

- The list comes from your AI tool, so it only fills when you run `/inspo` inside a project in that tool. Opening the pages from a terminal does not start a review.
- If it says nothing has arrived, press **Copy the request** and paste it into your AI tool.

## /inspo does not open anything

- Check that Node.js is installed: `node --version` should print 18 or higher.
- Your AI tool may run commands in a sandbox that blocks local sites and browsers. Allow the command when it asks, or run `npx github:MendhiVadi/vibe-ui-skills inspo` in a normal terminal.
- If no browser opens, add `--no-open` to get the links, and open them yourself.
- If the command is not listed in your tool, install again and restart the tool.

## How to stop the site

Any one of these:

- Press Ctrl+C in the window it runs in, or close that window.
- Press **Stop the local site** on the Home page.
- Run `vibe-ui stop`, or `/inspo stop` in your AI tool.
- A site opened by `/inspo` also stops by itself after two hours unused.

## Still stuck

See [reporting a problem](SECURITY.md#reporting-a-problem).
