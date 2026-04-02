/**
 * split_recetas_2paginas.js
 * 
 * Divide cada receta en 2 páginas:
 *   Página 1: ### Título + ![imagen] + ⏱ metadata
 *   Página 2: Ingredientes + Instrucciones + Tip
 * 
 * Busca la línea con ⏱ (o emojis de metadata) y mete un pagebreak DESPUÉS.
 * 
 * Uso: node split_recetas_2paginas.js
 *       (procesa TODOS los master_*.md de products/)
 */

import fs from "fs";
import path from "path";

function findAllMasters() {
  const files = [];
  const productsDir = "products";
  if (!fs.existsSync(productsDir)) { console.error("❌ No existe products/"); process.exit(1); }
  
  const dirs = fs.readdirSync(productsDir).filter(f => fs.statSync(path.join(productsDir, f)).isDirectory());
  for (const dir of dirs) {
    const workDir = path.join(productsDir, dir, "work");
    if (!fs.existsSync(workDir)) continue;
    const mds = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));
    for (const md of mds) {
      files.push(path.join(workDir, md));
    }
  }
  return files;
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  
  // Primero limpiar: quitar pagebreaks duplicados que ya existan entre metadata e ingredientes
  content = content.replace(
    /(⏱[^\n]+)\n+<div class="pagebreak"><\/div>\n+(\*\*)/g,
    "$1\n\n$2"
  );
  
  // Patrón: línea con ⏱ (metadata de receta) seguida de línea con ** (Ingredientes/Ingredients/Hozzávalók/etc)
  // Inyectar pagebreak entre ellas
  let injected = 0;
  
  content = content.replace(
    /(⏱[^\n]+)\n+(\*\*)/g,
    (match, metaLine, boldStart) => {
      injected++;
      return `${metaLine}\n\n<div class="pagebreak"></div>\n\n${boldStart}`;
    }
  );
  
  if (injected > 0) {
    fs.writeFileSync(filePath, content, "utf8");
  }
  
  return injected;
}

// ── MAIN ──
const files = findAllMasters();
console.log(`🔧 ${files.length} archivos encontrados\n`);

let totalFixed = 0;
let totalInjected = 0;

for (const file of files) {
  const count = processFile(file);
  if (count > 0) {
    console.log(`  ✅ ${path.relative(".", file)} — ${count} recetas divididas en 2 páginas`);
    totalFixed++;
    totalInjected += count;
  }
}

console.log(`\n✅ ${totalFixed} archivos, ${totalInjected} pagebreaks inyectados`);
console.log(`\n👉 Regenera PDFs: node traducir_y_compilar_bakery.js --solo-pdf`);