/**
 * pipeline_bakery.js
 * 
 * Orquestador maestro para "My Healthy Bakery". Genera TODOS los productos:
 *   - 1 producto principal (recetario 500+ recetas, español)
 *   - 8 bonos × 12 idiomas = 96 archivos
 *   - 1 order bump × 12 idiomas = 12 archivos
 *   - Traducciones del producto principal (11 idiomas)
 *   - Compilación a PDF de todo
 * 
 * ─────────────────────────────────────────────
 * MODOS DE USO:
 * 
 *   node pipeline_bakery.js                          → Todo completo
 *   node pipeline_bakery.js --solo-briefs            → Solo genera los briefs JSON
 *   node pipeline_bakery.js --producto principal     → Solo el producto principal (español)
 *   node pipeline_bakery.js --producto bono_pizzas_focaccias --lang es
 *   node pipeline_bakery.js --solo-pdf               → Solo compila PDFs (asume .md ya generados)
 *   node pipeline_bakery.js --skip-pdf               → Todo excepto compilar PDFs
 *   node pipeline_bakery.js --solo-traducir          → Solo traduce (asume español ya generado)
 * ─────────────────────────────────────────────
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";

// ============================================================
// PARSEO DE ARGUMENTOS
// ============================================================
const args = process.argv.slice(2);
const flags = {
  soloBriefs:   args.includes("--solo-briefs"),
  soloPdf:      args.includes("--solo-pdf"),
  skipPdf:      args.includes("--skip-pdf"),
  soloTraducir: args.includes("--solo-traducir"),
  producto:     args.includes("--producto") ? args[args.indexOf("--producto") + 1] : null,
  lang:         args.includes("--lang") ? args[args.indexOf("--lang") + 1] : null,
};

// ============================================================
// CONFIGURACIÓN
// ============================================================
const IDIOMAS = ["es", "pl", "hu", "gr", "nl", "ro", "bg", "cz", "sk", "sr", "se", "tr"];

const IDIOMA_MAP = {
  es: { lang: "Español",   slug: "español"   },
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

// Ruta al generador de recetarios (relativa al proyecto)
const GENERADOR = "src/generators/generador_recetario.js";

const PRODUCTOS = {
  principal: {
    carpeta: "products/principal_bakery",
    briefPattern: "products/principal_bakery/brief_{lang}.json",
    tieneTraduccion: true,
    idiomasTraducir: IDIOMAS.filter(l => l !== "es"),
    idiomas: IDIOMAS
  },
  bono_pizzas_focaccias: {
    carpeta: "products/bono_pizzas_focaccias",
    briefPattern: "products/bono_pizzas_focaccias/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_sustitucion_ingredientes: {
    carpeta: "products/bono_sustitucion_ingredientes",
    briefPattern: "products/bono_sustitucion_ingredientes/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_bizcochos: {
    carpeta: "products/bono_bizcochos",
    briefPattern: "products/bono_bizcochos/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_donas_croissants: {
    carpeta: "products/bono_donas_croissants",
    briefPattern: "products/bono_donas_croissants/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_pan_navidad: {
    carpeta: "products/bono_pan_navidad",
    briefPattern: "products/bono_pan_navidad/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_empanadas: {
    carpeta: "products/bono_empanadas",
    briefPattern: "products/bono_empanadas/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_meal_planner: {
    carpeta: "products/bono_meal_planner",
    briefPattern: "products/bono_meal_planner/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  bono_tartas_saladas: {
    carpeta: "products/bono_tartas_saladas",
    briefPattern: "products/bono_tartas_saladas/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  },
  orderbump_pasta_divina: {
    carpeta: "products/orderbump_pasta_divina",
    briefPattern: "products/orderbump_pasta_divina/brief_{lang}.json",
    tieneTraduccion: false,
    idiomas: IDIOMAS
  }
};

// ============================================================
// HELPERS
// ============================================================
function run(cmd, label) {
  console.log(`\n▶️  ${label}`);
  console.log(`   $ ${cmd}`);
  try {
    execSync(cmd, { stdio: "inherit" });
    console.log(`✅ OK: ${label}`);
  } catch (e) {
    console.error(`❌ FALLÓ: ${label}`);
    throw e;
  }
}

function briefExists(briefPath) {
  return fs.existsSync(briefPath);
}

function masterExists(carpeta, langSlug) {
  const mdPath = path.join(carpeta, "work", `master_${langSlug}.md`);
  return fs.existsSync(mdPath);
}

// ============================================================
// PASO 0: GENERAR BRIEFS
// ============================================================
function generarBriefs() {
  console.log("\n📁 ─── PASO 0: Generando todos los briefs ───");
  run("node crear_briefs_bakery.js", "Crear briefs de bakery (120 briefs)");
}

// ============================================================
// PASO 1: GENERAR PRODUCTO PRINCIPAL (español)
// ============================================================
async function generarPrincipal() {
  console.log("\n📕 ─── PASO 1: Producto Principal (español) ───");
  const briefPath = "products/principal_bakery/brief_es.json";

  if (!briefExists(briefPath)) {
    console.warn("⚠️  Brief del principal no encontrado. Ejecuta primero --solo-briefs");
    return;
  }

  const slug = IDIOMA_MAP["es"].slug;
  if (masterExists("products/principal_bakery", slug)) {
    console.log("⏭️  Skip (ya existe): principal → Español");
    return;
  }

  run(`node ${GENERADOR} "${briefPath}"`, "Generar recetario principal en español");
}

// ============================================================
// PASO 2: TRADUCIR PRODUCTO PRINCIPAL (11 idiomas)
// ============================================================
async function traducirPrincipal() {
  console.log("\n🌍 ─── PASO 2: Traducir producto principal ───");
  const config = PRODUCTOS.principal;

  const briefEsPath = config.briefPattern.replace("{lang}", "es");
  if (!fs.existsSync(briefEsPath)) {
    console.warn("⚠️  Brief base no encontrado. Saltando traducciones.");
    return;
  }
  const briefBase = JSON.parse(fs.readFileSync(briefEsPath, "utf8"));

  for (const langCode of config.idiomasTraducir) {
    const info = IDIOMA_MAP[langCode];
    if (!info) continue;

    if (masterExists(config.carpeta, info.slug)) {
      console.log(`⏭️  Skip (ya existe): principal → ${info.lang}`);
      continue;
    }

    // Crear brief temporal con el idioma correcto
    const briefTemp = {
      ...briefBase,
      language: info.lang
    };
    const briefTempPath = path.join(config.carpeta, `brief_${langCode}_temp.json`);
    fs.writeFileSync(briefTempPath, JSON.stringify(briefTemp, null, 2), "utf8");

    run(
      `node src/traductor.js "${briefTempPath}"`,
      `Traducir principal → ${info.lang}`
    );

    fs.unlinkSync(briefTempPath);
  }
}

// ============================================================
// PASO 3: GENERAR BONOS Y ORDER BUMPS
// ============================================================
async function generarBonos(filtroProducto = null, filtroLang = null) {
  console.log("\n📦 ─── PASO 3: Generar bonos y order bumps ───");

  const productosAGenerar = filtroProducto
    ? { [filtroProducto]: PRODUCTOS[filtroProducto] }
    : Object.fromEntries(
        Object.entries(PRODUCTOS).filter(([k]) => k !== "principal")
      );

  for (const [nombre, config] of Object.entries(productosAGenerar)) {
    const idiomasAGenerar = filtroLang ? [filtroLang] : config.idiomas;

    console.log(`\n📂 [${nombre}] — ${idiomasAGenerar.length} idiomas`);

    for (const langCode of idiomasAGenerar) {
      const briefPath = config.briefPattern.replace("{lang}", langCode);

      if (!briefExists(briefPath)) {
        console.warn(`⚠️  Brief no encontrado: ${briefPath} — skipping`);
        continue;
      }

      const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
      const slug = brief.language.toLowerCase().replace(/[^a-z0-9]/g, "");

      if (masterExists(config.carpeta, slug)) {
        console.log(`⏭️  Skip (existe): ${nombre} → ${brief.language}`);
        continue;
      }

      run(
        `node ${GENERADOR} "${briefPath}"`,
        `Generar ${nombre} → ${brief.language}`
      );
    }
  }
}

// ============================================================
// PASO 4: COMPILAR PDFs
// ============================================================
async function compilarPdfs(filtroProducto = null, filtroLang = null) {
  console.log("\n📄 ─── PASO 4: Compilar PDFs ───");

  const todosBriefs = [];

  for (const [nombre, config] of Object.entries(PRODUCTOS)) {
    if (filtroProducto && filtroProducto !== nombre) continue;

    const idiomas = filtroLang ? [filtroLang] : config.idiomas;

    for (const langCode of idiomas) {
      const briefPath = config.briefPattern.replace("{lang}", langCode);

      // Para el principal traducido, necesitamos crear un brief temporal
      if (nombre === "principal" && langCode !== "es") {
        const briefEsPath = config.briefPattern.replace("{lang}", "es");
        if (!fs.existsSync(briefEsPath)) continue;

        const briefBase = JSON.parse(fs.readFileSync(briefEsPath, "utf8"));
        const info = IDIOMA_MAP[langCode];
        if (!info) continue;

        if (!masterExists(config.carpeta, info.slug)) continue;

        const tempBrief = { ...briefBase, language: info.lang };
        const tempPath = path.join(config.carpeta, `brief_pdf_${langCode}_temp.json`);
        fs.writeFileSync(tempPath, JSON.stringify(tempBrief, null, 2));
        todosBriefs.push({ briefPath: tempPath, label: `${nombre} → ${info.lang}`, temp: true });
      } else {
        if (!briefExists(briefPath)) continue;

        const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
        const slug = brief.language.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (!masterExists(config.carpeta, slug)) continue;

        todosBriefs.push({ briefPath, label: `${nombre} → ${brief.language}`, temp: false });
      }
    }
  }

  console.log(`\n📄 PDFs a compilar: ${todosBriefs.length}`);

  for (const item of todosBriefs) {
    run(
      `node buildPdf.js "${item.briefPath}"`,
      `PDF: ${item.label}`
    );
    if (item.temp) {
      try { fs.unlinkSync(item.briefPath); } catch (_) {}
    }
  }
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("🍞 ═══════════════════════════════════════════");
  console.log("   PIPELINE COMPLETO — MY HEALTHY BAKERY");
  console.log("═══════════════════════════════════════════════");
  console.log(`Flags: ${JSON.stringify(flags)}`);

  if (flags.soloBriefs) {
    generarBriefs();
    console.log("\n✅ Briefs generados. Listo para ejecutar el pipeline.");
    return;
  }

  if (flags.soloPdf) {
    await compilarPdfs(flags.producto, flags.lang);
    return;
  }

  if (flags.soloTraducir) {
    await traducirPrincipal();
    if (!flags.skipPdf) await compilarPdfs("principal", flags.lang);
    return;
  }

  if (flags.producto) {
    if (flags.producto === "principal") {
      await generarPrincipal();
      if (!flags.lang || flags.lang === "es") {
        await traducirPrincipal();
      }
    } else {
      await generarBonos(flags.producto, flags.lang);
    }
    if (!flags.skipPdf) {
      await compilarPdfs(flags.producto, flags.lang);
    }
    return;
  }

  // ── FLUJO COMPLETO ──
  generarBriefs();
  await generarPrincipal();
  await traducirPrincipal();
  await generarBonos();
  if (!flags.skipPdf) {
    await compilarPdfs();
  }

  console.log("\n🎉 ═══════════════════════════════════════════");
  console.log("   PIPELINE BAKERY COMPLETADO");
  console.log("   10 productos × 12 idiomas = 120 ebooks");
  console.log("═══════════════════════════════════════════════");
}

main().catch((err) => {
  console.error("\n💥 ERROR CRÍTICO:", err.message ?? err);
  process.exit(1);
});