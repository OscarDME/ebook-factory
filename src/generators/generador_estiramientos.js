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

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

function stripJsonFences(s) {
  return (s ?? "").replace(/```json/gi, "").replace(/```/g, "").trim();
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 🔥 MOTOR DE IMÁGENES BLINDADO CONTRA DIBUJOS 🔥
async function generateImageNoText(prompt, tries = 2) {
  let lastErr;
  for (let t = 1; t <= tries; t++) {
    try {
      return await generateImage(
        `${prompt}. IMPORTANT: REAL HUMAN PERSON, photorealistic fitness photography, highly detailed, perfect human anatomy, cinematic gym lighting, 8k. ABSOLUTELY NO ILLUSTRATIONS, NO CARTOONS, NO 3D RENDERS, NO DRAWINGS. Absolutely no text, no letters, no words, no numbers.`
      );
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

console.log(`🚀 Iniciando Generador de Bono: Estiramientos (${idioma.toUpperCase()})...`);

// ==========================================
// FASE 1: DICCIONARIO DE ESTIRAMIENTOS
// ==========================================
const dictPath = path.join(workDir, "diccionario_estiramientos.json");
let diccionario = [];

if (fs.existsSync(dictPath)) {
  console.log("📁 Leyendo diccionario de estiramientos existente...");
  diccionario = JSON.parse(fs.readFileSync(dictPath, "utf8"));
} else {
  console.log("💪 Generando base de datos de 12 estiramientos clave...");
  const promptDiccionario = `
  Devuélveme SOLO JSON válido sin backticks.
  Genera una base de datos de 12 ejercicios de estiramiento y movilidad articular fundamentales para prevenir lesiones (ej. Cobra, Child's pose, estiramiento de isquiotibiales, etc.).
  
  Estructura estricta para cada objeto:
  [
    {
      "id": "nombre_en_ingles_sin_espacios",
      "nombre": "Nombre Real en ${idioma}",
      "categoria": "Movilidad",
      "nivel": "Nivel en ${idioma}",
      "musculos": "Músculos implicados en ${idioma}",
      "instrucciones": "Técnica paso a paso en ${idioma}",
      "promptVisual": "Instrucciones en INGLÉS para generar una FOTOGRAFÍA REALISTA profesional de una persona real haciendo este estiramiento."
    }
  ]
  `;
  const rawDict = await generateText("gemini-2.5-flash", promptDiccionario);
  try {
    diccionario = JSON.parse(stripJsonFences(rawDict));
    fs.writeFileSync(dictPath, JSON.stringify(diccionario, null, 2));
    console.log(`✅ Diccionario creado con ${diccionario.length} estiramientos.`);
  } catch (e) {
    console.error("❌ Falló el parseo del diccionario:", rawDict);
    process.exit(1);
  }
}

// ==========================================
// FASE 2: GENERACIÓN DE IMÁGENES REALISTAS
// ==========================================
console.log(`🎨 Escaneando imágenes para los ${diccionario.length} estiramientos...`);
for (let i = 0; i < diccionario.length; i++) {
  const ej = diccionario[i];
  const imgPath = path.join(imagesDir, `${ej.id}.png`);
  if (!fs.existsSync(imgPath)) {
    console.log(`[${i+1}/${diccionario.length}] 📸 Generando foto REALISTA: ${ej.id}...`);
    try {
      const buf = await generateImageNoText(ej.promptVisual);
      fs.writeFileSync(imgPath, buf);
      console.log(`✅ Foto guardada: ${ej.id}.png`);
      await delay(3500);
    } catch (e) {
      console.warn(`⚠️ Falló foto ${ej.id}:`, e.message);
    }
  }
}

// ==========================================
// FASE 3: REDACCIÓN DINÁMICA DE CONTENIDO
// ==========================================
let masterParts = [];
console.log("✍️ Redactando las secciones del Bono...");

// Portada
masterParts.push(`# ${brief.title}\n## ${brief.subtitle}\n**Por ${brief.author}**\n\n<div class="pagebreak"></div>\n`);

// Parte I: Teoría
console.log("Generando Parte I: Teoría...");
const promptParte1 = `Escribe la "Parte I: La Ciencia de la Flexibilidad" para un manual de fitness. Explica la diferencia entre estiramiento dinámico y estático, por qué previenen lesiones y cómo la fascia afecta la movilidad. REGLA ESTRICTA: Escribe todo en ${idioma.toUpperCase()} nativo. Usa Markdown H1 para el título principal y H2 para subtítulos. No pongas introducciones. Termina con <div class="pagebreak"></div>`;
masterParts.push(await generateText("gemini-2.5-flash", promptParte1) + "\n");

// Parte II: Catálogo Visual de Estiramientos
console.log("Ensamblando Parte II: Rutina Visual...");
masterParts.push(`# Parte II: Rutina Visual de Estiramientos\n\n`);

for (const ej of diccionario) {
  masterParts.push(`### ${ej.nombre}\n`);
  masterParts.push(`![](images/${ej.id}.png)\n`);
  // 🔥 AQUÍ ESTÁ EL ARREGLO PARA QUE EL TEXTO NO SE ROMPA 🔥
  masterParts.push(`* 📊 **Nivel:** ${ej.nivel}\n`);
  masterParts.push(`* 🎯 **Músculos:** ${ej.musculos}\n`);
  const instruccionesLimpias = (ej.instrucciones || "N/A").replace(/\n/g, "<br>");
  masterParts.push(`* 💡 **Técnica:** ${instruccionesLimpias}\n\n`);
}
masterParts.push(`\n<div class="pagebreak"></div>\n`);

// Parte III: Rutinas de Aplicación
console.log("Generando Parte III: Rutinas de Aplicación...");
const promptParte3 = `Escribe la "Parte III: Protocolos de Estiramiento". Crea 2 tablas Markdown estrictas: 1) "Calentamiento Dinámico Pre-Entrenamiento" (5 mins). 2) "Recuperación Estática Post-Entrenamiento" (10 mins). Explica cómo combinar los ejercicios. REGLA ESTRICTA: Escribe todo en ${idioma.toUpperCase()} nativo. Usa H1. Si haces una tabla, TIENES QUE poner la fila separadora (|---|---|). Termina con un aviso médico y <div class="pagebreak"></div>`;
masterParts.push(await generateText("gemini-2.5-flash", promptParte3) + "\n");

// ==========================================
// FASE 4: GUARDAR MASTER
// ==========================================
const masterFile = `master_${idiomaSlug}.md`;
const masterMd = masterParts.join("\n");
fs.writeFileSync(path.join(workDir, masterFile), masterMd, "utf8");
console.log(`✅ ${masterFile} guardado. ¡El bono de estiramientos está listo para compilarse a PDF!`);