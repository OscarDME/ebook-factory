/**
 * setup_whey_product.js
 * 
 * Crea toda la estructura para:
 * 
 * PRODUCTO PRINCIPAL:
 *   products/whey_fitness/    — 500 Fitness Recipes with Whey Protein
 * 
 * BONOS DEL PRINCIPAL:
 *   products/whey_preworkout/  — +100 Pre and Post Workout Recipes
 *   products/whey_savory/     — +100 Savory Recipes with Protein
 * 
 * OTRO PRODUCTO (3 ebooks):
 *   products/whey_liquidificador/ — +200 Receitas De Liquidificador
 *   products/whey_sorvetes/       — +200 Ideias de Sorvetes e Smoothies com Whey
 *   products/whey_barritas/       — Más de 200 recetas de barritas proteicas
 * 
 * USO:
 *   node setup_whey_product.js
 */

import fs from "fs";
import path from "path";

const UI_ES = {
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
  tags: "Etiquetas"
};

function crear(filepath, data) {
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), "utf8");
  console.log(`✅ ${filepath}`);
}

// ============================================================
// 1. PRINCIPAL: 500 Fitness Recipes with Whey Protein
// ============================================================
crear("products/whey_fitness/brief.json", {
  title: "500 Recetas Fitness con Proteína Whey",
  subtitle: "El Libro Definitivo de Recetas Saludables y Deliciosas con Whey Protein",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/whey_fitness/generated",
  target: { pages: 600 },
  ui: UI_ES
});

