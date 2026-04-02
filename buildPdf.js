import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";
import { marked } from "marked";

const briefPath = process.argv[2];
const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));

const baseDir = path.dirname(briefPath);
const workDir = path.join(baseDir, "work");
const buildDir = path.join(workDir, "build");

fs.mkdirSync(buildDir, { recursive: true });

// 🌍 Detectar idioma dinámicamente
const idioma = brief.language || "Español";
const idiomaSlug = idioma.toLowerCase().replace(/[^a-z0-9]/g, "");

const uiTranslations = {
  "spanish":   { toc: "Índice",               page: "Página", of: "de" },
  "espaol":    { toc: "Índice",               page: "Página", of: "de" },
  "english":   { toc: "Table of Contents",    page: "Page",   of: "of" },
  "hungarian": { toc: "Tartalomjegyzék",      page: "Oldal",  of: "/" },
  "romanian":  { toc: "Cuprins",              page: "Pagina", of: "din" },
  "polish":    { toc: "Spis treści",          page: "Strona", of: "z" },
  "czech":     { toc: "Obsah",                page: "Strana", of: "z" },
  "swedish":   { toc: "Innehållsförteckning", page: "Sida",   of: "av" },
  "greek":     { toc: "Πίνακας Περιεχομένων", page: "Σελίδα", of: "από" },
  "dutch":     { toc: "Inhoudsopgave",        page: "Pagina", of: "van" },
  "bulgarian": { toc: "Съдържание",           page: "Страница", of: "от" },
  "slovak":    { toc: "Obsah",                page: "Strana", of: "z" },
  "serbian":   { toc: "Sadržaj",              page: "Strana", of: "od" },
  "thai":      { toc: "สารบัญ",               page: "หน้า",   of: "จาก" },
  "malay":     { toc: "Isi Kandungan",        page: "Muka surat", of: "daripada" },
  "traditionalchinese": { toc: "目錄",        page: "頁",     of: "/" },
  "korean":    { toc: "목차",                 page: "페이지", of: "/" },
  "portuguese": { toc: "Índice",             page: "Página", of: "de" },
  "turkish":    { toc: "İçindekiler",        page: "Sayfa",  of: "/" },
  "estonian":   { toc: "Sisukord",           page: "Lehekülg", of: "/" },
  "lithuanian": { toc: "Turinys",            page: "Puslapis", of: "iš" },
  "croatian":   { toc: "Sadržaj",            page: "Stranica", of: "od" },
  "slovenian":  { toc: "Kazalo",             page: "Stran",  of: "od" },
  "georgian":   { toc: "სარჩევი",             page: "გვერდი", of: "/" }
};

const t = uiTranslations[idiomaSlug] || uiTranslations["spanish"];

const mdPath = path.join(workDir, `master_${idiomaSlug}.md`);
const pdfPath = path.join(buildDir, `ebook_${idiomaSlug}.pdf`);
const htmlTemplatePath = "templates/ebook.html";

if (!fs.existsSync(mdPath)) {
  console.error(`❌ Error: No se encontró el archivo ${mdPath}. Asegúrate de correr el generador primero.`);
  process.exit(1);
}

const themeName = brief.theme ?? "style"; 
const cssPath = path.join("templates", `${themeName}.css`);

const mdContent = fs.readFileSync(mdPath, "utf8");
const htmlTemplate = fs.readFileSync(htmlTemplatePath, "utf8");

let cssContent = "";
try {
  cssContent = fs.readFileSync(cssPath, "utf8");
} catch (e) {
  console.error(`❌ Error: No se encontró el tema CSS: ${cssPath}`);
  process.exit(1);
}

// -----------------------------
// 1) Markdown -> HTML
// -----------------------------
let rawHtml = marked.parse(mdContent);

// 🔥 MAGIA 1: Identificamos la Portada y le asignamos clases únicas para que el CSS no arruine las listas
rawHtml = rawHtml.replace('<h1', '<h1 class="cover-title"');
rawHtml = rawHtml.replace('<h2', '<h2 class="cover-subtitle"');
rawHtml = rawHtml.replace('<p><strong>', '<p class="cover-author"><strong>');

