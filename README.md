# Tree Visualizer

An interactive, step-by-step web visualizer for self-balancing binary search trees built with plain HTML, CSS, and JavaScript (no build step required).

## Supported Trees

- **AVL Tree** — Balance factors (`bf`), node heights (`h`), and `LL`, `RR`, `LR`, `RL` rotations on insert and delete.
- **Red-Black Tree** — Red/black coloring, `NIL` leaf markers, recoloring, and rotation fix-ups for insert and delete.
- **Splay Tree** — `Zig`, `Zig-Zig`, and `Zig-Zag` splaying on insert, search, and delete.
- **Comparison Dashboard** — Side-by-side complexity, rotation counts, memory overhead, use cases, and max height bounds for `n = 1000`.

## Features

- Step-by-step playback (**Previous**, **Next**, **Play / Pause**) with **Slow / Medium / Fast** speeds
- Clickable step log to jump directly to any state
- Random tree generator and instant reset
- Light / Dark theme toggle (auto-detects system preference)
- Responsive SVG rendering with mobile-friendly layout

## Project Structure

```text
.
├── index.html   # App shell and entry point
├── style.css    # Layout, theme variables, and responsive styles
├── script.js    # Tree algorithms, step snapshots, and SVG renderer
├── .nojekyll    # Serves static files directly on GitHub Pages
├── .gitignore   # Ignores OS/editor files
└── README.md    # Documentation and deployment instructions
```

## Run Locally

Open `index.html` directly in your browser. No install or server is required.

## Host on GitHub Pages (Get a Live Website Link)

1. Go to [GitHub](https://github.com) and click **New repository** (name it e.g. `tree-visualizer`, set visibility to **Public**, and do **not** add a README/license).
2. Upload all files in this folder to the repository (using **uploading an existing file** on GitHub, or via Git):

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Tree Visualizer"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```

3. In your GitHub repository, open **Settings** → **Pages**.
4. Under **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` and `/ (root)`
   - Click **Save**
5. Wait 1–2 minutes and refresh the **Settings → Pages** page. Your live website link will appear there:

   ```text
   https://<your-username>.github.io/<repo-name>/
   ```
