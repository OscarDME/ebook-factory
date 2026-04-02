import fs from "fs";
import path from "path";
import { generateText } from "../lib/gemini.js";

// ============================================================
// CONFIGURACIÓN INICIAL
// ============================================================
const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");
fs.mkdirSync(workDir, { recursive: true });

const idioma = brief.language || "Spanish";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

// Detectar tipo por el campo del brief o por el título
const esSnacks = (brief.tipo_contenido === "snacks") ||
                 brief.title.includes("SNACK") ||
                 brief.title.includes("Snack") ||
                 brief.title.includes("snack") ||
                 brief.title.includes("PRZEKĄS") ||
                 brief.title.includes("SVAČIN") ||
                 brief.title.includes("SNEK") ||
                 brief.title.includes("Snek") ||
                 brief.title.includes("SNAC") ||
                 brief.title.includes("ZAKUSKI") ||
                 brief.title.includes("GRICKALIC") ||
                 brief.title.includes("零食") ||
                 brief.title.includes("스낵") ||
                 brief.title.includes("ว่าง") ||
                 brief.title.includes("ΣΝΑΚ") ||
                 brief.title.includes("σνακ");

const tipo = esSnacks ? "snacks" : "rutinas_express";

const PB = '\n<div class="pagebreak"></div>\n';

console.log(`🚀 Generando Order Bump [${tipo.toUpperCase()}]: ${brief.title}`);
console.log(`🌍 Idioma: ${idioma.toUpperCase()}`);

// ============================================================
// REGLAS COMUNES A TODOS LOS PROMPTS
// ============================================================
const reglasComunesSnacks = `
REGLAS CRÍTICAS PARA LA RESPUESTA:
1. NO escribas introducciones, saludos ni frases tipo "Aquí tienes...".
2. Empieza DIRECTAMENTE con el contenido (primer H1).
3. NO incluyas <div class="pagebreak"></div> — yo los añado por código.
4. Usa SOLO H1 (#) para el título de la parte, H2 (##) para subtemas, H3 (###) para ítems individuales.
5. Las tablas DEBEN tener la fila separadora con guiones: |---|---|---|---|
6. TODO el texto (títulos, contenido, tablas, listas) debe estar en ${idioma.toUpperCase()} NATIVO.
7. No uses separadores "---" en el texto.
`;

const reglasComunesRutinas = `
REGLAS CRÍTICAS PARA LA RESPUESTA:
1. NO escribas introducciones, saludos ni frases tipo "Aquí tienes...".
2. Empieza DIRECTAMENTE con el contenido (primer H1).
3. NO incluyas <div class="pagebreak"></div> — yo los añado por código.
4. Usa SOLO H1 (#) para el título de la parte, H2 (##) para grupos, H3 (###) para rutinas individuales.
5. Las tablas DEBEN tener la fila separadora con guiones: |---|---|---|---|
6. TODO el texto (títulos, ejercicios, tablas) debe estar en ${idioma.toUpperCase()} NATIVO.
7. No uses separadores "---" en el texto.
`;

