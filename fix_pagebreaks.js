/**
 * fix_pagebreaks.js
 * 
 * Quita los pagebreaks que quedaron metidos DENTRO de las recetas
 * (entre el título/imagen y los ingredientes).
 * 
 * El patrón malo es:
 *   ### Título
 *   ![](imagen)
 *   ⏱ info
 *   <div class="pagebreak"></div>    ← ESTE SOBRA
 *   **Ingredientes:**
 * 
 * USO:
 *   node fix_pagebreaks.js <carpeta_producto>
 *   node fix_pagebreaks.js ALL
 */

import fs from "fs";
import path from "path";

const carpetaArg = process.argv[2];

if (!carpetaArg) {
  console.error("❌ Uso: node fix_pagebreaks.js <carpeta_producto|ALL>");
  process.exit(1);
}

function fixMd(mdPath) {
  let content = fs.readFileSync(mdPath, "utf8");
  const before = content.length;

  // Patrón: pagebreak que está ENTRE contenido de receta
  // (después de imagen/info y antes de ingredientes/instrucciones)
  // Quitar pagebreaks que están entre una línea de info (⏱ o 💪 o 🍽) y **Ingredientes** o **Składniki** etc.
  // También entre imagen y ingredientes
  
  // Estrategia: quitar TODOS los pagebreaks que están seguidos de **texto** (bold = label de sección de receta)
  // Un pagebreak legítimo está seguido de ### (título de receta) o # (bloque) o ## (sección)
  
  const lines = content.split("\n");
  const result = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // ¿Es un pagebreak?
    if (line === '<div class="pagebreak"></div>') {
      // Mirar qué viene DESPUÉS (saltando líneas vacías)
      let nextContentLine = "";
      for (let j = i + 1; j < lines.length && j < i + 5; j++) {
        if (lines[j].trim().length > 0) {
          nextContentLine = lines[j].trim();
          break;
        }
      }
      
      // Mirar qué viene ANTES (saltando líneas vacías)
      let prevContentLine = "";
      for (let j = i - 1; j >= 0 && j > i - 5; j--) {
        if (lines[j].trim().length > 0) {
          prevContentLine = lines[j].trim();
          break;
        }
      }
      
      // Pagebreak es LEGÍTIMO si lo siguiente es:
      // - ### (título de receta nueva)
      // - ## (sección nueva)  
      // - # (bloque nuevo)
      // - <div class="toc"> (índice)
      // - Vacío / fin de archivo
      const nextIsHeading = nextContentLine.startsWith("#");
      const nextIsToc = nextContentLine.startsWith("<div class=\"toc\">");
      const nextIsEmpty = nextContentLine === "";
      
      // Pagebreak es MALO si lo siguiente es:
      // - **texto** (label de ingredientes/instrucciones)
      // - Un bullet (- item)
      // - Un número (1. paso)
      // - Un blockquote (> nutrición)
      // - Un emoji line (⏱)
      // - Una imagen ![
      const nextIsBold = nextContentLine.startsWith("**");
      const nextIsBullet = nextContentLine.startsWith("- ");
      const nextIsNumber = /^\d+\./.test(nextContentLine);
      const nextIsBlockquote = nextContentLine.startsWith(">");
      const nextIsEmoji = /^[⏱🍽💪]/.test(nextContentLine);
      const nextIsImage = nextContentLine.startsWith("![");
      const nextIsItalic = nextContentLine.startsWith("*") && !nextContentLine.startsWith("**");
      
      if (nextIsHeading || nextIsToc || nextIsEmpty) {
        // Legítimo, mantener
        result.push(lines[i]);
      } else if (nextIsBold || nextIsBullet || nextIsNumber || nextIsBlockquote || nextIsEmoji || nextIsImage || nextIsItalic) {
        // MALO, está dentro de una receta — SKIP
        continue;
      } else {
        // No estoy seguro, mantener por seguridad
        result.push(lines[i]);
      }
    } else {
      result.push(lines[i]);
    }
  }
  
  const newContent = result.join("\n");
  const removed = content.split('<div class="pagebreak"></div>').length - newContent.split('<div class="pagebreak"></div>').length;
  
  fs.writeFileSync(mdPath, newContent, "utf8");
  return removed;
}

function procesarCarpeta(carpeta) {
  const workDir = path.join(carpeta, "work");
  if (!fs.existsSync(workDir)) return;
  
  const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));
  
  console.log(`\n📂 ${carpeta}: ${mdFiles.length} MDs`);
  
  for (const filename of mdFiles) {
    const mdPath = path.join(workDir, filename);
    const removed = fixMd(mdPath);
    if (removed > 0) {
      console.log(`   ✅ ${filename}: ${removed} pagebreaks malos eliminados`);
    } else {
      console.log(`   ⏭️  ${filename}: limpio`);
    }
  }
}

// MAIN
if (carpetaArg === "ALL") {
  const productsDir = "products";
  const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => path.join(productsDir, d.name))
    .filter(c => fs.existsSync(path.join(c, "work")));
  
  for (const carpeta of carpetas) {
    procesarCarpeta(carpeta);
  }
} else {
  procesarCarpeta(carpetaArg);
}

console.log("\n🎉 Listo! Ahora regenera los PDFs.");