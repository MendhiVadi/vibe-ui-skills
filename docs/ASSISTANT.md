# Assistant

## What it does

The assistant is a chat panel on the pages of the local site, except the `/inspo` pages. Ask it, in words or by voice, which effect, texture, palette or style to use for what you are building. It answers in a sentence or two and points at up to eight live tiles in the gallery, each with a short reason. **Show me** on a tile's card takes you to it and outlines it. It can also read its answers aloud.

Open it with the round microphone button in the bottom right corner. Type and press Enter, or press the microphone inside the panel and speak. Escape closes the panel.

The assistant is separate from voice search in the top bar, which turns speech into a search and does not answer questions. See [voice search](VOICE.md).

## What you need

A Google Gemini API key from <https://aistudio.google.com/apikey>. Creating the account and any billing is between you and Google. The rest of the site works without a key.

## Saving, testing and removing the key

1. Open the local site (`vibe-ui start`, see [setup](SETUP.md)) and go to **Settings**.
2. Under **Assistant**, paste the key into **Gemini API key**.
3. Leave **Model** empty to use the default, `gemini-3.5-flash-lite`.
4. Press **Save**, then **Test**. A good key gives "Google accepted the Gemini key."

**Test** sends a few fixed words with your key and model name to Google. It does not send the tile list or your conversation.

To remove the key, press **Remove key** under **Assistant**. To stop the key working anywhere, delete it in Google AI Studio.

The key is stored in plain text in `~/.vibe-ui/config.json` (`~` is your home folder). Settings shows only its last four characters, or none for a very short key. See [security](SECURITY.md#your-api-keys).

### Using an environment variable instead

Set `VIBE_UI_GEMINI_KEY` before starting the site and nothing needs to be saved. It takes priority over a saved key, and Settings shows the field as read-only. **Remove key** removes only a saved key, so unset the variable and restart the site to stop using it.

macOS and Linux:

```sh
export VIBE_UI_GEMINI_KEY="your-key"
node bin/vibe-ui.js start
```

Windows PowerShell:

```powershell
$env:VIBE_UI_GEMINI_KEY = "your-key"
node bin/vibe-ui.js start
```

A value typed this way may be kept in your shell history.

## Speaking to it

| Your browser | What you need |
|---|---|
| Has built-in speech recognition (generally Chrome, Edge and Safari) | Nothing extra. Press the microphone and speak; the question is sent when you stop talking |
| Has none (for example Firefox) | The optional speech-to-text key, or your own speech server. Press the microphone, speak and press it again; recording also stops after 20 seconds |

Without either, the microphone button says so and typing still works. The speech-to-text key is a different key from the Gemini key: see [voice search](VOICE.md) for how to get and save one.

Built-in speech recognition belongs to the browser, not to Vibe UI. Some browsers send the audio to their maker's servers to turn it into text; your browser's privacy information says what it does.

## Reading aloud

Answers are read aloud with your browser's speech synthesis, while the panel is open. Only the answer is read, not the tile cards. The speaker button at the top of the panel mutes it, and the choice is remembered in that browser. The button is hidden if the browser cannot read aloud.

## Limits

The local site accepts 20 questions a minute and 300 a day. Each press of **Test** counts too. The daily count starts again at midnight on your computer's clock and survives a restart; it is kept in `~/.vibe-ui/assistant-usage.json`. Google applies its own quota to your key as well.

Each question can be up to 1,000 characters. Google has 20 seconds to answer.

## What is sent to Google, and when

Nothing is sent until you ask a question (or press **Test**). A question sends:

- your question,
- the recent conversation: at most the last 12 messages including the new one, each up to 1,000 characters, with the names of the tiles the assistant showed,
- the list of gallery tiles: for each, its number, page, section, name, short description and tags.

With these go the model name, the assistant's fixed instructions and your key, which travels in a request header and never in a web address. Nothing else is sent: no files and nothing from your projects. The request asks Google not to store it. What Google keeps, and how it uses it, is set by its own terms.

The browser talks only to the local site; the local site talks to Google.

## Where the conversation is kept

In your browser's session storage, so it follows you between pages of the site in the same tab and goes when you close the tab. Press **Clear** at the top of the panel to remove it at once. Vibe UI does not write the conversation to a file.

## What it costs

Vibe UI itself is free. Google may charge your account for each question, or count it against a free allowance, depending on your plan. The tile list goes with every question, so a request is much larger than the words you type. Check Google's current pricing for the model you use.

## If something goes wrong

See [troubleshooting](TROUBLESHOOTING.md#the-assistant).
