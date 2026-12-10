# Under-The-Cover

An offline-first, pass-and-play **Undercover** party game PWA - 100% local, zero backend, English & French UI + starter packs, and effortless word pair import/export.

## Development

```bash
npm install
npm run dev
```

## Build Static Bundle (for Nginx)

```bash
npm run build
```

This generates a self-contained static bundle in `dist/` (using relative paths `base: './'`, so it works at either a root domain or a subpath).

### Example Nginx Config

```nginx
server {
    listen 443 ssl http2;
    server_name undercover.example.com;

    root /var/www/under-the-cover/dist;
    index index.html;

    # Never cache the Service Worker or manifest so updates propagate cleanly
    location ~* ^/(sw\.js|registerSW\.js|manifest\.webmanifest)$ {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # Cache hashed Vite assets aggressively
    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
