/**
 * generador_recetario.js
 * 
 * Genera recetarios completos (principal o bonos) para "My Healthy Bakery".
 * 
 * FLUJO:
 *   1. Genera outline con capítulos/categorías y recetas (con imagePrompt por receta)
 *   2. Genera 1 imagen banner por capítulo + 1 imagen por receta (food photography)
 *   3. Genera contenido: intro + recetas con foto + tabla de ingredientes + instrucciones
 *   4. Guarda master_{idioma}.md listo para buildPdf.js
 * 
 * IMÁGENES:
 *   - banner_c{N}.jpg         → 1 por capítulo (header visual)
 *   - recipe_c{N}_r{I}.jpg   → 1 por receta (foto del plato terminado)
 *   - Todas con caché: si existe, se salta (retomable si se corta)
 *   - Se generan 1 vez en español y se reusan en todos los idiomas
 * 
 * Uso: node generador_recetario.js products/principal_bakery/brief_es.json
 *       node generador_recetario.js products/bono_pizzas_focaccias/brief_es.json
 */

import fs from "fs";
import path from "path";
import sharp from "sharp";
import { generateText, generateImage } from "../lib/gemini.js";

// Modelo de texto (el más barato)
const TEXT_MODEL = "gemini-2.5-flash-lite";

const briefPath = process.argv[2];
if (!briefPath) {
  console.error("❌ Proporciona la ruta al brief.json");
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);

const workDir = path.join(baseDir, "work");
const imagesDir = path.join(workDir, "images");
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");
const esPrincipal = brief.tipo === "recetario";
const esGuia = brief.tipo === "guia";
const esPlanner = brief.tipo === "planner";

function stripJsonFences(s) {
  return (s ?? "").replace(/```json/gi, "").replace(/```/g, "").trim();
}

