/**
 * setup_guias_ensaladas.js
 * 
 * Crea 4 ebooks tipo GUÍA (no recetario) para complementar el producto de ensaladas.
 * Son contenido educativo/informativo con capítulos y secciones.
 * 
 * USO:
 *   node setup_guias_ensaladas.js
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
// 1. Guía del Método "Capa por Capa"
// ============================================================
crear("products/guia_capa_por_capa/brief.json", {
  title: "Guía del Método Capa por Capa",
  subtitle: "Cómo Armar Ensaladas Perfectas Paso a Paso con Más de 50 Ingredientes Ideales",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 6, wordCount: 15000 },
  audience: "Personas que quieren ensaladas deliciosas sin aburrirse",
  tone: "Práctico, motivador, visual",
  ui: UI_ES
});

crear("configs/config_guia_capa.json", {
  productName: "Guía del Método Capa por Capa",
  language: "Español",
  outputDir: "src/data/guia_capa/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "El Método Capa por Capa: La Ciencia de una Ensalada Perfecta",
      sections: [
        "Por qué el orden importa: textura, sabor y presentación",
        "Las 6 capas fundamentales de una ensalada perfecta",
        "Errores comunes que arruinan tus ensaladas"
      ]
    },
    {
      title: "Capa 1 — La Base Verde",
      sections: [
        "Tipos de hojas verdes y cuándo usar cada una",
        "Cómo mezclar hojas para máximo sabor y textura",
        "Guía de 15 bases verdes con maridajes ideales"
      ]
    },
    {
      title: "Capa 2 — Las Verduras y Vegetales",
      sections: [
        "Verduras crudas vs asadas vs encurtidas",
        "Cortes que cambian el sabor: juliana, cubos, láminas",
        "Guía de temporada: qué vegetales usar en cada mes"
      ]
    },
    {
      title: "Capa 3 — La Proteína",
      sections: [
        "Proteínas animales: pollo, atún, huevo, camarones",
        "Proteínas vegetales: legumbres, tofu, tempeh, edamame",
        "Cómo preparar y marinar proteínas para ensalada"
      ]
    },
    {
      title: "Capa 4 — Los Crujientes y Toppings",
      sections: [
        "Frutos secos y semillas: cuáles usar y cómo tostarlos",
        "Croutons caseros, chips de verdura y otros crujientes",
        "Quesos, frutas deshidratadas y superfoods como toppings"
      ]
    },
    {
      title: "Capa 5 — El Aderezo Perfecto",
      sections: [
        "La fórmula mágica: ácido + grasa + sabor + sal",
        "10 aderezos clásicos que debes dominar",
        "Cómo crear tus propios aderezos únicos"
      ]
    },
    {
      title: "Bonus: Más de 50 Ingredientes Ideales para Combinar",
      sections: [
        "Lista completa de ingredientes por categoría",
        "Tabla de combinaciones ganadoras",
        "20 ensaladas ejemplo armadas capa por capa"
      ]
    }
  ]
});

// ============================================================
// 2. Guía de Organización, Meal Prep y Conservación
// ============================================================
crear("products/guia_meal_prep/brief.json", {
  title: "Guía de Organización, Meal Prep y Conservación",
  subtitle: "Trucos Profesionales para Preparar, Guardar y Conservar tus Ensaladas Toda la Semana",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 6, wordCount: 15000 },
  audience: "Personas ocupadas que quieren comer ensaladas toda la semana sin perder tiempo",
  tone: "Práctico, organizado, motivador",
  ui: UI_ES
});

crear("configs/config_guia_meal_prep.json", {
  productName: "Guía de Organización, Meal Prep y Conservación",
  language: "Español",
  outputDir: "src/data/guia_meal_prep/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "Organiza tu Cocina para el Éxito",
      sections: [
        "Los utensilios esenciales para meal prep de ensaladas",
        "Cómo organizar tu refrigerador para máxima frescura",
        "El sistema de contenedores perfecto"
      ]
    },
    {
      title: "Meal Prep Dominical: Tu Sesión de 2 Horas",
      sections: [
        "El plan paso a paso: lavar, cortar, almacenar",
        "Qué preparar primero y qué dejar para el final",
        "Plantilla semanal de prep con lista de compras"
      ]
    },
    {
      title: "Conservación de Verduras y Hojas Verdes",
      sections: [
        "Cómo lavar y secar lechuga para que dure 7-10 días",
        "El truco del papel toalla y el contenedor hermético",
        "Verduras que puedes cortar con anticipación y cuáles no"
      ]
    },
    {
      title: "Conservación de Proteínas y Granos",
      sections: [
        "Cocinar proteínas en batch: pollo, huevos, legumbres",
        "Granos y cereales: arroz, quinoa, pasta — prep y almacenamiento",
        "Tiempos de conservación seguros para cada ingrediente"
      ]
    },
    {
      title: "Aderezos y Toppings: Prepara y Guarda",
      sections: [
        "Aderezos que duran toda la semana (y cuáles no)",
        "Cómo almacenar frutos secos y semillas sin que se pongan rancios",
        "El truco de los toppings crujientes: prepararlos aparte"
      ]
    },
    {
      title: "Planificación Semanal Completa",
      sections: [
        "5 menús semanales de ensaladas diferentes cada día",
        "Lista de compras maestra para una semana de ensaladas",
        "Cómo rotar ingredientes para no aburrirte nunca"
      ]
    }
  ]
});

// ============================================================
// 3. Guía de Ensaladas en Frasco (Mason Jar)
// ============================================================
crear("products/guia_ensaladas_frasco/brief.json", {
  title: "Guía de Ensaladas en Frasco",
  subtitle: "La Técnica Exacta para Armar Ensaladas en Mason Jars para Llevar al Trabajo",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 6, wordCount: 15000 },
  audience: "Personas que llevan comida al trabajo y quieren opciones saludables y prácticas",
  tone: "Práctico, paso a paso, entusiasta",
  ui: UI_ES
});

crear("configs/config_guia_frasco.json", {
  productName: "Guía de Ensaladas en Frasco",
  language: "Español",
  outputDir: "src/data/guia_frasco/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "¿Por Qué Ensaladas en Frasco?",
      sections: [
        "Ventajas: frescura, portabilidad, cero desperdicio",
        "Frascos ideales: tamaños, materiales y dónde comprarlos",
        "El kit básico para empezar hoy mismo"
      ]
    },
    {
      title: "La Técnica Perfecta: Orden de las Capas",
      sections: [
        "Capa 1: El aderezo va hasta abajo (por qué es crucial)",
        "Capa 2: Ingredientes duros que no absorben (granos, legumbres)",
        "Capa 3: Proteína y verduras firmes en el medio",
        "Capa 4: Hojas verdes y toppings hasta arriba"
      ]
    },
    {
      title: "Conservación y Duración",
      sections: [
        "Cuántos días duran las ensaladas en frasco",
        "Qué ingredientes NUNCA poner en un frasco (y alternativas)",
        "Cómo sellar correctamente para máxima frescura"
      ]
    },
    {
      title: "30 Recetas de Ensaladas en Frasco",
      sections: [
        "10 ensaladas clásicas en frasco",
        "10 ensaladas proteicas para el gimnasio",
        "10 ensaladas internacionales en frasco"
      ]
    },
    {
      title: "Meal Prep de Frascos para Toda la Semana",
      sections: [
        "El método batch: prepara 5 frascos en 45 minutos",
        "Lista de compras semanal para frascos",
        "Calendario semanal con variedad garantizada"
      ]
    },
    {
      title: "Tips Avanzados y Trucos Pro",
      sections: [
        "Frascos calientes: ensaladas tibias para invierno",
        "Cómo transportar sin derrames",
        "Presentación: convierte tus frascos en regalos saludables"
      ]
    }
  ]
});

// ============================================================
// 4. Guía de Planificación de Alimentación con Ensaladas
// ============================================================
crear("products/guia_plan_ensaladas/brief.json", {
  title: "Guía de Planificación Alimentaria con Ensaladas",
  subtitle: "Cómo Organizar tu Alimentación Semanal con Ensaladas Nutritivas y Equilibradas",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 6, wordCount: 15000 },
  audience: "Personas que quieren mejorar su alimentación usando ensaladas como base de su dieta",
  tone: "Motivador, educativo, organizado",
  ui: UI_ES
});

crear("configs/config_guia_plan.json", {
  productName: "Guía de Planificación Alimentaria con Ensaladas",
  language: "Español",
  outputDir: "src/data/guia_plan/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "La Ensalada como Centro de tu Alimentación",
      sections: [
        "Por qué las ensaladas son la comida perfecta para cada día",
        "Mitos y verdades: ¿puedes vivir comiendo ensaladas?",
        "Cómo hacer ensaladas que realmente te llenen y satisfagan"
      ]
    },
    {
      title: "Nutrición Básica para Armar Ensaladas Completas",
      sections: [
        "Macronutrientes: proteínas, carbohidratos y grasas en tu ensalada",
        "Calorías por porción: cómo calcular sin obsesionarte",
        "Ensaladas para cada objetivo: bajar de peso, ganar músculo, mantener"
      ]
    },
    {
      title: "Planificación Semanal: 4 Planes Completos",
      sections: [
        "Plan 1: Semana de pérdida de peso (déficit calórico con ensaladas)",
        "Plan 2: Semana de ganancia muscular (ensaladas hiperproteicas)",
        "Plan 3: Semana vegetariana/vegana completa",
        "Plan 4: Semana de variedad internacional"
      ]
    },
    {
      title: "Listas de Compras Inteligentes",
      sections: [
        "Lista maestra: los 40 ingredientes que siempre debes tener",
        "Cómo comprar para toda la semana sin desperdiciar",
        "Presupuesto semanal: ensaladas gourmet con menos de $30"
      ]
    },
    {
      title: "Ensaladas para Cada Momento del Día",
      sections: [
        "Ensaladas para desayuno: sí, existen y son deliciosas",
        "Ensaladas como almuerzo principal: llenadores y nutritivos",
        "Ensaladas para la cena: ligeras pero satisfactorias"
      ]
    },
    {
      title: "Manteniendo el Hábito: No Abandonar la Ensalada",
      sections: [
        "Cómo no aburrirte: el sistema de rotación de sabores",
        "Ensaladas para eventos sociales y reuniones",
        "Tu reto de 30 días: una ensalada diferente cada día"
      ]
    }
  ]
});

console.log(`
🎉 ═══════════════════════════════════════════
   4 GUÍAS DE ENSALADAS CREADAS:

   products/
     guia_capa_por_capa/brief.json     ← Método Capa por Capa
     guia_meal_prep/brief.json          ← Organización y Meal Prep
     guia_ensaladas_frasco/brief.json   ← Ensaladas en Frasco
     guia_plan_ensaladas/brief.json     ← Planificación Alimentaria

═══════════════════════════════════════════════

   PIPELINE COMPLETO:

   node generador_recetario.js products/guia_capa_por_capa/brief.json
   node generador_recetario.js products/guia_meal_prep/brief.json
   node generador_recetario.js products/guia_ensaladas_frasco/brief.json
   node generador_recetario.js products/guia_plan_ensaladas/brief.json

   node buildPdf.js products/guia_capa_por_capa/brief.json
   node buildPdf.js products/guia_meal_prep/brief.json
   node buildPdf.js products/guia_ensaladas_frasco/brief.json
   node buildPdf.js products/guia_plan_ensaladas/brief.json

   node traducir_recetario.js products/guia_capa_por_capa --skip-pdf --concurrency 3
   node traducir_recetario.js products/guia_meal_prep --skip-pdf --concurrency 3
   node traducir_recetario.js products/guia_ensaladas_frasco --skip-pdf --concurrency 3
   node traducir_recetario.js products/guia_plan_ensaladas --skip-pdf --concurrency 3

   node nuclear_fix.js
   node traducir_recetario.js products/guia_capa_por_capa --solo-pdf
   node traducir_recetario.js products/guia_meal_prep --solo-pdf
   node traducir_recetario.js products/guia_ensaladas_frasco --solo-pdf
   node traducir_recetario.js products/guia_plan_ensaladas --solo-pdf

═══════════════════════════════════════════════
`);