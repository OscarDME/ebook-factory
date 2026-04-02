/**
 * nuclear_fix.js
 * 
 * Quita CUALQUIER línea **Texto** (autor) de la portada de TODOS los MDs.
 * No toca nada más. No necesita mapa de títulos.
 * 
 * USO:
 *   node nuclear_fix.js
 */

import fs from "fs";
import path from "path";

const productsDir = "products";
const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => path.join(productsDir, d.name))
  .filter(c => fs.existsSync(path.join(c, "work")));

let totalFixed = 0;

for (const carpeta of carpetas) {
  const workDir = path.join(carpeta, "work");
  const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));

  for (const filename of mdFiles) {
    const mdPath = path.join(workDir, filename);
    const content = fs.readFileSync(mdPath, "utf8");

    // Buscar las primeras líneas antes del primer pagebreak
    const pbIndex = content.indexOf('<div class="pagebreak"></div>');
    if (pbIndex === -1) continue;

    const portada = content.slice(0, pbIndex);
    const resto = content.slice(pbIndex);

    // Quitar CUALQUIER línea que empiece y termine con ** (es el autor)
    const lineas = portada.split("\n");
    const lineasLimpias = lineas.filter(l => {
      const trimmed = l.trim();
      // Quitar líneas tipo **Nombre Autor** 
      if (trimmed.startsWith("**") && trimmed.endsWith("**") && trimmed.length > 4) {
        console.log(`   🗑️  ${filename}: quitando "${trimmed}"`);
        return false;
      }
      return true;
    });

    const nuevaPortada = lineasLimpias.join("\n");
    
    if (nuevaPortada !== portada) {
      fs.writeFileSync(mdPath, nuevaPortada + resto, "utf8");
      totalFixed++;
    }
  }
}

console.log(`\n🎉 ${totalFixed} MDs arreglados (autor eliminado).`);
console.log(`\nAhora regenera PDFs:`);
console.log(`  node traducir_recetario.js products/whey_fitness --solo-pdf`);