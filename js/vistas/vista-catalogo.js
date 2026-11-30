class VistaCatalogo extends HTMLElement {

    connectedCallback() {
        this.innerHTML = `
      <section class="portada">
        <div>
          <p class="sobretitulo sobretitulo--claro">Módulo de estudiantes</p>
          <h1>Exámenes disponibles</h1>
          <p>Elige un examen, ingresa tus datos y responde antes de que termine el tiempo. No necesitas iniciar sesión.</p>
        </div>
        <input type="search" id="buscar-examen" class="buscador" placeholder="Buscar examen…" aria-label="Buscar examen" />
      </section>
      <div id="aviso-pendiente"></div>
      <div class="tarjetas-examen" id="lista-examenes"></div>`;

        this.lista = this.querySelector("#lista-examenes");
        this.querySelector("#buscar-examen").addEventListener("input", () => this.pintarExamenes());
        this.lista.addEventListener("click", this.alHacerClic);

        this.pintarPendiente();
        this.pintarExamenes();
    }

    // Si hay un examen sin terminar, se ofrece continuarlo
    pintarPendiente() {
        const intento = leerIntento();
        if (intento === null) {
            return;
        }
        const examen = leerLista(CLAVES.examenes).find((ex) => ex.id === intento.examenId);
        if (examen === undefined) {
            borrarIntento();
            return;
        }
        const caja = crearElemento("div", ["banner"]);
        caja.append(
            crearElemento("p", undefined, `${intento.nombre}, tienes en curso "${examen.titulo}". Puedes continuarlo donde lo dejaste.`)
        );
        const boton = crearElemento("button", ["boton", "boton--pequeno"], "Continuar examen");
        boton.setAttribute("type", "button");
        boton.addEventListener("click", () => navegar("presentar"));
        caja.append(boton);
        this.querySelector("#aviso-pendiente").append(caja);
    }

    pintarExamenes() {
        const busqueda = this.querySelector("#buscar-examen").value.trim().toLowerCase();
        // Solo se muestran los exámenes que tienen preguntas
        const examenes = leerLista(CLAVES.examenes)
            .filter((ex) => ex.preguntas.length > 0)
            .filter((ex) => ex.titulo.toLowerCase().includes(busqueda) || ex.codigo.toLowerCase().includes(busqueda));

        this.lista.replaceChildren();

        if (examenes.length === 0) {
            this.lista.append(crearElemento("p", ["vacio"], "No hay exámenes disponibles por ahora."));
            return;
        }

        examenes.forEach((examen, i) => {
            const { id, codigo, titulo, tiempo, aprobacion, descripcion, preguntas } = examen;
            const tarjeta = crearElemento("article", ["tarjeta-examen"]);

            const superior = crearElemento("div", ["tarjeta-examen__superior"]);
            superior.append(
                crearElemento("span", ["codigo"], codigo),
                crearElemento("span", ["texto-suave", "texto-pequeno"], preguntas.length + " pregunta(s)")
            );

            const datos = crearElemento("dl", ["tarjeta-examen__datos"]);
            const tiempoCaja = crearElemento("div");
            tiempoCaja.append(crearElemento("dt", undefined, "⏱ Tiempo"), crearElemento("dd", undefined, tiempo + " min"));
            const aprobacionCaja = crearElemento("div");
            aprobacionCaja.append(crearElemento("dt", undefined, "🎯 Para aprobar"), crearElemento("dd", undefined, aprobacion + "%"));
            datos.append(tiempoCaja, aprobacionCaja);

            const boton = crearBotonAccion("Presentar examen", "presentar", id, ["boton", "boton--ancho"]);

            tarjeta.append(
                superior,
                crearElemento("h2", ["tarjeta-examen__titulo"], titulo),
                crearElemento("p", ["tarjeta-examen__descripcion"], descripcion),
                datos,
                boton
            );
            this.lista.append(tarjeta);

            // Las tarjetas entran una detrás de otra (delay)
            tarjeta.animate(
                [
                    { opacity: 0, transform: "translateY(15px)" },
                    { opacity: 1, transform: "translateY(0)" },
                ],
                { duration: 400, delay: i * 80, fill: "backwards" }
            );
        });
    }
    alHacerClic = (e) => {
        if (e.target.getAttribute("data-accion") === "presentar") {
            this.empezar(e.target.getAttribute("data-id"));
        }
    };

    // Pide identificación y nombre antes de empezar el examen
    async empezar(examenId) {
        const examen = leerLista(CLAVES.examenes).find((ex) => ex.id === examenId);
        const intentoActual = leerIntento();

        if (intentoActual !== null && intentoActual.examenId === examenId) {
            navegar("presentar");
            return;
        }

        // Se recuerdan los datos de la última persona (sessionStorage)
        const ultimo = JSON.parse(sessionStorage.getItem("acme_ultimo_estudiante"));

        const datos = await abrirModal({
            titulo: examen.titulo,
            mensaje: `Tendrás ${examen.tiempo} minutos para responder ${examen.preguntas.length} pregunta(s). Necesitas ${examen.aprobacion}% para aprobar. El reloj empieza al confirmar.`,
            textoAceptar: "Comenzar examen",
            campos: [
                { id: "c-identificacion", etiqueta: "Número de identificación", valor: ultimo !== null ? ultimo.identificacion : "" },
                { id: "c-nombre", etiqueta: "Nombre completo", valor: ultimo !== null ? ultimo.nombre : "" },
            ],
            validar: (valores) => {
                if (!soloDigitos(valores["c-identificacion"])) {
                    return "La identificación debe tener solo números.";
                }
                if (valores["c-nombre"].length < 3) {
                    return "Escribe tu nombre completo.";
                }
                return "";
            },
        });

        if (datos === null) {
            return; // canceló
        }

        const estudiante = { identificacion: datos["c-identificacion"], nombre: datos["c-nombre"] };

        /*Ejercicio 2: no repetir un examen

    Situación: la escuela no quiere que un estudiante presente dos veces el mismo examen.

    Requisitos

    R1. Si una persona con la misma identificación ya presentó ese examen, no la deja empezar.
    R2. Le muestra un aviso: "Ya presentaste este examen."
    R3. Sí puede presentar otros exámenes, y otra persona sí puede presentar ese mismo.

    Este es de la receta 3 (cambiar un comportamiento): no se crea nada nuevo, se agrega una validación en el lugar correcto.

    Plan

    Encontrar dónde empieza un examen ← empezamos aquí
    Buscar si ya existe un resultado de esa persona en ese examen
    Si existe: avisar y detener
    Probar los tres casos*/
        // ¿Esta persona ya presentó este examen?
        const yaPresento = leerLista(CLAVES.resultados).find(
            (resultado) => resultado.examenId === examenId && resultado.identificacion === estudiante.identificacion
        );

        if (yaPresento !== undefined) {
            avisar("Ya presentaste este examen.", "alerta");
            return;
        }

        sessionStorage.setItem("acme_ultimo_estudiante", JSON.stringify(estudiante));

        if (intentoActual !== null) {
            avisar("Se descartó el examen que tenías en curso.", "alerta");
        }

        guardarIntento({
            examenId: examenId,
            ...estudiante,
            respuestas: {}, // { idPregunta: idRespuesta }
            segundosRestantes: examen.tiempo * 60,
        });
        navegar("presentar");
    }
}

customElements.define("vista-catalogo", VistaCatalogo);