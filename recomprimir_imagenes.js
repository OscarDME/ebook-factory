/**
 * recomprimir_imagenes.js
 * 
 * Recomprime TODAS las imágenes .jpg de una carpeta work/images/
 * sin necesidad de regenerarlas con la API.
 * 
 * Uso: node recomprimir_imagenes.js products/principal_bakery
 *      node recomprimir_imagenes.js products/bono_pizzas_focaccias
 */

import fs from "fs";
import path from "path";
import sharp from "sharp";

const productDir = process.argv[2];
if (!productDir) {
  console.error("❌ Uso: node recomprimir_imagenes.js products/principal_bakery");
  process.exit(1);
}

const imagesDir = path.join(productDir, "work", "images");
if (!fs.existsSync(imagesDir)) {
  console.error(`❌ No existe: ${imagesDir}`);
  process.exit(1);
}

const files = fs.readdirSync(imagesDir).filter(f => f.endsWith(".jpg") || f.endsWith(".png"));
console.log(`🖼️  Encontradas ${files.length} imágenes en ${imagesDir}`);

let totalBefore = 0;
let totalAfter = 0;
let processed = 0;

for (const file of files) {
  const filePath = path.join(imagesDir, file);
  const isBanner = file.startsWith("banner");
  const width = isBanner ? 900 : 600;
  const quality = isBanner ? 68 : 58;

  const before = fs.statSync(filePath).size;
  totalBefore += before;

  try {
    const buffer = fs.readFileSync(filePath);
    const compressed = await sharp(buffer)
      .resize(width, null, { withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();

    // Guardar como .jpg (renombrar si era .png)
    const newPath = filePath.replace(/\.png$/, ".jpg");
    fs.writeFileSync(newPath, compressed);
    
    // Si era .png, borrar el original
    if (filePath !== newPath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    totalAfter += compressed.length;
    processed++;

    if (processed % 50 === 0) {
      console.log(`  📦 ${processed}/${files.length} procesadas...`);
    }
  } catch (err) {
    console.warn(`⚠️  Falló ${file}: ${err.message}`);
    totalAfter += before; // contar original
  }
}

const savedMB = ((totalBefore - totalAfter) / 1024 / 1024).toFixed(1);
const beforeMB = (totalBefore / 1024 / 1024).toFixed(1);
const afterMB = (totalAfter / 1024 / 1024).toFixed(1);
const pct = ((1 - totalAfter / totalBefore) * 100).toFixed(0);

console.log(`\n✅ ${processed} imágenes recomprimidas`);
console.log(`📊 Antes: ${beforeMB} MB → Después: ${afterMB} MB (−${savedMB} MB, −${pct}%)`);
console.log(`\n👉 Ahora regenera el PDF: node buildPdf.js ${productDir}/brief_es.json`);