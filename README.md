<p align="center"><img src="assets/promo.webp" alt="Jimaku: A world of videos. In your language. Your favorite videos, with translated subtitles. Sign in with ChatGPT."></p>

<h1 align="center">Jimaku</h1>

A browser extension for Chrome and Firefox that translates the captions of YouTube videos and of videos posted to X, and displays them on the video. Turn on the captions with the CC button to see the original text, with Jimaku's translation below or above it. Caption translation is its only feature.

Translation uses your ChatGPT plan through OpenAI's Sign in with ChatGPT (for open-source and locally hosted apps). Claude API support is planned but not yet available.

> **Use at your own risk.** Sign in with ChatGPT for open-source apps is still a preview, and I'm not sure whether tools like Jimaku are an intended use case. If you sign in with it, you do so at your own risk.

## Features

- A single line of translation below or above YouTube's captions; with CC off, only the translation is shown
- Works on regular videos and on Shorts
- Works on videos posted to X (x.com) that have captions, the creator's own or X's auto-generated ones, in the timeline and in posts
- 14 target languages, with Japanese as the default
- Translation starts at the current playback position, streams in line by line, and stays about 5 minutes ahead of playback, so mostly the part you watch counts toward your plan's usage
- Translations are cached and shared by every tab until the browser closes, so turning Jimaku on again, returning to a video or opening it in another tab reuses existing translations
- No API key and no API charges: requests count toward the usage included in your ChatGPT plan
- Sign-in credentials are kept in memory, with the option in Chrome to save them securely using Windows Hello / Touch ID
- The interface supports the same 14 languages and follows your browser's language setting, falling back to English for other languages

## Install

### Chrome

From a release: download `jimaku-vX.Y.Z.zip` from the [Releases](https://github.com/yossyl3oy/jimaku/releases) page and unzip it. Open `chrome://extensions`, turn on Developer mode, click "Load unpacked" and pick the unzipped folder.

To update, put the new version's files in the same folder (unzip over it) and click the reload button on Jimaku in `chrome://extensions`. Don't remove the extension to update it: removing it deletes your saved sign-in, and signing in again adds another "Jimaku" to the app usage settings in ChatGPT.

### Firefox

Firefox 128 or later.

**Windows Hello / Touch ID are not supported in Firefox.** The sign-in can't be saved there, so you sign in again after each browser restart. Firefox doesn't let an extension be the owner of its own passkey ([bug 1693562](https://bugzilla.mozilla.org/show_bug.cgi?id=1693562)).

Download `jimaku-firefox-vX.Y.Z.zip` from the [Releases](https://github.com/yossyl3oy/jimaku/releases) page. It is not signed by Mozilla, which decides how it can be installed:

- Firefox (release and beta) installs only signed extensions, so there Jimaku can only be loaded until the browser restarts: open `about:debugging`, click "This Firefox", then "Load Temporary Add-on…" and pick the ZIP file.
- Firefox Developer Edition, Nightly and ESR, and browsers built on Firefox without that requirement, keep it installed: set `xpinstall.signatures.required` to `false` in `about:config`, then open `about:addons`, click the gear and "Install Add-on From File…", and pick the ZIP file.

### From source

You need [mise](https://mise.jdx.dev/) with pnpm (mise installs the Node version in `mise.toml`; the pnpm version is specified in the `packageManager` field in `package.json`).

```bash
mise exec -- pnpm install
mise exec -- pnpm build:release
```

This builds `dist/chrome` and `dist/firefox`. In Chrome, open `chrome://extensions`, turn on Developer mode, click "Load unpacked" and pick `dist/chrome`; after building again, click the reload button on Jimaku there. In Firefox, load `dist/firefox` as above (any file in the folder will do for "Load Temporary Add-on…").

## Use

1. Click the Jimaku icon in the toolbar (in Firefox, in the extensions menu), click Continue with ChatGPT and sign in. In Chrome you can then securely save your sign-in credentials using Windows Hello / Touch ID, then use it to unlock Jimaku after a browser restart without signing in again.
2. Open a YouTube video that has captions and click the 訳 button in the player's control bar, just left of the CC button. The translation of each caption line appears at the bottom of the video. In Shorts, the 訳 button is in the controls at the top right of the video, also just left of the CC button, and the translation appears near the top, where YouTube shows captions in Shorts.
3. Click the 訳 button again to turn Jimaku off. Every video opens with Jimaku off, each Short you swipe to included, and turning it on applies only to the video you're watching, so only the videos you choose count toward your plan's usage. On a video without captions, the button is dimmed like CC and can't be turned on. It works independently of CC: turn CC on to see the original captions.

On X, a video that has captions shows the 訳 button in its control bar (which X shows while the pointer is over the video), just left of X's CC button. One video is translated at a time: turning Jimaku on for another video turns it off for the one before, and so does scrolling far enough that X takes the post away. With X's CC on, Jimaku shows the original line itself together with the translation, in place of X's own captions. A video whose caption file starts after the video's end (some start at 1:00:00) has nothing to translate, as X shows nothing for it either.

In the popup (shown here in English; it follows the browser's language):

- **Translate into** — the language to translate into. Changing it restarts translation for open videos in the new language. The button's character follows it: 訳 for Japanese, 역 for Korean, 中 for Chinese, П for Russian and the language code (EN, ES, …) for the others.
- **Subtitle position** — Below original captions (the default) or Above original captions. Changes take effect immediately, and the preview shows the selected order. On X this sets the order of the two lines Jimaku shows with CC on.
- **Manage usage** — opens your ChatGPT usage settings. Jimaku doesn't display usage statistics, because Sign in with ChatGPT offers no way to read them.

When translation can't continue (for example: not signed in, locked after a browser restart, usage limit reached, or the extension was updated while the tab was open), it stops and says why near the top of the video. Translation resumes automatically after you sign in or unlock; after an update, reload the tab.

## Going forward

I plan to keep improving security and prompt efficiency: protecting tokens and saved sign-in credentials, and maintaining translation quality while using fewer tokens.

## Special thanks

Jimaku came together quickly thanks to [Shizue](https://github.com/rokrokss/shizue-extension) by rokrokss. Thank you! I only needed its caption features, so I used its MIT-licensed code to build a small, standalone extension focused on those features. See `NOTICE` for which code came from Shizue.

## License

MIT (see `LICENSE`). The code taken from Shizue is MIT-licensed too; its copyright notice is in `NOTICE`.
