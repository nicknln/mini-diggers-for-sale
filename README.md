# Mini Diggers For Sale

The website for Mini Diggers For Sale (SEBMM Limited).

- `site/` is the finished website, ready to upload to a host.
- `site-source/` is what it is built from. Change words, prices and machines in `content.json`, page layouts in `pages.py`, and styles and scripts in `web/`.
- `mockup/ideas/` holds the 3D models, which the build copies into the site, and early designs.
- `logo-3d/` holds the tools used to draw the small header machines.

## Rebuild the site

    python3 site-source/build.py

It needs Python 3 and nothing else. Photos live in `site/img/`, so don't delete that folder.

## See it on your computer

    python3 -m http.server 4175 --directory site

Then open http://localhost:4175

## Cloudflare

`wrangler.jsonc` tells Cloudflare to publish the `site/` folder as a static site. When connecting this repo, name the Worker `mini-diggers-for-sale`, leave the build command empty and keep the deploy command as `npx wrangler deploy`. Every push to `main` then updates the site.
