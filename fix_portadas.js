/**
 * fix_portadas.js v2 (Sin Autor)
 * * Arregla portadas (título, subtítulo) de TODOS los MDs traducidos.
 * Elimina cualquier rastro del autor.
 * * USO:
 * node fix_portadas.js <carpeta_producto>                 → solo arregla MDs
 * node fix_portadas.js <carpeta_producto> --gen-pdf         → arregla MDs + genera PDFs
 * node fix_portadas.js ALL --gen-pdf                        → todos los productos
 */

import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const args = process.argv.slice(2);
const carpetaArg = args.find(a => !a.startsWith("--"));
const GEN_PDF = args.includes("--gen-pdf");

if (!carpetaArg) {
  console.error("❌ Uso: node fix_portadas.js <carpeta_producto|ALL> [--gen-pdf]");
  process.exit(1);
}

// ============================================================
// TÍTULOS TRADUCIDOS POR IDIOMA
// ============================================================
const TITLES = {
  romanian: {
    "1001 Rețete Air Fryer": "1001 Rețete Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Rețete de Mic Dejun Sănătos",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea",
    "Rețete de Prăjituri Fără Zahăr": "Rețete de Prăjituri Fără Zahăr",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat",
    "Rețete de Sucuri Detox": "Rețete de Sucuri Detox",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume",
    "Rețete de Boluri Proteice": "Rețete de Boluri Proteice",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator",
    "Rețete de Deserturi Fără Zahăr": "Rețete de Deserturi Fără Zahăr",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat",
  },
  hungarian: {
    "1001 Rețete Air Fryer": "1001 Airfryer Recept",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Az Ultimate Airfryer Szakácskönyv — Reggelitől Vacsoráig",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Egészséges Reggeli Recept",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Az Ultimate Reggeli Szakácskönyv — A Világ Minden Tájáról",
    "Rețete de Prăjituri Fără Zahăr": "Cukormentes Sütemény Receptek",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Finom és Egészséges Desszertek — Hozzáadott Cukor Nélkül",
    "Rețete de Sucuri Detox": "Detox Gyümölcslé Receptek",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Természetes Italok Méregtelenítésre és Energiára — Gyümölcsökből és Zöldségekből",
    "Rețete de Boluri Proteice": "Fehérjés Tál Receptek",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Egészséges és Fehérjedús Tálak — Fagyasztásra Előkészítve",
    "Rețete de Deserturi Fără Zahăr": "Cukormentes Desszert Receptek",
    "Dulciuri Sănătoase és Delicioase — Fără Zahăr Rafinat": "Egészséges és Finom Édességek — Finomított Cukor Nélkül",
  },
  bulgarian: {
    "1001 Rețete Air Fryer": "1001 Рецепти за Еър Фрайър",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Най-Добрата Кулинарна Книга за Еър Фрайър — От Закуска до Вечеря",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Здравословни Рецепти за Закуска",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Най-Добрата Кулинарна Книга за Закуска — От Целия Свят",
    "Rețete de Prăjituri Fără Zahăr": "Рецепти за Торти без Захар",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Вкусни и Здравословни Десерти — Без Добавена Захар",
    "Rețete de Sucuri Detox": "Рецепти за Детокс Сокове",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Натурални Напитки за Детокс и Енергия — От Плодове и Зеленчуци",
    "Rețete de Boluri Proteice": "Рецепти за Протеинови Купи",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Здравословни Купи с Високо Съдържание на Протеин — Готови за Замразяване",
    "Rețete de Deserturi Fără Zahăr": "Рецепти за Десерти без Захар",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Здравословни и Вкусни Сладкиши — Без Рафинирана Захар",
  },
  greek: {
    "1001 Rețete Air Fryer": "1001 Συνταγές Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Το Απόλυτο Βιβλίο Μαγειρικής Air Fryer — Από το Πρωινό ως το Δείπνο",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Υγιεινές Συνταγές Πρωινού",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Το Απόλυτο Βιβλίο Μαγειρικής Πρωινού — Από Όλο τον Κόσμο",
    "Rețete de Prăjituri Fără Zahăr": "Συνταγές Κέικ Χωρίς Ζάχαρη",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Νόστιμα και Υγιεινά Επιδόρπια — Χωρίς Προσθήκη Ζάχαρης",
    "Rețete de Sucuri Detox": "Συνταγές Αποτοξινωτικών Χυμών",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Φυσικά Ροφήματα για Αποτοξίνωση και Ενέργεια — Από Φρούτα και Λαχανικά",
    "Rețete de Boluri Proteice": "Συνταγές Πρωτεϊνικών Μπολ",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Υγιεινά Μπολ Πλούσια σε Πρωτεΐνη — Έτοιμα για Κατάψυξη",
    "Rețete de Deserturi Fără Zahăr": "Συνταγές Επιδορπίων Χωρίς Ζάχαρη",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Υγιεινά και Νόστιμα Γλυκά — Χωρίς Ραφιναρισμένη Ζάχαρη",
  },
  dutch: {
    "1001 Rețete Air Fryer": "1001 Airfryer Recepten",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Het Ultieme Airfryer Kookboek — Van Ontbijt tot Diner",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Gezonde Ontbijtrecepten",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Het Ultieme Ontbijt Kookboek — Uit de Hele Wereld",
    "Rețete de Prăjituri Fără Zahăr": "Suikervrije Taartrecepten",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Heerlijke en Gezonde Desserts — Zonder Toegevoegde Suiker",
    "Rețete de Sucuri Detox": "Detox Saprecepten",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Natuurlijke Dranken voor Detox en Energie — Van Fruit en Groenten",
    "Rețete de Boluri Proteice": "Eiwitrijke Bowl Recepten",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Gezonde Eiwitrijke Bowls — Klaar voor de Vriezer",
    "Rețete de Deserturi Fără Zahăr": "Suikervrije Dessertrecepten",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Gezonde en Heerlijke Zoetigheden — Zonder Geraffineerde Suiker",
  },
  swedish: {
    "1001 Rețete Air Fryer": "1001 Airfryer Recept",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Den Ultimata Airfryer Kokboken — Från Frukost till Middag",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Hälsosamma Frukostrecept",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Den Ultimata Frukost Kokboken — Från Hela Världen",
    "Rețete de Prăjituri Fără Zahăr": "Sockerfria Tårtrecept",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Läckra och Hälsosamma Desserter — Utan Tillsatt Socker",
    "Rețete de Sucuri Detox": "Detox Juicerecept",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Naturliga Drycker för Detox och Energi — Från Frukt och Grönsaker",
    "Rețete de Boluri Proteice": "Proteinrika Skålrecept",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Hälsosamma Proteinrika Skålar — Redo för Frysen",
    "Rețete de Deserturi Fără Zahăr": "Sockerfria Dessertrecept",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Hälsosamma och Läckra Sötsaker — Utan Raffinerat Socker",
  },
  turkish: {
    "1001 Rețete Air Fryer": "1001 Airfryer Tarifi",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "En İyi Airfryer Yemek Kitabı — Kahvaltıdan Akşam Yemeğine",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Sağlıklı Kahvaltı Tarifi",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "En İyi Kahvaltı Yemek Kitabı — Tüm Dünyadan",
    "Rețete de Prăjituri Fără Zahăr": "Şekersiz Pasta Tarifleri",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Lezzetli ve Sağlıklı Tatlılar — Şeker Eklenmeden",
    "Rețete de Sucuri Detox": "Detoks Meyve Suyu Tarifleri",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Doğal Detoks ve Enerji İçecekleri — Meyve ve Sebzelerden",
    "Rețete de Boluri Proteice": "Proteinli Kase Tarifleri",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Sağlıklı ve Protein Açısından Zengin Kaseler — Dondurucuya Hazır",
    "Rețete de Deserturi Fără Zahăr": "Şekersiz Tatlı Tarifleri",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Sağlıklı ve Lezzetli Tatlılar — Rafine Şeker İçermez",
  },
  serbian: {
    "1001 Rețete Air Fryer": "1001 Recepata za Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Najbolja Kuvar za Air Fryer — Od Doručka do Večere",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Zdravih Recepata za Doručak",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Najbolja Kuvar za Doručak — Iz Celog Sveta",
    "Rețete de Prăjituri Fără Zahăr": "Recepti za Torte bez Šećera",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Ukusni i Zdravi Deserti — Bez Dodatog Šećera",
    "Rețete de Sucuri Detox": "Recepti za Detoks Sokove",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Prirodna Pića za Detoks i Energiju — Od Voća i Povrća",
    "Rețete de Boluri Proteice": "Recepti za Proteinske Činije",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Zdrave Činije Bogate Proteinima — Spremne za Zamrzivač",
    "Rețete de Deserturi Fără Zahăr": "Recepti za Deserte bez Šećera",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Zdravi i Ukusni Slatkiši — Bez Rafinisanog Šećera",
  },
  slovak: {
    "1001 Rețete Air Fryer": "1001 Receptov pre Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Najlepšia Kuchárska Kniha pre Air Fryer — Od Raňajok po Večeru",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Zdravých Receptov na Raňajky",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Najlepšia Kuchárska Kniha na Raňajky — Z Celého Sveta",
    "Rețete de Prăjituri Fără Zahăr": "Recepty na Torty bez Cukru",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Chutné a Zdravé Dezerty — Bez Pridaného Cukru",
    "Rețete de Sucuri Detox": "Recepty na Detox Šťavy",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Prírodné Nápoje na Detox a Energiu — Z Ovocia a Zeleniny",
    "Rețete de Boluri Proteice": "Recepty na Proteínové Misky",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Zdravé Misky Bohaté na Bielkoviny — Pripravené na Zmrazenie",
    "Rețete de Deserturi Fără Zahăr": "Recepty na Dezerty bez Cukru",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Zdravé a Chutné Sladkosti — Bez Rafinovaného Cukru",
  },
  czech: {
    "1001 Rețete Air Fryer": "1001 Receptů pro Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Nejlepší Kuchařka pro Air Fryer — Od Snídaně po Večeři",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Zdravých Receptů na Snídani",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Nejlepší Kuchařka na Snídani — Z Celého Světa",
    "Rețete de Prăjituri Fără Zahăr": "Recepty na Dorty bez Cukru",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Chutné a Zdravé Dezerty — Bez Přidaného Cukru",
    "Rețete de Sucuri Detox": "Recepty na Detox Džusy",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Přírodní Nápoje na Detox a Energii — Z Ovoce a Zeleniny",
    "Rețete de Boluri Proteice": "Recepty na Proteinové Misky",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pro Mrazák": "Zdravé Misky Bohaté na Bílkoviny — Připravené k Zmrazení",
    "Rețete de Deserturi Fără Zahăr": "Recepty na Dezerty bez Cukru",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Zdravé a Chutné Sladkosti — Bez Rafinovaného Cukru",
  },
  polish: {
    "1001 Rețete Air Fryer": "1001 Przepisów na Air Fryer",
    "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Najlepsza Książka Kucharska Air Fryer — Od Śniadania do Kolacji",
    "1001 Rețete de Mic Dejun Sănătos": "1001 Zdrowych Przepisów na Śniadanie",
    "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Najlepsza Książka Kucharska na Śniadanie — Z Całego Świata",
    "Rețete de Prăjituri Fără Zahăr": "Przepisy na Ciasta bez Cukru",
    "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Pyszne i Zdrowe Desery — Bez Dodanego Cukru",
    "Rețete de Sucuri Detox": "Przepisy na Soki Detox",
    "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Naturalne Napoje Detox i Energetyczne — Z Owoców i Warzyw",
    "Rețete de Boluri Proteice": "Przepisy na Miski Proteinowe",
    "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Zdrowe Miski Bogate w Białko — Gotowe do Zamrożenia",
    "Rețete de Deserturi Fără Zahăr": "Przepisy na Desery bez Cukru",
    "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Zdrowe i Pyszne Słodycze — Bez Rafinowanego Cukru",
  },
};

