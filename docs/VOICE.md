# Voice search

This is the optional search box in the top bar. It is not the [assistant](ASSISTANT.md), the chat panel that answers questions and needs a Google Gemini key. The two meet in one place: in a browser without built-in speech recognition, the assistant's microphone uses the speech-to-text provider set up here to turn your words into text, and then sends that text to Google as your question.

## What it does

You press the microphone button in the bar at the top of the local site, say what you want, for example "a button that fills while I hold it", and press it again. Your speech is turned into text, the text goes into the search box, and matching demos and skills are listed. Each result has a **Copy prompt** button that copies a line to paste to your agent.

Recording stops by itself after 20 seconds. Typing in the box searches without any key. Press `/` to jump to the box, the arrow keys to move through results and Escape to close them.

## What you need

A speech-to-text service:

| Provider on the Settings page | Default model | Get a key |
|---|---|---|
| OpenAI | `gpt-transcribe` | <https://platform.openai.com/api-keys> |
| Groq | `whisper-large-v3-turbo` | <https://console.groq.com/keys> |
| Other (OpenAI-compatible) | none | from whoever runs the server |

"Other" is any server that offers the OpenAI audio API at `<base URL>/audio/transcriptions`, including one on your own computer.

## Getting and saving a key

1. Sign in to your provider, create an API key on the page above and copy it. Creating the account and any billing is between you and the provider.
2. Open the local site (`vibe-ui start`, see [setup](SETUP.md)) and go to **Settings**.
3. Under **Speech-to-text**, choose the provider and paste the key.
4. Leave **Model** empty to use the default. **Language** is optional, a short code such as `en` or `fr`.
5. Press **Save**, then **Test**.

**Test** asks the provider for its list of models using your key. It sends no audio.

If you change the provider, or the base URL of an "Other" server, enter the key for the new one. The key saved for the old destination is discarded, so it is never sent somewhere else.

## Using a server on your own computer

1. Choose **Other (OpenAI-compatible)**.
2. Enter its base URL, for example `http://localhost:8000/v1`. The port depends on your server.
3. Enter the model name if the server needs one.
4. Leave the key empty if the server needs none.

The base URL must start with `https://`. Plain `http://` is accepted only for `localhost` and `127.0.0.1`. **Test** needs the server to answer at `/models`; a server without it can fail the test and still transcribe.

## Where the key is stored

In plain text in `~/.vibe-ui/config.json` (`~` is your home folder). It is not encrypted. On systems that support file modes, the file and folder are set so that only your user account can read them. On Windows those modes have no effect, and access depends on the permissions of your user folder.

The key is never sent back to the browser. Settings shows only its last four characters, or none for a very short key.

### Using an environment variable instead

Set `VIBE_UI_VOICE_KEY` before starting the site and nothing needs to be saved. It takes priority over a saved key, and Settings shows the field as read-only. It is used for whichever provider is selected, so make sure the two match.

macOS and Linux:

```sh
export VIBE_UI_VOICE_KEY="your-key"
node bin/vibe-ui.js start
```

Windows PowerShell:

```powershell
$env:VIBE_UI_VOICE_KEY = "your-key"
node bin/vibe-ui.js start
```

A value typed this way may be kept in your shell history.

## What is sent, and when

- When you stop a recording (in the top bar, or in the assistant in a browser without speech recognition), the audio goes to the local site, which sends it to your chosen provider with your key, the model name and the language if set.
- When you press **Test**, the key is sent to the provider to fetch its model list.
- Typed searches stay on your computer.
- Vibe UI does not write the recording to disk.

What the provider keeps, and for how long, is set by its own terms.

## What it costs

Vibe UI itself is free. Your provider may charge your account for each recording; each search is only a few seconds of audio. Check the provider's pricing page for current terms. A server on your own computer has no provider charge.

## Removing the key

Press **Remove key** under **Speech-to-text** on the Settings page, or delete `~/.vibe-ui/config.json` (which also removes the Gemini key). If you used the environment variable, unset it and restart the site. To stop the key working anywhere, revoke it on the provider's site.

## Microphone permission

Your browser asks for permission the first time. Allow it for the local site. On macOS and Windows the system's privacy settings must also let the browser use the microphone. See [troubleshooting](TROUBLESHOOTING.md#the-microphone-is-blocked).
