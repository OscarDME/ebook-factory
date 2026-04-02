/**
 * fix_portadas_br.js
 * 
 * Arregla las portadas de los productos brasileños.
 * Lee el primer # interno (después de la portada) para detectar el idioma
 * y traduce el título/subtítulo usando una tabla simple.
 * 
 * NO retraduce nada. Solo cambia las primeras 3 líneas del MD.
 * 
 * USO:
 *   node fix_portadas_br.js products/br_freezer
 *   node fix_portadas_br.js ALL
 */

import fs from "fs";
import path from "path";

const carpetaArg = process.argv[2];
if (!carpetaArg) {
  console.error("❌ Uso: node fix_portadas_br.js <carpeta|ALL>");
  process.exit(1);
}

// Títulos por producto y por idioma
const PRODUCT_TITLES = {
  "Refeições Saudáveis para Congelar": {
    subtitle: "O Método Freezer Inteligente — Mais de 500 Receitas Práticas e Saudáveis",
    translations: {
      hungarian:  { title: "Egészséges Ételek Fagyasztáshoz", subtitle: "Az Intelligens Fagyasztó Módszer — Több mint 500 Praktikus és Egészséges Recept" },
      bulgarian:  { title: "Здравословни Ястия за Замразяване", subtitle: "Методът Интелигентен Фризер — Над 500 Практични и Здравословни Рецепти" },
      greek:      { title: "Υγιεινά Γεύματα για Κατάψυξη", subtitle: "Η Μέθοδος Έξυπνης Κατάψυξης — Πάνω από 500 Πρακτικές και Υγιεινές Συνταγές" },
      dutch:      { title: "Gezonde Maaltijden om in te Vriezen", subtitle: "De Slimme Vriezer Methode — Meer dan 500 Praktische en Gezonde Recepten" },
      swedish:    { title: "Hälsosamma Måltider att Frysa In", subtitle: "Den Smarta Frysmetoden — Över 500 Praktiska och Hälsosamma Recept" },
      turkish:    { title: "Dondurmak İçin Sağlıklı Yemekler", subtitle: "Akıllı Dondurucu Yöntemi — 500'den Fazla Pratik ve Sağlıklı Tarif" },
      serbian:    { title: "Zdrava Jela za Zamrzavanje", subtitle: "Metod Pametnog Zamrzivača — Preko 500 Praktičnih i Zdravih Recepata" },
      slovak:     { title: "Zdravé Jedlá na Zmrazenie", subtitle: "Metóda Inteligentnej Mrazničky — Viac ako 500 Praktických a Zdravých Receptov" },
      czech:      { title: "Zdravá Jídla k Zmrazení", subtitle: "Metoda Chytrého Mrazáku — Více než 500 Praktických a Zdravých Receptů" },
      polish:     { title: "Zdrowe Potrawy do Zamrożenia", subtitle: "Metoda Inteligentnej Zamrażarki — Ponad 500 Praktycznych i Zdrowych Przepisów" },
      portuguese: { title: "Refeições Saudáveis para Congelar", subtitle: "O Método Freezer Inteligente — Mais de 500 Receitas Práticas e Saudáveis" },
      romanian:   { title: "Mese Sănătoase pentru Congelator", subtitle: "Metoda Congelatorului Inteligent — Peste 500 de Rețete Practice și Sănătoase" },
    }
  },
  "Saladas Perfeitas para o Dia a Dia": {
    subtitle: "Mais de 500 Receitas de Saladas Saudáveis, Molhos e Acompanhamentos",
    translations: {
      hungarian:  { title: "Tökéletes Saláták a Mindennapokra", subtitle: "Több mint 500 Egészséges Saláta, Öntet és Köret Recept" },
      bulgarian:  { title: "Перфектни Салати за Всеки Ден", subtitle: "Над 500 Рецепти за Здравословни Салати, Сосове и Гарнитури" },
      greek:      { title: "Τέλειες Σαλάτες για Κάθε Μέρα", subtitle: "Πάνω από 500 Συνταγές για Υγιεινές Σαλάτες, Σάλτσες και Συνοδευτικά" },
      dutch:      { title: "Perfecte Salades voor Elke Dag", subtitle: "Meer dan 500 Recepten voor Gezonde Salades, Dressings en Bijgerechten" },
      swedish:    { title: "Perfekta Sallader för Vardagen", subtitle: "Över 500 Recept för Hälsosamma Sallader, Dressingar och Tillbehör" },
      turkish:    { title: "Her Gün İçin Mükemmel Salatalar", subtitle: "500'den Fazla Sağlıklı Salata, Sos ve Garnitür Tarifi" },
      serbian:    { title: "Savršene Salate za Svaki Dan", subtitle: "Preko 500 Recepata za Zdrave Salate, Sosove i Priloge" },
      slovak:     { title: "Dokonalé Šaláty na Každý Deň", subtitle: "Viac ako 500 Receptov na Zdravé Šaláty, Dresingy a Prílohy" },
      czech:      { title: "Dokonalé Saláty na Každý Den", subtitle: "Více než 500 Receptů na Zdravé Saláty, Dresinky a Přílohy" },
      polish:     { title: "Idealne Sałatki na Co Dzień", subtitle: "Ponad 500 Przepisów na Zdrowe Sałatki, Sosy i Dodatki" },
      portuguese: { title: "Saladas Perfeitas para o Dia a Dia", subtitle: "Mais de 500 Receitas de Saladas Saudáveis, Molhos e Acompanhamentos" },
      romanian:   { title: "Salate Perfecte pentru Fiecare Zi", subtitle: "Peste 500 de Rețete de Salate Sănătoase, Sosuri și Garnituri" },
    }
  },
  "Plano Marmitinhas Inteligentes": {
    subtitle: "4 Cardápios Completos + Lista de Compras Estratégica para 30 Dias",
    translations: {
      hungarian:  { title: "Intelligens Ebéddoboz Terv", subtitle: "4 Teljes Menü + Stratégiai Bevásárlólista 30 Napra" },
      bulgarian:  { title: "План за Интелигентни Кутии за Обяд", subtitle: "4 Пълни Менюта + Стратегически Списък за Пазаруване за 30 Дни" },
      greek:      { title: "Σχέδιο Έξυπνων Μερίδων", subtitle: "4 Πλήρη Μενού + Στρατηγική Λίστα Αγορών για 30 Ημέρες" },
      dutch:      { title: "Slim Maaltijdplan", subtitle: "4 Complete Menu's + Strategische Boodschappenlijst voor 30 Dagen" },
      swedish:    { title: "Smart Matlådeplan", subtitle: "4 Kompletta Menyer + Strategisk Inköpslista för 30 Dagar" },
      turkish:    { title: "Akıllı Yemek Kutusu Planı", subtitle: "4 Tam Menü + 30 Günlük Stratejik Alışveriş Listesi" },
      serbian:    { title: "Plan Pametnih Kutija za Ručak", subtitle: "4 Kompletna Menija + Strateška Lista za Kupovinu za 30 Dana" },
      slovak:     { title: "Plán Inteligentných Obedových Boxov", subtitle: "4 Kompletné Jedálne Lístky + Strategický Nákupný Zoznam na 30 Dní" },
      czech:      { title: "Plán Chytrých Obědových Boxů", subtitle: "4 Kompletní Jídelníčky + Strategický Nákupní Seznam na 30 Dní" },
      polish:     { title: "Plan Inteligentnych Lunchboxów", subtitle: "4 Kompletne Menu + Strategiczna Lista Zakupów na 30 Dni" },
      portuguese: { title: "Plano Marmitinhas Inteligentes", subtitle: "4 Cardápios Completos + Lista de Compras Estratégica para 30 Dias" },
      romanian:   { title: "Plan de Caserole Inteligente", subtitle: "4 Meniuri Complete + Listă de Cumpărături Strategică pentru 30 de Zile" },
    }
  },
  "Guia de Marinados Express": {
    subtitle: "Marinados Deliciosos e Fáceis para Refeições Cheias de Sabor",
    translations: {
      hungarian:  { title: "Express Marinálási Útmutató", subtitle: "Finom és Egyszerű Pácok Ízletes Ételekhez" },
      bulgarian:  { title: "Ръководство за Експресни Маринати", subtitle: "Вкусни и Лесни Маринати за Ястия Пълни с Вкус" },
      greek:      { title: "Οδηγός Γρήγορων Μαρινάδων", subtitle: "Νόστιμες και Εύκολες Μαρινάδες για Γεύματα Γεμάτα Γεύση" },
      dutch:      { title: "Express Marinade Gids", subtitle: "Heerlijke en Makkelijke Marinades voor Smaakvolle Maaltijden" },
      swedish:    { title: "Express Marinadguide", subtitle: "Läckra och Enkla Marinader för Smakfulla Måltider" },
      turkish:    { title: "Ekspres Marine Rehberi", subtitle: "Lezzetli ve Kolay Marineler ile Dolu Yemekler" },
      serbian:    { title: "Vodič za Ekspresne Marinade", subtitle: "Ukusne i Lake Marinade za Jela Puna Ukusa" },
      slovak:     { title: "Sprievodca Expresnými Marinádami", subtitle: "Chutné a Jednoduché Marinády pre Jedlá Plné Chuti" },
      czech:      { title: "Průvodce Expresními Marinádami", subtitle: "Chutné a Snadné Marinády pro Jídla Plná Chuti" },
      polish:     { title: "Przewodnik po Ekspresowych Marynatach", subtitle: "Pyszne i Łatwe Marynaty do Posiłków Pełnych Smaku" },
      portuguese: { title: "Guia de Marinados Express", subtitle: "Marinados Deliciosos e Fáceis para Refeições Cheias de Sabor" },
      romanian:   { title: "Ghid de Marinare Expres", subtitle: "Marinate Delicioase și Ușoare pentru Mese Pline de Savoare" },
    }
  },
  "Snacks Saudáveis": {
    subtitle: "Transforme Ingredientes Simples em Snacks Deliciosos e Práticos",
    translations: {
      hungarian:  { title: "Egészséges Snackek", subtitle: "Alakítsa Az Egyszerű Hozzávalókat Finom és Praktikus Nassolnivalókká" },
      bulgarian:  { title: "Здравословни Снаксове", subtitle: "Превърнете Прости Съставки във Вкусни и Практични Снаксове" },
      greek:      { title: "Υγιεινά Σνακ", subtitle: "Μετατρέψτε Απλά Υλικά σε Νόστιμα και Πρακτικά Σνακ" },
      dutch:      { title: "Gezonde Snacks", subtitle: "Verander Eenvoudige Ingrediënten in Heerlijke en Praktische Snacks" },
      swedish:    { title: "Hälsosamma Snacks", subtitle: "Förvandla Enkla Ingredienser till Läckra och Praktiska Snacks" },
      turkish:    { title: "Sağlıklı Atıştırmalıklar", subtitle: "Basit Malzemeleri Lezzetli ve Pratik Atıştırmalıklara Dönüştürün" },
      serbian:    { title: "Zdravi Grickalice", subtitle: "Pretvorite Jednostavne Sastojke u Ukusne i Praktične Grickalice" },
      slovak:     { title: "Zdravé Snacky", subtitle: "Premeňte Jednoduché Suroviny na Chutné a Praktické Pochúťky" },
      czech:      { title: "Zdravé Svačinky", subtitle: "Proměňte Jednoduché Suroviny v Chutné a Praktické Pochoutky" },
      polish:     { title: "Zdrowe Przekąski", subtitle: "Zamień Proste Składniki w Pyszne i Praktyczne Przekąski" },
      portuguese: { title: "Snacks Saudáveis", subtitle: "Transforme Ingredientes Simples em Snacks Deliciosos e Práticos" },
      romanian:   { title: "Gustări Sănătoase", subtitle: "Transformați Ingrediente Simple în Gustări Delicioase și Practice" },
    }
  },
};

