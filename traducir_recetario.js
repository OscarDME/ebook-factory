/**
 * traducir_recetario.js
 * 
 * Traduce el master_romanian.md de un recetario a 8 idiomas.
 * Usa gemini-2.5-flash-lite (el más barato y rápido).
 * 
 * ─────────────────────────────────────────────
 * USO:
 *   node traducir_recetario.js <carpeta_producto>
 *   node traducir_recetario.js <carpeta_producto> --lang hu
 *   node traducir_recetario.js <carpeta_producto> --skip-pdf
 *   node traducir_recetario.js <carpeta_producto> --solo-pdf
 * 
 * EJEMPLO:
 *   node traducir_recetario.js products/recetario_airfryer
 *   node traducir_recetario.js products/recetario_desayunos --lang bg
 */

import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

// ============================================================
// ROTACIÓN DE API KEYS (tier gratuito: 15 RPM, 1000 RPD por key)
// Pon tus keys en .env así:
//   GEMINI_KEY_1=AIza...
//   GEMINI_KEY_2=AIza...
//   GEMINI_KEY_3=AIza...
//   GEMINI_KEY_4=AIza...
//   GEMINI_KEY_5=AIza...
//   GEMINI_KEY_6=AIza...
// O si solo tienes una: GEMINI_API_KEY=AIza...
// ============================================================
const API_KEYS = [];
for (let i = 1; i <= 20; i++) {
  const key = process.env[`GEMINI_KEY_${i}`];
  if (key) API_KEYS.push(key);
}
// Fallback a la key única si no hay múltiples
if (API_KEYS.length === 0 && process.env.GEMINI_API_KEY) {
  API_KEYS.push(process.env.GEMINI_API_KEY);
}
if (API_KEYS.length === 0) {
  console.error("❌ No hay API keys. Pon GEMINI_KEY_1, GEMINI_KEY_2... o GEMINI_API_KEY en tu .env");
  process.exit(1);
}

let keyIndex = 0;
function getNextKey() {
  const key = API_KEYS[keyIndex % API_KEYS.length];
  keyIndex++;
  return key;
}

async function callGemini(model, prompt) {
  const key = getNextKey();
  const ai = new GoogleGenAI({ apiKey: key });
  const response = await ai.models.generateContent({ model, contents: prompt });
  return response.text;
}

console.log(`🔑 ${API_KEYS.length} API keys cargadas (${API_KEYS.length * 15} RPM efectivos, ${API_KEYS.length * 1000} RPD)`);


// ============================================================
// ARGS
// ============================================================
const args = process.argv.slice(2);
const carpetaProducto = args.find(a => !a.startsWith("--"));
const SKIP_PDF = args.includes("--skip-pdf");
const SOLO_PDF = args.includes("--solo-pdf");
const FILTRO_LANG = args.includes("--lang") ? args[args.indexOf("--lang") + 1] : null;
const CONCURRENCY = args.includes("--concurrency") 
  ? parseInt(args[args.indexOf("--concurrency") + 1]) 
  : Math.min(API_KEYS.length * 2, 12);

if (!carpetaProducto) {
  console.error("❌ Uso: node traducir_recetario.js <carpeta_producto> [--lang xx] [--skip-pdf] [--solo-pdf]");
  process.exit(1);
}

const workDir = path.join(carpetaProducto, "work");
const briefPath = path.join(carpetaProducto, "brief.json");
const briefBase = JSON.parse(fs.readFileSync(briefPath, "utf8"));

// MD origen — detectar del brief
const origenLang = briefBase.language || "Español";
const origenSlug = origenLang.toLowerCase().replace(/[^a-z0-9]/g, "");
const mdOrigen = path.join(workDir, `master_${origenSlug}.md`);

if (!fs.existsSync(mdOrigen)) {
  console.error(`❌ No existe el MD origen: ${mdOrigen}`);
  console.error(`   Genera primero: node generador_recetario.js ${briefPath}`);
  process.exit(1);
}

