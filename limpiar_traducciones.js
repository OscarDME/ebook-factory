/**
 * limpiar_traducciones.js
 * 
 * Limpia las instrucciones del prompt que Gemini metió por error
 * dentro de los master_*.md traducidos.
 * 
 * NO regenera nada. Solo busca y elimina los bloques de reglas.
 * 
 * Uso: node limpiar_traducciones.js
 *       (limpia TODOS los master_*.md de todos los productos)
 * 
 *       node limpiar_traducciones.js products/principal_bakery
 *       (solo ese producto)
 */

import fs from "fs";
import path from "path";

const targetDir = process.argv[2] || null;

// Patrones a eliminar (en todos los idiomas que Gemini pudo haber traducido las reglas)
const PATTERNS = [
  // Español
  /^REGLAS:\s*\n(^\d+\..+\n?)+/gm,
  /^CONTENIDO:\s*$/gm,
  // Inglés
  /^RULES:\s*\n(^\d+\..+\n?)+/gm,
  /^CONTENT:\s*$/gm,
  // Genérico: líneas que empiezan con "Traduce el siguiente" o "Translate the following"
  /^Traduc[ea]\s+el siguiente.*$/gim,
  /^Translate the following.*$/gim,
  // Reglas numeradas de traducción (en cualquier idioma)
  /^\d+\.\s*(Traduc|Mantén|Mantene|Maintain|Keep|Devuelve|Return|Tablas|Tables|Traduz|Μεταφρά|Przet|Ford|Превед|Přelož|Prelož|Prevedi|Översätt|Çevir).*INTACTO.*$/gim,
  /^\d+\.\s*(Traduc|Mantén|Mantene|Maintain|Keep|Devuelve|Return).*FIELMENTE.*$/gim,
  /^\d+\.\s*(Traduc|Mantén|Mantene|Maintain|Keep|Devuelve|Return).*EXACTA.*$/gim,
  /^\d+\.\s*Mantén INTACTO todo.*$/gim,
  /^\d+\.\s*Mantén EXACTAS las rutas.*$/gim,
  /^\d+\.\s*Mantén EXACTOS los.*pagebreak.*$/gim,
  /^\d+\.\s*Tablas: traduce solo las palabras.*$/gim,
  /^\d+\.\s*Devuelve SOLO el.*Markdown.*$/gim,
  // Variantes traducidas comunes
  /^\d+\.\s*.*NO resumas.*NO omitas.*$/gim,
  /^\d+\.\s*.*NO se tocan.*$/gim,
  /^\d+\.\s*.*Sin explicaciones.*sin backticks.*$/gim,
  /^\d+\.\s*.*backticks.*$/gim,
  // Bloques completos de reglas (multi-línea)
  /ΚΑΝΟΝΕΣ:\s*\n(^\d+\..+\n?)+/gm,   // Griego
  /REGULI:\s*\n(^\d+\..+\n?)+/gm,     // Rumano
  /ПРАВИЛА:\s*\n(^\d+\..+\n?)+/gm,    // Búlgaro/Serbio
  /PRAVIDLA:\s*\n(^\d+\..+\n?)+/gm,   // Checo/Eslovaco
  /ZASADY:\s*\n(^\d+\..+\n?)+/gm,     // Polaco
  /SZABÁLYOK:\s*\n(^\d+\..+\n?)+/gm,  // Húngaro
  /REGELS:\s*\n(^\d+\..+\n?)+/gm,     // Holandés
  /REGLER:\s*\n(^\d+\..+\n?)+/gm,     // Sueco
  /KURALLAR:\s*\n(^\d+\..+\n?)+/gm,   // Turco
  // Línea "CONTENIDO:" traducida
  /^(ΠΕΡΙΕΧΟΜΕΝΟ|CONȚINUT|СЪДЪРЖАНИЕ|OBSAH|TARTALOM|INHOUD|INNEHÅLL|TREŚĆ|İÇERİK|САДРЖАЈ):\s*$/gim,
  // Limpiar líneas vacías triples que queden
  /\n{4,}/g,
];

function cleanFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const originalLength = content.length;

  for (const pattern of PATTERNS) {
    content = content.replace(pattern, "");
  }

  // Limpiar líneas vacías excesivas
  content = content.replace(/\n{4,}/g, "\n\n\n");

  const removed = originalLength - content.length;
  if (removed > 0) {
    fs.writeFileSync(filePath, content, "utf8");
    return removed;
  }
  return 0;
}

// Buscar todos los master_*.md
function findMasterFiles(baseDir) {
  const files = [];
  const products = fs.readdirSync(baseDir).filter(f => {
    const fullPath = path.join(baseDir, f);
    return fs.statSync(fullPath).isDirectory();
  });

  for (const product of products) {
    const workDir = path.join(baseDir, product, "work");
    if (!fs.existsSync(workDir)) continue;

    const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md") && !f.includes("español") && !f.includes("espaol"));
    for (const md of mdFiles) {
      files.push(path.join(workDir, md));
    }
  }
  return files;
}

// ── MAIN ──
let files;
if (targetDir) {
  const workDir = path.join(targetDir, "work");
  if (fs.existsSync(workDir)) {
    files = fs.readdirSync(workDir)
      .filter(f => f.startsWith("master_") && f.endsWith(".md"))
      .map(f => path.join(workDir, f));
  } else {
    files = findMasterFiles(targetDir);
  }
} else {
  files = findMasterFiles("products");
}

console.log(`🧹 Encontrados ${files.length} archivos traducidos para limpiar\n`);

let totalCleaned = 0;
let totalChars = 0;

for (const file of files) {
  const removed = cleanFile(file);
  if (removed > 0) {
    const name = path.relative(".", file);
    console.log(`  ✅ ${name} — ${removed} chars eliminados`);
    totalCleaned++;
    totalChars += removed;
  }
}

console.log(`\n📊 ${totalCleaned} archivos limpiados, ${totalChars} caracteres de basura eliminados`);
if (totalCleaned === 0) {
  console.log("👍 Todos los archivos están limpios");
}
console.log(`\n👉 Ahora regenera los PDFs: node traducir_y_compilar_bakery.js --solo-pdf`);