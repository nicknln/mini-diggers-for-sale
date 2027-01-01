# Mini Diggers For Sale

The website for Mini Diggers For Sale (SEBMM Limited).

- `site/` is the finished website, ready to upload to a host.
- `site-source/` is what it is built from:
  - `content.json` has the words, prices and machines.
  - `pages.py` has the page layouts.
  - `legal.py` has the words for the privacy and terms pages.
  - `web/` has the styles and scripts.
  - `models/` has the 3D machines.
  - `spare-photos/` has yard photos the site doesn't use at the moment. To use one, move it to `site/img/`.
- Each machine in `content.json` has `"in_stock": true`. Change it to `false` to take the "In stock" label off.
- When a machine sells, change its `"status"` from `"live"` to `"sold"`.
- A machine can also have `"good_for"` (a list of jobs) and `"runs"` (other attachments it can use). Both show on its page.

## Rebuild the site

    python3 site-source/build.py

It needs Python 3 and nothing else. Photos live in `site/img/`, so don't delete that folder. Change scripts and styles in `site-source/`, not in `site/`, because the build copies over them.

## See it on your computer

    python3 serve.py

Then open http://localhost:4175

## Cloudflare

`wrangler.jsonc` tells Cloudflare to publish the `site/` folder as a static site. When connecting this repo, name the Worker `diggers`, leave the build command empty and keep the deploy command as `npx wrangler deploy`. Every push to `main` then updates the site.
