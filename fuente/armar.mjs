/* Copia los módulos comunes (fuente/) dentro de cada página.
   Cada obra es un archivo que se basta a sí mismo; el código común se escribe
   una sola vez, aquí, y se copia. Uso:  node fuente/armar.mjs            */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
export function modulo(nombre) {
  let t = readFileSync(raiz + "fuente/" + nombre, "utf8").trim();
  if (nombre === "letra.js") t = t.replace("/*RESERVA*/", readFileSync(raiz + "fuente/DearMayuscula-Bold.woff2").toString("base64"));
  return t;
}
export function armar(html) {
  html = html.replace(/(url\(data:font\/woff2;base64,)[^)]*(\) format\("woff2"\))/, function (_, a, b) {     // las cifras de Time
    return a + readFileSync(raiz + "fuente/DearCifra.woff2").toString("base64") + b;
  });
  return html.replace(/(<(script|style) data-modulo="([^"]+)">)[\s\S]*?(<\/\2>)/g,
    function (_, abre, tipo, nombre, cierra) { return abre + "\n" + modulo(nombre) + "\n" + cierra; });
}
export const paginas = readdirSync(raiz).filter(function (f) { return f.endsWith(".html"); });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const f of paginas) {
    const antes = readFileSync(raiz + f, "utf8"), despues = armar(antes);
    if (despues !== antes) { writeFileSync(raiz + f, despues); console.log("armada", f); }
  }
}
