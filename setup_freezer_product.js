/**
 * setup_freezer_product.js
 * 
 * Crea toda la estructura de carpetas, briefs y configs
 * para el producto de Refeições para Congelar.
 * 
 * USO:
 *   node setup_freezer_product.js
 * 
 * CREA:
 *   products/br_freezer/brief.json          ← 500 recetas principal
 *   products/br_saladas/brief.json          ← 500 ensaladas (order bump)
 *   products/br_marmitinhas/brief.json      ← bono cardápios
 *   products/br_marinados/brief.json        ← bono marinados
 *   products/br_snacks/brief.json           ← bono snacks
 *   configs/config_freezer500.json          ← para crear_recetas.js
 *   configs/config_saladas500.json
 *   configs/config_marmitinhas.json
 *   configs/config_marinados.json
 *   configs/config_snacks.json
 */

import fs from "fs";
import path from "path";

// ============================================================
// UI LABELS EN PORTUGUÉS
// ============================================================
const UI_PT = {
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

// ============================================================
// HELPER
// ============================================================
function crear(filepath, data) {
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), "utf8");
  console.log(`✅ ${filepath}`);
}

// ============================================================
// 1. PRODUCTO PRINCIPAL: 500 recetas para congelar
// ============================================================
crear("products/br_freezer/brief.json", {
  title: "Refeições Saudáveis para Congelar",
  subtitle: "O Método Freezer Inteligente — Mais de 500 Receitas Práticas e Saudáveis",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/freezer500/generated",
  target: { pages: 600 },
  ui: UI_PT
});

