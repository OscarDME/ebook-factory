import fs from "fs";
import path from "path";
import { generateText } from "../lib/gemini.js";

const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");
fs.mkdirSync(workDir, { recursive: true });

const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

console.log(`🚀 Generando Bono 100% Texto: ${brief.title} (${idioma.toUpperCase()})...`);

let masterParts = [];
masterParts.push(`# ${brief.title}\n## ${brief.subtitle}\n**${brief.author}**\n\n<div class="pagebreak"></div>\n`);

const promptMaestro = `
Eres un experto internacional escribiendo un Ebook premium sobre: "${brief.title} - ${brief.subtitle}".
El público objetivo es: ${brief.audience}. 
Tono: ${brief.tone}.

Escribe un manual completo estructurado en 4 PARTES MUY EXTENSAS.
Reglas obligatorias:
1. IDIOMA: Todo en ${idioma.toUpperCase()} nativo.
2. ESTRUCTURA: Usa Markdown avanzado (H1 para las partes, H2 para subtítulos, viñetas, blockquotes para notas importantes).
3. TABLAS: Incluye al menos 2 tablas comparativas o planes de acción usando el formato estricto de Markdown con la fila separadora (|---|---|).
4. Separa cada una de las 4 partes con el código exacto: <div class="pagebreak"></div>
5. NO incluyas introducciones como "Aquí tienes el manual", empieza directamente con el primer H1 (# Parte I: ...).
`;

async function crearBono() {
  try {
    const contenido = await generateText("gemini-2.5-flash", promptMaestro);
    masterParts.push(contenido + "\n");
    
    const masterFile = `master_${idiomaSlug}.md`;
    fs.writeFileSync(path.join(workDir, masterFile), masterParts.join("\n"), "utf8");
    console.log(`✅ ¡Bono generado con éxito en ${masterFile}!`);
  } catch (error) {
    console.error("❌ Falló la generación:", error);
  }
}

crearBono();