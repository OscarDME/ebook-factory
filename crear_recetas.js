/**
 * crear_recetas.js
 * 
 * Genera archivos JS de recetas desde cero para un producto nuevo.
 * Usa Gemini para el contenido y Pollinations AI para las imágenes.
 * 
 * USO:
 *   node crear_recetas.js <config.json>
 * 
 * CONFIG EJEMPLO:
 * {
 *   "outputDir": "src/data/freezer500/generated",
 *   "language": "Portuguese",
 *   "totalRecipes": 500,
 *   "blocks": [
 *     { "name": "Carnes", "sections": ["Carne Bovina", "Carne Suína", "Carne Moída"], "recipesPerSection": 15 },
 *     ...
 *   ]
 * }
 */

import fs from "fs";
import path from "path";
import { generateText, generateImage } from "./src/lib/gemini.js";

const configPath = process.argv[2];
if (!configPath) {
  console.error("❌ Uso: node crear_recetas.js <config.json>");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const outputDir = config.outputDir;
const lang = config.language || "Portuguese";

fs.mkdirSync(outputDir, { recursive: true });

const delay = (ms) => new Promise(r => setTimeout(r, ms));

function stripJsonFences(s) {
  return (s ?? "").replace(/```json/gi, "").replace(/```/g, "").trim();
}

function slugify(text) {
  return text.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// ============================================================
// GENERAR RECETAS PARA UNA SECCIÓN
// ============================================================
async function generarSeccion(block, section, count, startSeq, imageStyle) {
  console.log(`\n   📖 Generando ${count} recetas: ${block} > ${section}...`);

  const prompt = `Generate exactly ${count} recipes in ${lang} as a JSON array. Each recipe must be a complete, unique recipe.

Return ONLY valid JSON (no backticks, no comments):
[
  {
    "name": "Recipe Name in ${lang}",
    "prepTime": number (minutes),
    "servings": number,
    "protein": "Xg",
    "ingredients": ["ingredient 1", "ingredient 2", ...],
    "instructions": ["step 1", "step 2", ...],
    "tags": ["tag1", "tag2"],
    "nutrition": { "kcal": number, "protein_g": number, "carbs_g": number, "fat_g": number },
    "imagePrompt": "short English description for food photo, appetizing, professional"
  }
]

Category: ${block} > ${section}
Language: ${lang}
Requirements:
- All recipe names, ingredients, instructions in ${lang}
- Realistic nutrition values
- 5-12 ingredients per recipe
- 4-8 instruction steps
- Each recipe must be different and creative
- imagePrompt must be in English, describing the dish for a food photo
- Tags in ${lang}`;

  let recetas = [];
  const MAX_RETRIES = 5;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await generateText("gemini-2.5-flash-lite", prompt);
      recetas = JSON.parse(stripJsonFences(raw));
      if (Array.isArray(recetas) && recetas.length > 0) break;
      throw new Error("Empty or invalid array");
    } catch (err) {
      console.warn(`   ⏳ Intento ${attempt}/${MAX_RETRIES}: ${(err.message || "").slice(0, 60)}`);
      if (attempt < MAX_RETRIES) await delay(attempt * 8000);
      else {
        console.error(`   ❌ Falló sección ${section} tras ${MAX_RETRIES} intentos`);
        return [];
      }
    }
  }

  // Asignar seq, id, block, section
  const results = [];
  for (let i = 0; i < recetas.length; i++) {
    const r = recetas[i];
    const seq = startSeq + i;
    const id = `${slugify(r.name)}-${String(seq).padStart(4, "0")}`;

    results.push({
      seq,
      id,
      name: r.name,
      block,
      section,
      prepTime: r.prepTime || 20,
      servings: r.servings || 4,
      protein: r.protein || "",
      ingredients: r.ingredients || [],
      instructions: r.instructions || [],
      tags: r.tags || [],
      nutrition: r.nutrition || { kcal: 300, protein_g: 20, carbs_g: 30, fat_g: 10 },
      imagePrompt: r.imagePrompt || `${r.name}, food photo, appetizing`,
      imageUrl: "" // se llena después
    });
  }

  return results;
}

