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

function stripJsonFences(s) {
  return (s ?? "").replace(/```json/gi, "").replace(/```/g, "").trim();
}

// ⏱️ Función vital para no quemar la API con las imágenes
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateImageNoText(prompt, tries = 2) {
  let lastErr;
  for (let t = 1; t <= tries; t++) {
    try {
      return await generateImage(
        `${prompt}. IMPORTANT: absolutely no text, no letters, no words, no numbers, photorealistic fitness photography, highly detailed, perfect human anatomy, cinematic gym lighting, 8k.`
      );
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

console.log("🚀 Iniciando MEGA GENERADOR: The Complete Home Workout Blueprint...");

// ==========================================
// FASE 1: DICCIONARIO MASIVO (CON CACHÉ)
// ==========================================
console.log("💪 Generando el super diccionario de ejercicios...");

const dictPath = path.join(workDir, "diccionario.json");
let diccionario = [];

if (fs.existsSync(dictPath)) {
  console.log("📁 Leyendo diccionario existente para no gastar API...");
  diccionario = JSON.parse(fs.readFileSync(dictPath, "utf8"));
} else {
  // Pedimos un JSON robusto que incluya las instrucciones para armar la librería automáticamente
  const promptDiccionario = `
  Devuélveme SOLO JSON válido sin backticks.
  Genera una base de datos de 80 ejercicios de peso corporal distribuidos así:
  - 17 Push (ej. wall push-up, handstand push-up)
  - 14 Pull (ej. door frame rows, muscle-up)
  - 18 Legs (ej. squat, pistol squat)
  - 16 Core (ej. dead bug, dragon flag)
  - 15 Cardio, Conditioning & Mobility
  
  Estructura estricta para cada objeto:
  [
    {
      "id": "squat",
      "nombre": "Sentadilla Clásica",
      "categoria": "Legs",
      "nivel": "Principiante",
      "musculos": "Cuádriceps, Glúteos",
      "instrucciones": "1. Mantén la espalda recta. 2. Baja hasta romper el paralelo.",
      "promptVisual": "Instrucciones en inglés para generar una FOTOGRAFÍA REALISTA profesional de este ejercicio."
    }
  ]
  `;
  const rawDict = await generateText("gemini-2.5-flash", promptDiccionario);
  try {
    diccionario = JSON.parse(stripJsonFences(rawDict));
    fs.writeFileSync(dictPath, JSON.stringify(diccionario, null, 2));
    console.log(`✅ Diccionario creado con ${diccionario.length} ejercicios.`);
  } catch (e) {
    console.error("❌ Falló el parseo del diccionario:", rawDict);
    process.exit(1);
  }
}

// ==========================================
// FASE 2: GENERACIÓN DE IMÁGENES FOTOREALISTAS
// ==========================================
console.log(`🎨 Generando/Verificando ${diccionario.length} fotos realistas...`);
for (let i = 0; i < diccionario.length; i++) {
  const ej = diccionario[i];
  const imgPath = path.join(imagesDir, `${ej.id}.png`);
  if (!fs.existsSync(imgPath)) {
    console.log(`[${i+1}/${diccionario.length}] Generando foto: ${ej.id}...`);
    try {
      const buf = await generateImageNoText(ej.promptVisual);
      fs.writeFileSync(imgPath, buf);
      console.log(`✅ Foto guardada: ${ej.id}.png`);
      await delay(3500); // Espera 3.5 segundos por seguridad
    } catch (e) {
      console.warn(`⚠️ Falló foto ${ej.id}:`, e.message);
    }
  }
}

// ==========================================
// FASE 3: GENERACIÓN DEL CONTENIDO (PARTES I a VIII)
// ==========================================
let masterParts = [];
console.log("✍️ Redactando las secciones del Blueprint...");

// Portada
masterParts.push(`# ${brief.title}\n## ${brief.subtitle}\n**Por ${brief.author}**\n\n<div class="pagebreak"></div>\n`);

// ── PARTE I: Foundations ──
console.log("Generando Parte I...");
const promptParte1 = `Escribe la "Parte I: Fundamentos" para un manual de fitness. Explica por qué el entrenamiento con peso corporal funciona (ciencia del ejercicio), los 7 métodos de sobrecarga progresiva sin pesas, y tablas de calentamiento/enfriamiento. Tono experto. REGLA ESTRICTA: Escribe todo en ESPAÑOL NEUTRO. Usa Markdown H1 para el título principal y H2 para subtítulos. Termina con <div class="pagebreak"></div>`;
masterParts.push(await generateText("gemini-2.5-flash", promptParte1) + "\n");

// ── PARTE II: Exercise Library (Generada por código, no por IA) ──
console.log("Ensamblando Parte II (Librería Visual)...");
masterParts.push(`# Parte II: Librería Completa de Ejercicios\n`);
masterParts.push(`Más de ${diccionario.length} movimientos clasificados con técnica estricta.\n\n`);

const categorias = [...new Set(diccionario.map(e => e.categoria))];
for (const cat of categorias) {
  // Traducir dinámicamente el nombre de la categoría al imprimirla
  const catTraducida = cat.replace(/Push/i, "Empuje (Push)")
                          .replace(/Pull/i, "Tirón (Pull)")
                          .replace(/Legs/i, "Piernas (Legs)")
                          .replace(/Core/i, "Abdomen (Core)");
                          
  masterParts.push(`## Ejercicios: ${catTraducida.toUpperCase()}\n`);
  const ejsCat = diccionario.filter(e => e.categoria === cat);
  
  for (const ej of ejsCat) {
    masterParts.push(`### ${ej.nombre}\n`);
    masterParts.push(`![](images/${ej.id}.png)\n`);
    masterParts.push(`* **Nivel:** ${ej.nivel}`);
    masterParts.push(`* **Músculos:** ${ej.musculos}`);
    masterParts.push(`* **Técnica:** ${ej.instrucciones}\n\n`); // Saltos de línea críticos
  }
}
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// ── PARTES III a VIII: Programas y Teoría ──
const secciones = [
  {
    titulo: "Parte III: Programa de 12 Semanas para Principiantes",
    prompt: `Escribe la Parte 3: Programa de 12 semanas para principiantes (3x/semana). Semanas 1-4, 5-8 y 9-12. Usa tablas Markdown ESTRICTAS (DEBES usar barras | Ejercicio | Series | Reps | y el separador |---|---|---|). Asegúrate de que los nombres de los días y explicaciones estén en ESPAÑOL. Termina con <div class="pagebreak"></div>`
  },
  {
    titulo: "Parte IV: Programa de 12 Semanas Intermedio",
    prompt: `Escribe la Parte 4: Programa Intermedio (Empuje/Tirón/Piernas), 4x/semana. Incluye HIIT Tabata. Usa tablas Markdown ESTRICTAS (con barras | y separadores |---|). Todo en ESPAÑOL. Termina con <div class="pagebreak"></div>`
  },
  {
    titulo: "Parte V: Progresiones Avanzadas de Calistenia",
    prompt: `Escribe la Parte 5: Progresiones avanzadas paso a paso para: Flexión a una mano, Sentadilla Pistol, Muscle-Up, y Flexión haciendo el pino (Handstand Push-Up). Usa listas numeradas y tiempos realistas. Todo en ESPAÑOL. Termina con <div class="pagebreak"></div>`
  },
  {
    titulo: "Parte VI: 4 Programas Especializados",
    prompt: `Escribe la Parte 6: 4 mini-rutinas. 1) Acelerador de Pérdida de Grasa. 2) Rutina Exprés Matutina de 20 Min. 3) Movilidad para Oficinistas. 4) Rutina Amigable con las Articulaciones (+40 años). Detalla las rutinas usando tablas Markdown ESTRICTAS o listas claras en ESPAÑOL. Termina con <div class="pagebreak"></div>`
  },
  {
    titulo: "Parte VII & VIII: Nutrición, Recuperación y Mentalidad",
    prompt: `Escribe las Partes 7 y 8. Nutrición: Cálculo de macros, TDEE, mejores proteínas. Recuperación: Sueño, Semanas de descarga (Deload), Hábitos de 66 días. Aviso médico final. Usa tablas Markdown ESTRICTAS para macros y proteínas. Todo en ESPAÑOL. Termina con <div class="pagebreak"></div>`
  }
];

for (const sec of secciones) {
  console.log(`Generando: ${sec.titulo}...`);
  const secPrompt = `Eres un experto elite en fitness redactando un manual para público hispanohablante. 
  
  Instrucción: ${sec.prompt}
  
  REGLAS CRÍTICAS Y ESTRICTAS:
  1. EL IDIOMA: Escribe TODO el contenido, descripciones, notas, rutinas y tablas estrictamente en ESPAÑOL NEUTRO.
  2. No escribas introducciones ni saludos, empieza directamente con el título H1 (# ${sec.titulo}).
  3. Usa Markdown avanzado para todo el formato.`;
  
  masterParts.push(await generateText("gemini-2.5-flash", secPrompt) + "\n");
}

// ==========================================
// FASE 4: GUARDAR MASTER
// ==========================================
const masterMd = masterParts.join("\n");
fs.writeFileSync(path.join(workDir, "master_es.md"), masterMd, "utf8");
console.log("✅ master_es.md guardado. ¡El mega manual está listo para compilarse a PDF!");