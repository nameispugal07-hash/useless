<p align="center"><img src="public/logo.png" alt="USELESS logo" width="140"></p>

# USELESS

**Understand Your Tokens. Optimize Your Prompts.**

USELESS is a free web app that shows how AI tokenizers split your text and helps you shorten prompts. It runs entirely in your browser, with no login, API key or backend.

The name reads as **"Use Less"**: use fewer tokens.

## Features

### Tokenizer
- Shows every token as a separate chip, with its index and ID
- Supports the `o200k_base` and `cl100k_base` encodings
- Counts tokens, words, characters, characters without spaces, lines, UTF-8 bytes and characters per token
- Copies the text, tokens or token IDs
- Exports statistics as CSV and token details as JSON

### Prompt Optimizer
Creates three versions of a prompt using fixed text rules (not AI):

| Level | What it does |
|---|---|
| Light | Removes polite filler and wordy phrases |
| Balanced | Also shortens more phrases and removes repeated sentences |
| Maximum | Also removes articles and closing thanks |

Each version shows its token savings. You can edit it, copy it, use it, restore the original and download a comparison report. Code blocks, quoted text and links are left unchanged.

### Also included
Light and dark themes.

## Limitations
- The optimizer is designed for English. Read its output before using it.
- Fewer tokens does not guarantee a better AI response.
- Token counts cover raw text only, and other models may count differently.

## Privacy
Your text is processed on your device. It is not sent to a server or stored, and there are no analytics. Only your theme choice is saved in the browser.

## Tech stack
React, TypeScript, Vite, Tailwind CSS, Lucide, js-tiktoken and Vitest.

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # start the development server
npm test         # run the tests
npm run build    # create a production build in dist/
```


## Author
**Pugalenthi P**
B.E. CSE (AI & ML), CSI College of Engineering, Ketti