// ============================================================
// IDIOMAS DESTINO (8 idiomas)
// ============================================================
const IDIOMAS = [
  {
    slug: "hu", lang: "Hungarian", langSlug: "hungarian",
    author: "Gábor Farkas",
    titles: {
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
      "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Egészséges és Finom Édességek — Finomított Cukor Nélkül",
    }
  },
  {
    slug: "bg", lang: "Bulgarian", langSlug: "bulgarian",
    author: "Иван Иванов",
    titles: {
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
    }
  },
  {
    slug: "gr", lang: "Greek", langSlug: "greek",
    author: "Κώστας Παπαδόπουλος",
    titles: {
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
    }
  },
  {
    slug: "nl", lang: "Dutch", langSlug: "dutch",
    author: "Bram van Dijk",
    titles: {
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
    }
  },
  {
    slug: "se", lang: "Swedish", langSlug: "swedish",
    author: "Erik Lindberg",
    titles: {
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
    }
  },
  {
    slug: "tr", lang: "Turkish", langSlug: "turkish",
    author: "Ahmet Yılmaz",
    titles: {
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
    }
  },
  {
    slug: "sr", lang: "Serbian", langSlug: "serbian",
    author: "Nikola Jovanović",
    titles: {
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
    }
  },
  {
    slug: "sk", lang: "Slovak", langSlug: "slovak",
    author: "Peter Kováč",
    titles: {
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
    }
  },
  {
    slug: "cz", lang: "Czech", langSlug: "czech",
    author: "Martin Dvořák",
    titles: {
      "1001 Rețete Air Fryer": "1001 Receptů pro Air Fryer",
      "Cartea de Bucate Supremă pentru Air Fryer — De la Mic Dejun la Cină": "Nejlepší Kuchařka pro Air Fryer — Od Snídaně po Večeři",
      "1001 Rețete de Mic Dejun Sănătos": "1001 Zdravých Receptů na Snídani",
      "Cartea de Bucate Supremă pentru Mic Dejun — Din Toată Lumea": "Nejlepší Kuchařka na Snídani — Z Celého Světa",
      "Rețete de Prăjituri Fără Zahăr": "Recepty na Dorty bez Cukru",
      "Deserturi Delicioase și Sănătoase — Fără Zahăr Adăugat": "Chutné a Zdravé Dezerty — Bez Přidaného Cukru",
      "Rețete de Sucuri Detox": "Recepty na Detox Džusy",
      "Sucuri Naturale pentru Detoxifiere și Energie — Din Fructe și Legume": "Přírodní Nápoje na Detox a Energii — Z Ovoce a Zeleniny",
      "Rețete de Boluri Proteice": "Recepty na Proteinové Misky",
      "Boluri Sănătoase și Bogate în Proteine — Pregătite pentru Congelator": "Zdravé Misky Bohaté na Bílkoviny — Připravené k Zmrazení",
      "Rețete de Deserturi Fără Zahăr": "Recepty na Dezerty bez Cukru",
      "Dulciuri Sănătoase și Delicioase — Fără Zahăr Rafinat": "Zdravé a Chutné Sladkosti — Bez Rafinovaného Cukru",
    }
  },
  {
    slug: "pl", lang: "Polish", langSlug: "polish",
    author: "Tomasz Lewandowski",
    titles: {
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
    }
  },
  {
    slug: "pt", lang: "Portuguese", langSlug: "portuguese",
    author: "",
    titles: {}
  },
  {
    slug: "ro", lang: "Romanian", langSlug: "romanian",
    author: "",
    titles: {}
  },
  {
    slug: "et", lang: "Estonian", langSlug: "estonian",
    author: "",
    titles: {}
  },
  {
    slug: "lt", lang: "Lithuanian", langSlug: "lithuanian",
    author: "",
    titles: {}
  },
  {
    slug: "hr", lang: "Croatian", langSlug: "croatian",
    author: "",
    titles: {}
  },
  {
    slug: "si", lang: "Slovenian", langSlug: "slovenian",
    author: "",
    titles: {}
  },
  {
    slug: "ka", lang: "Georgian", langSlug: "georgian",
    author: "",
    titles: {}
  },
];

