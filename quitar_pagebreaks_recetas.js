/**
 * quitar_pagebreaks_recetas.js
 * 
 * Quita los <div class="pagebreak"></div> que están justo antes de cada ### (receta)
 * pero MANTIENE los que están antes de # (capítulos).
 * 
 * Uso: node quitar_pagebreaks_recetas.js
 *       (limpia TODOS los master_*.md de products/)
 * 
 *       node quitar_pagebreaks_recetas.js products/principal_bakery
 *       (solo ese producto)
 */

import fs from "fs";
import path from "path";

const targetDir = process.argv[2] || null;

function cleanFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const before = content.length;

  // Quitar pagebreak que está justo antes de un ### (receta)
  // Patrón: pagebreak seguido de saltos de línea y luego ###
  content = content.replace(
    /<div class="pagebreak"><\/div>\s*\n+\s*(###\s)/g,
    "\n---\n\n$1"
  );

  const removed = before - content.length;
  if (removed !== 0) {
    fs.writeFileSync(filePath, content, "utf8");
  }
  return Math.abs(removed);
}

function findAllMasters(baseDir) {
  const files = [];
  let dirs;
  
  try {
    dirs = fs.readdirSync(baseDir).filter(f => {
      return fs.statSync(path.join(baseDir, f)).isDirectory();
    });
  } catch {
    // Si baseDir es ya un producto
    const workDir = path.join(baseDir, "work");
    if (fs.existsSync(workDir)) {
      return fs.readdirSync(workDir)
        .filter(f => f.startsWith("master_") && f.endsWith(".md"))
        .map(f => path.join(workDir, f));
    }
    return [];
  }

  for (const dir of dirs) {
    const workDir = path.join(baseDir, dir, "work");
    if (!fs.existsSync(workDir)) continue;
    const mds = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));
    for (const md of mds) {
      files.push(path.join(workDir, md));
    }
  }
  return files;
}

// ── MAIN ──
const files = targetDir ? findAllMasters(targetDir) : findAllMasters("products");

console.log(`🔧 Encontrados ${files.length} archivos master_*.md\n`);

let cleaned = 0;
for (const file of files) {
  const chars = cleanFile(file);
  if (chars > 0) {
    console.log(`  ✅ ${path.relative(".", file)}`);
    cleaned++;
  }
}

console.log(`\n📊 ${cleaned} archivos limpiados`);
console.log(`👉 Ahora regenera PDFs: node traducir_y_compilar_bakery.js --solo-pdf`);