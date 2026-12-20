# Vitals Website

Click on below Link -- https://codewithai-beep.github.io/VitalsWebsite/

Responsive product website for Vitals 1.9.0. The site works on phones, tablets,
and desktops; the Vitals app itself is for Windows 10 (version 1809 or later)
and Windows 11.

The page follows Vitals 1.9's light, soft-UI visual language and documents its
Dashboard, Memory, Services, Startup, Cleanup, Optimize, Gaming, Pulse,
History, Settings, and Antivirus pages. The app preview has a light/dark
switch. Overview, Features, System Pulse, Gaming, and Safety are separate
hash-navigated pages rather than stacked sections; Ctrl+K opens a keyboard-
accessible finder that searches feature descriptions and tags.

## Run locally

```powershell
npm install
npm run dev
```

## Production preview

```powershell
npm run build
npm run preview
```

The Vitals 1.9.0 installer and SHA-256 checksum are bundled in `public/assets`
and copied to `dist/assets` during the production build.

Open the site through the local preview URL (normally `http://localhost:4173`) rather than opening `index.html` directly; browsers block JavaScript modules when an HTML file is opened from `file://`.

## Publish for free with GitHub Pages

1. Create a **public** GitHub repository for this website and push the project to its `main` branch.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Each push to `main` runs `.github/workflows/pages.yml`, builds the site, and deploys `dist`.
4. The published website is `https://codewithai-beep.github.io/VitalsWebsite/`.

The 1.9.0 setup file is about 61 MB and remains below GitHub's 100 MB per-file
limit. The download section also links to the latest app release on GitHub.
