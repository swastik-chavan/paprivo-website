# Paprivo Web

Paprivo Web is the open-source web version of **Paprivo**, providing simple, fast, and 100% private PDF and document utility tools directly in your browser.

Designed for iPhone, iPad, Android, and Desktop browsers, Paprivo Web brings a clean, native-feeling minimal interface with powerful client-side document processing capabilities.

---

## Features

### PDF Tools
- **Open PDF**: Fast in-browser PDF reader with zoom controls, page jumping, thumbnail sidebar, print, and full-screen view.
- **Merge PDF**: Combine multiple PDF documents into a single file with custom drag-and-drop reordering.
- **Split PDF**: Split documents by custom page ranges (e.g. `1-3, 4-6`), split into individual single-page files, or split into fixed sets with automatic ZIP packaging.
- **Compress PDF**: Reduce PDF file sizes with Basic (Lossless), Balanced (Recommended), and Maximum compression presets.
- **Extract Pages**: Visually select specific pages or page ranges from a document to export into a new PDF.
- **Delete Pages**: Remove unwanted pages with interactive visual deletion markers.
- **Reorder Pages**: Rearrange page sequences with live visual repositioning and per-page 90° rotation.
- **Rotate PDF**: Rotate entire documents (+90°, -90°, 180°) or individual pages.
- **PDF to Images**: Convert PDF pages into high-resolution PNG, JPEG, or WEBP images with bulk ZIP download.
- **Scan Document**: Capture multi-page documents via live camera or photo library with high-contrast B&W, Grayscale, and Color document enhancement filters.

### Document Creation Tools
- **JPG / JPEG / PNG to PDF**: Convert images into clean PDF documents with margin, orientation, and page size controls.
- **WEBP to PDF**: Convert modern web images to PDF.
- **Apple HEIC / HEIF to PDF**: Decode Apple photos directly in the browser and compile into PDF.
- **Images to PDF**: Universal batch conversion for mixed image formats with visual reordering.
- **Text to PDF**: Rich text formatting editor with customizable font families (Sans-Serif, Serif, Monospace), font sizing, line spacing, margins, and page numbering.
- **Blank PDF**: Generate customizable blank, lined/ruled, dot grid, graph grid, dark mode, and sepia notebook pages.

---

## Privacy Guarantee

All PDF manipulation, image conversions, text rendering, and document scanning run **100% locally in your web browser** using WebAssembly and HTML5 Canvas APIs.

- **Zero Cloud Uploads**: Your files and photos never leave your device.
- **No Account Required**: No registration, login, telemetry, or tracking.
- **Client-Side Security**: All temporary previews and data stay sandboxed in local browser memory.

---

## Tech Stack

- **Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **PDF Manipulation**: [pdf-lib](https://pdf-lib.js.org/)
- **PDF Rendering**: [pdfjs-dist](https://mozilla.github.io/pdf.js/)
- **Image Decoding**: [heic2any](https://github.com/alexcorvi/heic2any)
- **Archive Generation**: [JSZip](https://stuk.github.io/jszip/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## Local Development

### Prerequisites
- Node.js (version 18 or higher)
- npm (or yarn / pnpm)

### Setup & Run
```bash
# Clone the repository
git clone https://github.com/swastik-chavan/paprivo-website.git
cd paprivo-website

# Install dependencies
npm install

# Start local development server
npm run dev
```

The application will be available at `http://localhost:5173/`.

---

## Production Build

To generate the static production build:

```bash
npm run build
```

The compiled static assets will be output to the `dist/` directory, ready to be deployed to any static hosting service.

To preview the production build locally:

```bash
npm run preview
```

---

## Deployment

### GitHub Pages
This repository includes an automated GitHub Actions deployment workflow in `.github/workflows/deploy.yml`.

Whenever changes are pushed to the `main` branch, the application is automatically built and deployed to GitHub Pages.

To enable GitHub Pages in your fork:
1. Go to repository **Settings** → **Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.

### Custom Domain / Static Hosting
Because Paprivo Web builds as standard static files with relative asset paths, the build output in `dist/` can be deployed directly to:
- GitHub Pages
- Cloudflare Pages
- Vercel
- Netlify
- AWS S3 / CloudFront
- Any standard web server (Nginx, Apache)

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on code style, UI consistency, and the pull request process.

---

## Security

For security vulnerability reports, please refer to [SECURITY.md](SECURITY.md).

---

## License

This project is open source and licensed under the [MIT License](LICENSE).

---

## Community & Links

- **Repository**: [https://github.com/swastik-chavan/paprivo-website](https://github.com/swastik-chavan/paprivo-website)
- **Telegram Channel**: [https://t.me/abhiiarchieve](https://t.me/abhiiarchieve)
- **Authors**: Developed by Swastik and Abhii
