/**
 * generador_bono.js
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

function cleanText(s, title) {
  let out = (s ?? "");
  out = out.replace(/^¡?aquí tienes.*$/gim, "");
  out = out.replace(/^¡?enhorabuena.*$/gim, "");
  if (title) {
    const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

console.log(`\n📋 Generando outline para: ${brief.title}`);

const outlinePath = path.join(workDir, "outline.json");
let outline;

if (fs.existsSync(outlinePath)) {
  console.log("📁 Leyendo outline existente...");
  outline = JSON.parse(fs.readFileSync(outlinePath, "utf8"));
} else {
  const outlineText = await generateText(
    "gemini-2.5-flash",
    `Devuelve SOLO JSON valido sin backticks:
{
  "chapters": [
    { "n": number, "title": string, "goal": string, "sections": [string,string,string], "exerciseTitle": string, "imagePrompt": string }
  ]
}
Titulo: ${brief.title}
Subtitulo: ${brief.subtitle}
Publico: ${brief.audience}
Tono: ${brief.tone}
8 capitulos, 3 secciones H2 cada uno.
imagePrompt en INGLES, ilustracion flat/minimal abstracta, sin personas ni texto.
Arco: problema -> herramientas -> implementacion -> sostenibilidad.
Idioma del contenido: espanol neutro.`
  );

  try {
    outline = JSON.parse(stripJsonFences(outlineText));
    fs.writeFileSync(outlinePath, JSON.stringify(outline, null, 2), "utf8");
    console.log(`✅ Outline: ${outline.chapters.length} capitulos`);
  } catch (e) {
    console.error("❌ Error parseando outline:\n", outlineText.slice(0, 500));
    process.exit(1);
  }
}

const chapters = outline.chapters ?? [];

console.log(`\n🎨 Verificando ${chapters.length} imagenes...`);

const imageStyle = brief.imageStyle ?? "minimal flat illustration, modern, subtle gradients, clean composition, light background";
const noTextRule = "NO TEXT, no letters, no words, no numbers, no typography";

for (let i = 0; i < chapters.length; i++) {
  const ch = chapters[i];
  const filename = `banner_c${ch.n}.png`;
  const outPath = path.join(imagesDir, filename);

  if (fs.existsSync(outPath)) {
    console.log(`[${i + 1}/${chapters.length}] ⏭️  Skip: ${filename}`);
    continue;
  }

  const prompt = `${imageStyle}. ${noTextRule}. ${ch.imagePrompt ?? ch.title}. Clean background.`;

  try {
    console.log(`[${i + 1}/${chapters.length}] 🖼️  Generando: ${filename}`);
    const buf = await generateImageNoText(prompt, 2);
    fs.writeFileSync(outPath, buf);
    console.log(`✅ Guardado: ${filename}`);
    await delay(3500);
  } catch (err) {
    console.warn(`⚠️  Fallo: ${filename} — ${err?.message}`);
  }
}

console.log(`\n✍️  Generando contenido...`);

const targetWords = brief.target?.wordCount ?? 30000;
const wordsPerChapter = Math.max(1800, Math.floor(targetWords / chapters.length));

let masterParts = [];

// Portada — siempre del brief, nunca de Gemini
masterParts.push(`# ${brief.title}\n`);
if (brief.subtitle) masterParts.push(`## ${brief.subtitle}\n`);
if (brief.author) masterParts.push(`**${brief.author}**\n`);
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// Espacio para TOC (buildPdf.js lo inserta automaticamente)
masterParts.push(`\n<div class="pagebreak"></div>\n`);

for (const ch of chapters) {
  console.log(`\n📖 Cap ${ch.n}/${chapters.length}: ${ch.title}`);

  if (ch.n > 1) masterParts.push(`\n<div class="pagebreak"></div>\n`);
  masterParts.push(`\n# ${ch.title}\n`);
  masterParts.push(`![](images/banner_c${ch.n}.png)\n`);

  const prompt = `
REGLAS ESTRICTAS:
- NO repitas el titulo "${ch.title}" como H1.
- NO uses frases como "En este capitulo...", "Aqui veremos...", etc.
- Empieza DIRECTO con parrafo introductorio de 6-8 lineas (sin encabezado).
- Usa SOLO H2 (##) para secciones. NUNCA H1 (#).
- Sin separadores "---". Sin referencias a imagenes ni IA.
- Desarrolla cada seccion con PROFUNDIDAD: minimo 3-4 parrafos por seccion.

LONGITUD OBLIGATORIA: ~${wordsPerChapter} palabras. MINIMO ${Math.floor(wordsPerChapter * 0.9)} palabras.

Capitulo ${ch.n}: ${ch.title}
Objetivo: ${ch.goal}

Secciones (usa exactamente estos H2):
${ch.sections.map((s) => `## ${s}`).join("\n")}

Incluye:
1) 3 ejemplos concretos de la vida real integrados en el texto.
2) 1 ejercicio con pasos numerados titulado: "${ch.exerciseTitle}" (H3).
3) Cierre "**Para llevar:**" con 3 puntos clave desarrollados.

Libro: ${brief.title}
Publico: ${brief.audience}
Tono: ${brief.tone}
Idioma: ${idioma} neutro.
`;

  const rawText = await generateText("gemini-2.5-flash", prompt);
  masterParts.push(`\n${cleanText(rawText, ch.title)}\n`);
  masterParts.push(`\n---\n`);

  await delay(1500);
}

// Guardar SIN BOM para que marked() parsee correctamente el Markdown
const masterMd = masterParts.join("\n");
const masterFile = `master_${idiomaSlug}.md`;
fs.writeFileSync(path.join(workDir, masterFile), masterMd, "utf8");

const words = masterMd.trim().split(/\s+/).filter(Boolean).length;
console.log(`\n✅ ${masterFile} guardado`);
console.log(`📊 Palabras: ${words.toLocaleString()} / objetivo: ${targetWords.toLocaleString()}`);