/**
 * renombrar_pdfs.js
 * 
 * Renombra los PDFs generados con nomenclatura en inglés.
 * 
 * USO:
 *   node renombrar_pdfs.js
 */

import fs from "fs";
import path from "path";

const LANG_CODES = {
  espaol: "es",
  hungarian: "hu",
  bulgarian: "bg",
  greek: "gr",
  dutch: "nl",
  swedish: "se",
  turkish: "tr",
  serbian: "sr",
  slovak: "sk",
  czech: "cz",
  polish: "pl",
  portuguese: "pt",
  romanian: "ro",
};

const PRODUCT_NAMES = {
  // Guías ensaladas
  "guia_capa_por_capa": "layer_by_layer_method_guide",
  "guia_meal_prep": "meal_prep_organization_guide",
  "guia_ensaladas_frasco": "mason_jar_salads_guide",
  "guia_plan_ensaladas": "salad_meal_planning_guide",
  // Productos brasileños
  "br_freezer": "healthy_freezer_meals",
  "br_saladas": "perfect_daily_salads",
  "br_marmitinhas": "smart_meal_box_plan",
  "br_marinados": "express_marinades_guide",
  "br_snacks": "healthy_snacks",
  // Whey
  "whey_fitness": "500_fitness_recipes_whey",
  "whey_preworkout": "pre_post_workout_recipes",
  "whey_savory": "savory_protein_recipes",
  "whey_liquidificador": "blender_whey_recipes",
  "whey_sorvetes": "ice_cream_smoothies_whey",
  "whey_barritas": "protein_bars_recipes",
  // Rumanos
  "recetario_airfryer": "1001_airfryer_recipes",
  "recetario_desayunos": "1001_breakfast_recipes",
  "bono_pasteles": "sugar_free_cakes",
  "bono_jugos": "detox_juices",
  "bono_bowls": "protein_bowls",
  "bono_postres": "sugar_free_desserts",

  "fit_recetas": "500_budget_fitness_recipes",
"fit_lista_compras": "smart_grocery_list",
"fit_programa": "fitness_meal_program",
"fit_snacks": "healthy_budget_snacks",
"fit_plan_semanal": "weekly_fitness_planner",
"fit_sustituciones": "smart_ingredient_substitutions",
};

const productsDir = "products";
let renamed = 0;

const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name);

for (const carpeta of carpetas) {
  const buildDir = path.join(productsDir, carpeta, "work", "build");
  if (!fs.existsSync(buildDir)) continue;

  const productName = PRODUCT_NAMES[carpeta];
  if (!productName) {
    console.log(`⏭️  ${carpeta}: sin nombre en inglés, skip`);
    continue;
  }

  const pdfs = fs.readdirSync(buildDir).filter(f => f.endsWith(".pdf"));

  for (const pdf of pdfs) {
    // ebook_hungarian.pdf → extraer langSlug
    const match = pdf.match(/^ebook_(\w+)\.pdf$/);
    if (!match) continue;

    const langSlug = match[1];
    const langCode = LANG_CODES[langSlug] || langSlug;

    const newName = `${langCode}_${productName}.pdf`;
    const oldPath = path.join(buildDir, pdf);
    const newPath = path.join(buildDir, newName);

    if (oldPath === newPath) continue;

    fs.renameSync(oldPath, newPath);
    console.log(`✅ ${carpeta}/${pdf} → ${newName}`);
    renamed++;
  }
}

console.log(`\n🎉 ${renamed} PDFs renombrados.`);