// -----------------------------
// 2) Generar TOC + anchors
// -----------------------------
function stripTags(s) {
  return (s ?? "").replace(/<[^>]*>/g, "").trim();
}

let i = 0;
const tocItems = [];
const headingRegex = /<(h1|h2)(.*?)>(.*?)<\/\1>/g; // Soporta capturar las clases que acabamos de meter

let htmlWithAnchors = rawHtml.replace(headingRegex, (full, tag, attrs, inner) => {
  i += 1;
  const text = stripTags(inner);
  const slug = text
    .toLowerCase()
    .replace(/&amp;/g, "and")
    .replace(/[^a-z0-9áéíóúñü]+/gi, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);

  const id = `sec_${i}_${slug}`;
  tocItems.push({ tag, text, id });

  return `<${tag} id="${id}"${attrs}>${inner}</${tag}>`;
});

// Quitamos la portada del índice para que no salga listada
const tocH1s = tocItems.filter(x => x.tag === "h1");
if (tocH1s.length > 0) {
  tocH1s.shift(); 
}

const titleToc = t.toc;

const tocHtml = `
  <div class="toc">
    <h1>${titleToc}</h1>
    <div class="toc-list">
      ${tocH1s.map(x => `
          <div class="toc-item">
            <a href="#${x.id}">${x.text}</a>
          </div>
        `).join("")}
    </div>
  </div>
`;

// 🔥 MAGIA 2: Insertar el Índice EXACTAMENTE en la página 2 (Después de la portada)
const partesHtml = htmlWithAnchors.split('<div class="pagebreak"></div>');
if (partesHtml.length > 1) {
  // Reensamblamos: Portada -> Salto -> Índice -> Salto -> Resto de capítulos
  htmlWithAnchors = partesHtml[0] + 
                    '\n<div class="pagebreak"></div>\n' + 
                    tocHtml + 
                    '\n<div class="pagebreak"></div>\n' + 
                    partesHtml.slice(1).join('\n<div class="pagebreak"></div>\n');
}

// -----------------------------
// 3) Insertar contenido + CSS inline
// -----------------------------
let finalHtml = htmlTemplate
  .replace("{{TITLE}}", brief.title ?? "Ebook")
  .replace("{{CONTENT}}", htmlWithAnchors);

finalHtml = finalHtml.replace(
  /<link\s+rel="stylesheet"\s+href=".*?"\s*\/>/gi,
  `<style>\n${cssContent}\n</style>`
);

const tempHtmlPath = path.join(workDir, "temp.html");
fs.writeFileSync(tempHtmlPath, finalHtml, "utf8");

// -----------------------------
// 4) Generar PDF con paginación
// -----------------------------
const browser = await puppeteer.launch({
  args: ["--allow-file-access-from-files"]
});

const isLandscape = themeName === "horizontal";
const footerPageText = t.page;
const footerOfText = t.of;

const page = await browser.newPage();
await page.goto("file://" + path.resolve(tempHtmlPath), { waitUntil: "networkidle0" });

await page.pdf({
  path: pdfPath,
  format: "A4",
  landscape: isLandscape, 
  printBackground: true,
  displayHeaderFooter: true,
  margin: {
    top: "18mm",
    bottom: "18mm",
    left: "18mm",
    right: "18mm"
  },
  headerTemplate: `
    <div style="font-size:9px; width:100%; padding:0 18mm; color:#666;">
      <span></span>
    </div>
  `,
  footerTemplate: `
    <div style="font-size:10px; width:100%; padding:0 18mm; color:#666;">
      <div style="display:flex; justify-content:space-between; width:100%;">
        <span>${(brief.title ?? "").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>
        <span>${footerPageText} <span class="pageNumber"></span> ${footerOfText} <span class="totalPages"></span></span>
      </div>
    </div>
  `
});

await browser.close();

console.log(`✅ PDF multilingüe generado exitosamente: ${pdfPath}`);