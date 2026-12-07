---
name: cf-image
description: Generate an image from a text description using Cloudflare Workers AI (the flux-1-schnell model). Use this skill whenever the user wants to create, generate, make, or draw an image / picture / logo / icon / thumbnail / wallpaper / banner from a text idea and mentions Cloudflare, or is working in this repo and asks for a quick generated image. Claude expands the user's request into a strong image prompt, runs the bundled generate.py, and saves a JPG to disk. Trigger on phrases like "generate an image of", "make me a picture of", "create a thumbnail for", "cloudflare image", or a plain description paired with a request for an image. ALSO use it proactively, without being asked, whenever you build or fill a website, landing page or web UI that needs raster content images — hero/banner backgrounds, product or service photos, team/about photos, blog covers, gallery items, section illustrations, Open Graph images — instead of leaving empty placeholders, stock-photo URLs or SVG stand-ins (keep SVG for icons and logos). Requires CF_API_TOKEN (and optionally CF_ACCOUNT_ID) in the environment or the project's .env.
---

# cf-image

Turn a natural-language request into a generated image using **Cloudflare Workers AI** (`@cf/black-forest-labs/flux-1-schnell`). This skill is the "connect Claude to image generation" loop: the user describes what they want, Claude does the prompt engineering, the bundled script calls the Cloudflare API, and the image is saved locally.

## When this skill applies

The user wants an image generated from a description — e.g. "generate a logo idea for a coffee shop", "make a thumbnail for my AI video", "picture of a cyberpunk cat". Claude is responsible for turning a vague ask into a good prompt before generating.

It does **not** apply to: editing an existing image, vector/SVG art, or video.

## Website content images

When building a site, plan the images the page needs, generate each one, and wire it into the markup:

- Save into the site's image folder (e.g. `assets/img/` or `public/images/`) with descriptive kebab-case names (`hero-bakery-interior.jpg`).
- Match the site's palette and mood across all images so they look like one set; state the style in every prompt.
- Pick sizes for the slot: `--width 1600 --height 900` for heroes/banners, no size (1024×1024) or `--width 800 --height 800` for cards, `--width 768 --height 1024` for portraits. Prefer `.webp` for the web. Keep the main subject centred in the prompt, since wide crops cut the top and bottom.
- Always write a meaningful `alt` text, and add `loading="lazy"` below the fold.
- No people's real identities, brand logos or readable text inside generated images — render text in HTML instead.
- If generation fails (no key, network), say so and fall back to a neutral placeholder; never silently drop the image.

## How to run it

From the repo root:

```bash
python .claude/skills/cf-image/generate.py "<optimized prompt>" -o <filename>.jpg
```

- `"<optimized prompt>"` — the prompt **you** write (see below), not the user's raw words.
- `-o` / `--output` — where to save (default `out.jpg`). Pick a short descriptive name, e.g. `coffee-logo.jpg`.
- `--steps` — diffusion steps (default `4`, max `8`). flux-schnell is tuned for few steps; 4–8 is plenty.
- `--width` / `--height` — final size. The model always returns 1024×1024; the script centre-crops to the aspect ratio and resizes (Pillow). Output format follows the extension (`.jpg`, `.png`, `.webp`).

The script prints `Saved <file> ...` on success, or a Cloudflare API error message on failure.

## The one job Claude must do: write a strong prompt

The raw script would need a hand-written prompt. The value of this skill is that **Claude expands the user's intent into a vivid, specific prompt** before calling the script. A good Flux prompt names:

- **Subject** — what's in the frame, concretely.
- **Style/medium** — photo, 3D render, flat vector, watercolor, isometric, etc.
- **Composition & framing** — close-up, wide shot, centered, rule-of-thirds.
- **Lighting & mood** — golden hour, neon, soft studio light, dramatic shadows.
- **Color/detail cues** — palette, background, level of detail.

Example transformation:
- User: *"a logo for a coffee shop"*
- Prompt you pass: *"minimalist logo of a steaming coffee cup, flat vector illustration, warm brown and cream palette, centered on a clean off-white background, simple bold shapes, modern branding"*

Keep prompts to one or two sentences. Don't include text/words to render — Flux is unreliable at rendering legible text.

## After generating

1. Confirm the file was saved (the script prints the path).
2. Tell the user the filename and the exact prompt you used, so they can tweak and re-run.
3. If they want variations, re-run with a modified prompt and a new `-o` filename.

## Requirements

- `CF_API_TOKEN` in the environment or the project's `.env` (see `.env.example`). `CF_ACCOUNT_ID` is optional: without it the script looks the account up with the token. In the cloud environment the real token is injected by the network proxy, so `CF_API_TOKEN` there only needs a placeholder value.
- Python deps: `requests`, `python-dotenv`, `pillow` (for `--width/--height`).
