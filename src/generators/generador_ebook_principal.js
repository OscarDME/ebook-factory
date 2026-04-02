/**
 * generador_ebook_principal.js
 * 
 * Genera el ebook principal "Guía del Procrastinador para Ser Productivo"
 * - 18 capítulos
 * - 1 imagen IA por capítulo (banner)
 * - ~90,000 palabras
 * - master_español.md listo para buildPdf.js
 * 
 * Uso: node src/generators/generador_ebook_principal.js products/principal_procrastinacion/brief.json
 */

import fs from "fs";
import path from "path";
import { generateText, generateImage } from "../lib/gemini.js";

const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);

const workDir = path.join(baseDir, "work");
const imagesDir = path.join(workDir, "images");
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

function stripJsonFences(s) {
  return (s ?? "").replace(/```json/gi, "").replace(/```/g, "").trim();
}

function wordCount(text) {
  return (text ?? "").trim().split(/\s+/).filter(Boolean).length;
}

function cleanChapterText(s, chapterTitle) {
  let out = (s ?? "");
  out = out.replace(/^¡?aquí tienes.*$/gim, "");
  out = out.replace(/^¡?enhorabuena.*$/gim, "");
  out = out.replace(/^¡?hola.*$/gim, "");
  out = out.replace(/^\s*#+\s*cap[ií]tulo\s*\d+.*$/gim, "");
  if (chapterTitle) {
    const escaped = chapterTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`^\\s*#+\\s*${escaped}\\s*$`, "gim"), "");
  }
  out = out.replace(/^\s*---\s*$/gim, "");
  out = out.replace(/\n{3,}/g, "\n\n").trim();
  return out;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateImageNoText(prompt, tries = 2) {
  let lastErr;
  for (let t = 1; t <= tries; t++) {
    try {
      return await generateImage(
        `${prompt}. IMPORTANT: absolutely no text, no letters, no words, no numbers, no typography, no captions, no labels, no watermark, no logo.`
      );
    } catch (e) {
      lastErr = e;
      await delay(3000);
    }
  }
  throw lastErr;
}

// ============================================================
// FASE 1: OUTLINE DETALLADO (18 CAPÍTULOS)
// ============================================================
console.log("📋 Generando outline de 18 capítulos...");

const outlinePath = path.join(workDir, "outline.json");
let outline;

if (fs.existsSync(outlinePath)) {
  console.log("📁 Leyendo outline existente...");
  outline = JSON.parse(fs.readFileSync(outlinePath, "utf8"));
} else {
  const outlineJsonText = await generateText(
    "gemini-2.5-flash",
    `
Devuélveme SOLO JSON válido (sin backticks) con esta estructura exacta:

{
  "bookTitle": string,
  "subtitle": string,
  "chapters": [
    {
      "n": number,
      "title": string,
      "goal": string,
      "sections": [string, string, string, string],
      "exerciseTitle": string,
      "checklistTitle": string,
      "imagePrompt": string
    }
  ]
}

Contexto:
- Título: ${brief.title}
- Subtítulo: ${brief.subtitle}
- Público: ${brief.audience}
- Tono: ${brief.tone}
- Capítulos: 18
- Palabras objetivo: 90,000

ESTRUCTURA DE LOS 18 CAPÍTULOS (sigue este arco narrativo):
- Caps 1-3: Fundamentos (por qué procrastinamos, neurociencia, tipos de procrastinación)
- Caps 4-6: El Sistema de Acción Inmediata (arrancar, anti-resistencia, micro-acciones)
- Caps 7-9: Gestión Mental (emociones, perfeccionismo, autocrítica)
- Caps 10-12: Entorno y Hábitos (espacio de trabajo, rutinas, identidad)
- Caps 13-15: Estrategias Avanzadas (Deep Work, priorización, energía)
- Caps 16-18: Sostenibilidad (días malos, recaídas, vida a largo plazo)

Reglas:
- Cada capítulo: 4 secciones H2, 1 ejercicio práctico, 1 checklist.
- imagePrompt: descripción en inglés para generar una ilustración flat/minimal abstracta relacionada con el tema del capítulo. Sin personas, sin texto.
- Todo en español neutro.
`
  );

  try {
    outline = JSON.parse(stripJsonFences(outlineJsonText));
    fs.writeFileSync(outlinePath, JSON.stringify(outline, null, 2), "utf8");
    console.log(`✅ Outline guardado: ${outline.chapters.length} capítulos`);
  } catch (e) {
    console.error("❌ Error parseando outline:\n", outlineJsonText.slice(0, 500));
    process.exit(1);
  }
}

