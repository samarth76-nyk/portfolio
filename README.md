# Multi-Page Resume & Bio-data Portfolio Website (Programming Assignment-1)

A responsive, accessible, multi-page static website built with **semantic HTML5, modern CSS3, JavaScript, and jQuery**.

## Pages Included

- `index.html` — Landing page with animated role ticker (pauseable + reduced-motion safe), academic snapshot, and featured projects.
- `resume.html` — Structured Curriculum Vitae with responsive education table, skills, projects, achievements, and **Print / Save PDF** (`css/print.css`).
- `biodata.html` — Official Bio-data sheet using semantic `<table>`, `<dl>`, `<time>`, and Declaration section (also print-ready).
- `projects.html` — Academic & personal projects with **jQuery live category filtering**.
- `skills.html` — Technical skill meters (`role="progressbar"`) and certifications.
- `contact.html` — Direct contact links with **jQuery copy-to-clipboard** and **jQuery client-side form validation**.

## How to Personalize Your Details

Replace any remaining placeholder details for **Samarth A Nayak** across the HTML files:
1. Search & replace `samarth.nayak@example.com`, `+91 98765 43210`, `github.com/username`, and `linkedin.com/in/username`.
2. Update your photo by replacing `assets/avatar.svg` (or adding `assets/profile.jpg` and updating the `<img>` `src` in `index.html`).
3. Update the initials in `assets/favicon.svg`.

## How to Host on a Cloud Platform (Free)

### Option 1: GitHub Pages (Recommended — same as `*.github.io/portfolio/`)
1. Create a new public GitHub repository named `portfolio` (or `<your-username>.github.io`).
2. Push all files inside `portfolio/` to the `main` branch:
   ```bash
   cd portfolio
   git init
   git add .
   git commit -m "Initial portfolio website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/portfolio.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Build and deployment**.
4. Set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, then click **Save**.
5. After 1–2 minutes, your site goes live at `https://<your-username>.github.io/portfolio/`.

### Option 2: Netlify Drop (Fastest, No Git Required)
1. Visit `https://app.netlify.com/drop`.
2. Drag and drop the `portfolio/` folder into the browser window.
3. Netlify deploys it immediately and gives you a live `https://*.netlify.app` URL.
