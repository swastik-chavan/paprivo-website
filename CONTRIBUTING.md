# Contributing to Paprivo Web

Thank you for your interest in contributing to **Paprivo Web**!

Paprivo Web is dedicated to providing fast, beautiful, and 100% private document utility tools that run entirely in the browser. We welcome contributions, bug reports, and feature proposals from the community.

---

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## Development Setup

### 1. Fork & Clone
```bash
git clone https://github.com/your-username/paprivo-website.git
cd paprivo-website
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

The app will run at `http://localhost:5173/`.

---

## Design & UI Consistency

Paprivo maintains a strict, unified design language across both mobile and desktop views:

1. **Design System & Aesthetics**:
   - Clean, minimal, native iOS/macOS inspired aesthetics.
   - Use CSS variables defined in `src/styles/theme.css` (`var(--bg-primary)`, `var(--text-primary)`, `var(--accent-primary)`, etc.).
   - Dark mode and light mode reactivity must be preserved for all components.
   - Do not introduce arbitrary colors or inconsistent corner radiuses.

2. **Responsive Experience**:
   - **Mobile (`< 768px`)**: Native app-like vertical tool hierarchy with fixed bottom navigation.
   - **Desktop (`≥ 768px` / `≥ 1024px`)**: Multi-column tool grid, top header navigation, master-detail settings, and side-by-side workspaces for tools.

3. **Privacy First**:
   - All document operations MUST remain 100% client-side.
   - Never send user documents, images, or metadata to external servers.

---

## Branching & Pull Request Process

1. Create a descriptive feature or bugfix branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your modifications following TypeScript and React best practices.
3. Test your changes across both mobile (narrow viewport) and desktop screen widths.
4. Verify that the production build succeeds with no type errors:
   ```bash
   npm run build
   ```
5. Commit your changes with clear, concise commit messages.
6. Push to your fork and submit a Pull Request against the `main` branch.

---

## Reporting Bugs

When reporting an issue, please include:
- A clear description of the bug.
- Steps to reproduce the behavior.
- Expected behavior vs. actual behavior.
- Browser name and version (e.g. Safari on iOS 17, Chrome on Windows 11).
- Any console error messages if applicable.

---

## Feature Requests

We welcome ideas for new tools and improvements! Please open a GitHub Issue with the "Feature Request" label detailing:
- The proposed tool or enhancement.
- Why it would be useful for Paprivo Web users.
- How it can be implemented securely in the browser.
