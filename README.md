# sedatonat.dev

Personal hub at **https://sedatonat.dev** — a single static page linking the
apps and sites I build, in the same visual identity as sedatonat.com.

## Stack

No build step, no dependencies. One `index.html` with inline CSS and JS,
served by GitHub Pages from the `main` branch.

| File | Purpose |
|---|---|
| `index.html` | The whole site — markup, styles, script, JSON-LD |
| `404.html` | Custom not-found page, same design tokens |
| `assets/` | Fonts, silk wave and portrait, copied from sedatonat.com |
| `favicon.svg` | Theme-aware mark (light fill in dark mode) |
| `apple-touch-icon.png` | 180×180 iOS home-screen icon |
| `og.png` | 1200×630 social share card |
| `sitemap.xml`, `robots.txt` | Crawling |
| `CNAME` | Custom domain |

## Language

English is the default and the language of all metadata. Turkish is applied
client-side from `data-tr` attributes; visitors can switch with the
`Türkçe` / `English` control at the bottom and the choice is remembered in `localStorage`.

## Local preview

```sh
python3 -m http.server 8000
```

## License

Code is MIT (see `LICENSE`). Text and images are © Sedat Onat.
