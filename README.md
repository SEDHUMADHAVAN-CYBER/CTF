# AI MCQ Dot Solver (Chrome Extension, Manifest V3)

A minimal Chrome extension that:

1. Detects MCQ question + four options from almost any page
2. Sends data to an online AI API
3. Gets back only `A` / `B` / `C` / `D`
4. Injects colored dots before options (no text output)

## Setup

1. Open `background.js`
2. Replace `REPLACE_WITH_API_KEY` with your API key
3. (Optional) Change `endpoint` / `model` for Gemini or other providers
4. In Chrome, open `chrome://extensions`
5. Enable **Developer mode**
6. Click **Load unpacked** and select this folder

## Usage

- Click the extension toolbar icon to solve current MCQ
- Or use hotkey: **Ctrl+Shift+S**

The extension will silently do nothing when extraction/API fails.
