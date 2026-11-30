class VistaResultados extends HTMLElement {
    connectedCallback() {
        this.innerHTML = ` 
        <div class="encabezado-pagina">
        <p class="sobretitulo">Administración</p>
        <h1>Historial de resultados</h1>
        <p class="texto-suave">Exámenes presentados por los estudiantes.</p>
      </div>

      <section class="tarjeta">
        <h2>Resultados</h2>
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

    pintarTabla() {
        const resultados = leerLista(CLAVES.resultados);
        this.cuerpoTabla.replaceChildren();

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