// ============================================================
// HELPERS
// ============================================================
function stripMarkdownFences(s) {
  return (s ?? "").replace(/```markdown/gi, "").replace(/```/g, "").trim();
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

// ============================================================
// TRADUCIR MD
// ============================================================
async function traducirBloque(chunk, idioma, index, total) {
  const prompt = `Translate this Markdown from ${origenLang} to ${idioma.lang.toUpperCase()}.
RULES: (1) Complete faithful translation, omit nothing. (2) Keep ALL Markdown symbols intact (#,##,###,*,**,>,- etc). (3) Image paths like ![](images/x.png) must stay EXACTLY the same. (4) Keep emoji icons (⏱🍽💪) exactly as they are. (5) Return ONLY the translated Markdown. No backticks, no comments.
---
${chunk}`;

  const MAX_REINTENTOS = 8;
  for (let intento = 1; intento <= MAX_REINTENTOS; intento++) {
    try {
      let traducido = await callGemini("gemini-2.5-flash-lite", prompt);
      traducido = stripMarkdownFences(traducido);
      // Solo rechazar si es completamente vacío o null
      if (!traducido || traducido.trim().length === 0) {
        throw new Error("Respuesta vacía");
      }
      return traducido;
    } catch (err) {
      const msg = err.message ?? String(err);
      if (intento < MAX_REINTENTOS) {
        // Espera más larga entre reintentos para dar respiro a la API
        const espera = Math.min(intento * 8000, 45000);
        console.warn(`   ⏳ Bloque ${index}: ${msg.slice(0, 60)} → reintento ${intento}/${MAX_REINTENTOS} (${espera/1000}s)...`);
        await delay(espera);
      } else {
        throw new Error(`Bloque ${index} falló tras ${MAX_REINTENTOS} intentos: ${msg.slice(0, 100)}`);
      }
    }
  }
}

// Procesa un lote de bloques en paralelo
async function procesarLote(tareas, idioma) {
  return Promise.all(
    tareas.map(t => traducirBloque(t.chunk, idioma, t.index, t.total))
  );
}

async function traducirMd(idioma) {
  const mdDest = path.join(workDir, `master_${idioma.langSlug}.md`);

  if (fs.existsSync(mdDest)) {
    console.log(`   ⏭️  Skip (ya existe): master_${idioma.langSlug}.md`);
    return;
  }

  const contenido = fs.readFileSync(mdOrigen, "utf8");
  const chunks = contenido.split('<div class="pagebreak"></div>');
  const total = chunks.length - 1;

  // Resultado final indexado
  const resultados = new Array(chunks.length);

  // Preparar lista de bloques a traducir — INCLUYENDO el chunk 0 (portada)
  const pendientes = [];
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i].trim();
    if (!chunk || chunk.length < 10) {
      resultados[i] = "";
    } else {
      pendientes.push({ index: i, chunk, total });
    }
  }

  console.log(`   📊 ${pendientes.length} bloques a traducir, ${CONCURRENCY} en paralelo...`);

  // Procesar en lotes de CONCURRENCY
  for (let batch = 0; batch < pendientes.length; batch += CONCURRENCY) {
    const lote = pendientes.slice(batch, batch + CONCURRENCY);
    const batchNum = Math.floor(batch / CONCURRENCY) + 1;
    const totalBatches = Math.ceil(pendientes.length / CONCURRENCY);
    
    console.log(`   🔄 Lote ${batchNum}/${totalBatches} (bloques ${lote[0].index}-${lote[lote.length - 1].index})...`);
    
    try {
      const traducciones = await procesarLote(lote, idioma);
      for (let j = 0; j < lote.length; j++) {
        resultados[lote[j].index] = traducciones[j];
      }
    } catch (err) {
      console.error(`   ❌ ${err.message}`);
      console.error(`   ❌ Puedes retomar con: node traducir_recetario.js ${carpetaProducto} --lang ${idioma.slug}`);
      process.exit(1);
    }

    // Pausa entre lotes para no saturar la API
    if (batch + CONCURRENCY < pendientes.length) {
      await delay(2000);
    }
  }

  // Ensamblar MD final
  const partes = resultados.map(r => r + `\n\n<div class="pagebreak"></div>\n`);
  fs.writeFileSync(mdDest, partes.join("\n"), "utf8");
  console.log(`   ✅ Guardado: master_${idioma.langSlug}.md`);
}

