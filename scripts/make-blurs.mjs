// Makes a tiny copy of every picture. The site shows it blurred while the real
// one loads. Runs before every build and before `npm run dev`.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = ".blurs.json";
const before = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const blurs = {};

for (const name of fs.readdirSync("public/media", { recursive: true, encoding: "utf8" })) {
  if (!/\.(jpe?g|png|webp|avif|gif)$/i.test(name)) continue;
  const file = fs.readFileSync(path.join("public/media", name));
  // The same code that lib/content.ts adds to picture addresses.
  const version = createHash("sha256").update(file).digest("hex").slice(0, 8);
  try {
    blurs[version] =
      before[version] ?? (await sharp(file).resize(10, 10, { fit: "inside" }).webp({ quality: 40 }).toBuffer()).toString("base64");
  } catch {
    console.warn(`[blurs] skipped ${name}: it could not be read as a picture`);
  }
}
fs.writeFileSync(OUT, JSON.stringify(blurs));