function procesarCarpeta(carpeta) {
  const workDir = path.join(carpeta, "work");
  const briefPath = path.join(carpeta, "brief.json");
  if (!fs.existsSync(briefPath)) return;

  const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
  const productTitles = PRODUCT_TITLES[brief.title];
  
  if (!productTitles) {
    console.log(`⏭️  ${carpeta}: título "${brief.title}" no tiene traducciones, skip`);
    return;
  }

  console.log(`\n📂 ${carpeta} — "${brief.title}"`);

  const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));

  for (const filename of mdFiles) {
    const langSlug = filename.replace("master_", "").replace(".md", "");
    const tr = productTitles.translations[langSlug];

    if (!tr) {
      console.log(`   ⏭️  ${filename}: sin traducción para '${langSlug}'`);
      continue;
    }

    const mdPath = path.join(workDir, filename);
    const content = fs.readFileSync(mdPath, "utf8");

    const firstPagebreak = content.indexOf('<div class="pagebreak"></div>');
    if (firstPagebreak === -1) {
      console.log(`   ⚠️  ${filename}: sin pagebreak`);
      continue;
    }

    const newPortada = `# ${tr.title}\n## ${tr.subtitle}\n\n`;
    const restOfContent = content.slice(firstPagebreak);

    fs.writeFileSync(mdPath, newPortada + restOfContent, "utf8");
    console.log(`   ✅ ${langSlug}: "${tr.title}"`);
  }
}

// MAIN
if (carpetaArg === "ALL") {
  const productsDir = "products";
  const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && d.name.startsWith("br_"))
    .map(d => path.join(productsDir, d.name));

  for (const c of carpetas) procesarCarpeta(c);
} else {
  procesarCarpeta(carpetaArg);
}

console.log("\n🎉 Portadas arregladas!");
console.log("Ahora genera PDFs:");
console.log("  node traducir_recetario.js products/br_freezer --solo-pdf");