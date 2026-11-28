# ELYSIUM • Hogwarts Litfest

A dark, atmospheric Harry Potter-themed landing page featuring the Hogwarts Castle bridge in the rain and an animated enchanted **ELYSIUM** title.

---

## Project Structure

```
Litfest/
├── app/                      # Next.js App Router
│   ├── layout.js             # Root layout with Google Fonts (Cinzel, IM Fell English)
│   ├── page.js               # Landing page with ELYSIUM letter reveal animation
│   └── globals.css           # Global atmospheric styling, vignette, glowing text animations
├── public/
│   └── background.jpg        # Hogwarts Castle night backdrop with bridge lanterns
├── index.html                # Standalone basic HTML version (instant browser preview)
├── style.css                 # Standalone basic CSS version
├── script.js                 # Standalone basic JavaScript version
├── package.json              # Next.js configuration & scripts
└── next.config.mjs           # Next.js configuration
```

---

## How to Run

### Option 1: Next.js Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 2: Standalone HTML / Live Server
Simply double-click `index.html` or open it with VS Code Live Server — works instantly without any dependencies.
