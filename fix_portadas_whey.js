/**
 * fix_portadas_whey.js
 * 
 * Arregla portadas de todos los productos whey:
 * - Pone títulos traducidos al idioma correcto
 * - Quita el autor (sin autor)
 * 
 * NO retraduce. Solo cambia las primeras líneas del MD.
 * 
 * USO:
 *   node fix_portadas_whey.js ALL
 *   node fix_portadas_whey.js products/whey_fitness
 */

import fs from "fs";
import path from "path";

const carpetaArg = process.argv[2];
if (!carpetaArg) {
  console.error("❌ Uso: node fix_portadas_whey.js <carpeta|ALL>");
  process.exit(1);
}

const PRODUCT_TITLES = {
  "500 Recetas Fitness con Proteína Whey": {
    hungarian:  { title: "500 Fitness Recept Whey Proteinnel", subtitle: "A Legteljesebb Egészséges és Finom Receptkönyv Whey Proteinnel" },
    bulgarian:  { title: "500 Фитнес Рецепти с Whey Протеин", subtitle: "Най-Пълната Книга със Здравословни и Вкусни Рецепти с Whey Протеин" },
    greek:      { title: "500 Συνταγές Fitness με Whey Πρωτεΐνη", subtitle: "Το Απόλυτο Βιβλίο Υγιεινών και Νόστιμων Συνταγών με Whey Πρωτεΐνη" },
    dutch:      { title: "500 Fitness Recepten met Whey Proteïne", subtitle: "Het Ultieme Boek met Gezonde en Heerlijke Recepten met Whey Proteïne" },
    swedish:    { title: "500 Fitnessrecept med Whey Protein", subtitle: "Den Ultimata Boken med Hälsosamma och Läckra Recept med Whey Protein" },
    turkish:    { title: "Whey Protein ile 500 Fitness Tarifi", subtitle: "Whey Protein ile Sağlıklı ve Lezzetli Tariflerin Kesin Kitabı" },
    serbian:    { title: "500 Fitness Recepata sa Whey Proteinom", subtitle: "Definitivna Knjiga Zdravih i Ukusnih Recepata sa Whey Proteinom" },
    slovak:     { title: "500 Fitness Receptov s Whey Proteínom", subtitle: "Najkompletnejšia Kniha Zdravých a Chutných Receptov s Whey Proteínom" },
    czech:      { title: "500 Fitness Receptů s Whey Proteinem", subtitle: "Nejkompletnější Kniha Zdravých a Chutných Receptů s Whey Proteinem" },
    polish:     { title: "500 Przepisów Fitness z Białkiem Whey", subtitle: "Najlepsza Książka Zdrowych i Pysznych Przepisów z Białkiem Whey" },
    portuguese: { title: "500 Receitas Fitness com Whey Protein", subtitle: "O Livro Definitivo de Receitas Saudáveis e Deliciosas com Whey Protein" },
    romanian:   { title: "500 Rețete Fitness cu Proteină Whey", subtitle: "Cartea Definitivă de Rețete Sănătoase și Delicioase cu Whey Protein" },
    espaol:     { title: "500 Recetas Fitness con Proteína Whey", subtitle: "El Libro Definitivo de Recetas Saludables y Deliciosas con Whey Protein" },
  },
  "Recetas Pre y Post Entrenamiento": {
    hungarian:  { title: "Edzés Előtti és Utáni Receptek", subtitle: "Több mint 100 Recept Edzés Előttre és Utánra" },
    bulgarian:  { title: "Рецепти Преди и След Тренировка", subtitle: "Над 100 Рецепти за Преди и След Фитнеса" },
    greek:      { title: "Συνταγές Πριν και Μετά την Προπόνηση", subtitle: "Πάνω από 100 Συνταγές για Πριν και Μετά το Γυμναστήριο" },
    dutch:      { title: "Pre- en Post-Workout Recepten", subtitle: "Meer dan 100 Recepten voor Voor en Na de Sportschool" },
    swedish:    { title: "Recept Före och Efter Träning", subtitle: "Över 100 Recept för Före och Efter Gymmet" },
    turkish:    { title: "Antrenman Öncesi ve Sonrası Tarifler", subtitle: "Spor Salonu Öncesi ve Sonrası 100'den Fazla Tarif" },
    serbian:    { title: "Recepti Pre i Posle Treninga", subtitle: "Preko 100 Recepata za Pre i Posle Teretane" },
    slovak:     { title: "Recepty Pred a Po Tréningu", subtitle: "Viac ako 100 Receptov Pred a Po Posilňovni" },
    czech:      { title: "Recepty Před a Po Tréninku", subtitle: "Více než 100 Receptů Před a Po Posilovně" },
    polish:     { title: "Przepisy Przed i Po Treningu", subtitle: "Ponad 100 Przepisów Przed i Po Siłowni" },
    portuguese: { title: "Receitas Pré e Pós Treino", subtitle: "Mais de 100 Receitas para Antes e Depois da Academia" },
    romanian:   { title: "Rețete Pre și Post Antrenament", subtitle: "Peste 100 de Rețete pentru Înainte și După Sala de Sport" },
    espaol:     { title: "Recetas Pre y Post Entrenamiento", subtitle: "Más de 100 Recetas para Antes y Después del Gimnasio" },
  },
  "Recetas Saladas con Proteína": {
    hungarian:  { title: "Sós Receptek Proteinnel", subtitle: "Több mint 100 Finom Sós Recept Whey Proteinnel" },
    bulgarian:  { title: "Солени Рецепти с Протеин", subtitle: "Над 100 Вкусни Солени Рецепти с Whey Протеин" },
    greek:      { title: "Αλμυρές Συνταγές με Πρωτεΐνη", subtitle: "Πάνω από 100 Νόστιμες Αλμυρές Συνταγές με Whey Πρωτεΐνη" },
    dutch:      { title: "Hartige Recepten met Proteïne", subtitle: "Meer dan 100 Heerlijke Hartige Recepten met Whey Proteïne" },
    swedish:    { title: "Salta Recept med Protein", subtitle: "Över 100 Läckra Salta Recept med Whey Protein" },
    turkish:    { title: "Proteinli Tuzlu Tarifler", subtitle: "Whey Protein ile 100'den Fazla Lezzetli Tuzlu Tarif" },
    serbian:    { title: "Slani Recepti sa Proteinom", subtitle: "Preko 100 Ukusnih Slanih Recepata sa Whey Proteinom" },
    slovak:     { title: "Slané Recepty s Proteínom", subtitle: "Viac ako 100 Chutných Slaných Receptov s Whey Proteínom" },
    czech:      { title: "Slané Recepty s Proteinem", subtitle: "Více než 100 Chutných Slaných Receptů s Whey Proteinem" },
    polish:     { title: "Słone Przepisy z Białkiem", subtitle: "Ponad 100 Pysznych Słonych Przepisów z Białkiem Whey" },
    portuguese: { title: "Receitas Salgadas com Proteína", subtitle: "Mais de 100 Receitas Salgadas Deliciosas com Whey Protein" },
    romanian:   { title: "Rețete Sărate cu Proteină", subtitle: "Peste 100 de Rețete Sărate Delicioase cu Whey Protein" },
    espaol:     { title: "Recetas Saladas con Proteína", subtitle: "Más de 100 Recetas Saladas Deliciosas con Whey Protein" },
  },
  "Recetas de Licuadora con Whey": {
    hungarian:  { title: "Turmixgépes Receptek Whey-vel", subtitle: "Több mint 200 Egyszerű Turmixgépes Recept Proteinnel" },
    bulgarian:  { title: "Рецепти за Блендер с Whey", subtitle: "Над 200 Лесни Рецепти за Блендер с Протеин" },
    greek:      { title: "Συνταγές Μπλέντερ με Whey", subtitle: "Πάνω από 200 Εύκολες Συνταγές Μπλέντερ με Πρωτεΐνη" },
    dutch:      { title: "Blender Recepten met Whey", subtitle: "Meer dan 200 Makkelijke Blender Recepten met Proteïne" },
    swedish:    { title: "Mixerrecept med Whey", subtitle: "Över 200 Enkla Mixerrecept med Protein" },
    turkish:    { title: "Blender ile Whey Tarifleri", subtitle: "200'den Fazla Kolay Blender Tarifi ile Protein" },
    serbian:    { title: "Recepti za Blender sa Whey", subtitle: "Preko 200 Lakih Recepata za Blender sa Proteinom" },
    slovak:     { title: "Recepty do Mixéra s Whey", subtitle: "Viac ako 200 Jednoduchých Receptov do Mixéra s Proteínom" },
    czech:      { title: "Recepty do Mixéru s Whey", subtitle: "Více než 200 Jednoduchých Receptů do Mixéru s Proteinem" },
    polish:     { title: "Przepisy na Blender z Whey", subtitle: "Ponad 200 Łatwych Przepisów na Blender z Białkiem" },
    portuguese: { title: "Receitas de Liquidificador com Whey", subtitle: "Mais de 200 Receitas Fáceis de Liquidificador com Proteína" },
    romanian:   { title: "Rețete la Blender cu Whey", subtitle: "Peste 200 de Rețete Ușoare la Blender cu Proteină" },
    espaol:     { title: "Recetas de Licuadora con Whey", subtitle: "Más de 200 Recetas Fáciles Hechas en Licuadora con Proteína" },
  },
  "Helados y Smoothies con Whey": {
    hungarian:  { title: "Fagylaltok és Smoothie-k Whey-vel", subtitle: "Több mint 200 Proteines Fagylalt és Smoothie Ötlet" },
    bulgarian:  { title: "Сладоледи и Смутита с Whey", subtitle: "Над 200 Идеи за Протеинови Сладоледи и Смутита" },
    greek:      { title: "Παγωτά και Smoothies με Whey", subtitle: "Πάνω από 200 Ιδέες για Πρωτεϊνικά Παγωτά και Smoothies" },
    dutch:      { title: "IJs en Smoothies met Whey", subtitle: "Meer dan 200 Ideeën voor Proteïne IJs en Smoothies" },
    swedish:    { title: "Glass och Smoothies med Whey", subtitle: "Över 200 Idéer för Proteinglass och Smoothies" },
    turkish:    { title: "Whey ile Dondurma ve Smoothie", subtitle: "200'den Fazla Proteinli Dondurma ve Smoothie Fikri" },
    serbian:    { title: "Sladoledi i Smoothie sa Whey", subtitle: "Preko 200 Ideja za Proteinske Sladolede i Smoothie" },
    slovak:     { title: "Zmrzliny a Smoothie s Whey", subtitle: "Viac ako 200 Nápadov na Proteínové Zmrzliny a Smoothie" },
    czech:      { title: "Zmrzliny a Smoothie s Whey", subtitle: "Více než 200 Nápadů na Proteinové Zmrzliny a Smoothie" },
    polish:     { title: "Lody i Smoothie z Whey", subtitle: "Ponad 200 Pomysłów na Proteinowe Lody i Smoothie" },
    portuguese: { title: "Sorvetes e Smoothies com Whey", subtitle: "Mais de 200 Ideias de Sorvetes e Smoothies Proteicos" },
    romanian:   { title: "Înghețate și Smoothie-uri cu Whey", subtitle: "Peste 200 de Idei de Înghețate și Smoothie-uri Proteice" },
    espaol:     { title: "Helados y Smoothies con Whey", subtitle: "Más de 200 Ideas de Helados y Smoothies Proteicos" },
  },
  "Recetas de Barritas Proteicas": {
    hungarian:  { title: "Proteinszeletek Receptjei", subtitle: "Több mint 200 Házi Energia- és Proteinszeletek Receptje" },
    bulgarian:  { title: "Рецепти за Протеинови Барове", subtitle: "Над 200 Рецепти за Домашни Енергийни и Протеинови Барове" },
    greek:      { title: "Συνταγές Πρωτεϊνικών Μπαρών", subtitle: "Πάνω από 200 Συνταγές Σπιτικών Ενεργειακών και Πρωτεϊνικών Μπαρών" },
    dutch:      { title: "Proteïnerepen Recepten", subtitle: "Meer dan 200 Recepten voor Zelfgemaakte Energie- en Proteïnerepen" },
    swedish:    { title: "Proteinbarsrecept", subtitle: "Över 200 Recept för Hemmagjorda Energi- och Proteinbars" },
    turkish:    { title: "Protein Bar Tarifleri", subtitle: "200'den Fazla Ev Yapımı Enerji ve Protein Bar Tarifi" },
    serbian:    { title: "Recepti za Proteinske Barove", subtitle: "Preko 200 Recepata za Domaće Energetske i Proteinske Barove" },
    slovak:     { title: "Recepty na Proteínové Tyčinky", subtitle: "Viac ako 200 Receptov na Domáce Energetické a Proteínové Tyčinky" },
    czech:      { title: "Recepty na Proteinové Tyčinky", subtitle: "Více než 200 Receptů na Domácí Energetické a Proteinové Tyčinky" },
    polish:     { title: "Przepisy na Batoniki Proteinowe", subtitle: "Ponad 200 Przepisów na Domowe Batoniki Energetyczne i Proteinowe" },
    portuguese: { title: "Receitas de Barrinhas Proteicas", subtitle: "Mais de 200 Receitas de Barras Energéticas e Proteicas Caseiras" },
    romanian:   { title: "Rețete de Batoane Proteice", subtitle: "Peste 200 de Rețete de Batoane Energetice și Proteice de Casă" },
    espaol:     { title: "Recetas de Barritas Proteicas", subtitle: "Más de 200 Recetas de Barras Energéticas y Proteicas Caseras" },
  },
};