// ============================================================
// PROMPTS POR PARTES — SNACKS (4 llamadas separadas)
// ============================================================
const promptsSnacks = [
  {
    nombre: "Parte I: Por qué los snacks correctos cambian todo",
    prompt: `
Eres un nutricionista deportivo experto. Escribe la PARTE I de una guía premium de snacks saludables.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

Contenido de esta parte (solo H1 + desarrollo, NO incluyas las otras partes):

# PARTE I: [Título traducido al ${idioma}: "POR QUÉ LOS SNACKS CORRECTOS CAMBIAN TODO"]

## [Subtítulo: El impacto del picoteo incorrecto]
- Explica cómo el picoteo incorrecto sabotea la pérdida de grasa y el rendimiento deportivo
- Datos concretos y ejemplos reales

## [Subtítulo: La ciencia del hambre entre comidas]
- Explica glucosa en sangre, saciedad y cortisol
- Por qué el cuerpo pide snacks y cuándo hacerle caso

## [Subtítulo: Los 5 errores más comunes]
- Lista numerada con los 5 errores frecuentes al elegir snacks
- Para cada error, la solución práctica

## [Subtítulo: Cuándo y cómo hacer tu pausa de snack]
- Guía horaria: cuándo comer entre comidas según tu entrenamiento
- Señales del cuerpo que indican que necesitas un snack

${reglasComunesSnacks}
`
  },
  {
    nombre: "Parte II: Las 4 categorías de snacks (100 snacks)",
    prompt: `
Eres un nutricionista deportivo experto. Escribe la PARTE II de una guía premium de snacks saludables.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE II: [Título traducido al ${idioma}: "LAS 4 CATEGORÍAS DE SNACKS PERFECTOS"]

Crea exactamente 4 categorías con 25 snacks cada una (total = 100 snacks).

Para CADA categoría usa este formato:

## ⚡ [Nombre categoría en ${idioma}]
[Introducción de 2-3 líneas sobre esta categoría]

Luego una tabla Markdown ESTRICTA con TODOS los 25 snacks de esa categoría:

| # | Nombre del Snack | Ingredientes | Preparación | Proteína | Carbos | Grasas | Kcal | Tiempo |
|---|---|---|---|---|---|---|---|---|
| 1 | ... | ... | ... | ...g | ...g | ...g | ... | ... min |
[continúa hasta 25 filas]

Las 4 categorías son:
1. ⚡ [Traducir: SNACKS DE ENERGÍA RÁPIDA] — Pre-entreno o media mañana
2. 💪 [Traducir: SNACKS PROTEICOS] — Recuperación muscular
3. 🥗 [Traducir: SNACKS ANTI-HAMBRE] — Máxima saciedad, pocas calorías  
4. 🧠 [Traducir: SNACKS NOCTURNOS] — No arruinan el sueño ni la recuperación

IMPORTANTE: La tabla DEBE tener la fila de separadores |---|---|---|---|---|---|---|---|---|

${reglasComunesSnacks}
`
  },
  {
    nombre: "Parte III: Plan semanal de snacks",
    prompt: `
Eres un nutricionista deportivo experto. Escribe la PARTE III de una guía premium de snacks saludables.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE III: [Título traducido al ${idioma}: "TU PLAN SEMANAL DE SNACKS"]

## [Subtítulo: Tabla semanal]
Crea una tabla Markdown con el plan de snacks de lunes a domingo:

| Día | Snack Mañana | Snack Tarde |
|---|---|---|
| Lunes | ... | ... |
[continúa hasta domingo]

## [Subtítulo: Estrategia de Meal Prep dominical]
- Cómo preparar todos los snacks de la semana en 45 minutos el domingo
- Lista de contenedores y organización en nevera
- Qué snacks aguantan más días vs. cuáles hacer frescos

## [Subtítulo: Lista de compra semanal]
Tabla organizada por secciones del supermercado:

| Sección | Producto | Cantidad |
|---|---|---|
[rellena con 20-25 productos]

${reglasComunesSnacks}
`
  },
  {
    nombre: "Parte IV: Guía rápida de referencia",
    prompt: `
Eres un nutricionista deportivo experto. Escribe la PARTE IV (última parte) de una guía premium de snacks.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE IV: [Título traducido al ${idioma}: "GUÍA RÁPIDA DE REFERENCIA"]

## [Subtítulo: Top 10 snacks que puedes comprar ya listos]
- Lista de 10 productos que encuentras en cualquier supermercado
- Para cada uno: marca/tipo, macros aproximados, por qué es buena opción

## [Subtítulo: Snacks de emergencia (sin nevera, sin cocina)]
- 10 opciones para cuando estás fuera de casa o no tienes nada
- Formato de lista rápida con calorías aproximadas

## [Subtítulo: Las 5 reglas de oro del snacking inteligente]
- Lista numerada con las 5 reglas fundamentales
- Explicación práctica de cada una

## [Subtítulo: Aviso importante]
> Esta guía tiene fines informativos y educativos. No sustituye el consejo de un nutricionista o médico profesional. Consulta con un especialista de salud antes de realizar cambios significativos en tu alimentación.

${reglasComunesSnacks}
`
  }
];

