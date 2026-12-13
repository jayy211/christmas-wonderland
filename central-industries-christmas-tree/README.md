# Central Industries PLC — Interactive 3D Christmas Wonderland

An interactive 3D Christmas tree & winter wonderland web experience built with **HTML5**, **CSS3**, **JavaScript (ES Modules)**, **Three.js (WebGL)**, and the **Web Audio API**. Employees can explore it through a single shareable link on Windows desktops (Chrome, Edge), Android phones, iPhones, and tablets with **no login or registration required**.

---

## Features Implemented

- **3D Winter Wonderland**: Midnight-blue starfield sky dome, glowing moon with soft atmospheric shadows, snow-capped mountains, cozy cottages with glowing windows & rising chimney smoke, floating stardust, and snow-covered pine trees.
- **Interactive Christmas Tree**:
  - Lights ON/OFF, 6 color palettes (Warm White, Golden, Red & Green, Multicolor RGB, Ice Blue, Rainbow), and 6 lighting effects (Constant, Slow Blink, Fast Blink, Twinkling Stars, Color Wave, and live **Musical Synchronization**).
  - Top Star ON/OFF, 4 decoration themes (Classic Royal, Winter Ice & Silver, Candy Wonderland, Cozy Golden Woodland), 360° rotation slider + auto-spin, and zoom controls.
  - **LIGHT UP CHRISTMAS** ceremony: dims environment, plays `3... 2... 1...` countdown, illuminates the tree from bottom to top, flares the star, bursts golden sparkles, starts music, and displays `"MERRY CHRISTMAS & HAPPY NEW YEAR!"`.
- **Interactive Snowfall Engine**: ON/OFF, Light / Medium / Heavy presets, Wind Direction (Calm, West → East, East → West, Swirling Gust), Magical Sparkling Flakes, and Snow Accumulation slider.
- **Santa Claus & Flying Reindeer**: Articulated galloping reindeer (with glowing-nose Rudolph), waving Santa in sleigh, golden magic trails, periodic falling gift drops, Start/Stop/Speed/Fly Around Tree controls, and **CALL SANTA** special sequence (`"HO HO HO! MERRY CHRISTMAS!"`).
- **Interactive Presents**: 9 clickable 3D gift boxes under the tree that shake, hinge open their ribboned lids, glow, burst sparkles, and reveal 24 unique Christmas greetings.
- **Original Web Audio Music & SFX Studio**: 5 synthesized holiday tracks + synthesized SFX (light switch, sleigh bells, gift pop/glissando, sparkles, countdown chimes, firework bursts) with Play/Pause, Track Selector, Next Track, Volume, and Mute. Starts only after user interaction.
- **Extra Wonders**:
  - **Christmas Fireworks** (`CHRISTMAS MAGIC` & 5-Rocket Finale & Auto-Show)
  - **Make a Wish** (click the glowing Wish Star pedestal or panel button; private to browser `localStorage`)
  - **Live Christmas Countdown** to December 25
  - **Magical Northern Lights** (animated GLSL Aurora shader with 3 color palettes)
  - **Interactive Snowman** (waves, dances, and throws a 3D snowball)
  - **Christmas Celebration Mode** (`LET'S CELEBRATE CHRISTMAS!` 18-second full spectacle)
  - **Christmas Photo Mode**: hide controls, pick camera angle & lighting mood, toggle `"Merry Christmas from Central Industries PLC!"`, and download a PNG greeting card.

---

## Assets & Licensing

- **3D Graphics & Textures**: 100% procedurally generated in JavaScript/WebGL (no external 3D models or copyrighted images).
- **Audio & Sound Effects**: 100% original real-time synthesis via the browser's **Web Audio API** (no external copyrighted MP3s).
- **Three.js Library**: Loaded via `jsDelivr` CDN (`three@0.170.0`, MIT License) using `<script type="importmap">` in `index.html`.
- **Typography**: `Cinzel` and `Plus Jakarta Sans` via Google Fonts (SIL Open Font License), with graceful system font fallbacks.

### Optional: Hosting Three.js Locally (Intranet / Offline Environments)
If employees access this on a restricted corporate network without CDN access:
1. Download `three@0.170.0` (`build/three.module.js`, `build/three.core.js`, and `examples/jsm/controls/OrbitControls.js`) into a `./vendor/three/` folder.
2. Update the `<script type="importmap">` paths in `index.html` to point to `./vendor/three/three.module.js` and `./vendor/three/addons/`.

---

## Running Locally

Because modern browsers block ES module imports over `file://`, serve the project folder using any local static HTTP server:

### Option 1: VS Code Live Server
Open the `central-industries-christmas-tree` folder in VS Code and click **Go Live**.

### Option 2: Node.js (`npx serve`)
```bash
cd central-industries-christmas-tree
npx serve .
```

### Option 3: Python 3
```bash
cd central-industries-christmas-tree
python -m http.server 8080
```
Then open `http://localhost:8080` in Chrome or Microsoft Edge.

### Option 4: Windows PowerShell (No Node or Python Required)
```powershell
cd central-industries-christmas-tree
.\start-local.ps1 -Port 8080
```
Then open `http://localhost:8080` in Microsoft Edge or Google Chrome.

---

## Deploying as a Shareable Employee Link

This is a **100% static website** (no backend server, database, or paid APIs required). You can deploy it for free in under 2 minutes:

1. **GitHub Pages**
   - Push the `central-industries-christmas-tree` folder to a GitHub repository.
   - Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main`, `/root`)**.
   - Share the generated `https://<org>.github.io/<repo>/` link with Central Industries PLC employees.
2. **Cloudflare Pages / Netlify / Vercel**
   - Drag-and-drop the `central-industries-christmas-tree` folder into Netlify Drop (`app.netlify.com/drop`) or connect your repository in Cloudflare Pages / Vercel (Build command: *none*, Output directory: `.`).
   - Share the resulting HTTPS link via email, Microsoft Teams, or WhatsApp!
3. **Company Web Server / Azure Static Web Apps / S3**
   - Upload the folder contents (`index.html`, `css/`, `js/`) to any static web bucket or intranet IIS site.
