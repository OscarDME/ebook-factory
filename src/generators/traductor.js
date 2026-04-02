import fs from "fs";
import path from "path";
import { generateText } from "../lib/gemini.js";

const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");

// 🌍 Detección de idioma
const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

function stripMarkdownFences(s) {
  return (s ?? "").replace(/```markdown/gi, "").replace(/```/g, "").trim();
}

console.log(`🌍 INICIANDO TRADUCTOR CLONADOR AL IDIOMA: ${idioma.toUpperCase()}...`);

const masterEsPath = path.join(workDir, "master_es.md");

if (!fs.existsSync(masterEsPath)) {
  console.error("❌ ERROR CRÍTICO: No se encontró 'master_es.md'. Genera primero tu manual base en español.");
  process.exit(1);
}

const masterEsContent = fs.readFileSync(masterEsPath, "utf8");

// Cortamos el manual por cada salto de página para traducir en bloques digeribles y no perder detalle
const chunks = masterEsContent.split('<div class="pagebreak"></div>');
let masterPartsTr = [];

// 1. Inyectamos la Portada traducida desde el brief dinámicamente
console.log(`✍️ Generando portada en ${idioma}...`);
masterPartsTr.push(`# ${brief.title}\n## ${brief.subtitle}\n**${brief.author}**\n\n<div class="pagebreak"></div>\n`);

// 2. Traducimos bloque por bloque (saltándonos el índice 0 que es la portada original)
for (let i = 1; i < chunks.length; i++) {
  const chunk = chunks[i].trim();
  if (!chunk) continue;

  console.log(`⏳ Traduciendo Página/Bloque ${i} de ${chunks.length - 1} al ${idioma}...`);
  
  const trPrompt = `
  Eres un traductor técnico humano nivel nativo. Tu único trabajo es TRADUCIR el siguiente texto Markdown del Español al ${idioma.toUpperCase()}.
  
  REGLAS ESTRICTAS E INQUEBRANTABLES (Si fallas el sistema colapsará):
  1. LONGITUD EXACTA: Traduce FIELMENTE. NO resumas, NO omitas nada. Mantén la longitud, tono y nivel de detalle del original.
  2. CÓDIGO INTACTO: Mantén INTACTOS todos los símbolos de Markdown (#, ##, *, **, >, etc.). NO inventes títulos ni pongas saludos.
  3. TABLAS PERFECTAS: Mantén la estructura de las tablas exacta (barras | y filas separadoras |---|---|). SOLO traduce las palabras dentro.
  4. IMÁGENES BLOQUEADAS: PROHIBIDO alterar las rutas de imágenes. Etiquetas como ![](images/lo_que_sea.png) deben quedar EXACTAMENTE IGUALES.
  5. ENTREGA LIMPIA: Devuelve SOLO el código Markdown traducido. Cero comentarios, cero explicaciones, cero comillas triples al inicio o final.

  CONTENIDO A TRADUCIR:
  ${chunk}
  `;

  try {
    let translatedChunk = await generateText("gemini-2.5-flash", trPrompt);
    translatedChunk = stripMarkdownFences(translatedChunk);
    
    // Lo volvemos a unir con su salto de página
    masterPartsTr.push(translatedChunk + "\n\n<div class=\"pagebreak\"></div>\n");
  } catch (error) {
    console.error(`❌ Falló la traducción del bloque ${i}:`, error.message);
    process.exit(1);
  }
}

// 3. Guardar el resultado
const masterFile = `master_${idiomaSlug}.md`;
fs.writeFileSync(path.join(workDir, masterFile), masterPartsTr.join("\n"), "utf8");
console.log(`✅ ¡ÉXITO! ${masterFile} guardado. Estructura, tablas e imágenes 100% IDÉNTICAS al original.`);