// ============================================================
// COMPILAR PDF
// ============================================================
function compilarPdf(idioma) {
  const mdPath = path.join(workDir, `master_${idioma.langSlug}.md`);
  if (!fs.existsSync(mdPath)) { console.warn(`   ⚠️  No existe: ${mdPath}`); return; }

  const mdContent = fs.readFileSync(mdPath, "utf8");
  const lines = mdContent.split("\n");
  
  // Leer SOLO las primeras líneas: # título y ## subtítulo
  let title = "";
  let subtitle = "";
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!title && trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
      title = trimmed.replace(/^#\s+/, "");
    } else if (!subtitle && trimmed.startsWith("## ") && !trimmed.startsWith("### ")) {
      subtitle = trimmed.replace(/^##\s+/, "");
    }
    if (title && subtitle) break;
  }

  // Fallback si no encontró nada
  if (!title) title = briefBase.title;
  if (!subtitle) subtitle = briefBase.subtitle;
  
  // NUNCA autor — si el brief no tiene, no se pone
  const author = "";

  const briefTemp = {
    ...briefBase,
    title, subtitle, author,
    language: idioma.lang,
  };

  const briefTempPath = path.join(carpetaProducto, `brief_${idioma.slug}_temp.json`);
  fs.writeFileSync(briefTempPath, JSON.stringify(briefTemp, null, 2), "utf8");

  try {
    console.log(`   📄 PDF → ${idioma.lang} | "${title}"`);
    execSync(`node buildPdf.js "${briefTempPath}"`, { stdio: "inherit" });
    console.log(`   ✅ PDF listo`);
  } catch (e) {
    console.error(`   ❌ Falló PDF: ${idioma.lang}`);
  }

  try { fs.unlinkSync(briefTempPath); } catch (_) {}
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("\n🌍 ═══════════════════════════════════════════");
  console.log("   TRADUCTOR DE RECETARIOS");
  console.log(`   Producto: ${carpetaProducto}`);
  console.log(`   Origen: master_${origenSlug}.md`);
  console.log(`   Idiomas: ${FILTRO_LANG || "todos (8)"}`);
  console.log("═══════════════════════════════════════════════\n");

  const idiomasFiltrados = (FILTRO_LANG
    ? IDIOMAS.filter(i => i.slug === FILTRO_LANG)
    : IDIOMAS
  ).filter(i => i.langSlug !== origenSlug); // No traducir al mismo idioma origen

  if (idiomasFiltrados.length === 0) {
    console.error(`❌ Idioma no encontrado: ${FILTRO_LANG}`);
    console.log(`   Disponibles: ${IDIOMAS.map(i => i.slug).join(", ")}`);
    process.exit(1);
  }

  let totalTr = 0, totalPdf = 0;

  for (const idioma of idiomasFiltrados) {
    console.log(`\n🌐 ${idioma.lang} (${idioma.slug})`);
    if (!SOLO_PDF) { await traducirMd(idioma); totalTr++; }
    if (!SKIP_PDF) { compilarPdf(idioma); totalPdf++; }
  }

  console.log("\n🎉 ═══════════════════════════════════════════");
  console.log(`   MDs traducidos: ${totalTr}`);
  console.log(`   PDFs generados: ${totalPdf}`);
  console.log("═══════════════════════════════════════════════\n");
}

main().catch(err => {
  console.error("💥 ERROR:", err.message ?? err);
  process.exit(1);
});