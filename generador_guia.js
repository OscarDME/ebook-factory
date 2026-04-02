/**
 * generador_guia.js
 * 
 * Genera el master MD para ebooks tipo GUÍA (no recetario).
 * Lee los capítulos del config JSON y genera contenido con Gemini.
 * 
 * USO:
 *   node generador_guia.js <config.json> <brief.json>
 * 
 * EJEMPLO:
 *   node generador_guia.js configs/config_guia_capa.json products/guia_capa_por_capa/brief.json
 */

import fs from "fs";
import path from "path";
import { generateText } from "./src/lib/gemini.js";

const configPath = process.argv[2];
const briefPath = process.argv[3];

if (!configPath || !briefPath) {
  console.error("❌ Uso: node generador_guia.js <config.json> <brief.json>");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));

const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");
fs.mkdirSync(workDir, { recursive: true });

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");
const masterPath = path.join(workDir, `master_${idiomaSlug}.md`);

if (fs.existsSync(masterPath)) {
  console.log(`⏭️  Ya existe: ${masterPath}`);
  process.exit(0);
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

function cleanText(s) {
  return (s ?? "")
    .replace(/```markdown/gi, "").replace(/```/g, "")
    .replace(/^¡?aquí tienes.*$/gim, "")
    .replace(/^¡?hola.*$/gim, "")
    .replace(/^\s*---\s*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const PB = '\n<div class="pagebreak"></div>\n';
const parts = [];

console.log(`\n📚 Generando guía: ${brief.title}`);
console.log(`   Capítulos: ${config.chapters.length}`);
console.log(`   Idioma: ${idioma}\n`);

// ── PORTADA ──
parts.push(`# ${brief.title}\n## ${brief.subtitle}\n`);
parts.push(PB);
parts.push(PB); // TOC slot

// ── CAPÍTULOS ──
for (let i = 0; i < config.chapters.length; i++) {
  const ch = config.chapters[i];
  console.log(`📖 Cap ${i + 1}/${config.chapters.length}: ${ch.title}`);

  parts.push(PB);
  parts.push(`\n# ${ch.title}\n`);

  const sectionsText = ch.sections.map(s => `## ${s}`).join("\n");
  const targetWords = Math.floor((brief.target?.wordCount || 15000) / config.chapters.length);

  const MAX_RETRIES = 5;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await generateText("gemini-2.5-flash-lite", `
Escribe el contenido completo para este capítulo de una guía práctica.

Libro: "${brief.title}"
Capítulo ${i + 1}: "${ch.title}"
Público: ${brief.audience || "público general"}
Tono: ${brief.tone || "práctico y motivador"}
Idioma: ${idioma}

Secciones a cubrir:
${sectionsText}

REGLAS:
- Empieza DIRECTO con el contenido (NO repitas el título del capítulo como H1)
- Usa ## para cada sección
- Escribe ~${targetWords} palabras
- Incluye tablas Markdown cuando sea útil (con separador |---|)
- Incluye listas con bullets y numeradas
- Incluye tips prácticos con > 💡 **Tip:**
- NO uses "Aquí tienes" ni saludos
- NO uses "---" como separador
- Idioma: ${idioma} nativo y natural
`);

      const cleaned = cleanText(raw);
      if (cleaned.length < 200) throw new Error("Contenido muy corto");

      parts.push(`\n${cleaned}\n`);
      break;
    } catch (err) {
      console.warn(`   ⏳ Intento ${attempt}/${MAX_RETRIES}: ${(err.message || "").slice(0, 60)}`);
      if (attempt < MAX_RETRIES) await delay(attempt * 8000);
      else {
        console.error(`   ❌ Capítulo ${i + 1} falló`);
        parts.push(`\n<!-- CAPÍTULO FALTANTE: ${ch.title} -->\n`);
      }
    }
  }

  // Guardar progreso
  fs.writeFileSync(masterPath, parts.join("\n"), "utf8");
  console.log(`   💾 Progreso guardado`);
  await delay(2000);
}

// ── GUARDAR FINAL ──
fs.writeFileSync(masterPath, parts.join("\n"), "utf8");

const words = parts.join("\n").split(/\s+/).filter(Boolean).length;
console.log(`\n✅ ${masterPath}`);
console.log(`📊 ${words.toLocaleString()} palabras, ${config.chapters.length} capítulos`);
console.log(`\n👉 Siguiente: node buildPdf.js ${briefPath}`);