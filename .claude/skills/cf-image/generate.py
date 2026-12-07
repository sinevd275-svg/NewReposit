"""Generate an image with Cloudflare Workers AI (Flux) and save it to disk.

Reads CF_API_TOKEN (and optionally CF_ACCOUNT_ID) from the environment or the
project's .env. Without CF_ACCOUNT_ID, the account is looked up with the token.

flux-1-schnell always returns a 1024x1024 image; --width/--height crop it to
the slot's aspect ratio (centre crop) and resize it, which needs Pillow.

Usage:
    python generate.py "a cyberpunk cat coding at night"
    python generate.py "a serene mountain lake at sunrise" -o lake.jpg --steps 6
    python generate.py "cosy bakery interior" -o hero.jpg --width 1600 --height 900
"""
import io
import os
import sys
import base64
import argparse

import requests
from dotenv import load_dotenv, find_dotenv

# Walk up from the current working directory to find the project's .env.
load_dotenv(find_dotenv(usecwd=True))

MODEL = "@cf/black-forest-labs/flux-1-schnell"
API = "https://api.cloudflare.com/client/v4"


def find_account_id(headers):
    resp = requests.get(f"{API}/accounts", headers=headers, timeout=30)
    data = resp.json()
    accounts = data.get("result") or []
    if not accounts:
        sys.exit(
            f"CF_ACCOUNT_ID is not set and the token lists no account "
            f"(HTTP {resp.status_code}): {data.get('errors') or data}"
        )
    if len(accounts) > 1:
        names = ", ".join(f"{a['name']} ({a['id']})" for a in accounts)
        print(f"Several accounts found, using the first: {names}", file=sys.stderr)
    return accounts[0]["id"]


def fit(image_bytes, width, height, path):
    from PIL import Image

    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    target = width / height
    w, h = img.size
    if w / h > target:
        new_w = round(h * target)
        img = img.crop(((w - new_w) // 2, 0, (w - new_w) // 2 + new_w, h))
    else:
        new_h = round(w / target)
        img = img.crop((0, (h - new_h) // 2, w, (h - new_h) // 2 + new_h))
    img = img.resize((width, height), Image.LANCZOS)
    fmt = "PNG" if path.lower().endswith(".png") else "WEBP" if path.lower().endswith(".webp") else "JPEG"
    img.save(path, fmt, quality=88)


def main():
    parser = argparse.ArgumentParser(
        description="Generate an image via Cloudflare Workers AI (Flux)."
    )
    parser.add_argument("prompt", help="Text description of the image to generate.")
    parser.add_argument(
        "-o", "--output", default="out.jpg", help="Output file path (default: out.jpg)."
    )
    parser.add_argument(
        "--steps",
        type=int,
        default=4,
        help="Diffusion steps, 1-8; flux-schnell is tuned for ~4 (default: 4).",
    )
    parser.add_argument("--width", type=int, help="Final width in px (crop + resize).")
    parser.add_argument("--height", type=int, help="Final height in px (crop + resize).")
    args = parser.parse_args()

    api_token = os.environ.get("CF_API_TOKEN")
    if not api_token:
        sys.exit("Missing CF_API_TOKEN in environment — set it in .env (see .env.example).")
    headers = {"Authorization": f"Bearer {api_token}"}
    account_id = os.environ.get("CF_ACCOUNT_ID") or find_account_id(headers)

    resp = requests.post(
        f"{API}/accounts/{account_id}/ai/run/{MODEL}",
        headers=headers,
        json={"prompt": args.prompt, "steps": max(1, min(args.steps, 8))},
        timeout=120,
    )

    data = resp.json()
    image_b64 = (data.get("result") or {}).get("image")
    if not image_b64:
        sys.exit(f"Cloudflare API error (HTTP {resp.status_code}): {data.get('errors') or data}")

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    image_bytes = base64.b64decode(image_b64)
    if args.width and args.height:
        fit(image_bytes, args.width, args.height, args.output)
        size = f"{args.width}x{args.height}"
    else:
        with open(args.output, "wb") as f:
            f.write(image_bytes)
        size = "1024x1024"

    print(f"Saved {args.output} ({size})  —  prompt: {args.prompt!r}  ({args.steps} steps)")


if __name__ == "__main__":
    main()