// Lang slug → código para buildPdf
const LANG_MAP = {
  romanian: "Romanian", hungarian: "Hungarian", bulgarian: "Bulgarian",
  greek: "Greek", dutch: "Dutch", swedish: "Swedish", turkish: "Turkish",
  serbian: "Serbian", slovak: "Slovak", czech: "Czech", polish: "Polish",
};

// ============================================================
// BUSCAR TÍTULO (fuzzy)
// ============================================================
function findTitle(roTitle, langMap) {
  if (langMap[roTitle]) return langMap[roTitle];
  const stripped = roTitle.replace(/^\d+\s+/, "");
  if (langMap[stripped]) return langMap[stripped];
  for (const [key, val] of Object.entries(langMap)) {
    if (roTitle.includes(key) || key.includes(stripped)) return val;
  }
  return null;
}

// ============================================================
// PROCESAR UNA CARPETA
// ============================================================
function procesarCarpeta(carpeta) {
  const workDir = path.join(carpeta, "work");
  const briefPath = path.join(carpeta, "brief.json");
  
  if (!fs.existsSync(briefPath)) {
    console.log(`⚠️  No existe brief: ${briefPath}, skip`);
    return;
  }
  
  const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
  
  console.log(`\n📂 ${carpeta} — "${brief.title}"`);

  const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));

  for (const filename of mdFiles) {
    const langSlug = filename.replace("master_", "").replace(".md", "");
    
    const titleMap = TITLES[langSlug];
    
    if (!titleMap) {
      console.log(`   ⏭️  ${filename}: idioma '${langSlug}' no configurado`);
      continue;
    }

    const translatedTitle = findTitle(brief.title, titleMap) || brief.title;
    const translatedSubtitle = findTitle(brief.subtitle, titleMap) || brief.subtitle;

    const mdPath = path.join(workDir, filename);
    const content = fs.readFileSync(mdPath, "utf8");

    const firstPagebreak = content.indexOf('<div class="pagebreak"></div>');
    if (firstPagebreak === -1) {
      console.log(`   ⚠️  ${filename}: sin pagebreak, skip`);
      continue;
    }

    // AQUÍ ESTÁ LA MAGIA: Eliminamos al autor de la estructura del MD
    const newPortada = `# ${translatedTitle}\n## ${translatedSubtitle}\n\n`;
    const restOfContent = content.slice(firstPagebreak);

    fs.writeFileSync(mdPath, newPortada + restOfContent, "utf8");
    console.log(`   ✅ ${langSlug}: "${translatedTitle}"`);
  }

  // Generar PDFs si se pidió
  if (GEN_PDF) {
    console.log(`\n   📄 Generando PDFs para ${carpeta}...`);
    
    for (const filename of mdFiles) {
      const langSlug = filename.replace("master_", "").replace(".md", "");
      const titleMap = TITLES[langSlug];
      const langName = LANG_MAP[langSlug];
      
      if (!titleMap || !langName) continue;

      const translatedTitle = findTitle(brief.title, titleMap) || brief.title;
      const translatedSubtitle = findTitle(brief.subtitle, titleMap) || brief.subtitle;

      const briefTemp = {
        ...brief,
        title: translatedTitle,
        subtitle: translatedSubtitle,
        author: "", // Sobrescribimos con vacío para que el generador PDF tampoco ponga autor
        language: langName,
      };

      const briefTempPath = path.join(carpeta, `brief_${langSlug}_temp.json`);
      fs.writeFileSync(briefTempPath, JSON.stringify(briefTemp, null, 2), "utf8");

      try {
        console.log(`   📄 PDF → ${langName} | "${translatedTitle}"`);
        execSync(`node buildPdf.js "${briefTempPath}"`, { stdio: "inherit" });
      } catch (e) {
        console.error(`   ❌ Falló PDF: ${langName}`);
      }

      try { fs.unlinkSync(briefTempPath); } catch (_) {}
    }
  }
}

// ============================================================
// MAIN
// ============================================================
if (carpetaArg === "ALL") {
  // Buscar todas las carpetas en products/ que tengan brief.json
  const productsDir = "products";
  if (!fs.existsSync(productsDir)) {
    console.error("❌ No existe carpeta products/");
    process.exit(1);
  }
  
  const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => path.join(productsDir, d.name))
    .filter(c => fs.existsSync(path.join(c, "brief.json")) && fs.existsSync(path.join(c, "work")));
  
  console.log(`\n🌍 Procesando ${carpetas.length} productos...\n`);
  
  for (const carpeta of carpetas) {
    procesarCarpeta(carpeta);
  }
} else {
  procesarCarpeta(carpetaArg);
}

console.log("\n🎉 Listo!");