// ============================================================
// PROMPTS POR PARTES — RUTINAS EXPRESS (4 llamadas separadas)
// ============================================================
const promptsRutinas = [
  {
    nombre: "Parte I: La filosofía de los 10 minutos",
    prompt: `
Eres un entrenador personal certificado. Escribe la PARTE I de una guía premium de rutinas express de 10 minutos.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE I: [Título traducido al ${idioma}: "LA FILOSOFÍA DE LOS 10 MINUTOS"]

## [Subtítulo: Por qué 10 minutos son suficientes]
- La ciencia del EPOC (Excess Post-exercise Oxygen Consumption)
- Estudios que demuestran que el entrenamiento corto e intenso funciona
- El mito del "si no entrenas 1 hora no sirve de nada"

## [Subtítulo: Cómo los 10 minutos crean el hábito inquebrantable]
- La teoría del mínimo viable de hábito
- Por qué es mejor 10 minutos todos los días que 60 minutos una vez a la semana
- El efecto bola de nieve de la constancia

## [Subtítulo: Cuándo y cómo encajar tu rutina express]
Tabla con 3 momentos del día:

| Momento | Ventajas | Tipo de rutina recomendada | Qué necesitas |
|---|---|---|---|
| Mañana (antes de ducharte) | ... | ... | ... |
| Mediodía (pausa laboral) | ... | ... | ... |
| Noche (antes de dormir) | ... | ... | ... |

## [Subtítulo: Cómo usar esta guía]
- Explicación rápida de cómo leer las tablas de ejercicios
- Qué significa cada columna (series, reps, descanso)
- Niveles de intensidad y cómo elegir el tuyo

${reglasComunesRutinas}
`
  },
  {
    nombre: "Parte II: Las 20 rutinas express",
    prompt: `
Eres un entrenador personal certificado. Escribe la PARTE II de una guía premium de rutinas express.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE II: [Título traducido al ${idioma}: "LAS 20 RUTINAS EXPRESS DE 10 MINUTOS"]

Crea 20 rutinas divididas en 4 grupos de 5. Para CADA rutina usa este formato exacto:

### [Nombre creativo de la rutina en ${idioma}]
**[Traducir: Objetivo]:** [descripción breve] | **[Traducir: Nivel]:** Principiante/Intermedio/Avanzado

| [Traducir: Ejercicio] | [Traducir: Series] | [Traducir: Reps/Tiempo] | [Traducir: Descanso] |
|---|---|---|---|
| [ejercicio 1] | [X] | [X reps / X seg] | [X seg] |
[4-6 ejercicios por rutina]

💡 **[Traducir: Tip del entrenador]:** [consejo práctico de 1 línea]

---

Los 4 grupos son:

## [Traducir: GRUPO A: RUTINAS DE FUERZA EXPRESS] (5 rutinas)
[5 rutinas con el formato de arriba]

## [Traducir: GRUPO B: RUTINAS CARDIO EXPLOSIVO] (5 rutinas)
[5 rutinas con el formato de arriba]

## [Traducir: GRUPO C: RUTINAS CORE Y ABDOMEN] (5 rutinas)
[5 rutinas con el formato de arriba]

## [Traducir: GRUPO D: RUTINAS DE MOVILIDAD Y RECUPERACIÓN] (5 rutinas)
[5 rutinas con el formato de arriba]

IMPORTANTE: Todos los ejercicios son sin equipo (solo peso corporal). Todos los nombres de ejercicios deben estar en ${idioma}.

${reglasComunesRutinas}
`
  },
  {
    nombre: "Parte III: Planificador semanal",
    prompt: `
Eres un entrenador personal certificado. Escribe la PARTE III de una guía premium de rutinas express.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE III: [Título traducido al ${idioma}: "PLANIFICADOR SEMANAL INTELIGENTE"]

## [Subtítulo: Los 3 escenarios de agenda]

### [Traducir: Escenario 1: Semana muy ocupada]
[Descripción de 2-3 líneas]

| Día | Rutina | Grupo | Minutos |
|---|---|---|---|
[Lunes a Domingo, algunos días "descanso"]

### [Traducir: Escenario 2: Semana normal]
[Descripción de 2-3 líneas]

| Día | Rutina | Grupo | Minutos |
|---|---|---|---|
[Lunes a Domingo]

### [Traducir: Escenario 3: Tengo algo más de tiempo]
[Descripción de 2-3 líneas]

| Día | Rutina | Grupo | Minutos |
|---|---|---|---|
[Lunes a Domingo, algunos días 20-30 min combinando rutinas]

## [Subtítulo: Cómo escalar progresivamente]
- De 10 a 20 minutos: cómo combinar 2 rutinas
- De 20 a 30 minutos: añadir una ronda extra
- Cuándo sabes que estás listo para escalar

## [Subtítulo: Señales de progreso]
- Lista de 8-10 señales físicas y de rendimiento que indican que estás avanzando
- Qué hacer cuando dejas de sentir el reto

${reglasComunesRutinas}
`
  },
  {
    nombre: "Parte IV: Emergencias y motivación",
    prompt: `
Eres un entrenador personal certificado. Escribe la PARTE IV (última) de una guía premium de rutinas express.
Libro: "${brief.title}" | Público: ${brief.audience} | Tono: ${brief.tone}

# PARTE IV: [Título traducido al ${idioma}: "GUÍA DE EMERGENCIA Y SISTEMA ANTI-EXCUSAS"]

## [Subtítulo: Las 5 excusas más comunes destruidas]
Para cada excusa: presenta la excusa exacta que se dice la gente, luego la respuesta directa y una acción inmediata.

1. "No tengo tiempo" → ...
2. "Estoy muy cansado" → ...
3. "No tengo equipo ni espacio" → ...
4. "Un día sin entrenar no pasa nada" → ...
5. "Mañana empiezo con más ganas" → ...

## [Subtítulo: La rutina de 5 minutos absoluta]
Para cuando de verdad no puedes ni con 10 minutos.

| [Traducir: Ejercicio] | [Traducir: Tiempo] |
|---|---|
[5-6 ejercicios de 30-45 segundos]

## [Subtítulo: Qué hacer si te saltas un día]
- El protocolo de "rebote" de 24 horas
- Por qué un día perdido no arruina nada
- Cómo volver sin culpa ni presión

## [Subtítulo: El sistema de racha — 21 días de compromiso]
Checklist de 21 días (formato tabla con casillas para marcar):

| Día | Fecha | Rutina hecha | Cómo me sentí (1-5) |
|---|---|---|---|
| Día 1 | _______ | ☐ | _____ |
[continúa hasta Día 21]

## [Subtítulo: Aviso médico]
> Esta guía tiene fines informativos. Consulta con un médico o fisioterapeuta antes de comenzar cualquier programa de ejercicio, especialmente si tienes lesiones previas o condiciones médicas.

${reglasComunesRutinas}
`
  }
];

