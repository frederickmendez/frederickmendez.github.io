# GitHub Pages Publishing Notes

This site is ready to test locally first. Publishing is intentionally separate from local refinement.

## Local checks

```bash
npm install
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173/`.

## Later GitHub Pages path

1. Create a new public GitHub repository named `frederickmendez.github.io`.
2. Push this project source to that repository.
3. Push this project to the `main` branch.
4. In GitHub repository settings, set Pages to **GitHub Actions**.
5. The included workflow at `.github/workflows/deploy-pages.yml` will build and deploy `dist/`.
6. Verify the live URL: `https://frederickmendez.github.io/`.

The Vite config already uses `base: "/"`, which matches the clean user-site URL.