const chapters = outline.chapters ?? [];

// ============================================================
// FASE 2: GENERAR IMÁGENES (1 BANNER POR CAPÍTULO)
// ============================================================
console.log(`\n🎨 Generando ${chapters.length} imágenes banner...`);

const imageStyle = brief.imageStyle ?? "minimal flat illustration, modern, subtle gradients, clean composition, light background";
const noTextRule = "NO TEXT, no letters, no words, no numbers, no typography, no captions, no labels, no watermark, no logo";

for (let i = 0; i < chapters.length; i++) {
  const ch = chapters[i];
  const filename = `banner_c${ch.n}.png`;
  const outPath = path.join(imagesDir, filename);

  if (fs.existsSync(outPath)) {
    console.log(`[${i + 1}/${chapters.length}] ⏭️  Skip (existe): ${filename}`);
    continue;
  }

  const prompt = `${imageStyle}. ${noTextRule}. ${ch.imagePrompt ?? `Abstract illustration for chapter about: ${ch.title}`}. Clean background, no text.`;

  try {
    console.log(`[${i + 1}/${chapters.length}] 🖼️  Generando: ${filename}`);
    const buf = await generateImageNoText(prompt, 2);
    fs.writeFileSync(outPath, buf);
    console.log(`✅ Guardado: ${filename}`);
    await delay(3500);
  } catch (err) {
    console.warn(`⚠️  Falló imagen ${filename}: ${err?.message ?? err}`);
  }
}

// ============================================================
// FASE 3: GENERAR CONTENIDO DE CADA CAPÍTULO
// ============================================================
console.log(`\n✍️  Generando contenido de ${chapters.length} capítulos...`);

const targetWords = brief.target?.wordCount ?? 90000;
const wordsPerChapter = Math.max(2000, Math.floor(targetWords / chapters.length));

let masterParts = [];

