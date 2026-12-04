# Snap Icebreaker 🧊✨

A cute, zero-dependency, mobile-first web page you can send on Snapchat instead of a plain "hey" text.

## What's Inside

- **`index.html`** — The interactive 3-step icebreaker she opens:
  1. Tap the glossy ice cube 3 times to crack and shatter it.
  2. Read your intro note and pick a playful conversation vibe (Coffee/Boba, Song on repeat, Night owl/Early bird, or Surprise me).
  3. Give an honest verdict (`Okay, that was cute ✨` or `Try harder 🙈`) to unlock a screenshot-worthy **Official Icebreaker Receipt** with a 1-tap quick reply for Snap.
- **`customize.html`** — Optional link builder to add her name (`?to=`), your name (`?from=`), a custom note (`?note=`), and a pastel theme (`blush`, `lavender`, or `peach`).
- **`_headers` & `vercel.json`** — Strict security headers (CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`) for static hosting.

## Local Preview

Run a local server bound strictly to `127.0.0.1`:

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory /Users/macbook/.gemini/antigravity/scratch/snap-icebreaker
```

Then open:
- Main page: `http://127.0.0.1:8000/`
- Customizer: `http://127.0.0.1:8000/customize.html`

## Deploy & Send on Snapchat (~15 seconds)

1. Go to **Netlify Drop** (`https://app.netlify.com/drop`) — or deploy via **Vercel** / **GitHub Pages**.
2. Drag the `snap-icebreaker` folder into Netlify Drop to get a live `https://` URL immediately.
3. Optional: open `<your-site-url>/customize.html` to personalize it with her name, your name, and a custom note, then copy the generated link and drop it in Snapchat chat.

