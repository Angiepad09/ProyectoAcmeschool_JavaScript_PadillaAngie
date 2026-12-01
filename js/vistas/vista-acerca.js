class VistaAcerca extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <div class="encabezado-pagina">
                <p class="sobretitulo">Información</p>
                <h1>Acerca del sistema</h1>
                <p class="texto-suave">
                    Resumen general de la plataforma.
                </p>
            </div>

            <section class="tarjeta">
                <h2>Acme School</h2>

                <p class="texto-suave" id="total-usuarios"></p>
                <p class="texto-suave" id="total-examenes"></p>
                <p class="texto-suave" id="total-resultados"></p>
                <p class="texto-suave" id="total-aprobados"></p>
            </section>
        `;


        this.pintarResumen();
    }
/*CASO 1: Mostrar una cantidad
Crear espacio this.innerHTML = `<p id="total-usuarios"></p>
Leer datos const usuarios = leerLista(CLAVES.usuarios);
pintar() = this.querySelector("#total-usuarios").textContent =`Usuarios registrados: ${usuarios.length}`;

CASO 2: Mostrar una tabla
Crear el tbody <tbody id="tabla-usuarios"></tbody>
guardar referencia this.cuerpoTabla = this.querySelector("#tabla-usuarios");
Leer localStorage const usuarios = leerLista(CLAVES.usuarios);
Limpiar tabla  this.cuerpoTabla.replaceChildren();
Recorrer for (const usuario of usuarios)
Crear fila const fila = crearElemento("tr");
Agregar celdas const celda = crearElemento("td",undefined,usuario.nombre);
fila.append(celda);
Agregar fila this.cuerpoTabla.append(fila);

CASO 3: Mostrar tarjetas
Leer datos const examenes =leerLista(CLAVES.examenes);
recorrer examenes.forEach((examen) => { 
crear tarjeta const tarjeta = crearElemento("article",["tarjeta"]);
Agregar contenido tarjeta.append(crearElemento("h2",undefined,examen.titulo));
Pintar this.lista.append(tarjeta);, dentro del foreach


CASO 4: Mostrar estadísticas
Leer datos const resultados = leerLista(CLAVES.resultados);
Filtrar const aprobados =resultados.filter(r => r.aprobado).length;
mostrar this.querySelector("#total-aprobados".textContent =aprobados;

1. Crear espacio HTML
↓
2. Leer localStorage
↓
3. Procesar datos
(filter/find/map/reduce)
↓
4. Crear elementos
↓
5. append()
↓
6. textContent
 */
    pintarResumen() {
        const usuarios = leerLista(CLAVES.usuarios);
        const examenes = leerLista(CLAVES.examenes);
        const resultados = leerLista(CLAVES.resultados);

        const aprobados = resultados.filter(r => r.aprobado).length;

        this.querySelector("#total-usuarios").textContent = `Usuarios registrados: ${usuarios.length}`;

        this.querySelector("#total-examenes").textContent = `Exámenes registrados: ${examenes.length}`;

        this.querySelector("#total-resultados").textContent = `Resultados guardados: ${resultados.length}`;

        this.querySelector("#total-aprobados").textContent = `Resultados aprobados: ${aprobados}`;
    }
}

customElements.define("vista-acerca", VistaAcerca);