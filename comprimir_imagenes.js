/**
 * comprimir_imagenes.js
 * 
 * Comprime TODAS las imágenes de una carpeta in-place.
 * Mantiene nombres y estructura — solo reduce el peso.
 * 
 * De ~1.4MB a ~50-80KB por imagen (JPEG quality 75, max 600px ancho).
 * 1000 imágenes: de ~1.4GB a ~60-80MB total.
 * 
 * ─────────────────────────────────────────────
 * USO:
 *   node comprimir_imagenes.js <carpeta>
 *   node comprimir_imagenes.js <carpeta> --width 500
 *   node comprimir_imagenes.js <carpeta> --quality 70
 *   node comprimir_imagenes.js <carpeta> --dry-run        (solo muestra qué haría)
 * 
 * EJEMPLO:
 *   node comprimir_imagenes.js work/images
 *   node comprimir_imagenes.js work/images --width 500 --quality 65
 * 
 * REQUISITOS:
 *   npm install sharp
 */

import fs from "fs";
import path from "path";
import sharp from "sharp";

// ============================================================
// ARGS
// ============================================================
const args = process.argv.slice(2);
const folder = args.find(a => !a.startsWith("--"));

if (!folder) {
  console.error("❌ Uso: node comprimir_imagenes.js <carpeta> [--width 600] [--quality 75] [--dry-run]");
  process.exit(1);
}

const MAX_WIDTH = args.includes("--width") 
  ? parseInt(args[args.indexOf("--width") + 1]) 
  : 600;

const QUALITY = args.includes("--quality") 
  ? parseInt(args[args.indexOf("--quality") + 1]) 
  : 75;

const DRY_RUN = args.includes("--dry-run");

const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

// ============================================================
// ESCANEAR
// ============================================================
function getImages(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getImages(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

// ============================================================
// COMPRIMIR
// ============================================================
async function main() {
  const resolvedFolder = path.resolve(folder);
  
  if (!fs.existsSync(resolvedFolder)) {
    console.error(`❌ No existe: ${resolvedFolder}`);
    process.exit(1);
  }

  const images = getImages(resolvedFolder);
  console.log(`\n🖼️  Encontradas: ${images.length} imágenes en ${resolvedFolder}`);
  console.log(`⚙️  Config: max ${MAX_WIDTH}px ancho, JPEG quality ${QUALITY}`);
  
  if (DRY_RUN) {
    console.log("🔍 DRY RUN — no se modifica nada\n");
  }

  let totalBefore = 0;
  let totalAfter = 0;
  let processed = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < images.length; i++) {
    const imgPath = images[i];
    const fileName = path.basename(imgPath);
    
    try {
      const statBefore = fs.statSync(imgPath);
      const sizeBefore = statBefore.size;
      totalBefore += sizeBefore;

      // Si ya es chica (<100KB), skip
      if (sizeBefore < 100 * 1024) {
        totalAfter += sizeBefore;
        skipped++;
        continue;
      }

      if (DRY_RUN) {
        console.log(`  [${i + 1}/${images.length}] ${fileName}: ${(sizeBefore / 1024).toFixed(0)}KB → comprimiría`);
        continue;
      }

      // Comprimir manteniendo la misma extensión y nombre
      const ext = path.extname(imgPath).toLowerCase();
      let pipeline = sharp(imgPath)
        .resize({ width: MAX_WIDTH, withoutEnlargement: true });

      let buffer;
      if (ext === ".png") {
        buffer = await pipeline.png({ quality: QUALITY, compressionLevel: 9 }).toBuffer();
      } else if (ext === ".webp") {
        buffer = await pipeline.webp({ quality: QUALITY }).toBuffer();
      } else {
        // jpg/jpeg
        buffer = await pipeline.jpeg({ quality: QUALITY, mozjpeg: true }).toBuffer();
      }

      // Solo reemplazar si realmente es más chico
      if (buffer.length < sizeBefore) {
        fs.writeFileSync(imgPath, buffer);
        totalAfter += buffer.length;
        processed++;

        if ((i + 1) % 50 === 0) {
          console.log(`  📦 ${i + 1}/${images.length} procesadas...`);
        }
      } else {
        totalAfter += sizeBefore;
        skipped++;
      }

    } catch (err) {
      errors++;
      console.warn(`  ⚠️  Error con ${fileName}: ${err.message}`);
      // Sumar tamaño original si falla
      try { totalAfter += fs.statSync(imgPath).size; } catch (_) {}
    }
  }

  // ============================================================
  // RESUMEN
  // ============================================================
  const savedMB = ((totalBefore - totalAfter) / 1024 / 1024).toFixed(1);
  const pct = totalBefore > 0 ? ((1 - totalAfter / totalBefore) * 100).toFixed(1) : 0;

  console.log(`\n✅ ═══════════════════════════════════════════`);
  console.log(`   COMPRESIÓN COMPLETADA`);
  console.log(`   Procesadas:  ${processed}`);
  console.log(`   Ya pequeñas: ${skipped} (skip)`);
  console.log(`   Errores:     ${errors}`);
  console.log(`   ───────────────────────────────`);
  console.log(`   Antes:  ${(totalBefore / 1024 / 1024).toFixed(1)} MB`);
  console.log(`   Ahora:  ${(totalAfter / 1024 / 1024).toFixed(1)} MB`);
  console.log(`   Ahorro: ${savedMB} MB (${pct}%)`);
  console.log(`═══════════════════════════════════════════════\n`);

  // ============================================================
  // AVISO SI CAMBIÓ EXTENSIONES
  // ============================================================
  if (processed > 0) {
    console.log(`✅ Nombres y extensiones intactos. No necesitas regenerar nada.\n`);
  }
}

main().catch(err => {
  console.error("💥 ERROR:", err.message);
  process.exit(1);
});