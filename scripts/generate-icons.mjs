// Membuat ikon PWA dari satu SVG. Jalankan ulang hanya kalau desain ikon berubah:
//   node scripts/generate-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const out = "public/icons";
mkdirSync(out, { recursive: true });

// padding: ruang kosong di sekitar huruf, lebih besar untuk ikon maskable (zona aman 80%).
const svg = (padding) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#1f4d3a"/>
  <text x="256" y="${256 + 8}" text-anchor="middle" dominant-baseline="middle"
        font-family="Arial, Helvetica, sans-serif" font-weight="700"
        font-size="${512 - padding * 2}" fill="#fbfaf6">K</text>
</svg>`;

const icons = [
  { file: "icon-192.png", size: 192, padding: 110 },
  { file: "icon-512.png", size: 512, padding: 110 },
  { file: "icon-maskable-512.png", size: 512, padding: 150 },
  { file: "apple-touch-icon.png", size: 180, padding: 110 },
];

for (const { file, size, padding } of icons) {
  await sharp(Buffer.from(svg(padding))).resize(size, size).png().toFile(`${out}/${file}`);
  console.log(`${out}/${file}`);
}
