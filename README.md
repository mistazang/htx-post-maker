# HTX post maker

Free Instagram post maker for **HTX GA 13/14**. Open it in any browser, pick a template, fill it in, add a photo and save the picture.

**Templates:** Game day (feed post or Story, 1 to 4 games) · Final score · Birthday (on-time or belated) · Player spotlight · Coach message · Announcement · Reel cover · Top 10 countdown card · Goal overlay (transparent) · Reel end card

## How to use

1. Pick a template.
2. Type the details. Empty fields show a faint hint so you can see where things go.
3. Tap **Add photo**. A cut-out photo looks best: in iPhone Photos, press and hold your player until she lifts out, tap Share, Save Image, then pick that picture.
4. Choose an accent colour and the options for that template (number of games, result badge, belated birthday, and so on).
5. Tap **Save image**, or press and hold the picture and tap Save to Photos.

The HTX and Girls Academy logos are the defaults. Under **Logos** you can change, hide or add a tournament badge; your logos are remembered on your device and used on every template.

## Privacy

Everything happens in your browser. Photos, logos and details are saved only on your own device (browser storage) and are never uploaded.

## For developers

Plain HTML, CSS and JavaScript, no build step.

| File | What it does |
|---|---|
| `index.html` | Page layout and controls |
| `style.css` | Page styling and bundled fonts |
| `app.js` | Template list, drawing code for each template, saving |
| `assets/` | Default club and league logos |
| `fonts/` | Big Shoulders Display and Inter |

Each template is an entry in `TPL` (its fields and options) plus a drawing function in `D`. To add a template, add both. Posts are drawn on a canvas at 1080 × 1350 (feed) or 1080 × 1920 (Story/Reel), so the saved PNG matches the preview exactly.

To run it locally, serve the folder with any static server, for example `python3 -m http.server`, and open http://localhost:8000.
