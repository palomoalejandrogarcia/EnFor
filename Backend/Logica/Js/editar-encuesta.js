$(document).ready(function () {

    //Variables
    var urlParams = new URLSearchParams(window.location.search);
    var idEncuesta = parseInt(urlParams.get("id"));

    var divPreguntas = $("#div-preguntas");
    var btnGuardar = $("#guardar-encuesta");
    var btnAgregarPregunta = $("#agregar-pregunta");

    var tituloInput = $("#encuesta-titulo");
    var descripcionInput = $("#encuesta-descripcion");
    var categoriaInput = $("#encuesta-categoria");

    var contadorPreguntas = 1;
    var encuestaActual = null;

    // Función para traducir placeholders y etiquetas según idioma
    function traducir(key) {
        var idioma = localStorage.getItem("idioma-preferido") || "es";
        var textos = {
            pregunta_placeholder: { es: "Escribe la pregunta...", en: "Type the question...", de: "Frage eingeben..." },
            respuesta_texto: { es: "Respuesta correcta", en: "Correct answer", de: "Richtige Antwort" },
            valor_si: { es: "Sí", en: "Yes", de: "Ja" },
            valor_no: { es: "No", en: "No", de: "Nein" },
            tipo_valoracion: { es: "Escala de valoración (1-5)", en: "Rating scale (1-5)", de: "Bewertungsskala (1-5)" },
            tipo_texto: { es: "Texto", en: "Text", de: "Text" },
            tipo_sino: { es: "Sí/No", en: "Yes/No", de: "Ja/Nein" }
        };
        return textos[key]?.[idioma] || key;
    }

    // Cargar encuesta por id
    function cargarEncuesta() {
        if (!idEncuesta) return;

        $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "POST",
            contentType: "application/json",
            success: function (encuestas) {
                var encuesta = encuestas.find(e => e.id === idEncuesta);
                if (!encuesta) return alert("Encuesta no encontrada");

                encuestaActual = encuesta;

                tituloInput.val(encuesta.titulo);
                descripcionInput.val(encuesta.descripcion);
                categoriaInput.val(encuesta.categoria);

                if (encuesta.preguntas) {
                    encuesta.preguntas.forEach(p => crearCardPregunta(p));
                }

                aplicarTextos();
                aplicarTooltips();
            },
            error: function (err) {
                console.error(err);
                alert("Error cargando encuesta");
            }
        });
    }


    // Función para actualizar la numeración de las preguntas
    function actualizarNumerosPreguntas() {
        divPreguntas.find(".card").each(function (index) {
            $(this).find(".numero-pregunta").text(index + 1);
        });
        contadorPreguntas = divPreguntas.find(".card").length + 1;
    }

    // Función para actualizar la numeración de las preguntas
    function crearCardPregunta(datos) {
        var card = $(
            '<div class="card mb-4 shadow-sm border-primary">' +
                '<div class="card-body">' +
                    '<div class="d-flex justify-content-end mb-2">' +
                        '<button class="btn btn-outline-danger btn-sm btn-eliminar"><i class="bi bi-trash"></i></button>' +
                    '</div>' +
                    '<div class="mb-3">' +
                        '<label class="form-label fw-bold">' +
                            '<span data-i18n="pregunta_label">Pregunta</span> ' +
                            '<span class="numero-pregunta">' + contadorPreguntas + '</span>' +
                        '</label>' +
                        '<input type="text" class="form-control texto-pregunta" placeholder="' + traducir("pregunta_placeholder") + '" value="' + (datos ? datos.texto : "") + '">' +
                    '</div>' +
                    '<div class="row g-3 mb-3">' +
                        '<div class="col-md-6">' +
                            '<label class="form-label" data-i18n="selecciona_tipo">Tipo de respuesta</label>' +
                            '<select class="form-select tipo-pregunta">' +
                                '<option value="valoracion"' + ((datos && datos.tipo === "valoracion") ? " selected" : "") + '>' + traducir("tipo_valoracion") + '</option>' +
                                '<option value="texto"' + ((datos && datos.tipo === "texto") ? " selected" : "") + '>' + traducir("tipo_texto") + '</option>' +
                                '<option value="sino"' + ((datos && datos.tipo === "sino") ? " selected" : "") + '>' + traducir("tipo_sino") + '</option>' +
                            '</select>' +
                        '</div>' +
                    '</div>' +
                    '<div class="contenedor-opciones border p-3 bg-light rounded"></div>' +
                '</div>' +
            '</div>'
        );

        var selectorTipo = card.find(".tipo-pregunta");
        var contenedorOpciones = card.find(".contenedor-opciones");
        // Función para renderizar las opciones según el tipo de pregunta seleccionado
        function renderizarOpciones() {
            var tipo = selectorTipo.val();
            contenedorOpciones.empty();

            if (tipo === "valoracion") {
                for (var i = 1; i <= 5; i++) {
                    contenedorOpciones.append(
                        '<div class="form-check">' +
                            '<input class="form-check-input" type="radio" name="valoracion-' + contadorPreguntas + '" ' +
                            ((datos && datos.respuesta_correcta == i) ? "checked" : "") + ' disabled>' +
                            '<label class="form-check-label">' + i + '</label>' +
                        '</div>'
                    );
                }
            }

            if (tipo === "texto") {
                contenedorOpciones.append(
                    '<input class="form-control" placeholder="' + traducir("respuesta_texto") + '" value="' +
                    ((datos && datos.respuesta_correcta) ? datos.respuesta_correcta : "") + '" disabled>'
                );
            }

            if (tipo === "sino") {
                contenedorOpciones.append(
                    '<div class="form-check">' +
                        '<input class="form-check-input" type="radio" name="sino-' + contadorPreguntas + '" ' +
                        ((datos && datos.respuesta_correcta === "Sí") ? "checked" : "") + ' disabled>' +
                        '<label class="form-check-label">' + traducir("valor_si") + '</label>' +
                    '</div>' +
                    '<div class="form-check">' +
                        '<input class="form-check-input" type="radio" name="sino-' + contadorPreguntas + '" ' +
                        ((datos && datos.respuesta_correcta === "No") ? "checked" : "") + ' disabled>' +
                        '<label class="form-check-label">' + traducir("valor_no") + '</label>' +
                    '</div>'
                );
            }
        }

        selectorTipo.on("change", renderizarOpciones);
        renderizarOpciones();

        // Función para eliminar la card de la pregunta
        card.find(".btn-eliminar").on("click", function () {
            card.remove();
            actualizarNumerosPreguntas();
        });

        divPreguntas.append(card);
        contadorPreguntas++;
        aplicarTextos();
        aplicarTooltips();
    }
    // Botón para agregar una nueva pregunta
    btnAgregarPregunta.on("click", function () {
        crearCardPregunta();
    });

    // Función para guardar los cambios de la encuesta
    btnGuardar.on("click", function () {
        if (!encuestaActual) return;

        var titulo = tituloInput.val().trim();
        var descripcion = descripcionInput.val().trim();
        var categoria = categoriaInput.val().trim();

        var regexTextoNumero = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/;
        var regexSoloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

        if (!titulo) { alert("Introduzca el título de la encuesta"); return; }
        if (!regexTextoNumero.test(titulo)) { alert("El título solo puede contener letras y números"); return; }
        if (!descripcion) { alert("Introduzca la descripción de la encuesta"); return; }
        if (!regexTextoNumero.test(descripcion)) { alert("La descripción solo puede contener letras y números"); return; }
        if (!categoria) { alert("Introduzca la categoría de la encuesta"); return; }
        if (!regexSoloLetras.test(categoria)) { alert("La categoría solo puede contener letras"); return; }

        var listaPreguntas = [];
        var cards = divPreguntas.find(".card");

        try {
            cards.each(function (i) {
                var card = $(this);
                var texto = card.find(".texto-pregunta").val().trim();
                var tipo = card.find(".tipo-pregunta").val();
                if (!texto) { alert("La pregunta #" + (i+1) + " no tiene título"); throw new Error(); }
                if (!tipo) { alert("La pregunta #" + (i+1) + " no tiene tipo"); throw new Error(); }

                var respuesta_correcta = null;
                if (tipo === "valoracion") {
                    respuesta_correcta = card.find(".form-check-input:checked").val();
                }
                if (tipo === "texto") {
                    respuesta_correcta = card.find(".form-control").val();
                }
                if (tipo === "sino") {
                    respuesta_correcta = card.find(".form-check-input:checked").next("label").text();
                }

                listaPreguntas.push({
                    numero: i+1,
                    texto: texto,
                    tipo: tipo,
                    respuesta_correcta: respuesta_correcta,
                    opciones: []
                });
            });
        } catch { return; }

        var dataFinal = {
            id: encuestaActual.id,
            encuesta: {
                id: encuestaActual.id,
                titulo: titulo,
                descripcion: descripcion,
                categoria: categoria,
                preguntas: listaPreguntas
            }
        };

        $.ajax({
            url: "../../Backend/Logica/Php/editar-encuesta.php",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(dataFinal),
            dataType: "json",
            success: function (data) {
                if (data.success) {
                    alert("Encuesta actualizada correctamente.");
                    window.location.href = "encuestas.html";
                }
            },
            error: function (err) {
                console.error(err);
                alert("Error al guardar la encuesta");
            }
        });
    });

    // Función para actualizar el link de visualización de la encuesta
    function actualizarLink() {
        $("#survey-link").val("http://192.168.80.1/ENFOR/Frontend/html/ver-encuesta.html?id=" + idEncuesta);
    }
    // Función para copiar el link al portapapeles
    function copiarLink() {
        var surveyLinkInput = $("#survey-link");
        surveyLinkInput.select();
        surveyLinkInput[0].setSelectionRange(0, 99999);
        navigator.clipboard.writeText(surveyLinkInput.val()).then(function () { alert("URL copiada al portapapeles"); });
    }
    $("#copy-link").on("click", copiarLink);

    cargarEncuesta();
    actualizarLink();
});