function procesarCarpeta(carpeta) {
  const workDir = path.join(carpeta, "work");
  const briefPath = path.join(carpeta, "brief.json");
  if (!fs.existsSync(briefPath)) return;

  const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
  const translations = PRODUCT_TITLES[brief.title];

  if (!translations) {
    console.log(`⏭️  ${carpeta}: "${brief.title}" no encontrado, skip`);
    return;
  }

  console.log(`\n📂 ${carpeta} — "${brief.title}"`);

  const mdFiles = fs.readdirSync(workDir).filter(f => f.startsWith("master_") && f.endsWith(".md"));

  for (const filename of mdFiles) {
    const langSlug = filename.replace("master_", "").replace(".md", "");
    const tr = translations[langSlug];

    if (!tr) {
      console.log(`   ⏭️  ${filename}: sin traducción`);
      continue;
    }

    const mdPath = path.join(workDir, filename);
    const content = fs.readFileSync(mdPath, "utf8");

    const firstPagebreak = content.indexOf('<div class="pagebreak"></div>');
    if (firstPagebreak === -1) {
      console.log(`   ⚠️  ${filename}: sin pagebreak`);
      continue;
    }

    // SIN AUTOR — solo título y subtítulo
    const newPortada = `# ${tr.title}\n## ${tr.subtitle}\n\n`;
    const restOfContent = content.slice(firstPagebreak);

    fs.writeFileSync(mdPath, newPortada + restOfContent, "utf8");
    console.log(`   ✅ ${langSlug}: "${tr.title}"`);
  }
}

if (carpetaArg === "ALL") {
  const productsDir = "products";
  const carpetas = fs.readdirSync(productsDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && d.name.startsWith("whey_"))
    .map(d => path.join(productsDir, d.name));
  for (const c of carpetas) procesarCarpeta(c);
} else {
  procesarCarpeta(carpetaArg);
}

console.log("\n🎉 Portadas whey arregladas! Sin autor.");
console.log("\nAhora regenera PDFs:");
console.log("  node traducir_recetario.js products/whey_fitness --solo-pdf");