crear("configs/config_freezer500.json", {
  productName: "Refeições Saudáveis para Congelar",
  language: "Español",
  outputDir: "src/data/freezer500/generated",
  generateImages: true,
  blocks: [
    {
      name: "Carnes Vermelhas",
      sections: ["Carne Bovina Grelhada", "Carne Moída", "Carne Suína", "Carne de Panela", "Bifes e Filés"],
      recipesPerSection: 10
    },
    {
      name: "Frango e Aves",
      sections: ["Peito de Frango", "Coxa e Sobrecoxa", "Frango Desfiado", "Frango ao Molho", "Peru e Outras Aves"],
      recipesPerSection: 10
    },
    {
      name: "Peixes e Frutos do Mar",
      sections: ["Filé de Peixe", "Salmão", "Tilápia", "Camarão", "Atum"],
      recipesPerSection: 10
    },
    {
      name: "Sopas e Caldos",
      sections: ["Sopas Cremosas", "Caldos Nutritivos", "Sopas com Legumes", "Sopas Proteicas", "Cremes Detox"],
      recipesPerSection: 10
    },
    {
      name: "Massas e Lasanhas",
      sections: ["Lasanhas Fit", "Massas com Molho", "Canelones e Panquecas", "Nhoque Saudável", "Massas Integrais"],
      recipesPerSection: 10
    },
    {
      name: "Acompanhamentos",
      sections: ["Arroz e Grãos", "Legumes Assados", "Purês Saudáveis", "Farofas Fit", "Saladas Quentes"],
      recipesPerSection: 10
    },
    {
      name: "Marmitas Completas",
      sections: ["Marmitas Low Carb", "Marmitas Proteicas", "Marmitas Vegetarianas", "Marmitas Express", "Marmitas Fitness"],
      recipesPerSection: 10
    },
    {
      name: "Lanches e Snacks",
      sections: ["Empanados Fit", "Bolinhos Assados", "Wraps e Tortilhas", "Pastéis de Forno", "Lanchinhos Proteicos"],
      recipesPerSection: 10
    },
    {
      name: "Molhos e Temperos",
      sections: ["Molhos para Carnes", "Molhos para Massas", "Temperos Caseiros", "Molhos Especiais", "Marinados"],
      recipesPerSection: 10
    },
    {
      name: "Sobremesas para Congelar",
      sections: ["Sorvetes Fit", "Mousses Saudáveis", "Bolos para Congelar", "Picolés Naturais", "Doces Fit"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 2. ORDER BUMP: 500 ensaladas
// ============================================================
crear("products/br_saladas/brief.json", {
  title: "Saladas Perfeitas para o Dia a Dia",
  subtitle: "Mais de 500 Receitas de Saladas Saudáveis, Molhos e Acompanhamentos",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/saladas500/generated",
  target: { pages: 600 },
  ui: UI_PT
});

crear("configs/config_saladas500.json", {
  productName: "Saladas Perfeitas para o Dia a Dia",
  language: "Español",
  outputDir: "src/data/saladas500/generated",
  generateImages: true,
  blocks: [
    {
      name: "Saladas Verdes",
      sections: ["Saladas com Folhas", "Saladas Detox", "Saladas com Rúcula", "Saladas com Espinafre", "Saladas com Couve"],
      recipesPerSection: 10
    },
    {
      name: "Saladas Proteicas",
      sections: ["Saladas com Frango", "Saladas com Atum", "Saladas com Ovo", "Saladas com Camarão", "Saladas com Carne"],
      recipesPerSection: 10
    },
    {
      name: "Saladas com Grãos e Cereais",
      sections: ["Saladas com Quinoa", "Saladas com Grão-de-Bico", "Saladas com Lentilha", "Saladas com Feijão", "Saladas com Arroz Integral"],
      recipesPerSection: 10
    },
    {
      name: "Saladas de Frutas e Agridoces",
      sections: ["Saladas com Manga", "Saladas com Morango", "Saladas com Maçã", "Saladas Tropicais", "Saladas Cítricas"],
      recipesPerSection: 10
    },
    {
      name: "Saladas Internacionais",
      sections: ["Saladas Mediterrâneas", "Saladas Asiáticas", "Saladas Mexicanas", "Saladas Italianas", "Saladas Árabes"],
      recipesPerSection: 10
    },
    {
      name: "Saladas Low Carb",
      sections: ["Saladas Keto", "Saladas sem Carboidrato", "Saladas com Abacate", "Saladas com Queijo", "Saladas Cetogênicas"],
      recipesPerSection: 10
    },
    {
      name: "Saladas Veganas",
      sections: ["Saladas com Tofu", "Saladas com Cogumelos", "Saladas com Nozes", "Saladas com Sementes", "Saladas Cruas"],
      recipesPerSection: 10
    },
    {
      name: "Saladas Quentes",
      sections: ["Saladas Grelhadas", "Saladas Assadas", "Saladas com Legumes Quentes", "Saladas com Massa Quente", "Saladas Mistas"],
      recipesPerSection: 10
    },
    {
      name: "Molhos para Salada",
      sections: ["Molhos Cremosos", "Vinagretes", "Molhos Cítricos", "Molhos Orientais", "Molhos Especiais"],
      recipesPerSection: 10
    },
    {
      name: "Acompanhamentos para Salada",
      sections: ["Croutons Fit", "Toppings Crocantes", "Pães e Torradas", "Chips de Legumes", "Complementos Proteicos"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 3. BONO: Marmitinhas Inteligentes
// ============================================================
crear("products/br_marmitinhas/brief.json", {
  title: "Plano Marmitinhas Inteligentes",
  subtitle: "4 Cardápios Completos + Lista de Compras Estratégica para 30 Dias",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/freezer_bonos/generated/marmitinhas",
  target: { pages: 80 },
  ui: UI_PT
});

crear("configs/config_marmitinhas.json", {
  productName: "Plano Marmitinhas Inteligentes",
  language: "Español",
  outputDir: "src/data/freezer_bonos/generated/marmitinhas",
  generateImages: true,
  blocks: [
    {
      name: "Marmitinhas Inteligentes",
      sections: [
        "Semana 1 — Cardápio Clássico",
        "Semana 2 — Cardápio Low Carb",
        "Semana 3 — Cardápio Proteico",
        "Semana 4 — Cardápio Variado",
        "Receitas Extras"
      ],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 4. BONO: Marinados Express
// ============================================================
crear("products/br_marinados/brief.json", {
  title: "Guia de Marinados Express",
  subtitle: "Marinados Deliciosos e Fáceis para Refeições Cheias de Sabor",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/freezer_bonos/generated/marinados",
  target: { pages: 80 },
  ui: UI_PT
});

crear("configs/config_marinados.json", {
  productName: "Guia de Marinados Express",
  language: "Español",
  outputDir: "src/data/freezer_bonos/generated/marinados",
  generateImages: true,
  blocks: [
    {
      name: "Marinados Express",
      sections: [
        "Marinados para Frango",
        "Marinados para Carne",
        "Marinados para Peixe",
        "Marinados Orientais",
        "Marinados Especiais"
      ],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 5. BONO: Snacks Saudáveis
// ============================================================
crear("products/br_snacks/brief.json", {
  title: "Snacks Saudáveis",
  subtitle: "Transforme Ingredientes Simples em Snacks Deliciosos e Práticos",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/freezer_bonos/generated/snacks",
  target: { pages: 80 },
  ui: UI_PT
});

crear("configs/config_snacks.json", {
  productName: "Snacks Saudáveis",
  language: "Español",
  outputDir: "src/data/freezer_bonos/generated/snacks",
  generateImages: true,
  blocks: [
    {
      name: "Snacks Saudáveis",
      sections: [
        "Barrinhas Proteicas",
        "Snacks Salgados",
        "Snacks Doces",
        "Chips e Crocantes",
        "Snacks para Levar"
      ],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// RESUMEN
// ============================================================
console.log(`
🎉 ═══════════════════════════════════════════
   TODO CREADO — ESTRUCTURA:

   products/
     br_freezer/brief.json      ← 500 recetas congelar
     br_saladas/brief.json      ← 500 ensaladas
     br_marmitinhas/brief.json  ← bono cardápios (50 recetas)
     br_marinados/brief.json    ← bono marinados (50 recetas)
     br_snacks/brief.json       ← bono snacks (50 recetas)
   
   configs/
     config_freezer500.json
     config_saladas500.json
     config_marmitinhas.json
     config_marinados.json
     config_snacks.json

═══════════════════════════════════════════════

   SIGUIENTE PASO — Generar recetas:

   node crear_recetas.js configs/config_freezer500.json
   node crear_recetas.js configs/config_saladas500.json
   node crear_recetas.js configs/config_marmitinhas.json
   node crear_recetas.js configs/config_marinados.json
   node crear_recetas.js configs/config_snacks.json

═══════════════════════════════════════════════
`);