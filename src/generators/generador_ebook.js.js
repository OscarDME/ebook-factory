import fs from "fs";
import path from "path";
import crypto from "crypto";
import { generateText, generateImage } from "../lib/gemini.js";

const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);

const workDir = path.join(baseDir, "work");
const imagesDir = path.join(workDir, "images");
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

function safeSlug(s) {
  return (s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñü\s-]/gi, "")
    .replace(/\s+/g, "_")
    .slice(0, 60);
}

function wordCount(text) {
  return (text ?? "").trim().split(/\s+/).filter(Boolean).length;
}

function stripJsonFences(s) {
  return (s ?? "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

function cleanChapterText(s, chapterNum, chapterTitle) {
  let out = (s ?? "");

  // Quitar bloques meta típicos
  out = out.replace(/^¡?aquí tienes.*$/gim, "");
  out = out.replace(/^¡?enhorabuena.*$/gim, "");
  out = out.replace(/^¡?hola.*$/gim, "");

  // Quitar headings tipo "Capítulo X..."
  out = out.replace(/^\s*#+\s*cap[ií]tulo\s*\d+.*$/gim, "");

  // Quitar repeticiones exactas del título como heading
  if (chapterTitle) {
    const escaped = chapterTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`^\\s*#+\\s*${escaped}\\s*$`, "gim"), "");
  }

  // Quitar separadores
  out = out.replace(/^\s*---\s*$/gim, "");

  // Compactar saltos de línea
  out = out.replace(/\n{3,}/g, "\n\n").trim();

  return out;
}

/** Placeholder TOC que luego se reemplaza en buildPdf.js */
function tocPlaceholder() {
  return `\n<!--TOC-->\n`;
}

/**
 * Genera imagen con reintentos + regla anti-texto
 * (no detecta texto, pero reduce mucho el riesgo).
 */
async function generateImageNoText(prompt, tries = 2) {
  let lastErr;
  for (let t = 1; t <= tries; t++) {
    try {
      const buf = await generateImage(
        `${prompt}. IMPORTANT: absolutely no text, no letters, no words, no numbers, no typography, no captions, no labels, no watermark, no logo, no signage.`
      );
      return buf;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

// -----------------------
// 1) OUTLINE (capítulos)
// -----------------------
console.log("Generando outline...");

const outlineJsonText = await generateText(
  "gemini-2.5-flash-lite",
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
      "checklistTitle": string
    }
  ]
}

Contexto:
- Título: ${brief.title}
- Público: ${brief.audience}
- Tono: ${brief.tone}
- Capítulos: ${brief.target?.chapters ?? 10}

Reglas:
- Self-help práctico sobre procrastinación/productividad.
- Capítulos accionables y distintos entre sí.
- 4 secciones por capítulo.
- No uses diagnósticos médicos.
- En español.
`
);

let outline;
try {
  outline = JSON.parse(stripJsonFences(outlineJsonText));
} catch (e) {
  console.error("No pude parsear outline JSON. Respuesta cruda:\n", outlineJsonText);
  process.exit(1);
}

fs.writeFileSync(path.join(workDir, "outline.json"), JSON.stringify(outline, null, 2), "utf8");
console.log("Outline guardado.");

// ------------------------------------
// 2) PLAN DE IMÁGENES (SOLO 1 por capítulo)
//    - NO cover.png (NO portada con imagen)
//    - banner_c1.png ... banner_cN.png
// ------------------------------------
console.log("Generando plan de imágenes...");

const chapters = outline.chapters ?? [];
const maxImages = chapters.length; // 1 banner por capítulo (nada más)

const imageStyle =
  brief.imageStyle ??
  "minimal flat illustration, modern, subtle gradients, clean composition, light background";

// Regla extra súper agresiva para evitar texto
const noTextRule =
  "NO TEXT, no letters, no words, no numbers, no typography, no captions, no labels, no watermark, no logo, no signage";

const imagePlan = [];

// Banner por capítulo (1 sola imagen por capítulo)
for (const ch of chapters) {
  const id = `banner_c${ch.n}`;
  imagePlan.push({
    id,
    kind: "chapter_banner",
    filename: `${id}.png`,
    prompt: `${imageStyle}. ${noTextRule}. Banner horizontal para capítulo "${ch.title}". Concepto visual relacionado. Estilo consistente, fondo limpio, sin texto.`
  });
}

const finalImagePlan = imagePlan.slice(0, maxImages);

fs.writeFileSync(path.join(workDir, "image_plan.json"), JSON.stringify(finalImagePlan, null, 2), "utf8");
console.log(`Plan de imágenes listo: ${finalImagePlan.length} imágenes.`);

// ------------------------
// 3) GENERAR IMÁGENES IA
// ------------------------
console.log("Generando imágenes IA... (esto puede tardar)");

for (const img of finalImagePlan) {
  const outPath = path.join(imagesDir, img.filename);

  if (fs.existsSync(outPath)) {
    console.log("Existe, skip:", img.filename);
    continue;
  }

  try {
    const buf = await generateImageNoText(img.prompt, 2);
    fs.writeFileSync(outPath, buf);
    console.log("OK imagen:", img.filename);
  } catch (err) {
    console.warn("Falló imagen:", img.filename, "\n", err?.message ?? err);
  }
}

// ------------------------------------
// 4) GENERAR CONTENIDO (MVP)
// ------------------------------------
console.log("Generando contenido del ebook (MVP por capítulos)...");

const targetWords = brief.target?.wordCount ?? 24000;
const chaptersCount = chapters.length || (brief.target?.chapters ?? 10);
const wordsPerChapter = Math.max(1200, Math.floor(targetWords / chaptersCount));

let masterParts = [];

/**
 * Estructura:
 * - Portada (title, subtitle, author) -> salto (SIN imagen)
 * - Índice (placeholder) -> salto
 * - Capítulos (cada uno en página nueva)
 *
 * REGLA: SOLO 1 imagen por capítulo (banner). SIN diagramas.
 */

// ------------------------
// PORTADA (SIN IMAGEN)
// ------------------------
masterParts.push(`# ${outline.bookTitle ?? brief.title}\n`);
if (outline.subtitle) masterParts.push(`## ${outline.subtitle}\n`);
if (brief.author) masterParts.push(`**${brief.author}**\n`);
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// ------------------------
// ÍNDICE (se genera en buildPdf.js)
// ------------------------
masterParts.push(tocPlaceholder());
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// ------------------------
// CAPÍTULOS
// ------------------------
for (const ch of chapters) {
  console.log(`Capítulo ${ch.n}: ${ch.title}`);

  masterParts.push(`\n<div class="pagebreak"></div>\n`);

  // Título + 1 imagen (banner) y ya.
  masterParts.push(`\n# Capítulo ${ch.n}. ${ch.title}\n`);
  masterParts.push(`![](images/banner_c${ch.n}.png)\n`);

  const chapterPrompt = `
REGLAS DURAS (si las rompes, está MAL):
- NO escribas "Capítulo" ni repitas el título "${ch.title}".
- NO escribas frases tipo: "Aquí tienes...", "¡Hola!", "Enhorabuena...", "Este capítulo...".
- Empieza DIRECTO con un RESUMEN de 5-8 líneas (sin encabezado).
- Usa SOLO encabezados H2 (##) para secciones internas.
- NO uses H1 (#) en ningún lugar.
- NO incluyas separadores tipo "---" (yo los manejo).
- NO incluyas texto meta sobre IA.
- NO incluyas imágenes ni referencias a "diagramas" ni "infografías".

Objetivo de longitud: ~${wordsPerChapter} palabras (mínimo ${Math.floor(wordsPerChapter * 0.85)}).

Capítulo ${ch.n} (solo CONTENIDO, sin título):
Objetivo: ${ch.goal}

Secciones internas (usa exactamente estos H2, en este orden):
${ch.sections.map((s) => `## ${s}`).join("\n")}

Además incluye:
1) 2 ejemplos reales (trabajo/estudio/vida), integrados naturalmente.
2) 1 ejercicio con pasos numerados titulado: "${ch.exerciseTitle}" (puede ser H3).
3) 1 checklist en bullets titulada: "${ch.checklistTitle}" (puede ser H3).
4) Cierre final con la frase "Siguiente paso:" y luego 3 bullets. (sin H1)

Contexto libro:
- Título: ${brief.title}
- Autor: ${brief.author ?? "N/A"}
- Público: ${brief.audience}
- Tono: ${brief.tone}
- Objetivo total: ~${brief.target?.pages ?? 80} páginas (~${targetWords} palabras)
- Evita diagnósticos médicos y promesas absolutas.
- Español neutro.
`;

  const rawChapterText = await generateText("gemini-2.5-flash", chapterPrompt);
  const cleanedChapter = cleanChapterText(rawChapterText, ch.n, ch.title);

  masterParts.push(`\n${cleanedChapter}\n`);
  masterParts.push(`\n---\n`);
}

// ------------------------
// 5) Guardar master.md
// ------------------------
const masterMd = masterParts.join("\n");
fs.writeFileSync(path.join(workDir, "master_es.md"), masterMd, "utf8");
console.log("master_es.md guardado.");

console.log("Palabras totales (aprox):", wordCount(masterMd));
console.log("Imágenes en:", imagesDir);