// PORTADA
masterParts.push(`# ${outline.bookTitle ?? brief.title}\n`);
if (outline.subtitle || brief.subtitle) {
  masterParts.push(`## ${outline.subtitle ?? brief.subtitle}\n`);
}
if (brief.author) masterParts.push(`**${brief.author}**\n`);
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// ÍNDICE (se genera automáticamente en buildPdf.js)
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// INTRODUCCIÓN
console.log("Generando introducción...");
const introPrompt = `
Escribe una INTRODUCCIÓN poderosa y emotiva para el libro "${brief.title}" de ${brief.author ?? "el autor"}.

REGLAS ESTRICTAS:
- Empieza directo con un H1: # Introducción
- NO uses frases como "Aquí tienes" ni saludos.
- Longitud: 800-1000 palabras.
- Conecta con el lector que procrastina: valídalo, no lo juzgues.
- Termina con una promesa clara de lo que obtendrá al leer el libro.
- Tono: ${brief.tone}
- Idioma: ${idioma}
`;
const introText = await generateText("gemini-2.5-flash", introPrompt);
masterParts.push(`\n${cleanChapterText(introText, "Introducción")}\n`);
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// CAPÍTULOS
for (const ch of chapters) {
  console.log(`\n📖 Capítulo ${ch.n}/${chapters.length}: ${ch.title}`);

  masterParts.push(`\n<div class="pagebreak"></div>\n`);
  masterParts.push(`\n# Capítulo ${ch.n}. ${ch.title}\n`);
  masterParts.push(`![](images/banner_c${ch.n}.png)\n`);

  const chapterPrompt = `
REGLAS DURAS — Si las rompes, está MAL:
- NO escribas "Capítulo" ni repitas el título "${ch.title}".
- NO escribas frases tipo: "Aquí tienes...", "¡Hola!", "Enhorabuena...", "Este capítulo...".
- Empieza DIRECTO con un párrafo introductorio de 6-10 líneas (sin encabezado H2).
- Usa SOLO H2 (##) para las 4 secciones internas. NUNCA uses H1 (#).
- NO incluyas separadores "---".
- NO incluyas referencias a imágenes, diagramas ni infografías.
- NO incluyas texto sobre IA ni sobre este being un texto generado.

OBJETIVO DE LONGITUD: ~${wordsPerChapter} palabras (mínimo ${Math.floor(wordsPerChapter * 0.9)}).

---

CAPÍTULO ${ch.n}: ${ch.title}
Objetivo del capítulo: ${ch.goal}

Las 4 secciones (usa EXACTAMENTE estos H2 en este orden):
${ch.sections.map((s) => `## ${s}`).join("\n")}

ADEMÁS incluye:
1) 2 ejemplos reales e identificables (trabajo, estudio, vida cotidiana), integrados naturalmente dentro del texto.
2) 1 ejercicio práctico con pasos numerados. Titulado: "${ch.exerciseTitle}" (usa H3 para este título).
3) 1 checklist en viñetas. Titulada: "${ch.checklistTitle}" (usa H3 para este título).
4) Un cierre con "**Próximo paso:**" seguido de 3 bullets accionables.

CONTEXTO:
- Libro: ${brief.title}
- Autor: ${brief.author ?? "N/A"}
- Público: ${brief.audience}
- Tono: ${brief.tone}
- Este es el capítulo ${ch.n} de 18, sigue el arco narrativo del libro.
- Idioma: ${idioma} neutro. Evita diagnósticos médicos y promesas absolutas.
`;

  const rawText = await generateText("gemini-2.5-flash", chapterPrompt);
  const cleanedText = cleanChapterText(rawText, ch.title);

  masterParts.push(`\n${cleanedText}\n`);
  masterParts.push(`\n---\n`);

  // Pequeña pausa para no saturar la API
  await delay(1500);
}

// CONCLUSIÓN
console.log("\nGenerando conclusión...");
const conclusionPrompt = `
Escribe la CONCLUSIÓN del libro "${brief.title}".

REGLAS:
- Empieza con H1: # Conclusión: El Comienzo de Tu Nueva Historia
- NO uses frases genéricas de cierre.
- Recuerda los temas más importantes del libro (neurociencia, micro-acciones, identidad, hábitos, días difíciles).
- Termina con un llamado a la acción poderoso: que el lector empiece HOY.
- Longitud: 600-800 palabras.
- Tono: ${brief.tone}
- Idioma: ${idioma}
`;
const conclusionText = await generateText("gemini-2.5-flash", conclusionPrompt);
masterParts.push(`\n<div class="pagebreak"></div>\n`);
masterParts.push(`\n${cleanChapterText(conclusionText, "Conclusión")}\n`);

// ============================================================
// FASE 4: GUARDAR MASTER.MD
// ============================================================
const masterMd = masterParts.join("\n");
const masterFile = `master_${idiomaSlug}.md`;
fs.writeFileSync(path.join(workDir, masterFile), masterMd, "utf8");

const totalWords = wordCount(masterMd);
console.log(`\n✅ ${masterFile} guardado`);
console.log(`📊 Palabras totales: ${totalWords.toLocaleString()} / objetivo: ${targetWords.toLocaleString()}`);
console.log(`🖼️  Imágenes en: ${imagesDir}`);