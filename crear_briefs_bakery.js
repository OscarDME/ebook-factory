/**
 * crear_briefs_bakery.js
 * 
 * Genera TODOS los briefs para el producto "My Healthy Bakery":
 *   - 1 producto principal (recetario 500+ recetas)
 *   - 8 bonos
 *   - 1 order bump (Divine Pasta)
 *   × 12 idiomas = 120 briefs
 * 
 * Uso: node crear_briefs_bakery.js
 */

import fs from "fs";
import path from "path";

// ============================================================
// 12 IDIOMAS CON TRADUCCIONES
// ============================================================
const paises = [
  {
    slug: "es", lang: "Español", author: "Isabella Conti",
    principal: { t: "MI PANADERÍA SALUDABLE", s: "Más de 500 recetas sin gluten para disfrutar del pan, la pizza, la pasta y la repostería sin renunciar al sabor" },
    b1: { t: "PIZZAS Y FOCACCIAS SIN GLUTEN", s: "Masas crujientes, focaccias esponjosas y recetas infalibles" },
    b2: { t: "GUÍA DE SUSTITUCIÓN DE INGREDIENTES", s: "Cambia ingredientes y arregla cualquier receta sin adivinar" },
    b3: { t: "BIZCOCHOS SALUDABLES", s: "Bizcochos húmedos y tiernos, perfectos para el desayuno o la merienda" },
    b4: { t: "DONAS Y CROISSANTS SIN GLUTEN", s: "Masas suaves, capas hojaldradas y resultados dignos de panadería" },
    b5: { t: "PAN NAVIDEÑO ITALIANO", s: "Pan festivo tradicional — ligero, sabroso y sin gluten" },
    b6: { t: "EL ARTE DE LAS EMPANADAS DEL MUNDO", s: "Masas sin gluten y rellenos inspirados en sabores globales" },
    b7: { t: "PLANIFICADOR DE COMIDAS SALUDABLES", s: "Planifica tu semana, ahorra tiempo y mantén la constancia desde el día uno" },
    b8: { t: "TARTAS SALADAS SIN GLUTEN", s: "Bases para tartas y rellenos salados — simples, deliciosos y confiables" },
    ob1: { t: "PASTA DIVINA — SIN GLUTEN", s: "Pasta casera con textura perfecta — sin gluten, sin compromisos" }
  },
  {
    slug: "pl", lang: "Polish", author: "Anna Kowalska",
    principal: { t: "MOJA ZDROWA PIEKARNIA", s: "Ponad 500 przepisów bezglutenowych na chleb, pizzę, makaron i wypieki bez rezygnacji ze smaku" },
    b1: { t: "BEZGLUTENOWE PIZZE I FOCACCE", s: "Chrupiące ciasta, puszyste focacce i niezawodne przepisy" },
    b2: { t: "PRZEWODNIK PO ZAMIANIE SKŁADNIKÓW", s: "Zamieniaj składniki i naprawiaj każdy przepis bez zgadywania" },
    b3: { t: "ZDROWE CIASTA UCIERANE", s: "Wilgotne, delikatne ciasta idealne na śniadanie lub podwieczorek" },
    b4: { t: "BEZGLUTENOWE PĄCZKI I CROISSANTY", s: "Miękkie ciasta, chrupiące warstwy i wyniki jak z piekarni" },
    b5: { t: "WŁOSKI CHLEB ŚWIĄTECZNY", s: "Tradycyjny chleb świąteczny — lekki, smaczny i bezglutenowy" },
    b6: { t: "SZTUKA EMPANADAS Z CAŁEGO ŚWIATA", s: "Bezglutenowe ciasta i nadzienia inspirowane globalnymi smakami" },
    b7: { t: "PLANER ZDROWYCH POSIŁKÓW", s: "Zaplanuj tydzień, oszczędź czas i bądź konsekwentny od pierwszego dnia" },
    b8: { t: "BEZGLUTENOWE TARTY WYTRAWNE", s: "Bazy do tart i nadzienia wytrawne — proste, pyszne i niezawodne" },
    ob1: { t: "BOSKI MAKARON — BEZGLUTENOWY", s: "Domowy makaron o idealnej teksturze — bez glutenu, bez kompromisów" }
  },
  {
    slug: "hu", lang: "Hungarian", author: "Nagy Anna",
    principal: { t: "AZ ÉN EGÉSZSÉGES PÉKSÉGEM", s: "Több mint 500 gluténmentes recept kenyérhez, pizzához, tésztához és péksüteményekhez" },
    b1: { t: "GLUTÉNMENTES PIZZÁK ÉS FOCACCIÁK", s: "Ropogós tésztaaljak, puha focacciák és biztos receptek" },
    b2: { t: "ÖSSZETEVŐ-HELYETTESÍTÉSI ÚTMUTATÓ", s: "Cseréld ki az összetevőket és javíts ki bármely receptet találgatás nélkül" },
    b3: { t: "EGÉSZSÉGES KEVERT SÜTEMÉNYEK", s: "Nedves, puha sütemények — tökéletesek reggelire vagy uzsonnára" },
    b4: { t: "GLUTÉNMENTES FÁNKOK ÉS CROISSANT-OK", s: "Puha tészták, leveles rétegek és pékség-minőségű eredmények" },
    b5: { t: "OLASZ KARÁCSONYI KENYÉR", s: "Hagyományos ünnepi kenyér — könnyű, ízletes és gluténmentes" },
    b6: { t: "AZ EMPANADAS MŰVÉSZETE A VILÁG KÖRÜL", s: "Gluténmentes tészták és töltelékek globális ízek ihletésével" },
    b7: { t: "EGÉSZSÉGES ÉTKEZÉSTERVEZŐ", s: "Tervezd meg a hetedet, spórolj időt és légy következetes az első naptól" },
    b8: { t: "GLUTÉNMENTES SÓS PITÉK", s: "Pitealjak és sós töltelékek — egyszerű, finom és megbízható" },
    ob1: { t: "ISTENI TÉSZTA — GLUTÉNMENTES", s: "Házi tészta tökéletes textúrával — glutén nélkül, kompromisszumok nélkül" }
  },
  {
    slug: "gr", lang: "Greek", author: "Maria Papadopoulou",
    principal: { t: "ΤΟ ΥΓΙΕΙΝΟ ΑΡΤΟΠΟΙΕΙΟ ΜΟΥ", s: "Πάνω από 500 συνταγές χωρίς γλουτένη για ψωμί, πίτσα, ζυμαρικά και αρτοσκευάσματα" },
    b1: { t: "ΠΙΤΣΕΣ ΚΑΙ ΦΟΚΑΤΣΕΣ ΧΩΡΙΣ ΓΛΟΥΤΕΝΗ", s: "Τραγανές ζύμες, αφράτες φοκάτσες και αλάνθαστες συνταγές" },
    b2: { t: "ΟΔΗΓΟΣ ΑΝΤΙΚΑΤΑΣΤΑΣΗΣ ΥΛΙΚΩΝ", s: "Αντικατέστησε υλικά και διόρθωσε οποιαδήποτε συνταγή χωρίς εικασίες" },
    b3: { t: "ΥΓΙΕΙΝΑ ΚΕΙΚ", s: "Υγρά, απαλά κέικ — ιδανικά για πρωινό ή σνακ" },
    b4: { t: "ΝΤΟΝΑΤΣ ΚΑΙ ΚΡΟΥΑΣΑΝ ΧΩΡΙΣ ΓΛΟΥΤΕΝΗ", s: "Απαλές ζύμες, τραγανά στρώματα και αποτελέσματα αρτοποιείου" },
    b5: { t: "ΙΤΑΛΙΚΟ ΧΡΙΣΤΟΥΓΕΝΝΙΑΤΙΚΟ ΨΩΜΙ", s: "Παραδοσιακό εορταστικό ψωμί — ελαφρύ, γεμάτο γεύση και χωρίς γλουτένη" },
    b6: { t: "Η ΤΕΧΝΗ ΤΩΝ ΕΜΠΑΝΑΔΑΣ ΑΠΟ ΟΛΟΝ ΤΟΝ ΚΟΣΜΟ", s: "Ζύμες χωρίς γλουτένη και γεμίσεις εμπνευσμένες από παγκόσμιες γεύσεις" },
    b7: { t: "ΠΡΟΓΡΑΜΜΑΤΙΣΤΗΣ ΥΓΙΕΙΝΩΝ ΓΕΥΜΑΤΩΝ", s: "Σχεδίασε την εβδομάδα σου, εξοικονόμησε χρόνο και μείνε συνεπής από την πρώτη μέρα" },
    b8: { t: "ΑΛΜΥΡΕΣ ΤΑΡΤΕΣ ΧΩΡΙΣ ΓΛΟΥΤΕΝΗ", s: "Βάσεις τάρτας και αλμυρές γεμίσεις — απλές, νόστιμες και αξιόπιστες" },
    ob1: { t: "ΘΕΪΚΑ ΖΥΜΑΡΙΚΑ — ΧΩΡΙΣ ΓΛΟΥΤΕΝΗ", s: "Σπιτικά ζυμαρικά με τέλεια υφή — χωρίς γλουτένη, χωρίς συμβιβασμούς" }
  },
  {
    slug: "nl", lang: "Dutch", author: "Sophie van Dijk",
    principal: { t: "MIJN GEZONDE BAKKERIJ", s: "Meer dan 500 glutenvrije recepten voor brood, pizza, pasta en gebak" },
    b1: { t: "GLUTENVRIJE PIZZA'S EN FOCACCIA'S", s: "Knapperige bodems, luchtige focaccia's en onfeilbare recepten" },
    b2: { t: "GIDS VOOR HET VERVANGEN VAN INGREDIËNTEN", s: "Vervang ingrediënten en repareer elk recept zonder te gokken" },
    b3: { t: "GEZONDE CAKES", s: "Vochtige, zachte cakes — perfect voor ontbijt of tussendoor" },
    b4: { t: "GLUTENVRIJE DONUTS EN CROISSANTS", s: "Zachte degen, krokante lagen en bakkerijwaardige resultaten" },
    b5: { t: "ITALIAANS KERSTBROOD", s: "Traditioneel feestelijk brood — licht, smaakvol en glutenvrij" },
    b6: { t: "DE KUNST VAN EMPANADAS UIT DE HELE WERELD", s: "Glutenvrije degen en vullingen geïnspireerd op wereldwijde smaken" },
    b7: { t: "GEZONDE MAALTIJDPLANNER", s: "Plan je week, bespaar tijd en blijf consistent vanaf dag één" },
    b8: { t: "GLUTENVRIJE HARTIGE TAARTEN", s: "Taartbodems en hartige vullingen — simpel, heerlijk en betrouwbaar" },
    ob1: { t: "GODDELIJKE PASTA — GLUTENVRIJ", s: "Zelfgemaakte pasta met perfecte textuur — geen gluten, geen compromissen" }
  },
  {
    slug: "ro", lang: "Romanian", author: "Elena Popescu",
    principal: { t: "BRUTĂRIA MEA SĂNĂTOASĂ", s: "Peste 500 de rețete fără gluten pentru pâine, pizza, paste și produse de patiserie" },
    b1: { t: "PIZZE ȘI FOCACCIA FĂRĂ GLUTEN", s: "Aluaturi crocante, focaccia pufoase și rețete de neclintit" },
    b2: { t: "GHID DE ÎNLOCUIRE A INGREDIENTELOR", s: "Înlocuiește ingredientele și repară orice rețetă fără să ghicești" },
    b3: { t: "CHEC-URI SĂNĂTOASE", s: "Chec-uri umede și fragede — perfecte pentru mic dejun sau gustare" },
    b4: { t: "GOGOȘI ȘI CROISSANTE FĂRĂ GLUTEN", s: "Aluaturi moi, straturi foietate și rezultate de brutărie" },
    b5: { t: "PÂINE DE CRĂCIUN ITALIANĂ", s: "Pâine festivă tradițională — ușoară, gustoasă și fără gluten" },
    b6: { t: "ARTA EMPANADAS DIN LUMEA ÎNTREAGĂ", s: "Aluaturi fără gluten și umpluturi inspirate din arome globale" },
    b7: { t: "PLANIFICATOR DE MESE SĂNĂTOASE", s: "Planifică-ți săptămâna, economisește timp și fii constant din prima zi" },
    b8: { t: "TARTE SĂRATE FĂRĂ GLUTEN", s: "Baze de tartă și umpluturi sărate — simple, delicioase și de încredere" },
    ob1: { t: "PASTE DIVINE — FĂRĂ GLUTEN", s: "Paste de casă cu textură perfectă — fără gluten, fără compromisuri" }
  },
  {
    slug: "bg", lang: "Bulgarian", author: "Elena Petrova",
    principal: { t: "МОЯТА ЗДРАВОСЛОВНА ПЕКАРНА", s: "Над 500 безглутенови рецепти за хляб, пица, паста и сладкиши" },
    b1: { t: "БЕЗГЛУТЕНОВИ ПИЦИ И ФОКАЧИ", s: "Хрупкави тестени основи, пухкави фокачи и безпогрешни рецепти" },
    b2: { t: "РЪКОВОДСТВО ЗА ЗАМЯНА НА СЪСТАВКИ", s: "Заменяй съставки и поправяй всяка рецепта без да гадаеш" },
    b3: { t: "ЗДРАВОСЛОВНИ КЕКСОВЕ", s: "Влажни, нежни кексове — идеални за закуска или следобедно хапване" },
    b4: { t: "БЕЗГЛУТЕНОВИ ПОНИЧКИ И КРОАСАНИ", s: "Меки тестени изделия, хрупкави слоеве и резултати като от пекарна" },
    b5: { t: "ИТАЛИАНСКИ КОЛЕДЕН ХЛЯБ", s: "Традиционен празничен хляб — лек, вкусен и безглутенов" },
    b6: { t: "ИЗКУСТВОТО НА ЕМПАНАДАС ОТ ЦЕЛИЯ СВЯТ", s: "Безглутенови тестени изделия и пълнежи, вдъхновени от световни вкусове" },
    b7: { t: "ПЛАНЕР ЗА ЗДРАВОСЛОВНИ ХРАНЕНИЯ", s: "Планирай седмицата си, спести време и бъди последователен от първия ден" },
    b8: { t: "БЕЗГЛУТЕНОВИ СОЛЕНИ ТАРТИ", s: "Тартени основи и солени пълнежи — прости, вкусни и надеждни" },
    ob1: { t: "БОЖЕСТВЕНА ПАСТА — БЕЗГЛУТЕНОВА", s: "Домашна паста с перфектна текстура — без глутен, без компромиси" }
  },
  {
    slug: "cz", lang: "Czech", author: "Petra Nováková",
    principal: { t: "MÉ ZDRAVÉ PEKAŘSTVÍ", s: "Více než 500 bezlepkových receptů na chleba, pizzu, těstoviny a pečivo" },
    b1: { t: "BEZLEPKOVÉ PIZZY A FOCACCIE", s: "Křupavá těsta, nadýchané focaccie a spolehlivé recepty" },
    b2: { t: "PRŮVODCE NAHRAZOVÁNÍM INGREDIENCÍ", s: "Vyměňte ingredience a opravte jakýkoli recept bez hádání" },
    b3: { t: "ZDRAVÉ BÁBOVKY", s: "Vláčné, jemné bábovky — ideální ke snídani nebo svačině" },
    b4: { t: "BEZLEPKOVÉ KOBLIHY A CROISSANTY", s: "Jemná těsta, křupavé vrstvy a výsledky jako z pekárny" },
    b5: { t: "ITALSKÝ VÁNOČNÍ CHLÉB", s: "Tradiční sváteční chléb — lehký, chutný a bezlepkový" },
    b6: { t: "UMĚNÍ EMPANADAS Z CELÉHO SVĚTA", s: "Bezlepková těsta a náplně inspirované světovými chutěmi" },
    b7: { t: "PLÁNOVAČ ZDRAVÝCH JÍDEL", s: "Naplánujte si týden, ušetřete čas a buďte důslední od prvního dne" },
    b8: { t: "BEZLEPKOVÉ SLANÉ KOLÁČE", s: "Základy na koláče a slané náplně — jednoduché, chutné a spolehlivé" },
    ob1: { t: "BOŽSKÉ TĚSTOVINY — BEZLEPKOVÉ", s: "Domácí těstoviny s perfektní texturou — bez lepku, bez kompromisů" }
  },
  {
    slug: "sk", lang: "Slovak", author: "Martina Nováková",
    principal: { t: "MOJE ZDRAVÉ PEKÁRENSTVO", s: "Viac ako 500 bezlepkových receptov na chlieb, pizzu, cestoviny a pečivo" },
    b1: { t: "BEZLEPKOVÉ PIZZE A FOCACCIE", s: "Chrumkavé cesta, nadýchané focaccie a spoľahlivé recepty" },
    b2: { t: "SPRIEVODCA NAHRÁDZANÍM INGREDIENCIÍ", s: "Vymeňte ingrediencie a opravte akýkoľvek recept bez hádania" },
    b3: { t: "ZDRAVÉ BÁBOVKY", s: "Vláčne, jemné bábovky — ideálne na raňajky alebo olovrant" },
    b4: { t: "BEZLEPKOVÉ ŠIŠKY A CROISSANTY", s: "Jemné cesta, chrumkavé vrstvy a výsledky ako z pekárne" },
    b5: { t: "TALIANSKY VIANOČNÝ CHLIEB", s: "Tradičný sviatočný chlieb — ľahký, chutný a bezlepkový" },
    b6: { t: "UMENIE EMPANADAS Z CELÉHO SVETA", s: "Bezlepkové cesta a plnky inšpirované svetovými chuťami" },
    b7: { t: "PLÁNOVAČ ZDRAVÝCH JEDÁL", s: "Naplánujte si týždeň, ušetrite čas a buďte dôslední od prvého dňa" },
    b8: { t: "BEZLEPKOVÉ SLANÉ KOLÁČE", s: "Základy na koláče a slané plnky — jednoduché, chutné a spoľahlivé" },
    ob1: { t: "BOŽSKÉ CESTOVINY — BEZLEPKOVÉ", s: "Domáce cestoviny s perfektnou textúrou — bez lepku, bez kompromisov" }
  },
  {
    slug: "sr", lang: "Serbian", author: "Ana Jovanović",
    principal: { t: "MOJA ZDRAVA PEKARA", s: "Preko 500 recepata bez glutena za hleb, picu, pastu i peciva" },
    b1: { t: "PICE I FOKAČE BEZ GLUTENA", s: "Hrskava testa, mekane fokače i recepti koji ne greše" },
    b2: { t: "VODIČ ZA ZAMENU SASTOJAKA", s: "Zamenite sastojke i popravite bilo koji recept bez nagađanja" },
    b3: { t: "ZDRAVI KOLAČI", s: "Vlažni, nežni kolači — savršeni za doručak ili užinu" },
    b4: { t: "KROFNE I KROASANI BEZ GLUTENA", s: "Meka testa, hrskavi slojevi i rezultati poput pekare" },
    b5: { t: "ITALIJANSKI BOŽIĆNI HLEB", s: "Tradicionalni praznični hleb — lagan, ukusan i bez glutena" },
    b6: { t: "UMETNOST EMPANADAS IZ CELOG SVETA", s: "Testa bez glutena i filovi inspirisani svetskim ukusima" },
    b7: { t: "PLANER ZDRAVIH OBROKA", s: "Isplanirajte nedelju, uštedite vreme i budite dosledni od prvog dana" },
    b8: { t: "SLANE TARTE BEZ GLUTENA", s: "Osnove za tarte i slani filovi — jednostavni, ukusni i pouzdani" },
    ob1: { t: "BOŽANSTVENA PASTA — BEZ GLUTENA", s: "Domaća pasta savršene teksture — bez glutena, bez kompromisa" }
  },
  {
    slug: "se", lang: "Swedish", author: "Anna Andersson",
    principal: { t: "MITT HÄLSOSAMMA BAGERI", s: "Över 500 glutenfria recept för bröd, pizza, pasta och bakverk" },
    b1: { t: "GLUTENFRIA PIZZOR OCH FOCACCIA", s: "Krispiga degar, luftiga focaccia och felsäkra recept" },
    b2: { t: "GUIDE FÖR ATT BYTA INGREDIENSER", s: "Byt ingredienser och fixa alla recept utan att gissa" },
    b3: { t: "HÄLSOSAMMA SOCKERKAKA", s: "Saftiga, mjuka kakor — perfekta till frukost eller mellanmål" },
    b4: { t: "GLUTENFRIA MUNKAR OCH CROISSANTER", s: "Mjuka degar, frasiga lager och bagerikvalitativa resultat" },
    b5: { t: "ITALIENSKT JULBRÖD", s: "Traditionellt festligt bröd — lätt, smakfullt och glutenfritt" },
    b6: { t: "EMPANADAS KONST FRÅN HELA VÄRLDEN", s: "Glutenfria degar och fyllningar inspirerade av globala smaker" },
    b7: { t: "HÄLSOSAM MÅLTIDSPLANERARE", s: "Planera din vecka, spara tid och var konsekvent från dag ett" },
    b8: { t: "GLUTENFRIA SALTA PAJER", s: "Pajbottnar och salta fyllningar — enkla, läckra och pålitliga" },
    ob1: { t: "GUDOMLIG PASTA — GLUTENFRI", s: "Hemlagad pasta med perfekt textur — utan gluten, utan kompromisser" }
  },
  {
    slug: "tr", lang: "Turkish", author: "Ayşe Yılmaz",
    principal: { t: "BENİM SAĞLIKLI FIRINIM", s: "Ekmek, pizza, makarna ve hamur işleri için 500'den fazla glutensiz tarif" },
    b1: { t: "GLUTENSİZ PİZZALAR VE FOCACCIA'LAR", s: "Çıtır hamurlar, kabarık focaccia'lar ve yanılmaz tarifler" },
    b2: { t: "MALZEME İKAME REHBERİ", s: "Malzemeleri değiştirin ve herhangi bir tarifi tahmin etmeden düzeltin" },
    b3: { t: "SAĞLIKLI KEKLER", s: "Nemli, yumuşak kekler — kahvaltı veya atıştırmalık için mükemmel" },
    b4: { t: "GLUTENSİZ DONUT VE KRUVASAN", s: "Yumuşak hamurlar, çıtır katmanlar ve fırın kalitesinde sonuçlar" },
    b5: { t: "İTALYAN NOEL EKMEĞİ", s: "Geleneksel bayram ekmeği — hafif, lezzetli ve glutensiz" },
    b6: { t: "DÜNYADAN EMPANADA SANATI", s: "Glutensiz hamurlar ve küresel tatlardan ilham alan dolgular" },
    b7: { t: "SAĞLIKLI ÖĞÜN PLANLAYICISI", s: "Haftanızı planlayın, zaman kazanın ve ilk günden tutarlı olun" },
    b8: { t: "GLUTENSİZ TUZLU TARTLAR", s: "Tart tabanları ve tuzlu dolgular — basit, lezzetli ve güvenilir" },
    ob1: { t: "İLAHİ MAKARNA — GLUTENSİZ", s: "Mükemmel dokuda ev yapımı makarna — glutensiz, taviz vermeden" }
  }
];

