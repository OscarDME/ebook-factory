/**
 * restaurar_pagebreaks.js
 * 
 * RE-INYECTA pagebreaks antes de CADA ### en TODOS los master_*.md
 * Primero limpia duplicados, luego inyecta limpio.
 * 
 * Uso: node restaurar_pagebreaks.js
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

const files = findAllMasters();
console.log(`🔧 ${files.length} archivos encontrados\n`);

let fixed = 0;
for (const file of files) {
  let content = fs.readFileSync(file, "utf8");
  
  // 1. Quitar TODOS los pagebreaks existentes antes de ### (limpiar duplicados)
  content = content.replace(/<div class="pagebreak"><\/div>\s*\n*(###\s)/g, "### ");
  
  // 2. Quitar --- sueltos antes de ### (los que metió el script anterior)
  content = content.replace(/\n---\n+\s*(###\s)/g, "\n\n### ");
  
  // 3. Inyectar pagebreak LIMPIO antes de CADA ###
  content = content.replace(/^(###\s)/gm, '<div class="pagebreak"></div>\n\n$1');
  
  // 4. Limpiar saltos excesivos
  content = content.replace(/\n{4,}/g, "\n\n\n");
  
  fs.writeFileSync(file, content, "utf8");
  console.log(`  ✅ ${path.relative(".", file)}`);
  fixed++;
}

console.log(`\n✅ ${fixed} archivos arreglados — pagebreak antes de cada receta`);