/**
 * traductor_bakery.js
 * 
 * Traduce un master_español.md (o master_espaol.md) a otro idioma.
 * - Usa gemini-2.5-flash-lite (el más barato)
 * - Reintentos automáticos vía gemini.js
 * - Guardado incremental (si se corta, no pierdes todo)
 * - Portada con título/subtítulo/autor del brief (ya traducidos)
 * - Detecta automáticamente el master en español
 * 
 * Uso: node traductor_bakery.js products/principal_bakery/brief_pl.json
 *       (el brief debe tener language: "Polish", title en polaco, author local)
 */

import fs from "fs";
import path from "path";
import { generateText } from "./src/lib/gemini.js";

const TEXT_MODEL = "gemini-2.5-flash-lite";

const briefPath = process.argv[2];
if (!briefPath) { console.error("❌ Proporciona la ruta al brief.json"); process.exit(1); }

const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

function stripMarkdownFences(s) {
  return (s ?? "").replace(/```markdown/gi, "").replace(/```/g, "").trim();
}

// Detectar master en español (puede ser master_español.md o master_espaol.md)
let masterEsPath = path.join(workDir, "master_español.md");
if (!fs.existsSync(masterEsPath)) {
  masterEsPath = path.join(workDir, "master_espaol.md");
}
if (!fs.existsSync(masterEsPath)) {
  // Buscar cualquier master_es*.md
  const files = fs.readdirSync(workDir).filter(f => f.startsWith("master_es") && f.endsWith(".md"));
  if (files.length > 0) {
    masterEsPath = path.join(workDir, files[0]);
  } else {
    console.error("❌ No se encontró master en español. Genera primero el producto en español.");
    process.exit(1);
  }
}

const outputPath = path.join(workDir, `master_${idiomaSlug}.md`);

// Si ya existe la traducción, saltar
if (fs.existsSync(outputPath)) {
  console.log(`⏭️  Skip (ya existe): master_${idiomaSlug}.md`);
  process.exit(0);
}

console.log(`🌍 Traduciendo al ${idioma.toUpperCase()}...`);
console.log(`   Fuente: ${masterEsPath}`);
console.log(`   Destino: master_${idiomaSlug}.md`);
console.log(`   Autor: ${brief.author}`);
console.log(`   Modelo: ${TEXT_MODEL}`);

const masterEsContent = fs.readFileSync(masterEsPath, "utf8");
const chunks = masterEsContent.split('<div class="pagebreak"></div>');

console.log(`📄 ${chunks.length} bloques a traducir\n`);

let masterPartsTr = [];

// ── PORTADA (del brief, ya traducida) ──
masterPartsTr.push(`# ${brief.title}\n## ${brief.subtitle}\n**${brief.author}**\n\n<div class="pagebreak"></div>\n`);

// Helper: guardar progreso
function saveProgress() {
  fs.writeFileSync(outputPath, masterPartsTr.join("\n"), "utf8");
}

// ── TRADUCIR EN PARALELO (5 bloques a la vez) ──
const CONCURRENCY = 5;
let translated = 0;
let failed = 0;

// Preparar todos los bloques con su índice original
const jobs = [];
for (let i = 1; i < chunks.length; i++) {
  const chunk = chunks[i].trim();
  jobs.push({ index: i, chunk });
}

// Pre-llenar el array de resultados para mantener el orden
const results = new Array(chunks.length).fill(null);

// Los bloques vacíos/cortos se resuelven inmediatamente
for (const job of jobs) {
  if (!job.chunk || job.chunk.length < 10) {
    results[job.index] = job.chunk + '\n\n<div class="pagebreak"></div>\n';
  }
}

// Filtrar solo los que necesitan traducción
const toTranslate = jobs.filter(j => j.chunk && j.chunk.length >= 10);
console.log(`📄 ${toTranslate.length} bloques a traducir (${CONCURRENCY} en paralelo)\n`);

async function translateBlock(job) {
  try {
    const translatedChunk = await generateText(TEXT_MODEL, `
Traduce el siguiente Markdown del Español al ${idioma.toUpperCase()}.

REGLAS:
1. Traduce FIELMENTE. NO resumas, NO omitas nada.
2. Mantén INTACTO todo el Markdown: #, ##, ###, **, *, >, |---|, listas numeradas.
3. Mantén EXACTAS las rutas de imágenes: ![](images/xxx.jpg) NO se tocan.
4. Mantén EXACTOS los <div class="pagebreak"></div> si aparecen.
5. Tablas: traduce solo las palabras, mantén |---| y estructura.
6. Devuelve SOLO el Markdown traducido. Sin explicaciones, sin backticks.

CONTENIDO:
${job.chunk}
`);
    const cleaned = stripMarkdownFences(translatedChunk);
    results[job.index] = cleaned + '\n\n<div class="pagebreak"></div>\n';
    translated++;
    return true;
  } catch (err) {
    console.error(`❌ Bloque ${job.index} falló: ${err.message}`);
    results[job.index] = job.chunk + '\n\n<!-- TRADUCCIÓN FALTANTE bloque ' + job.index + ' -->\n<div class="pagebreak"></div>\n';
    failed++;
    return false;
  }
}

// Procesar en batches de CONCURRENCY
for (let batchStart = 0; batchStart < toTranslate.length; batchStart += CONCURRENCY) {
  const batch = toTranslate.slice(batchStart, batchStart + CONCURRENCY);
  const batchEnd = Math.min(batchStart + CONCURRENCY, toTranslate.length);

  console.log(`⚡ [${batchStart + 1}-${batchEnd}/${toTranslate.length}] Traduciendo ${batch.length} bloques en paralelo...`);

  await Promise.all(batch.map(job => translateBlock(job)));

  // Guardar progreso después de cada batch
  masterPartsTr = [masterPartsTr[0]]; // mantener portada
  for (let i = 1; i < chunks.length; i++) {
    if (results[i] !== null) {
      masterPartsTr.push(results[i]);
    }
  }
  saveProgress();
}

// ── ENSAMBLAR Y GUARDAR FINAL ──
masterPartsTr = [masterPartsTr[0]]; // portada
for (let i = 1; i < chunks.length; i++) {
  if (results[i] !== null) {
    masterPartsTr.push(results[i]);
  }
}
saveProgress();

console.log(`\n✅ master_${idiomaSlug}.md guardado`);
console.log(`📊 Bloques traducidos: ${translated} | Fallidos: ${failed}`);
if (failed > 0) {
  console.warn(`⚠️  ${failed} bloques quedaron sin traducir (marcados con <!-- TRADUCCIÓN FALTANTE -->)`);
}