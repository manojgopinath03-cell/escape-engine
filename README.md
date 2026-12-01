# Escape Engine — local demo

This is the exported Escape Engine standalone HTML prototype packaged so Vite can serve it locally. The app currently uses plain HTML, CSS, and JavaScript (not React components yet); this preserves the artifact's existing implementation as the safest first step.

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `escape-engine-vite-demo` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL Vite prints (usually `http://localhost:5173/`).

## Notes

- Destination prices, distances, travel times, and itineraries are illustrative demo estimates, not live data.
- Saved escapes/preferences use browser localStorage.
- Memories use browser IndexedDB where supported; they are local to this browser/device and are not cloud-backed.
- The prototype loads Google Fonts from the internet. If offline, fallback fonts will be used.
- This is an initial packaging step, not a full React refactor. Back up your existing `C:\Escape Engine` folder before replacing anything.
