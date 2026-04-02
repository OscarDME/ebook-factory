/**
 * traducir_y_compilar_bakery.js
 * 
 * Traduce TODOS los productos de bakery a los 11 idiomas y compila PDFs.
 * 
 * Uso:
 *   node traducir_y_compilar_bakery.js                    → traduce todo + genera PDFs
 *   node traducir_y_compilar_bakery.js --skip-pdf         → solo traduce
 *   node traducir_y_compilar_bakery.js --solo-pdf         → solo compila PDFs (MDs ya traducidos)
 *   node traducir_y_compilar_bakery.js --producto bono_pizzas_focaccias  → solo ese producto
 *   node traducir_y_compilar_bakery.js --lang pl          → solo ese idioma
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";

// ============================================================
// ARGUMENTOS
// ============================================================
const args = process.argv.slice(2);
const SKIP_PDF = args.includes("--skip-pdf");
const SOLO_PDF = args.includes("--solo-pdf");
const FILTRO_PRODUCTO = args.includes("--producto") ? args[args.indexOf("--producto") + 1] : null;
const FILTRO_LANG = args.includes("--lang") ? args[args.indexOf("--lang") + 1] : null;

// ============================================================
// CONFIGURACIÓN
// ============================================================
const IDIOMAS_TRADUCIR = ["pl", "hu", "gr", "nl", "ro", "bg", "cz", "sk", "sr", "se", "tr"];

const IDIOMA_MAP = {
  pl: { lang: "Polish",    slug: "polish"    },
  hu: { lang: "Hungarian", slug: "hungarian" },
  gr: { lang: "Greek",     slug: "greek"     },
  nl: { lang: "Dutch",     slug: "dutch"     },
  ro: { lang: "Romanian",  slug: "romanian"  },
  bg: { lang: "Bulgarian", slug: "bulgarian" },
  cz: { lang: "Czech",     slug: "czech"     },
  sk: { lang: "Slovak",    slug: "slovak"    },
  sr: { lang: "Serbian",   slug: "serbian"   },
  se: { lang: "Swedish",   slug: "swedish"   },
  tr: { lang: "Turkish",   slug: "turkish"   },
};

const TODOS_PRODUCTOS = [
  "principal_bakery",
  "bono_pizzas_focaccias",
  "bono_sustitucion_ingredientes",
  "bono_bizcochos",
  "bono_donas_croissants",
  "bono_pan_navidad",
  "bono_empanadas",
  "bono_meal_planner",
  "bono_tartas_saladas",
  "orderbump_pasta_divina"
];

// ============================================================
// HELPERS
// ============================================================
function run(cmd, label) {
  console.log(`\n▶️  ${label}`);
  try {
    execSync(cmd, { stdio: "inherit" });
    console.log(`✅ OK: ${label}`);
    return true;
  } catch (e) {
    console.error(`❌ FALLÓ: ${label}`);
    return false;
  }
}

function masterExists(producto, langSlug) {
  return fs.existsSync(path.join("products", producto, "work", `master_${langSlug}.md`));
}

function briefExists(producto, langCode) {
  return fs.existsSync(path.join("products", producto, `brief_${langCode}.json`));
}

function pdfExists(producto, langSlug) {
  return fs.existsSync(path.join("products", producto, "work", "build", `ebook_${langSlug}.pdf`));
}

// ============================================================
// PASO 1: TRADUCIR
// ============================================================
async function traducirTodo() {
  console.log("\n🌍 ═══════════════════════════════════════════");
  console.log("   TRADUCIENDO TODOS LOS PRODUCTOS");
  console.log("═══════════════════════════════════════════════\n");

  const productos = FILTRO_PRODUCTO ? [FILTRO_PRODUCTO] : TODOS_PRODUCTOS;
  const idiomas = FILTRO_LANG ? [FILTRO_LANG] : IDIOMAS_TRADUCIR;

  let totalTraducciones = 0;
  let totalSkipped = 0;
  let totalFailed = 0;

  for (const producto of productos) {
    // Verificar que existe el master en español
    const esEspanol = masterExists(producto, "español") || masterExists(producto, "espaol");
    if (!esEspanol) {
      console.warn(`⚠️  [${producto}] No tiene master en español — saltando`);
      continue;
    }

    console.log(`\n📂 ─── ${producto} ───`);

    for (const langCode of idiomas) {
      const info = IDIOMA_MAP[langCode];
      if (!info) continue;

      // Si ya existe la traducción, saltar
      if (masterExists(producto, info.slug)) {
        console.log(`  ⏭️  ${info.lang} — ya existe`);
        totalSkipped++;
        continue;
      }

      // Verificar que existe el brief para ese idioma
      if (!briefExists(producto, langCode)) {
        console.warn(`  ⚠️  ${info.lang} — brief no encontrado`);
        continue;
      }

      const briefPath = `products/${producto}/brief_${langCode}.json`;
      const ok = run(
        `node traductor_bakery.js "${briefPath}"`,
        `${producto} → ${info.lang}`
      );

      if (ok) totalTraducciones++;
      else totalFailed++;
    }
  }

  console.log(`\n📊 Traducciones: ${totalTraducciones} nuevas, ${totalSkipped} existentes, ${totalFailed} fallidas`);
}

// ============================================================
// PASO 2: COMPILAR PDFs
// ============================================================
async function compilarPdfs() {
  console.log("\n📄 ═══════════════════════════════════════════");
  console.log("   COMPILANDO TODOS LOS PDFs");
  console.log("═══════════════════════════════════════════════\n");

  const productos = FILTRO_PRODUCTO ? [FILTRO_PRODUCTO] : TODOS_PRODUCTOS;
  const idiomas = FILTRO_LANG ? [FILTRO_LANG] : ["es", ...IDIOMAS_TRADUCIR];

  let totalPdfs = 0;
  let totalSkipped = 0;

  for (const producto of productos) {
    console.log(`\n📂 ─── ${producto} ───`);

    for (const langCode of idiomas) {
      const info = langCode === "es"
        ? { lang: "Español", slug: "español" }
        : IDIOMA_MAP[langCode];
      if (!info) continue;

      // Verificar que existe el master traducido
      // Probar variantes del slug
      const slugVariants = [info.slug];
      if (langCode === "es") slugVariants.push("espaol", "espanol");

      let foundMaster = false;
      for (const sv of slugVariants) {
        if (masterExists(producto, sv)) { foundMaster = true; break; }
      }

      if (!foundMaster) {
        continue; // No hay master, no hay PDF que generar
      }

      // Verificar que existe el brief
      if (!briefExists(producto, langCode)) {
        // Para español podemos buscar brief_es.json
        if (langCode !== "es") continue;
      }

      // Verificar si el PDF ya existe
      for (const sv of slugVariants) {
        if (pdfExists(producto, sv)) {
          console.log(`  ⏭️  ${info.lang} PDF — ya existe`);
          totalSkipped++;
          foundMaster = false; // flag para no generar
          break;
        }
      }
      if (!foundMaster) continue;

      const briefPath = `products/${producto}/brief_${langCode}.json`;
      if (!fs.existsSync(briefPath)) continue;

      const ok = run(
        `node buildPdf.js "${briefPath}"`,
        `PDF: ${producto} → ${info.lang}`
      );

      if (ok) totalPdfs++;
    }
  }

  console.log(`\n📊 PDFs: ${totalPdfs} generados, ${totalSkipped} existentes`);
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("🍞 ═══════════════════════════════════════════");
  console.log("   TRADUCIR & COMPILAR — MY HEALTHY BAKERY");
  console.log("═══════════════════════════════════════════════");

  if (SOLO_PDF) {
    await compilarPdfs();
    return;
  }

  await traducirTodo();

  if (!SKIP_PDF) {
    await compilarPdfs();
  }

  console.log("\n🎉 ═══════════════════════════════════════════");
  console.log("   ¡COMPLETADO!");
  console.log("═══════════════════════════════════════════════");
}

main().catch(err => {
  console.error("\n💥 ERROR:", err.message ?? err);
  process.exit(1);
});