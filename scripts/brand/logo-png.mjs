// PNG del logo della prima versione dal vettoriale (scripts/brand/logo-prima-versione.py):
// 2400 px trasparente (datasheet, PDF, schema.org), icona 512 e favicon dal marchio.
import sharp from "sharp";
import { readFileSync } from "node:fs";
const B = "public/brand/";
const svg = readFileSync(B + "tecnolambro-logo.svg");
await sharp(svg, { density: 600 }).resize({ width: 2400 }).png({ compressionLevel: 9 }).toFile(B + "tecnolambro-logo-2400.png");
await sharp(readFileSync(B + "tecnolambro-logo-scuro.svg"), { density: 600 }).resize({ width: 2400 }).png({ compressionLevel: 9 }).toFile(B + "tecnolambro-logo-scuro-2400.png");
console.log("ok");
