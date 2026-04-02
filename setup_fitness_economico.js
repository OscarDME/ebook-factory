/**
 * setup_fitness_economico.js
 * 
 * PRODUCTO: 500 Recetas Fitness Económicas
 * 
 * PRINCIPAL:
 *   products/fit_recetas/         — 500 recetas fitness económicas
 *   products/fit_lista_compras/   — Lista de compras inteligente (guía)
 *   products/fit_programa/        — Programa de alimentación (guía)
 * 
 * BONOS:
 *   products/fit_snacks/          — Guía de Snacks Saludables y Económicos
 *   products/fit_plan_semanal/    — Plan de Organización Semanal
 *   products/fit_sustituciones/   — Lista Inteligente de Sustituciones
 * 
 * USO:
 *   node setup_fitness_economico.js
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
// 1. PRINCIPAL: 500 Recetas Fitness Económicas
// ============================================================
crear("products/fit_recetas/brief.json", {
  title: "500 Recetas Fitness Prácticas y Económicas",
  subtitle: "Recetas Rápidas para Pérdida de Peso y Aumento de Masa Muscular",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  recipesDir: "../../src/data/fit_recetas/generated",
  target: { pages: 600 },
  ui: UI_ES
});

crear("configs/config_fit_recetas.json", {
  productName: "500 Recetas Fitness Prácticas y Económicas",
  language: "Español",
  outputDir: "src/data/fit_recetas/generated",
  generateImages: false,
  blocks: [
    {
      name: "Desayunos para Pérdida de Peso",
      sections: ["Desayunos Bajos en Calorías", "Smoothies Quema Grasa", "Avenas y Porridges Light", "Tortillas y Huevos Fit", "Tostadas Ligeras"],
      recipesPerSection: 10
    },
    {
      name: "Desayunos para Ganar Masa",
      sections: ["Desayunos Hipercalóricos Saludables", "Batidos de Alto Contenido Proteico", "Pancakes y Waffles Proteicos", "Bowls Energéticos", "Desayunos con Avena y Proteína"],
      recipesPerSection: 10
    },
    {
      name: "Almuerzos para Pérdida de Peso",
      sections: ["Ensaladas Completas Bajas en Calorías", "Sopas y Cremas Light", "Wraps y Sandwiches Ligeros", "Bowls de Verduras y Proteína", "Platos con Pollo y Pavo Light"],
      recipesPerSection: 10
    },
    {
      name: "Almuerzos para Ganar Masa",
      sections: ["Platos con Arroz y Pollo", "Pastas Proteicas", "Carnes con Acompañamientos Calóricos", "Legumbres y Granos Energéticos", "Bowls Completos de Volumen"],
      recipesPerSection: 10
    },
    {
      name: "Cenas para Pérdida de Peso",
      sections: ["Cenas de Menos de 300 Calorías", "Sopas Ligeras Nocturnas", "Ensaladas Tibias para Cenar", "Pescados y Mariscos Light", "Vegetales Gratinados Fit"],
      recipesPerSection: 10
    },
    {
      name: "Cenas para Ganar Masa",
      sections: ["Cenas Calóricas con Proteína", "Pastas Nocturnas Proteicas", "Carnes Rojas y Guisos", "Tortillas y Omelettes Cargados", "Cenas Rápidas de Alto Rendimiento"],
      recipesPerSection: 10
    },
    {
      name: "Snacks y Meriendas Fitness",
      sections: ["Snacks de Menos de 100 Calorías", "Snacks Proteicos Rápidos", "Barritas y Bolitas Energéticas", "Dips y Untables Saludables", "Frutas Preparadas con Proteína"],
      recipesPerSection: 10
    },
    {
      name: "Bebidas y Batidos Fitness",
      sections: ["Batidos Pre-Entrenamiento", "Batidos Post-Entrenamiento", "Aguas Saborizadas Detox", "Cafés y Tés Fitness", "Smoothies de Recuperación"],
      recipesPerSection: 10
    },
    {
      name: "Meal Prep y Batch Cooking",
      sections: ["Recetas para Preparar el Domingo", "Comidas que se Congelan Bien", "Proteínas en Batch", "Acompañamientos para Toda la Semana", "Salsas y Aderezos para Guardar"],
      recipesPerSection: 10
    },
    {
      name: "Recetas Express (Menos de 15 min)",
      sections: ["Desayunos en 5 Minutos", "Almuerzos Rápidos de Oficina", "Cenas de Emergencia Fitness", "Snacks Instantáneos", "Batidos en 2 Minutos"],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 2. LISTA DE COMPRAS INTELIGENTE (guía)
// ============================================================
crear("products/fit_lista_compras/brief.json", {
  title: "Lista de Compras Fitness Inteligente",
  subtitle: "Qué Comprar en el Supermercado para Comer Sano, Ahorrar Dinero y No Desperdiciar",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 5, wordCount: 12000 },
  audience: "Personas fitness con presupuesto limitado",
  tone: "Práctico, directo, con listas y tablas",
  ui: UI_ES
});

crear("configs/config_fit_lista_compras.json", {
  productName: "Lista de Compras Fitness Inteligente",
  language: "Español",
  outputDir: "src/data/fit_lista_compras/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "Los Básicos que Siempre Debes Tener",
      sections: [
        "Las 30 proteínas más económicas del supermercado (con precio por gramo de proteína)",
        "Carbohidratos inteligentes: cuáles comprar y cuáles evitar",
        "Grasas saludables baratas: aceites, frutos secos, semillas"
      ]
    },
    {
      title: "Cómo Organizar tu Lista por Secciones del Súper",
      sections: [
        "Sección de carnes y pescados: qué cortes comprar para ahorrar",
        "Frutas y verduras: de temporada vs importadas (ahorra hasta 60%)",
        "Pasillo de granos, legumbres y conservas: tu arsenal secreto"
      ]
    },
    {
      title: "Plantillas de Lista de Compras Semanales",
      sections: [
        "Lista semanal para pérdida de peso (presupuesto: $25-35)",
        "Lista semanal para ganancia muscular (presupuesto: $35-50)",
        "Lista semanal vegetariana fitness (presupuesto: $20-30)"
      ]
    },
    {
      title: "Trucos para Ahorrar sin Sacrificar Calidad",
      sections: [
        "Marcas blancas vs marcas premium: qué vale la pena y qué no",
        "Comprar a granel: cuándo sí y cuándo no conviene",
        "Congelar inteligentemente: qué comprar en oferta y guardar"
      ]
    },
    {
      title: "Tu Despensa Fitness Perfecta",
      sections: [
        "Inventario ideal: qué tener siempre en casa",
        "Especias y condimentos que transforman cualquier receta fitness",
        "Suplementos básicos vs innecesarios: dónde invertir tu dinero"
      ]
    }
  ]
});

// ============================================================
// 3. PROGRAMA DE ALIMENTACIÓN (guía)
// ============================================================
crear("products/fit_programa/brief.json", {
  title: "Programa de Alimentación Fitness",
  subtitle: "Plan Estructurado de Comidas para Organizar tu Semana y Alcanzar tus Objetivos",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 6, wordCount: 15000 },
  audience: "Personas que van al gimnasio y necesitan un plan de comidas claro",
  tone: "Motivador, estructurado, con tablas y planes concretos",
  ui: UI_ES
});

crear("configs/config_fit_programa.json", {
  productName: "Programa de Alimentación Fitness",
  language: "Español",
  outputDir: "src/data/fit_programa/generated",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "Calcula tus Necesidades: TDEE y Macros",
      sections: [
        "Cómo calcular tu gasto calórico diario (TDEE) paso a paso",
        "Distribución de macros para pérdida de peso vs ganancia muscular",
        "Tabla de calorías y macros por peso corporal y nivel de actividad"
      ]
    },
    {
      title: "Plan de 4 Semanas para Pérdida de Peso",
      sections: [
        "Semana 1-2: Fase de adaptación (déficit moderado)",
        "Semana 3-4: Fase de aceleración (déficit más agresivo)",
        "Menú diario completo con horarios de comida"
      ]
    },
    {
      title: "Plan de 4 Semanas para Ganar Masa Muscular",
      sections: [
        "Semana 1-2: Superávit calórico controlado",
        "Semana 3-4: Carga progresiva con nutrición",
        "Menú diario completo con timing de proteínas"
      ]
    },
    {
      title: "Timing Nutricional y Entrenamiento",
      sections: [
        "Qué comer 1-2 horas antes de entrenar",
        "La ventana anabólica: qué comer dentro de los 45 min post-entreno",
        "Comidas en días de descanso vs días de entrenamiento"
      ]
    },
    {
      title: "Plantillas Semanales Imprimibles",
      sections: [
        "Plantilla de menú semanal en blanco para personalizar",
        "Plantilla de seguimiento de macros diarios",
        "Plantilla de progreso semanal (peso, medidas, energía)"
      ]
    },
    {
      title: "Preguntas Frecuentes y Ajustes",
      sections: [
        "¿Qué hacer si llegas a un estancamiento (plateau)?",
        "Cómo adaptar el plan si comes fuera de casa o viajas",
        "Cheat meals: cómo incluirlos sin arruinar tu progreso"
      ]
    }
  ]
});

// ============================================================
// 4. BONO: Guía de Snacks Saludables y Económicos
// ============================================================
crear("products/fit_snacks/brief.json", {
  title: "Guía de Snacks Saludables y Económicos",
  subtitle: "Recetas Rápidas para Evitar la Comida Chatarra y Mantenerte en Forma",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "recetario",
  tocTitle: "Índice",
  skipBlockPages: true,
  recipesDir: "../../src/data/fit_bonos/generated/snacks",
  target: { pages: 80 },
  ui: UI_ES
});

crear("configs/config_fit_snacks.json", {
  productName: "Guía de Snacks Saludables y Económicos",
  language: "Español",
  outputDir: "src/data/fit_bonos/generated/snacks",
  generateImages: false,
  blocks: [
    {
      name: "Snacks Saludables y Económicos",
      sections: [
        "Snacks Dulces de Menos de $1",
        "Snacks Salados de Menos de $1",
        "Snacks Proteicos para la Oficina",
        "Snacks Pre-Entrenamiento Rápidos",
        "Snacks Nocturnos sin Culpa"
      ],
      recipesPerSection: 10
    }
  ]
});

// ============================================================
// 5. BONO: Plan de Organización Semanal
// ============================================================
crear("products/fit_plan_semanal/brief.json", {
  title: "Plan de Organización Semanal Fitness",
  subtitle: "Sistema Sencillo para Planificar Comidas y Entrenamientos de la Semana",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 4, wordCount: 10000 },
  audience: "Personas ocupadas que quieren organizar comida y ejercicio",
  tone: "Práctico, motivador, con plantillas y ejemplos",
  ui: UI_ES
});

crear("configs/config_fit_plan_semanal.json", {
  productName: "Plan de Organización Semanal Fitness",
  language: "Español",
  outputDir: "src/data/fit_bonos/generated/plan_semanal",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "El Sistema de Organización en 3 Pasos",
      sections: [
        "Paso 1: Define tus comidas principales y snacks del lunes al domingo",
        "Paso 2: Haz tu lista de compras basada en el menú",
        "Paso 3: Prepara en batch el domingo para toda la semana"
      ]
    },
    {
      title: "Combina Comidas y Entrenamientos",
      sections: [
        "Cómo alinear tu nutrición con tu rutina de ejercicios",
        "Días de entrenamiento: más carbohidratos y proteína",
        "Días de descanso: más grasas saludables y menos calorías"
      ]
    },
    {
      title: "4 Plantillas Semanales Completas",
      sections: [
        "Plantilla para principiantes (3 entrenamientos/semana)",
        "Plantilla para intermedios (4-5 entrenamientos/semana)",
        "Plantilla para avanzados (6 entrenamientos/semana)",
        "Plantilla para personas con horarios irregulares"
      ]
    },
    {
      title: "Herramientas y Seguimiento",
      sections: [
        "Tabla de seguimiento semanal (imprimible)",
        "Cómo evaluar tu progreso cada semana",
        "Ajustes semanales: qué cambiar y cuándo"
      ]
    }
  ]
});

// ============================================================
// 6. BONO: Lista Inteligente de Sustituciones
// ============================================================
crear("products/fit_sustituciones/brief.json", {
  title: "Lista Inteligente de Sustituciones",
  subtitle: "Cómo Cambiar Ingredientes sin Perder Sabor ni Salirse de la Dieta",
  author: "",
  language: "Español",
  theme: "recetario",
  tipo: "guia",
  tocTitle: "Índice",
  target: { chapters: 5, wordCount: 12000 },
  audience: "Personas que necesitan alternativas cuando no encuentran ingredientes",
  tone: "Práctico, con muchas tablas y ejemplos claros",
  ui: UI_ES
});

crear("configs/config_fit_sustituciones.json", {
  productName: "Lista Inteligente de Sustituciones",
  language: "Español",
  outputDir: "src/data/fit_bonos/generated/sustituciones",
  generateImages: false,
  isGuide: true,
  chapters: [
    {
      title: "Sustituciones de Proteínas",
      sections: [
        "Tabla completa: si no tienes pollo, usa... (20+ opciones)",
        "Alternativas vegetales: legumbres, tofu, tempeh, seitán",
        "Proteínas económicas que rinden igual que las caras"
      ]
    },
    {
      title: "Sustituciones de Carbohidratos",
      sections: [
        "Arroz blanco → quinoa, cuscús, bulgur, arroz integral",
        "Pan → tortillas, wraps, lechuga, pan de avena casero",
        "Pasta → fideos de calabacín, pasta integral, pasta de legumbres"
      ]
    },
    {
      title: "Sustituciones de Grasas y Aceites",
      sections: [
        "Aceite de oliva → aceite de coco, aguacate, ghee",
        "Mantequilla → puré de plátano, yogur griego, applesauce",
        "Frutos secos: tabla de intercambio por valor nutricional"
      ]
    },
    {
      title: "Sustituciones de Lácteos y Huevos",
      sections: [
        "Leche → bebidas vegetales (cuál elegir para cada receta)",
        "Yogur → alternativas veganas y opciones caseras",
        "Huevos → semillas de chía, lino, banana, tofu sedoso"
      ]
    },
    {
      title: "Tabla Maestra de Sustituciones Rápidas",
      sections: [
        "Las 50 sustituciones más útiles en una sola tabla",
        "Sustituciones por alergia: gluten, lácteos, frutos secos, soya",
        "Sustituciones por presupuesto: opciones baratas que funcionan igual"
      ]
    }
  ]
});

console.log(`
🎉 ═══════════════════════════════════════════
   PRODUCTO FITNESS ECONÓMICO CREADO:

   products/
     fit_recetas/brief.json          ← 500 recetas fitness económicas
     fit_lista_compras/brief.json    ← Lista de compras (guía)
     fit_programa/brief.json         ← Programa alimentación (guía)
     fit_snacks/brief.json           ← Bono: snacks económicos (recetario 50)
     fit_plan_semanal/brief.json     ← Bono: plan semanal (guía)
     fit_sustituciones/brief.json    ← Bono: sustituciones (guía)

═══════════════════════════════════════════════

   PIPELINE COMPLETO:

   # Generar recetas (recetarios)
   node crear_recetas.js configs/config_fit_snacks.json
   node crear_recetas.js configs/config_fit_recetas.json

   # Generar guías
   node generador_guia.js configs/config_fit_lista_compras.json products/fit_lista_compras/brief.json
   node generador_guia.js configs/config_fit_programa.json products/fit_programa/brief.json
   node generador_guia.js configs/config_fit_plan_semanal.json products/fit_plan_semanal/brief.json
   node generador_guia.js configs/config_fit_sustituciones.json products/fit_sustituciones/brief.json

   # Generar MDs de recetarios
   node generador_recetario.js products/fit_snacks/brief.json
   node generador_recetario.js products/fit_recetas/brief.json

   # PDFs en español
   node buildPdf.js products/fit_recetas/brief.json
   node buildPdf.js products/fit_lista_compras/brief.json
   node buildPdf.js products/fit_programa/brief.json
   node buildPdf.js products/fit_snacks/brief.json
   node buildPdf.js products/fit_plan_semanal/brief.json
   node buildPdf.js products/fit_sustituciones/brief.json

   # Traducir a 11 idiomas
   node traducir_recetario.js products/fit_recetas --skip-pdf --concurrency 3
   node traducir_recetario.js products/fit_lista_compras --skip-pdf --concurrency 3
   node traducir_recetario.js products/fit_programa --skip-pdf --concurrency 3
   node traducir_recetario.js products/fit_snacks --skip-pdf --concurrency 3
   node traducir_recetario.js products/fit_plan_semanal --skip-pdf --concurrency 3
   node traducir_recetario.js products/fit_sustituciones --skip-pdf --concurrency 3

   # Fix y PDFs
   node nuclear_fix.js
   node traducir_recetario.js products/fit_recetas --solo-pdf
   node traducir_recetario.js products/fit_lista_compras --solo-pdf
   node traducir_recetario.js products/fit_programa --solo-pdf
   node traducir_recetario.js products/fit_snacks --solo-pdf
   node traducir_recetario.js products/fit_plan_semanal --solo-pdf
   node traducir_recetario.js products/fit_sustituciones --solo-pdf

   # Renombrar PDFs
   node renombrar_pdfs.js

═══════════════════════════════════════════════
`);