// ============================================================
// CONFIGURACIÓN DE CADA PRODUCTO
// ============================================================
const IMAGE_STYLE_FOOD = "professional food photography, warm bakery lighting, rustic wooden table, flour dust, artisan style, shallow depth of field, no text, no letters, no words";
const IMAGE_STYLE_FLAT = "flat illustration, kitchen ingredients, clean modern, warm colors, light background, no text, no letters";

const productos = {
  principal_bakery: {
    carpeta: "principal_bakery",
    tipo: "recetario",
    theme: "recetario",
    audience: "Personas con celiaquía, sensibilidad al gluten o familias que buscan alternativas saludables sin sacrificar el sabor del pan, la pizza y la repostería tradicional.",
    tone: "Cálido, maternal, inspirador y práctico. Como una chef que te guía con amor y experiencia.",
    target: { pages: 280, wordCount: 100000, chapters: 20, recipesPerChapter: 25 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.principal
  },
  bono_pizzas_focaccias: {
    carpeta: "bono_pizzas_focaccias",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Amantes de la pizza que no pueden comer gluten y quieren masas crujientes y esponjosas en casa.",
    tone: "Entusiasta, detallado, con tips de pizzería profesional.",
    target: { pages: 60, wordCount: 20000, recipes: 30 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.b1
  },
  bono_sustitucion_ingredientes: {
    carpeta: "bono_sustitucion_ingredientes",
    tipo: "guia",
    theme: "recetario",
    audience: "Cualquier persona que cocina sin gluten y necesita saber cómo adaptar recetas tradicionales.",
    tone: "Claro, técnico pero accesible. Manual de referencia rápida.",
    target: { pages: 40, wordCount: 12000, chapters: 6 },
    imageStyle: IMAGE_STYLE_FLAT,
    getTitulo: (p) => p.b2
  },
  bono_bizcochos: {
    carpeta: "bono_bizcochos",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Familias que buscan opciones dulces saludables sin gluten para el desayuno y la merienda.",
    tone: "Dulce, hogareño, fácil de seguir. Recetas que cualquiera puede hacer.",
    target: { pages: 50, wordCount: 16000, recipes: 25 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.b3
  },
  bono_donas_croissants: {
    carpeta: "bono_donas_croissants",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Personas que extrañan la bollería clásica y quieren replicarla sin gluten con resultados profesionales.",
    tone: "Técnico con calidez. Paso a paso detallado para lograr texturas perfectas.",
    target: { pages: 55, wordCount: 18000, recipes: 25 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.b4
  },
  bono_pan_navidad: {
    carpeta: "bono_pan_navidad",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Familias que celebran las fiestas y quieren hacer panettone, stollen y pan dulce sin gluten.",
    tone: "Festivo, nostálgico, con toque italiano. Recetas que transmiten tradición.",
    target: { pages: 45, wordCount: 14000, recipes: 20 },
    imageStyle: "professional food photography, christmas bakery, warm golden lighting, festive, rustic table, no text",
    getTitulo: (p) => p.b5
  },
  bono_empanadas: {
    carpeta: "bono_empanadas",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Amantes de la comida internacional que quieren explorar empanadas de distintas culturas sin gluten.",
    tone: "Viajero, cultural, lleno de historia y sabor. Cada receta cuenta una historia.",
    target: { pages: 55, wordCount: 18000, recipes: 30 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.b6
  },
  bono_meal_planner: {
    carpeta: "bono_meal_planner",
    tipo: "planner",
    theme: "recetario",
    audience: "Personas que necesitan organizar su semana de comidas sin gluten de forma práctica.",
    tone: "Organizado, motivador, minimalista. Herramienta práctica.",
    target: { pages: 35, wordCount: 10000, chapters: 4 },
    imageStyle: IMAGE_STYLE_FLAT,
    getTitulo: (p) => p.b7
  },
  bono_tartas_saladas: {
    carpeta: "bono_tartas_saladas",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Personas que buscan opciones saladas sin gluten para almuerzos, cenas ligeras o reuniones.",
    tone: "Sofisticado pero accesible. Recetas elegantes fáciles de ejecutar.",
    target: { pages: 45, wordCount: 14000, recipes: 20 },
    imageStyle: IMAGE_STYLE_FOOD,
    getTitulo: (p) => p.b8
  },
  orderbump_pasta_divina: {
    carpeta: "orderbump_pasta_divina",
    tipo: "recetario_bono",
    theme: "recetario",
    audience: "Amantes de la pasta que quieren hacer pasta fresca casera sin gluten con textura auténtica.",
    tone: "Artesanal, italiano, apasionado. Como un maestro pastificio enseñando su arte.",
    target: { pages: 70, wordCount: 24000, recipes: 40 },
    imageStyle: "professional food photography, Italian pasta making, flour dust, rustic Italian kitchen, warm lighting, no text",
    getTitulo: (p) => p.ob1
  }
};

// ============================================================
// GENERACIÓN
// ============================================================
let totalCreados = 0;

for (const [nombreProducto, config] of Object.entries(productos)) {
  const dirPath = path.join("products", config.carpeta);
  fs.mkdirSync(dirPath, { recursive: true });

  for (const pais of paises) {
    const titulos = config.getTitulo(pais);
    const briefData = {
      title: titulos.t,
      subtitle: titulos.s,
      tipo: config.tipo,
      theme: config.theme,
      language: pais.lang,
      author: pais.author,
      audience: config.audience,
      tone: config.tone,
      target: config.target,
      imageStyle: config.imageStyle
    };
    const filepath = path.join(dirPath, `brief_${pais.slug}.json`);
    fs.writeFileSync(filepath, JSON.stringify(briefData, null, 2), "utf8");
    totalCreados++;
  }
  console.log(`✅ [${nombreProducto}] — ${paises.length} briefs creados`);
}

console.log(`\n🎉 Total de briefs creados: ${totalCreados}`);
console.log(`📁 Carpetas generadas:`);
Object.values(productos).forEach(p => console.log(`   → products/${p.carpeta}/`));