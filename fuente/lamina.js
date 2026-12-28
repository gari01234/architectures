/* ══════════════════════════════════════════════════════════════════════
   LA LÁMINA

   El panel de la obra ("Show UI", solo para el admin) y su copia en papel: A3
   vertical, una versión con leyenda y otra sin ella.
   ══════════════════════════════════════════════════════════════════════ */
function LAMINA(obra) {
  "use strict";
  const SVG = "http://www.w3.org/2000/svg";
  const boton = document.createElement("button");
  boton.id = "mostrar"; boton.type = "button"; boton.textContent = "Show UI";
  const panel = document.createElement("aside");
  panel.id = "panel";
  panel.innerHTML = '<h2></h2><button type="button">export A3 (PNG)</button><details><summary>structure</summary><dl></dl></details>';
  panel.querySelector("h2").textContent = obra.titulo;
  document.body.append(boton, panel);
  boton.addEventListener("click", function () {
    boton.textContent = document.body.classList.toggle("ui") ? "Hide UI" : "Show UI";
  });

  /* Los datos de la pieza: nada que la obra no use. */
  function datos(pares) {
    const dl = panel.querySelector("dl");
    dl.textContent = "";
    pares.forEach(function (par) {
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = par[0]; dd.textContent = String(par[1]).replace(/^-/, "−");
      dl.append(dt, dd);
    });
  }

  /* Un lienzo del tamaño pedido, o nada si el aparato no lo admite: iOS no pasa
     de 16,7 millones de píxeles y, por encima, devuelve el lienzo vacío. */
  function lienzo(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    try {
      const x = c.getContext("2d");
      x.fillStyle = "#ffffff";
      x.fillRect(0, 0, w, h);
      if (x.getImageData(w - 1, h - 1, 1, 1).data[3] === 255) return c;
    } catch (e) {}
    c.width = c.height = 1;
    return null;
  }
  function copiar(conLeyenda) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 2970 4200");
    const letra = document.createElementNS(SVG, "style");
    letra.textContent = '@font-face{font-family:"Dear Mayuscula";font-weight:700;src:' + LETRA.RESERVA + "}";
    svg.appendChild(letra);
    obra.lamina(svg, conLeyenda);
    let c = null;
    for (const ppp of [600, 400, 290]) {                    // puntos por pulgada
      c = lienzo(Math.round(297 / 25.4 * ppp), Math.round(420 / 25.4 * ppp));
      if (c) break;
    }
    if (!c) return Promise.resolve();
    svg.setAttribute("width", c.width);
    svg.setAttribute("height", c.height);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
    return new Promise(function (listo) {
      const img = new Image();
      img.onload = function () {
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (!b) return listo();                           // el aparato no ha podido
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = obra.titulo.toLowerCase().replace(": ", "_") + "_" + obra.numero() + (conLeyenda ? "_titled" : "") + ".png";
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
          listo();
        }, "image/png");
      };
      img.onerror = function () { URL.revokeObjectURL(url); listo(); };
      img.src = url;
    });
  }
  /* El título de la lámina: la firma, la obra, la semilla con que se regenera la pieza y la
     fecha de las reglas. */
  function leyenda(svg, texto, x, y, cuerpo, ancla) {
    const t = document.createElementNS(SVG, "text");
    t.setAttribute("x", x); t.setAttribute("y", y);
    t.setAttribute("text-anchor", ancla);
    t.setAttribute("font-family", 'Futura, "Futura PT", "Century Gothic", "Avenir Next", Avenir, sans-serif');
    t.setAttribute("font-size", cuerpo);
    t.setAttribute("letter-spacing", (cuerpo * 0.12).toFixed(2));
    t.textContent = texto;
    svg.appendChild(t);
  }
  const exportar = panel.querySelector("button");
  exportar.addEventListener("click", function () {
    exportar.disabled = true;
    copiar(true).then(function () { return new Promise(function (r) { setTimeout(r, 350); }); })
      .then(function () { return copiar(false); })
      .then(function () { exportar.disabled = false; });
  });
  return { datos: datos, leyenda: leyenda };
}