// ============================================================
// GENERACIÓN POR PARTES CON PAGEBREAKS GARANTIZADOS
// ============================================================
const prompts = tipo === "snacks" ? promptsSnacks : promptsRutinas;

console.log(`📝 Generando ${prompts.length} partes por separado para garantizar estructura correcta...`);

// PORTADA (Parte 0) — siempre seguida de pagebreak para que buildPdf.js inyecte el TOC
let masterParts = [];
masterParts.push(`# ${brief.title}\n## ${brief.subtitle}\n**${brief.author}**`);
masterParts.push(PB); // <-- Este pagebreak es CRÍTICO: permite que buildPdf.js inyecte el índice aquí

// PARTES I-IV — cada una generada por separado y separada con pagebreak
for (let i = 0; i < prompts.length; i++) {
  const { nombre, prompt } = prompts[i];
  console.log(`\n⏳ [${i + 1}/${prompts.length}] Generando: ${nombre}...`);

  try {
    let contenido = await generateText("gemini-2.5-flash", prompt);

    // Limpieza defensiva: quitar pagebreaks que la IA pudiera haber metido igual
    contenido = contenido
      .replace(/<div class="pagebreak"><\/div>/gi, "")
      .replace(/```markdown/gi, "")
      .replace(/```/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    masterParts.push(contenido);
    masterParts.push(PB); // Pagebreak garantizado entre cada parte

    console.log(`✅ Parte ${i + 1} lista.`);
  } catch (error) {
    console.error(`❌ Error en parte ${i + 1}:`, error.message);
    process.exit(1);
  }
}

// ============================================================
// GUARDAR MASTER.MD
// ============================================================
const masterContent = masterParts.join("\n");
const masterFile = `master_${idiomaSlug}.md`;
const masterPath = path.join(workDir, masterFile);
fs.writeFileSync(masterPath, masterContent, "utf8");

// Verificación rápida de pagebreaks
const pbCount = (masterContent.match(/<div class="pagebreak"><\/div>/g) || []).length;
console.log(`\n✅ ¡Order Bump generado con éxito!`);
console.log(`📄 Archivo: ${masterPath}`);
console.log(`🔖 Pagebreaks encontrados: ${pbCount} (mínimo esperado: ${prompts.length + 1})`);
if (pbCount < 2) {
  console.warn(`⚠️  ADVERTENCIA: Pocos pagebreaks detectados. El índice podría no generarse correctamente.`);
}
console.log(`\n👉 Siguiente paso para generar el PDF:`);
console.log(`   node src/buildPdf.js ${briefPath}`);