// ============================================================
// GENERAR IMÁGENES CON POLLINATIONS
// ============================================================
async function generarImagenes(recetas, imagesDir, blockSlug) {
  fs.mkdirSync(imagesDir, { recursive: true });

  for (let i = 0; i < recetas.length; i++) {
    const r = recetas[i];
    const filename = `${r.id}.png`;
    const filepath = path.join(imagesDir, filename);

    if (fs.existsSync(filepath)) {
      r.imageUrl = `${blockSlug}/images/${filename}`;
      continue;
    }

    try {
      const buf = await generateImage(
        `Professional food photography, ${r.imagePrompt}, appetizing plated dish, soft natural light, clean background`
      );
      fs.writeFileSync(filepath, buf);
      r.imageUrl = `${blockSlug}/images/${filename}`;

      if ((i + 1) % 10 === 0) {
        console.log(`   🖼️  ${i + 1}/${recetas.length} imágenes...`);
      }
      await delay(1500); // Rate limit suave para Pollinations
    } catch (err) {
      console.warn(`   ⚠️  Imagen falló: ${r.id} — ${(err.message || "").slice(0, 50)}`);
      r.imageUrl = "";
    }
  }
}

// ============================================================
// GUARDAR ARCHIVO JS
// ============================================================
function guardarJS(block, section, recetas, blockSlug) {
  const sectionSlug = slugify(section);
  const dirPath = path.join(outputDir, blockSlug);
  fs.mkdirSync(dirPath, { recursive: true });

  const meta = {
    block,
    section,
    count: recetas.length
  };

  // Quitar imagePrompt del output
  const cleanRecetas = recetas.map(r => {
    const { imagePrompt, ...rest } = r;
    return rest;
  });

  const content = `// GENERATED: ${lang}

export const meta = ${JSON.stringify(meta, null, 2)};

export const recetas = ${JSON.stringify(cleanRecetas, null, 2)};
`;

  const filePath = path.join(dirPath, `${sectionSlug}.js`);
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`   💾 ${filePath} (${recetas.length} recetas)`);
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("\n🚀 ═══════════════════════════════════════════");
  console.log(`   GENERADOR DE RECETAS — ${config.productName || "Producto"}`);
  console.log(`   Idioma: ${lang}`);
  console.log(`   Bloques: ${config.blocks.length}`);
  console.log("═══════════════════════════════════════════════\n");

  let globalSeq = 1;
  let totalRecetas = 0;

  for (const block of config.blocks) {
    const blockSlug = slugify(block.name);
    console.log(`\n📦 ${block.name}`);

    for (const section of block.sections) {
      const count = block.recipesPerSection || 10;

      const recetas = await generarSeccion(
        block.name, section, count, globalSeq, config.imageStyle
      );

      if (recetas.length === 0) continue;

      // Generar imágenes
      const imagesDir = path.join(outputDir, blockSlug, "images");
      // Nota: las imágenes se pueden generar después si quieres ir más rápido
      if (config.generateImages !== false) {
        console.log(`   🖼️  Generando ${recetas.length} imágenes...`);
        await generarImagenes(recetas, imagesDir, blockSlug);
      }

      guardarJS(block.name, section, recetas, blockSlug);

      globalSeq += recetas.length;
      totalRecetas += recetas.length;

      await delay(2000); // Pausa entre secciones
    }
  }

  console.log("\n🎉 ═══════════════════════════════════════════");
  console.log(`   Total recetas generadas: ${totalRecetas}`);
  console.log(`   Output: ${outputDir}`);
  console.log("═══════════════════════════════════════════════\n");
}

main().catch(err => {
  console.error("💥 ERROR:", err.message ?? err);
  process.exit(1);
});