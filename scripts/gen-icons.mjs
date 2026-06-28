// Render public/icon.svg into the PNG sizes a PWA manifest needs.
// Run once (and after editing icon.svg): `npm run gen:icons`.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");
const svg = await readFile(join(pub, "icon.svg"));

const targets = [
  { file: "icon-192.png", size: 192, pad: 0 },
  { file: "icon-512.png", size: 512, pad: 0 },
  // Maskable: shrink the glyph so it survives the safe-zone crop.
  { file: "maskable-512.png", size: 512, pad: 64 },
];

for (const { file, size, pad } of targets) {
  const inner = size - pad * 2;
  const glyph = await sharp(svg).resize(inner, inner).png().toBuffer();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 99, g: 102, b: 241, alpha: 1 },
    },
  })
    .composite([{ input: glyph, top: pad, left: pad }])
    .png()
    .toFile(join(pub, file));
  console.log("wrote", file);
}

// Also emit a favicon.ico-friendly 48px (browsers accept PNG favicons).
await sharp(svg).resize(48, 48).png().toFile(join(pub, "favicon.png"));
console.log("wrote favicon.png");
