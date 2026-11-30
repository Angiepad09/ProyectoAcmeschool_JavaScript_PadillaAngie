class VistaResultados extends HTMLElement {
  connectedCallback() {
    this.innerHTML =
      //Primer div, para sabre que funciona al final customElements.define("vista-resultados", VistaResultados);
      ` 
        <div class="encabezado-pagina">
        <p class="sobretitulo">Administración</p>
        <h1>Historial de resultados</h1>
        <p class="texto-suave">Exámenes presentados por los estudiantes.</p>
      </div>

      <section class="tarjeta">
        <h2>Resultados</h2>
        <p class="texto-suave" id="resumen-resultados"></p>
        <div class="tabla-envoltura">
          <table class="tabla">
            <thead>
              <tr>
                <th>Identificación</th><th>Nombre</th><th>Examen</th>
                <th>Correctas</th><th>Porcentaje</th><th>Estado</th>
              </tr>
            </thead>
            <tbody id="tabla-resultados"></tbody>
          </table>
        </div>
      </section>`;

    this.cuerpoTabla = this.querySelector("#tabla-resultados");
    this.pintarTabla();
  }
  /*
  1. Crear archivo
  2.Script en index
  3. Ir a acme-app y en VISTAS, agregar  resultados: "vista-resultados", tambien const VISTAS_PRIVADAS agregar resultados, probar navegar("resultados")
  4. acme.encabezado agregar el boton en el if else <button type="button" class="barra__enlace" data-vista="resultados">Resultados</button>`;
  5. pintarTabla() y agregar en el connectedcallback, class se repiten, id no se repiten
  6. Crear etiqueta administracion.css .etiqueta--roja { background: var(--rojo-claro); color: var(--rojo); }
  7. vista-resultados en el inner debajo de h2 <p class="texto-suave" id="resumen-resultados"></p>   <!-- NUEVO -->
  Tambien agregar en pintartabla() despues de this.cuerpotabla const aprobados = resultados.filter((resultado) => resultado.aprobado).length;
    this.querySelector("#resumen-resultados").textContent = `Total: ${resultados.length} · Aprobaron: ${aprobados}`;

  Crear el archivo de la vista ← empezamos aquí
  Cargar el script en index.html
  Registrar la vista en acme-app.js
  Agregar el botón al menú
  Pintar la tabla
  Crear la etiqueta roja en el CSS
  Mostrar el resumen (total y aprobados)

  */

  pintarTabla() {
    const resultados = leerLista(CLAVES.resultados);
    this.cuerpoTabla.replaceChildren();

    const aprobados = resultados.filter((resultado) => resultado.aprobado).length;
    const reprobados = resultados.length- aprobados;
    this.querySelector("#resumen-resultados").textContent = `Total: ${resultados.length} · Aprobaron: ${aprobados} · Reprobaron: ${reprobados}`;

    if (resultados.length === 0) {
      const fila = crearElemento("tr");
      const celda = crearElemento("td", ["tabla__vacia"], "No hay resultados para mostrar.");
      celda.setAttribute("colspan", "6");
      fila.append(celda);
      this.cuerpoTabla.append(fila);
      return;
    }

    for (const resultado of resultados) {
      const { identificacion, nombre, examenTitulo, acertadas, total, porcentaje, aprobado } = resultado;
      const fila = crearElemento("tr");

      const datos = [
        ["Identificación", identificacion],
        ["Nombre", nombre],
        ["Examen", examenTitulo],
        ["Correctas", `${acertadas} / ${total}`],
        ["Porcentaje", porcentaje + "%"],
      ];

      datos.forEach(([titulo, valor]) => {
        const celda = crearElemento("td", undefined, valor);
        celda.setAttribute("data-titulo", titulo);
        fila.append(celda);
      });

      const celdaEstado = crearElemento("td");
      celdaEstado.setAttribute("data-titulo", "Estado");
      const clase = aprobado ? "etiqueta--verde" : "etiqueta--roja";
      const texto = aprobado ? "Aprobó" : "No aprobó";
      celdaEstado.append(crearElemento("span", ["etiqueta", clase], texto));
      fila.append(celdaEstado);

      this.cuerpoTabla.append(fila);





    }


  }

}
customElements.define("vista-resultados", VistaResultados);