crear("configs/config_whey_fitness.json", {
  productName: "500 Recetas Fitness con Proteína Whey",
  language: "Español",
  outputDir: "src/data/whey_fitness/generated",
  generateImages: false,
  blocks: [
    {
      name: "Desayunos Proteicos",
      sections: ["Pancakes y Waffles con Whey", "Avenas y Porridges Proteicos", "Smoothie Bowls Fitness", "Tortillas y Huevos con Whey", "Tostadas y Wraps Proteicos"],
      recipesPerSection: 10
    },
    {
      name: "Batidos y Smoothies",
      sections: ["Batidos de Frutas con Whey", "Batidos Verdes Proteicos", "Batidos de Chocolate y Café", "Smoothies Tropicales", "Batidos Post-Entrenamiento"],
      recipesPerSection: 10
    },
    {
      name: "Snacks y Barras Proteicas",
      sections: ["Barras Energéticas Caseras", "Bolitas Proteicas", "Galletas Fitness", "Muffins con Whey", "Snacks Salados Proteicos"],
      recipesPerSection: 10
    },
    {
      name: "Postres Fitness",
      sections: ["Helados Proteicos", "Mousses y Pudines con Whey", "Brownies y Tortas Fitness", "Cheesecakes Proteicos", "Postres sin Horno"],
      recipesPerSection: 10
    },
    {
      name: "Comidas Principales con Whey",
      sections: ["Pastas Proteicas", "Sopas y Cremas con Whey", "Bowl Proteicos Completos", "Wraps y Sandwiches Fitness", "Pizzas y Bases Proteicas"],
      recipesPerSection: 10
    },
    {
      name: "Panadería Proteica",
      sections: ["Pan con Whey", "Bagels y Rolls Proteicos", "Tortillas Proteicas", "Pan de Banana Fitness", "Focaccias y Panes Planos"],
      recipesPerSection: 10
    },
    {
      name: "Bebidas Calientes Proteicas",
      sections: ["Cafés con Whey", "Chocolates Calientes Fitness", "Lattes Proteicos", "Tés con Whey", "Bebidas Especiales"],
      recipesPerSection: 10
    },
    {
      name: "Recetas para Ganar Masa",
      sections: ["Comidas Hipercalóricas Saludables", "Batidos para Volumen", "Snacks de Alta Proteína", "Bowls para Masa Muscular", "Recetas con Doble Whey"],
      recipesPerSection: 10
    },
    {
      name: "Recetas para Definición",
      sections: ["Comidas Bajas en Calorías", "Snacks de Menos de 100 kcal", "Postres Light con Whey", "Ensaladas Proteicas", "Cenas Ligeras Fitness"],
      recipesPerSection: 10
    },
    {
      name: "Recetas Rápidas (Menos de 10 min)",
      sections: ["Batidos Express", "Snacks en 5 Minutos", "Desayunos Rápidos", "Postres Instantáneos", "Comidas de Emergencia Fitness"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 2. BONO: +100 Pre and Post Workout Recipes
// ============================================================
crear("products/whey_preworkout/brief.json", {
  title: "Recetas Pre y Post Entrenamiento",
  subtitle: "Más de 100 Recetas para Antes y Después del Gimnasio",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/whey_bonos/generated/preworkout",
  target: { pages: 120 },
  ui: UI_ES
});

crear("configs/config_whey_preworkout.json", {
  productName: "Recetas Pre y Post Entrenamiento",
  language: "Español",
  outputDir: "src/data/whey_bonos/generated/preworkout",
  generateImages: false,
  blocks: [
    {
      name: "Pre-Entrenamiento",
      sections: ["Energía Rápida con Carbohidratos", "Batidos Pre-Workout", "Snacks Pre-Gimnasio", "Comidas 1 Hora Antes", "Bebidas Energéticas Naturales"],
      recipesPerSection: 10
    },
    {
      name: "Post-Entrenamiento",
      sections: ["Recuperación con Whey", "Batidos Post-Workout", "Comidas de Recuperación", "Snacks Post-Gimnasio", "Cenas de Recuperación"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 3. BONO: +100 Savory Recipes with Protein
// ============================================================
crear("products/whey_savory/brief.json", {
  title: "Recetas Saladas con Proteína",
  subtitle: "Más de 100 Recetas Saladas Deliciosas con Whey Protein",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/whey_bonos/generated/savory",
  target: { pages: 120 },
  ui: UI_ES
});

crear("configs/config_whey_savory.json", {
  productName: "Recetas Saladas con Proteína",
  language: "Español",
  outputDir: "src/data/whey_bonos/generated/savory",
  generateImages: false,
  blocks: [
    {
      name: "Recetas Saladas con Proteína",
      sections: ["Sopas y Cremas Saladas", "Masas y Panes Salados", "Tortillas y Omelettes", "Salsas Proteicas", "Dips y Untables", "Empanadas y Pasteles Salados", "Croquetas y Bolitas", "Quiches y Tartas Saladas", "Guisos Proteicos", "Platos Principales Salados"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 4. OTRO PRODUCTO: +200 Receitas De Liquidificador
// ============================================================
crear("products/whey_liquidificador/brief.json", {
  title: "Recetas de Licuadora con Whey",
  subtitle: "Más de 200 Recetas Fáciles Hechas en Licuadora con Proteína",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/whey_licuadora/generated",
  target: { pages: 250 },
  ui: UI_ES
});

crear("configs/config_whey_liquidificador.json", {
  productName: "Recetas de Licuadora con Whey",
  language: "Español",
  outputDir: "src/data/whey_licuadora/generated",
  generateImages: false,
  blocks: [
    {
      name: "Batidos y Smoothies",
      sections: ["Batidos de Frutas", "Smoothies Verdes", "Batidos de Chocolate", "Batidos Tropicales"],
      recipesPerSection: 10
    },
    {
      name: "Sopas y Cremas de Licuadora",
      sections: ["Sopas Frías", "Cremas Calientes", "Gazpachos Proteicos", "Sopas Detox"],
      recipesPerSection: 10
    },
    {
      name: "Masas de Licuadora",
      sections: ["Pancakes de Licuadora", "Crepes Proteicos", "Pasteles de Licuadora", "Panes de Licuadora"],
      recipesPerSection: 10
    },
    {
      name: "Salsas y Dips de Licuadora",
      sections: ["Salsas para Pasta", "Dips Proteicos", "Aderezos Fitness", "Hummus con Whey"],
      recipesPerSection: 10
    },
    {
      name: "Postres de Licuadora",
      sections: ["Helados de Licuadora", "Mousses Rápidos", "Pudines de Licuadora", "Postres Congelados"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 5. OTRO PRODUCTO: +200 Sorvetes e Smoothies com Whey
// ============================================================
crear("products/whey_sorvetes/brief.json", {
  title: "Helados y Smoothies con Whey",
  subtitle: "Más de 200 Ideas de Helados y Smoothies Proteicos",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/whey_sorvetes/generated",
  target: { pages: 250 },
  ui: UI_ES
});

crear("configs/config_whey_sorvetes.json", {
  productName: "Helados y Smoothies con Whey",
  language: "Español",
  outputDir: "src/data/whey_sorvetes/generated",
  generateImages: false,
  blocks: [
    {
      name: "Helados Proteicos",
      sections: ["Helados de Frutas", "Helados de Chocolate", "Helados Cremosos", "Paletas de Hielo Fitness"],
      recipesPerSection: 10
    },
    {
      name: "Smoothies Clásicos",
      sections: ["Smoothies de Berry", "Smoothies Tropicales", "Smoothies de Banana", "Smoothies de Mango"],
      recipesPerSection: 10
    },
    {
      name: "Smoothies Especiales",
      sections: ["Smoothies Verdes Detox", "Smoothies de Café", "Smoothies de Avena", "Smoothies de Mantequilla de Maní"],
      recipesPerSection: 10
    },
    {
      name: "Smoothie Bowls",
      sections: ["Açaí Bowls Proteicos", "Bowls de Frutas del Bosque", "Bowls Tropicales", "Bowls de Chocolate"],
      recipesPerSection: 10
    },
    {
      name: "Frappes y Milkshakes",
      sections: ["Frappes Fitness", "Milkshakes Proteicos", "Frozen Yogurt con Whey", "Bebidas Heladas Especiales"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 6. OTRO PRODUCTO: +200 Recetas de Barritas Proteicas
// ============================================================
crear("products/whey_barritas/brief.json", {
  title: "Recetas de Barritas Proteicas",
  subtitle: "Más de 200 Recetas de Barras Energéticas y Proteicas Caseras",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/whey_barritas/generated",
  target: { pages: 250 },
  ui: UI_ES
});

crear("configs/config_whey_barritas.json", {
  productName: "Recetas de Barritas Proteicas",
  language: "Español",
  outputDir: "src/data/whey_barritas/generated",
  generateImages: false,
  blocks: [
    {
      name: "Barritas de Chocolate",
      sections: ["Barritas de Chocolate Negro", "Barritas Brownie", "Barritas de Cacao y Avena", "Barritas de Chocolate Blanco"],
      recipesPerSection: 10
    },
    {
      name: "Barritas de Frutas",
      sections: ["Barritas de Frutos Rojos", "Barritas de Banana", "Barritas de Manzana y Canela", "Barritas Tropicales"],
      recipesPerSection: 10
    },
    {
      name: "Barritas de Frutos Secos",
      sections: ["Barritas de Almendras", "Barritas de Cacahuete", "Barritas de Nuez", "Barritas Mix de Frutos Secos"],
      recipesPerSection: 10
    },
    {
      name: "Barritas de Semillas",
      sections: ["Barritas de Chía", "Barritas de Lino", "Barritas de Girasol", "Barritas de Calabaza"],
      recipesPerSection: 10
    },
    {
      name: "Barritas Especiales",
      sections: ["Barritas sin Horno", "Barritas Veganas con Whey Vegetal", "Barritas Keto", "Barritas de Mantequilla de Maní", "Barritas Gourmet"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// RESUMEN
// ============================================================
console.log(`
🎉 ═══════════════════════════════════════════
   TODO CREADO — PRODUCTOS WHEY:

   products/
     whey_fitness/brief.json       ← 500 recetas fitness con whey
     whey_preworkout/brief.json    ← bono 100 pre/post workout
     whey_savory/brief.json        ← bono 100 recetas saladas
     whey_liquidificador/brief.json ← 200 recetas de licuadora
     whey_sorvetes/brief.json      ← 200 helados y smoothies
     whey_barritas/brief.json      ← 200 barritas proteicas

   configs/
     config_whey_fitness.json
     config_whey_preworkout.json
     config_whey_savory.json
     config_whey_liquidificador.json
     config_whey_sorvetes.json
     config_whey_barritas.json

═══════════════════════════════════════════════

   PASO 1 — Generar recetas:

   node crear_recetas.js configs/config_whey_preworkout.json
   node crear_recetas.js configs/config_whey_savory.json
   node crear_recetas.js configs/config_whey_liquidificador.json
   node crear_recetas.js configs/config_whey_sorvetes.json
   node crear_recetas.js configs/config_whey_barritas.json
   node crear_recetas.js configs/config_whey_fitness.json

   PASO 2 — Generar MDs:

   node generador_recetario.js products/whey_preworkout/brief.json
   node generador_recetario.js products/whey_savory/brief.json
   node generador_recetario.js products/whey_liquidificador/brief.json
   node generador_recetario.js products/whey_sorvetes/brief.json
   node generador_recetario.js products/whey_barritas/brief.json
   node generador_recetario.js products/whey_fitness/brief.json

   PASO 3 — Generar PDFs en español:

   node buildPdf.js products/whey_preworkout/brief.json
   node buildPdf.js products/whey_savory/brief.json
   node buildPdf.js products/whey_liquidificador/brief.json
   node buildPdf.js products/whey_sorvetes/brief.json
   node buildPdf.js products/whey_barritas/brief.json
   node buildPdf.js products/whey_fitness/brief.json

   PASO 4 — Traducir a 11 idiomas:

   node traducir_recetario.js products/whey_fitness --skip-pdf --concurrency 3
   node traducir_recetario.js products/whey_preworkout --skip-pdf --concurrency 3
   node traducir_recetario.js products/whey_savory --skip-pdf --concurrency 3
   node traducir_recetario.js products/whey_liquidificador --skip-pdf --concurrency 3
   node traducir_recetario.js products/whey_sorvetes --skip-pdf --concurrency 3
   node traducir_recetario.js products/whey_barritas --skip-pdf --concurrency 3

═══════════════════════════════════════════════
`);