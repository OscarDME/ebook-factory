import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

// 1. Recrear __dirname para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 2. Calcular la raíz del proyecto (un nivel arriba de /src)
const projectRoot = path.join(__dirname, "..");

// 3. Capturar el argumento (la ruta al brief)
const briefArg = process.argv[2];

if (!briefArg) {
  console.error("❌ Error: Proporciona la ruta a un brief.json válido.");
  console.log(
    "👉 Ejemplo: node src/main.js products/home_workout_2026/brief.json",
  );
  process.exit(1);
}

// 4. Resolver la ruta absoluta del brief (por si lo ejecutas desde otra carpeta)
const briefPath = path.resolve(process.cwd(), briefArg);

if (!fs.existsSync(briefPath)) {
  console.error(`❌ Error: No se encontró el archivo en ${briefPath}`);
  process.exit(1);
}

const brief = JSON.parse(fs.readFileSync(briefPath, "utf8"));
const tipo = brief.tipo || "ebook";

console.log(
  `🚀 Iniciando orquestador para tipo de producto: [${tipo.toUpperCase()}]`,
);

try {
  // 5. Construir las rutas absolutas a los generadores
  const generadorEbook = path.join(
    __dirname,
    "generators",
    "generador_ebook.js",
  );
  const generadorManual = path.join(
    __dirname,
    "generators",
    "generador_manual.js",
  );
  const generadorOrderBump = path.join(
    __dirname,
    "generators",
    "generador_order_bump.js",
  );
  // 6. Ejecutar el script correspondiente
  if (tipo === "ebook") {
    execSync(`node "${generadorEbook}" "${briefPath}"`, { stdio: "inherit" });
  } else if (tipo === "manual") {
    execSync(`node "${generadorManual}" "${briefPath}"`, { stdio: "inherit" });
  } else if (tipo === "bono_texto") {
    execSync(`node "${generadorOrderBump}" "${briefPath}"`, {
      stdio: "inherit",
    });
  } else {
    console.error(`❌ Tipo de producto desconocido: ${tipo}`);
  }
} catch (error) {
  console.error("💥 Hubo un error crítico al ejecutar el generador.");
}