function cleanText(s, title) {
  let out = (s ?? "");
  out = out.replace(/^¡?aquí tienes.*$/gim, "");
  out = out.replace(/^¡?enhorabuena.*$/gim, "");
  out = out.replace(/^¡?hola.*$/gim, "");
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

/**
 * Comprime un buffer de imagen PNG a JPEG optimizado.
 * - Banners: 1200px de ancho (full width en el PDF)
 * - Recetas: 800px de ancho (más que suficiente para A4)
 * - Calidad JPEG: 78 (buen balance tamaño/calidad)
 * Resultado: ~60-120KB por imagen vs ~500KB-1MB del PNG original
 */
async function compressImage(buffer, type = "recipe") {
  const width = type === "banner" ? 1200 : 800;
  try {
    return await sharp(buffer)
      .resize(width, null, { withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
  } catch (e) {
    console.warn(`⚠️  Compresión falló, usando original: ${e.message}`);
    return buffer;
  }
}

// ============================================================
// FASE 1: OUTLINE
// ============================================================
const outlinePath = path.join(workDir, "outline.json");
let outline;

if (fs.existsSync(outlinePath)) {
  console.log("📁 Leyendo outline existente...");
  outline = JSON.parse(fs.readFileSync(outlinePath, "utf8"));
} else {
  console.log(`📋 Generando outline para: ${brief.title}`);

  let outlinePrompt;

  if (esPrincipal) {
    outlinePrompt = `
Devuelve SOLO JSON válido sin backticks:
{
  "bookTitle": string,
  "subtitle": string,
  "chapters": [
    {
      "n": number,
      "title": string,
      "description": string,
      "recipes": [
        { "name": string, "difficulty": "Fácil|Media|Avanzada", "time": string, "servings": number, "imagePrompt": string }
      ],
      "imagePrompt": string
    }
  ]
}

Contexto:
- Título: ${brief.title}
- Subtítulo: ${brief.subtitle}
- Público: ${brief.audience}
- Tono: ${brief.tone}
- Objetivo: 20 capítulos con 25 recetas CADA UNO = 500 recetas totales

CATEGORÍAS DE CAPÍTULOS (exactamente 20):
1. Pan de molde / Sandwich Bread (25 variaciones)
2. Pan rústico y artesano (25 variaciones)
3. Baguettes y palitos de pan (25 variaciones)
4. Pan de hamburguesa y hot dog (25 variaciones)
5. Focaccias y pan plano (25 variaciones)
6. Pizza: masas y recetas completas (25 variaciones)
7. Empanadas saladas del mundo (25 variaciones)
8. Empanadas dulces y de postre (25 variaciones)
9. Tartas saladas y quiches (25 variaciones)
10. Bizcochos y loaf cakes (25 variaciones)
11. Muffins y magdalenas (25 variaciones)
12. Galletas y cookies (25 variaciones)
13. Donas y berlinas (25 variaciones)
14. Croissants y hojaldre (25 variaciones)
15. Pasta fresca: fideos y cintas (25 variaciones)
16. Pasta rellena: raviolis y tortellini (25 variaciones)
17. Ñoquis y pasta especial (25 variaciones)
18. Pan dulce navideño (panettone, stollen, etc.) (25 variaciones)
19. Bases, masas madre y mezclas (25 variaciones)
20. Panes del mundo: naan, tortillas, pita, etc. (25 variaciones)

REGLAS:
- Cada receta debe tener nombre ÚNICO y creativo.
- "time" = tiempo total aproximado (ej. "45 min", "1h 30min").
- "servings" = porciones (4-12 típicamente).
- "imagePrompt" POR RECETA: en INGLÉS, para generar food photography del PLATO TERMINADO. Describe el aspecto visual concreto (ej. "Golden crusty sourdough loaf, sliced, on wooden board, flour dust, warm lighting"). Debe ser ÚNICO y específico.
- "imagePrompt" POR CAPÍTULO: prompt general del tipo de comida.
- Idioma del contenido: ${idioma} neutro.
- Todas las recetas 100% SIN GLUTEN.
`;
  } else if (esGuia) {
    outlinePrompt = `
Devuelve SOLO JSON válido sin backticks:
{
  "bookTitle": string,
  "subtitle": string,
  "chapters": [
    {
      "n": number,
      "title": string,
      "goal": string,
      "sections": [string, string, string],
      "imagePrompt": string
    }
  ]
}
Título: ${brief.title}
Subtítulo: ${brief.subtitle}
Público: ${brief.audience}
Tono: ${brief.tone}
${brief.target.chapters} capítulos, 3 secciones H2 cada uno.
imagePrompt en INGLÉS.
Idioma del contenido: ${idioma} neutro.
Tema: sustitución de ingredientes sin gluten — harinas, espesantes, levaduras, grasas, lácteos, huevos, etc.
`;
  } else if (esPlanner) {
    outlinePrompt = `
Devuelve SOLO JSON válido sin backticks:
{
  "bookTitle": string,
  "subtitle": string,
  "chapters": [
    {
      "n": number,
      "title": string,
      "goal": string,
      "sections": [string, string, string],
      "imagePrompt": string
    }
  ]
}
Título: ${brief.title}
Subtítulo: ${brief.subtitle}
4 capítulos: 1) Cómo planificar comidas sin gluten, 2) Plantillas semanales (4 semanas), 3) Listas de compras, 4) Meal prep y batch cooking.
imagePrompt en INGLÉS.
Idioma: ${idioma} neutro.
`;
  } else {
    // BONO RECETARIO (menor escala)
    const numRecetas = brief.target?.recipes ?? 25;
    outlinePrompt = `
Devuelve SOLO JSON válido sin backticks:
{
  "bookTitle": string,
  "subtitle": string,
  "chapters": [
    {
      "n": number,
      "title": string,
      "description": string,
      "recipes": [
        { "name": string, "difficulty": "Fácil|Media|Avanzada", "time": string, "servings": number, "imagePrompt": string }
      ],
      "imagePrompt": string
    }
  ]
}
Título: ${brief.title}
Subtítulo: ${brief.subtitle}
Público: ${brief.audience}
Tono: ${brief.tone}
Genera entre 4-6 capítulos/categorías con recetas distribuidas para un total de ${numRecetas} recetas.
Todas las recetas 100% SIN GLUTEN.
"imagePrompt" POR RECETA: en INGLÉS, food photography del PLATO TERMINADO. Único y específico.
"imagePrompt" POR CAPÍTULO: prompt general del tipo de comida.
Idioma del contenido: ${idioma} neutro.
`;
  }

  const outlineRaw = await generateText(TEXT_MODEL, outlinePrompt);
  try {
    outline = JSON.parse(stripJsonFences(outlineRaw));
    fs.writeFileSync(outlinePath, JSON.stringify(outline, null, 2), "utf8");
    console.log(`✅ Outline: ${outline.chapters.length} capítulos`);
  } catch (e) {
    console.error("❌ Error parseando outline:\n", outlineRaw.slice(0, 500));
    process.exit(1);
  }
}

const chapters = outline.chapters ?? [];

// ============================================================
// FASE 2: IMÁGENES (banners + 1 por receta)
// ============================================================
const imageStyle = brief.imageStyle ?? "professional food photography, warm bakery lighting, rustic wooden table, shallow depth of field, no text";
const noTextRule = "NO TEXT, no letters, no words, no numbers, no typography";

// Contar total de imágenes
let totalRecipeImages = 0;
for (const ch of chapters) {
  if (ch.recipes) totalRecipeImages += ch.recipes.length;
}
const totalImages = chapters.length + totalRecipeImages;

console.log(`\n🎨 Imágenes a generar: ${chapters.length} banners + ${totalRecipeImages} recetas = ${totalImages} total`);
console.log(`   (con caché — las existentes se saltan automáticamente)\n`);

let imgGenerated = 0;
let imgSkipped = 0;

// 2a. Banners de capítulo
for (let i = 0; i < chapters.length; i++) {
  const ch = chapters[i];
  const filename = `banner_c${ch.n}.jpg`;
  const outPath = path.join(imagesDir, filename);

  if (fs.existsSync(outPath)) {
    imgSkipped++;
    continue;
  }

  const prompt = `${imageStyle}. ${noTextRule}. ${ch.imagePrompt ?? `Food photography of ${ch.title}`}. Clean composition, top-down or 45-degree angle.`;

  try {
    console.log(`🖼️  [Banner ${ch.n}/${chapters.length}] Generando: ${filename}`);
    const buf = await generateImageNoText(prompt, 2);
    const compressed = await compressImage(buf, "banner");
    fs.writeFileSync(outPath, compressed);
    imgGenerated++;
    await delay(3500);
  } catch (err) {
    console.warn(`⚠️  Falló: ${filename} — ${err?.message}`);
  }
}

// 2b. Imágenes de recetas (1 por receta)
for (const ch of chapters) {
  if (!ch.recipes) continue;

  for (let rIdx = 0; rIdx < ch.recipes.length; rIdx++) {
    const recipe = ch.recipes[rIdx];
    const filename = `recipe_c${ch.n}_r${rIdx + 1}.jpg`;
    const outPath = path.join(imagesDir, filename);

    if (fs.existsSync(outPath)) {
      imgSkipped++;
      continue;
    }

    // Usar el imagePrompt específico de la receta, o fallback genérico
    const recipeImagePrompt = recipe.imagePrompt
      ?? `Beautiful ${recipe.name}, freshly made, gluten-free, on rustic plate, professional food photography`;

    const prompt = `${imageStyle}. ${noTextRule}. ${recipeImagePrompt}. Finished dish, plated, appetizing, warm tones.`;

    try {
      console.log(`📸 [Cap${ch.n} R${rIdx + 1}/${ch.recipes.length}] ${recipe.name}`);
      const buf = await generateImageNoText(prompt, 2);
      const compressed = await compressImage(buf, "recipe");
      fs.writeFileSync(outPath, compressed);
      imgGenerated++;
      await delay(3500);
    } catch (err) {
      console.warn(`⚠️  Falló: ${filename} — ${err?.message}`);
    }
  }
}

console.log(`\n📊 Imágenes: ${imgGenerated} nuevas, ${imgSkipped} en caché`);

// ============================================================
// FASE 3: GENERAR CONTENIDO
// ============================================================
console.log(`\n✍️  Generando contenido de ${chapters.length} capítulos...`);

let masterParts = [];
const PB = '\n<div class="pagebreak"></div>\n';

// ── PORTADA ──
masterParts.push(`# ${brief.title}\n`);
if (brief.subtitle) masterParts.push(`## ${brief.subtitle}\n`);
if (brief.author) masterParts.push(`**${brief.author}**\n`);
masterParts.push(PB);

// ── Espacio para TOC ──
masterParts.push(PB);

// ── INTRODUCCIÓN (solo principal) ──
if (esPrincipal) {
  console.log("Generando introducción...");
  const introPrompt = `
Escribe una INTRODUCCIÓN emotiva para el libro de recetas "${brief.title}" de ${brief.author}.

REGLAS:
- Empieza con # Introducción
- NO uses "Aquí tienes" ni saludos.
- 600-800 palabras.
- Historia personal: una chef y madre cuya hija fue diagnosticada con celiaquía.
- Cómo convirtió el miedo en acción, creando recetas sin gluten que son deliciosas.
- Promesa al lector: con este libro, nunca más sentirá que se pierde de algo.
- Tono: ${brief.tone}
- Idioma: ${idioma}
`;
  const introText = await generateText(TEXT_MODEL, introPrompt);
  masterParts.push(`\n${cleanText(introText, "Introducción")}\n`);
  masterParts.push(PB);
}

// ── CAPÍTULOS ──
for (const ch of chapters) {
  console.log(`\n📖 Cap ${ch.n}/${chapters.length}: ${ch.title}`);

  masterParts.push(PB);
  masterParts.push(`\n# ${ch.title}\n`);
  masterParts.push(`![](images/banner_c${ch.n}.jpg)\n`);

  if (ch.recipes && ch.recipes.length > 0) {
    // ── MODO RECETARIO ──
    const recipesPerBatch = 5;
    const batches = [];
    for (let i = 0; i < ch.recipes.length; i += recipesPerBatch) {
      batches.push({
        recipes: ch.recipes.slice(i, i + recipesPerBatch),
        startIndex: i
      });
    }

    // Intro del capítulo
    const introCapPrompt = `
Escribe una introducción breve (150-200 palabras) para el capítulo "${ch.title}" de un recetario sin gluten.
Descripción: ${ch.description ?? ch.title}
NO uses "Aquí tienes", NO pongas H1 ni el título del capítulo.
Empieza directo con un párrafo atractivo.
Tono: ${brief.tone}. Idioma: ${idioma}.
`;
    const introCapText = await generateText(TEXT_MODEL, introCapPrompt);
    masterParts.push(`\n${cleanText(introCapText, ch.title)}\n`);

    // Generar recetas en lotes de 5
    for (let bIdx = 0; bIdx < batches.length; bIdx++) {
      const { recipes: batch, startIndex } = batches[bIdx];
      const recipeNames = batch.map(r => `- "${r.name}" (${r.difficulty}, ${r.time}, ${r.servings} porciones)`).join("\n");

      console.log(`  📝 Lote ${bIdx + 1}/${batches.length} (${batch.length} recetas)...`);

      const recipePrompt = `
Eres una chef experta en panadería sin gluten. Genera las siguientes ${batch.length} recetas COMPLETAS en formato Markdown.

RECETAS A GENERAR:
${recipeNames}

FORMATO OBLIGATORIO PARA CADA RECETA:

### [Nombre de la receta]
⏱ [Tiempo] | 👥 [Porciones] | 📊 [Dificultad]

**${idioma === "Español" ? "Ingredientes" : "Ingredients"}:**

| ${idioma === "Español" ? "Ingrediente" : "Ingredient"} | ${idioma === "Español" ? "Cantidad" : "Amount"} |
|---|---|
| [ingrediente 1] | [cantidad con unidad] |
| [ingrediente 2] | [cantidad con unidad] |
[8-15 ingredientes por receta]

**${idioma === "Español" ? "Instrucciones" : "Instructions"}:**
1. [Paso detallado 1]
2. [Paso detallado 2]
3. [Paso detallado 3]
[6-10 pasos por receta]

> 💡 **Tip:** [consejo práctico de 1-2 líneas]

---

REGLAS ESTRICTAS:
1. TODAS las recetas 100% SIN GLUTEN. Usa harinas: arroz, tapioca, almendras, maíz, psyllium husk, sorgo, trigo sarraceno, etc.
2. Las tablas DEBEN tener el separador |---|---|
3. Cantidades PRECISAS (gramos, ml, cucharadas)
4. NO repitas el título del capítulo.
5. NO uses "Aquí tienes" ni introducciones.
6. Empieza DIRECTO con la primera receta (### Nombre).
7. Idioma: ${idioma} NATIVO. TODO en ${idioma}.
8. Separa cada receta con ---
`;

      const rawRecipes = await generateText(TEXT_MODEL, recipePrompt);
      let cleaned = rawRecipes
        .replace(/```markdown/gi, "")
        .replace(/```/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      // ── INYECTAR IMÁGENES ──
      // Cada ### marca una nueva receta. Insertamos la foto justo debajo del H3.
      const recipeBlocks = cleaned.split(/(?=^###\s)/m).filter(b => b.trim());

      let assembledContent = "";
      for (let rLocalIdx = 0; rLocalIdx < recipeBlocks.length; rLocalIdx++) {
        const block = recipeBlocks[rLocalIdx];
        const globalIdx = startIndex + rLocalIdx + 1; // 1-based
        const imgFilename = `recipe_c${ch.n}_r${globalIdx}.jpg`;

        // Separar H3 (primera línea) del resto
        const firstNewline = block.indexOf("\n");
        const h3Line = firstNewline > -1 ? block.slice(0, firstNewline) : block;
        const restOfBlock = firstNewline > -1 ? block.slice(firstNewline + 1) : "";

        assembledContent += `\n${h3Line}\n\n![](images/${imgFilename})\n\n${restOfBlock}\n`;
      }

      masterParts.push(assembledContent);
      await delay(2000);
    }

  } else if (ch.sections) {
    // ── MODO GUÍA/PLANNER ──
    const targetWords = Math.floor((brief.target?.wordCount ?? 12000) / chapters.length);

    const sectionPrompt = `
REGLAS:
- NO repitas el título "${ch.title}" como H1.
- NO uses "Aquí tienes" ni saludos.
- Empieza directo con párrafo introductorio (sin encabezado).
- Usa SOLO H2 (##) para secciones. NUNCA H1.
- Sin separadores "---".

LONGITUD: ~${targetWords} palabras.

Capítulo ${ch.n}: ${ch.title}
Objetivo: ${ch.goal}

Secciones (usa exactamente estos H2):
${ch.sections.map(s => `## ${s}`).join("\n")}

Incluye tablas Markdown prácticas (separador |---| OBLIGATORIO).
Incluye listas de tips y consejos prácticos.

Libro: ${brief.title}
Público: ${brief.audience}
Tono: ${brief.tone}
Idioma: ${idioma} neutro.
Tema: cocina y panadería sin gluten.
`;

    const rawSection = await generateText(TEXT_MODEL, sectionPrompt);
    masterParts.push(`\n${cleanText(rawSection, ch.title)}\n`);
    await delay(1500);
  }

  masterParts.push(`\n---\n`);
}

// ── CIERRE (solo principal) ──
if (esPrincipal) {
  console.log("\nGenerando cierre del libro...");
  const closingPrompt = `
Escribe un cierre emotivo (400-500 palabras) para el recetario "${brief.title}" de ${brief.author}.
- Empieza con: # Un Último Ingrediente: Amor
- Recuerda al lector lo lejos que ha llegado.
- Mensaje: la comida sin gluten no es una limitación, es una oportunidad.
- Invita a compartir sus creaciones.
- Tono: ${brief.tone}
- Idioma: ${idioma}
`;
  const closingText = await generateText(TEXT_MODEL, closingPrompt);
  masterParts.push(PB);
  masterParts.push(`\n${cleanText(closingText, "cierre")}\n`);
}

// ============================================================
// FASE 4: GUARDAR MASTER.MD
// ============================================================
const masterMd = masterParts.join("\n");
const masterFile = `master_${idiomaSlug}.md`;
fs.writeFileSync(path.join(workDir, masterFile), masterMd, "utf8");

const words = masterMd.trim().split(/\s+/).filter(Boolean).length;
const targetWords = brief.target?.wordCount ?? 20000;
const totalRecipes = chapters.reduce((sum, ch) => sum + (ch.recipes?.length ?? 0), 0);

console.log(`\n✅ ${masterFile} guardado`);
console.log(`📊 Palabras: ${words.toLocaleString()} / objetivo: ${targetWords.toLocaleString()}`);
if (totalRecipes > 0) console.log(`🍞 Recetas totales: ${totalRecipes}`);
console.log(`🖼️  Imágenes: ${chapters.length} banners + ${totalRecipeImages} recetas = ${totalImages} total`);
console.log(`📁 Imágenes en: ${imagesDir}`);
console.log(`\n👉 Siguiente paso: node buildPdf.js ${briefPath}`);