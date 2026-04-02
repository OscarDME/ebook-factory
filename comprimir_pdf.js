/**
 * comprimir_pdf.js
 * 
 * Comprime un PDF usando Ghostscript reduciendo calidad de imágenes embebidas.
 * Puede bajar un PDF de 200MB a 40-60MB fácilmente.
 * 
 * Requisito: Ghostscript instalado
 *   Windows: https://ghostscript.com/releases/gsdnld.html (instalar y agregar a PATH)
 *   Mac: brew install ghostscript
 *   Linux: sudo apt install ghostscript
 * 
 * Uso: node comprimir_pdf.js products/principal_bakery/work/build/ebook_español.pdf
 *       node comprimir_pdf.js <ruta_al_pdf> [calidad]
 * 
 * Calidades (de menor a mayor peso):
 *   screen   → ~72 DPI, mínimo peso, se ve bien en celular (RECOMENDADO para ebooks)
 *   ebook    → ~150 DPI, buen balance peso/calidad
 *   printer  → ~300 DPI, calidad impresión
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const pdfPath = process.argv[2];
const quality = process.argv[3] || "ebook";

if (!pdfPath) {
  console.error("❌ Uso: node comprimir_pdf.js <ruta_al.pdf> [screen|ebook|printer]");
  process.exit(1);
}

if (!fs.existsSync(pdfPath)) {
  console.error(`❌ No existe: ${pdfPath}`);
  process.exit(1);
}

const validQualities = ["screen", "ebook", "printer", "prepress"];
if (!validQualities.includes(quality)) {
  console.error(`❌ Calidad inválida: ${quality}. Usa: ${validQualities.join(", ")}`);
  process.exit(1);
}

const dir = path.dirname(pdfPath);
const ext = path.extname(pdfPath);
const base = path.basename(pdfPath, ext);
const outputPath = path.join(dir, `${base}_compressed${ext}`);

const beforeSize = fs.statSync(pdfPath).size;
const beforeMB = (beforeSize / 1024 / 1024).toFixed(1);

console.log(`📄 Comprimiendo: ${pdfPath}`);
console.log(`📊 Tamaño original: ${beforeMB} MB`);
console.log(`🎯 Calidad: ${quality}`);

// Detectar comando de Ghostscript (varía por OS)
let gsCmd = "gs";
try {
  execSync("gs --version", { stdio: "ignore" });
} catch {
  try {
    execSync("gswin64c --version", { stdio: "ignore" });
    gsCmd = "gswin64c";
  } catch {
    try {
      execSync("gswin32c --version", { stdio: "ignore" });
      gsCmd = "gswin32c";
    } catch {
      console.error("❌ Ghostscript no encontrado. Instálalo:");
      console.error("   Windows: https://ghostscript.com/releases/gsdnld.html");
      console.error("   Mac: brew install ghostscript");
      console.error("   Linux: sudo apt install ghostscript");
      process.exit(1);
    }
  }
}

const cmd = `${gsCmd} -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/${quality} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${pdfPath}"`;

try {
  console.log(`⏳ Comprimiendo con Ghostscript (${quality})...`);
  execSync(cmd, { stdio: "inherit", timeout: 600000 });

  const afterSize = fs.statSync(outputPath).size;
  const afterMB = (afterSize / 1024 / 1024).toFixed(1);
  const savedMB = ((beforeSize - afterSize) / 1024 / 1024).toFixed(1);
  const pct = ((1 - afterSize / beforeSize) * 100).toFixed(0);

  console.log(`\n✅ PDF comprimido exitosamente`);
  console.log(`📊 Antes: ${beforeMB} MB → Después: ${afterMB} MB (−${savedMB} MB, −${pct}%)`);
  console.log(`📁 Archivo: ${outputPath}`);

  // Opción: reemplazar el original
  if (process.argv.includes("--replace")) {
    fs.renameSync(outputPath, pdfPath);
    console.log(`🔄 Original reemplazado`);
  }
} catch (err) {
  console.error(`❌ Ghostscript falló: ${err.message}`);
  process.exit(1);
}