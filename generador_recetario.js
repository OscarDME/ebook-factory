/**
 * generador_recetario.js v2
 * 
 * Convierte archivos JS de recetas a ebook PDF.
 * Compatible con buildPdf.js y el pipeline de traducción existente.
 * 
 * CAMBIOS v2:
 * - Cada BLOQUE tiene su propia página título
 * - Cada SECCIÓN tiene su propia página título
 * - Cada RECETA empieza en página nueva
 * - Formato más compacto para que quepa en 1 página
 * - Sin separadores HR entre recetas
 * 
 * USO:
 *   node generador_recetario.js <brief.json>
 */

import fs from "fs";
import path from "path";
import https from "https";
import http from "http";

// ============================================================
// ARGS & BRIEF
// ============================================================
const briefPath = process.argv[2];

if (!briefPath) {
  console.error("❌ Uso: node generador_recetario.js <brief.json>");
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(path.resolve(briefPath));

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

const recipesDir = path.isAbsolute(brief.recipesDir)
  ? brief.recipesDir
  : path.resolve(baseDir, brief.recipesDir);

const workDir = path.join(baseDir, "work");
const imagesDir = path.join(workDir, "images");
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(imagesDir, { recursive: true });

const ui = {
  prepTime: "Tiempo de preparación",
  servings: "Porciones",
  protein: "Proteína",
  ingredients: "Ingredientes",
  instructions: "Instrucciones",
  nutrition: "Información Nutricional",
  kcal: "kcal",
  protein_label: "Proteína",
  carbs: "Carbohidratos",
  fat: "Grasa",
  minutes: "min",
  step: "Paso",
  tags: "Etiquetas",
  ...brief.ui
};

// ============================================================
// HELPERS
// ============================================================

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function downloadFile(url, destPath, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) return reject(new Error("Too many redirects"));
    const protocol = url.startsWith("https") ? https : http;
    protocol.get(url, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        return downloadFile(res.headers.location, destPath, maxRedirects - 1)
          .then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on("finish", () => { fileStream.close(); resolve(); });
      fileStream.on("error", reject);
    }).on("error", reject);
  });
}

function parseRecipeFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  let meta = {};
  const metaMatch = content.match(/export\s+const\s+meta\s*=\s*(\{[\s\S]*?\});/);
  if (metaMatch) {
    try { meta = eval(`(${metaMatch[1]})`); } catch (e) {}
  }
  let recetas = [];
  const recetasMatch = content.match(/export\s+const\s+recetas\s*=\s*(\[[\s\S]*\]);/);
  if (recetasMatch) {
    try { recetas = eval(`(${recetasMatch[1]})`); } catch (e) {}
  }
  return { meta, recetas };
}

function scanRecipesDir(dir) {
  const results = [];
  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith(".") && entry.name !== "node_modules") walk(fullPath);
      } else if (entry.name.endsWith(".js") && entry.name !== "index.js") {
        try {
          const parsed = parseRecipeFile(fullPath);
          if (parsed.recetas.length > 0) results.push(parsed);
        } catch (e) {}
      }
    }
  }
  walk(dir);
  return results;
}

function organizeRecipes(allFiles) {
  const structure = new Map();
  for (const file of allFiles) {
    const block = file.meta.block || "General";
    const section = file.meta.section || "Recetas";
    if (!structure.has(block)) structure.set(block, new Map());
    const blockMap = structure.get(block);
    if (!blockMap.has(section)) blockMap.set(section, []);
    blockMap.get(section).push(...file.recetas);
  }
  for (const [, blockMap] of structure) {
    for (const [, recetas] of blockMap) {
      recetas.sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
    }
  }
  return structure;
}

function imageSlug(recipeId) {
  return recipeId.replace(/[^a-z0-9-]/gi, "_").slice(0, 80);
}

// ============================================================
// FASE 1: ESCANEAR RECETAS
// ============================================================
console.log(`\n📂 Escaneando recetas en: ${recipesDir}`);

if (!fs.existsSync(recipesDir)) {
  console.error(`❌ No existe el directorio de recetas: ${recipesDir}`);
  process.exit(1);
}

const allFiles = scanRecipesDir(recipesDir);
const totalRecipes = allFiles.reduce((sum, f) => sum + f.recetas.length, 0);
console.log(`✅ Encontrados: ${allFiles.length} archivos, ${totalRecipes} recetas totales`);

const structure = organizeRecipes(allFiles);

for (const [block, sections] of structure) {
  console.log(`\n📦 ${block}`);
  for (const [section, recetas] of sections) {
    console.log(`   📑 ${section}: ${recetas.length} recetas`);
  }
}

// ============================================================
// FASE 2: DESCARGAR IMÁGENES
// ============================================================
console.log(`\n🖼️  Descargando imágenes...`);

let downloadCount = 0;
let skipCount = 0;
let failCount = 0;

for (const [, sections] of structure) {
  for (const [, recetas] of sections) {
    for (const receta of recetas) {
      const slug = imageSlug(receta.id);
      const filename = `recipe_${slug}.png`;
      const destPath = path.join(imagesDir, filename);
      receta._localImage = filename;

      // Ya existe en work/images → skip
      if (fs.existsSync(destPath)) { skipCount++; continue; }

      const url = receta.imageUrl || "";

      if (url.startsWith("http")) {
        // ── CASO 1: URL remota → descargar ──
        try {
          await downloadFile(url, destPath);
          downloadCount++;
          if (downloadCount % 10 === 0) {
            console.log(`   📥 ${downloadCount} descargadas...`);
            await delay(500);
          }
        } catch (err) {
          failCount++;
          console.warn(`   ⚠️  Descarga falló: ${receta.id} — ${err.message}`);
        }
      } else if (url && fs.existsSync(path.resolve(recipesDir, url))) {
        // ── CASO 2: Ruta local relativa al recipesDir → copiar ──
        try {
          fs.copyFileSync(path.resolve(recipesDir, url), destPath);
          downloadCount++;
        } catch (err) {
          failCount++;
          console.warn(`   ⚠️  Copia falló: ${receta.id} — ${err.message}`);
        }
      } else if (url && fs.existsSync(path.resolve(url))) {
        // ── CASO 3: Ruta local absoluta → copiar ──
        try {
          fs.copyFileSync(path.resolve(url), destPath);
          downloadCount++;
        } catch (err) {
          failCount++;
          console.warn(`   ⚠️  Copia falló: ${receta.id} — ${err.message}`);
        }
      } else {
        // ── CASO 4: Sin imagen → skip silencioso ──
        receta._localImage = null;
      }
    }
  }
}

console.log(`✅ Imágenes: ${downloadCount} nuevas, ${skipCount} ya existían, ${failCount} fallaron`);

// ============================================================
// FASE 3: GENERAR MARKDOWN
// ============================================================
console.log(`\n✍️  Generando markdown...`);

let md = [];

// ── PORTADA ──
md.push(`# ${brief.title}\n`);
if (brief.subtitle) md.push(`## ${brief.subtitle}\n`);
if (brief.author) md.push(`**${brief.author}**\n`);
md.push(`\n<div class="pagebreak"></div>\n`);

// ── ESPACIO PARA TOC (buildPdf.js lo inserta) ──
md.push(`\n<div class="pagebreak"></div>\n`);

// ── RECETAS POR BLOQUE Y SECCIÓN ──
const skipBlockPages = brief.skipBlockPages === true;

for (const [block, sections] of structure) {
  
  // ════════════════════════════════════
  // BLOQUE — Página título dedicada (skip si brief dice skipBlockPages)
  // ════════════════════════════════════
  if (!skipBlockPages) {
    md.push(`\n<div class="pagebreak"></div>\n`);
    md.push(`\n# ${block}\n`);
  }

  for (const [section, recetas] of sections) {
    
    // ════════════════════════════════════
    // SECCIÓN — Página título dedicada
    // Si skipBlockPages, las secciones se vuelven el nivel principal (H1)
    // ════════════════════════════════════
    md.push(`\n<div class="pagebreak"></div>\n`);
    if (skipBlockPages) {
      md.push(`\n# ${section}\n`);
    } else {
      md.push(`\n## ${section}\n`);
    }

    for (const receta of recetas) {
      
      // ════════════════════════════════════
      // RECETA — Cada una en su propia página
      // ════════════════════════════════════
      md.push(`\n<div class="pagebreak"></div>\n`);
      md.push(`\n### ${receta.name}\n`);
      
      // Imagen
      if (receta._localImage) {
        md.push(`\n![](images/${receta._localImage})\n`);
      }
      
      // Info rápida compacta
      const infoLine = [];
      if (receta.prepTime) infoLine.push(`⏱ ${receta.prepTime} ${ui.minutes}`);
      if (receta.servings) infoLine.push(`🍽 ${receta.servings} ${ui.servings}`);
      if (receta.protein) infoLine.push(`💪 ${receta.protein}`);
      if (infoLine.length > 0) {
        md.push(`\n${infoLine.join("  ·  ")}\n`);
      }
      
      // Ingredientes como TABLA
      md.push(`\n**${ui.ingredients}:**\n`);
      md.push(`| ${ui.ingredients} |`);
      md.push(`|---|`);
      for (const ing of (receta.ingredients || [])) {
        md.push(`| ${ing} |`);
      }
      md.push("");
      
      // Instrucciones
      md.push(`\n**${ui.instructions}:**\n`);
      const instructions = receta.instructions || [];
      for (let i = 0; i < instructions.length; i++) {
        let step = instructions[i].replace(/^\d+\.\s*/, "");
        md.push(`${i + 1}. ${step}`);
      }
      md.push("");
      
      // Nutrición como blockquote tip
      if (receta.nutrition) {
        const n = receta.nutrition;
        md.push(`\n> 💡 **${ui.nutrition}:** ${n.kcal} ${ui.kcal} · ${ui.protein_label}: ${n.protein_g}g · ${ui.carbs}: ${n.carbs_g}g · ${ui.fat}: ${n.fat_g}g\n`);
      }
      
      // Tags compactos
      if (receta.tags && receta.tags.length > 0) {
        md.push(`\n*${receta.tags.join(", ")}*\n`);
      }
    }
  }
}

// ============================================================
// FASE 4: GUARDAR
// ============================================================
const masterMd = md.join("\n");
const masterFile = `master_${idiomaSlug}.md`;
const masterPath = path.join(workDir, masterFile);

fs.writeFileSync(masterPath, masterMd, "utf8");

const totalWords = masterMd.trim().split(/\s+/).filter(Boolean).length;
console.log(`\n✅ ${masterFile} guardado en: ${masterPath}`);
console.log(`📊 ${totalRecipes} recetas · ${totalWords.toLocaleString()} palabras`);
console.log(`🖼️  Imágenes en: ${imagesDir}`);
console.log(`\n📄 Siguiente paso: node buildPdf.js "${briefPath}"`);