$(document).ready(function () {

    //Variables
    var urlParams = new URLSearchParams(window.location.search);
    var formularioId = parseInt(urlParams.get("id"));

    var divPreguntas = $("#div-preguntas");
    var btnGuardar = $("#guardar-formulario");
    var btnAgregarPregunta = $("#agregar-pregunta");

    var tituloInput = $("#formulario-titulo");
    var descripcionInput = $("#formulario-descripcion");
    var categoriaInput = $("#formulario-categoria");

    var contadorPreguntas = 1;


// Función para traducir textos según idioma
function traducirTexto(clave) {
    var idioma = localStorage.getItem("idioma-preferido") || "es";
    var traducciones = {
        opcion_placeholder: { es: "Opción", en: "Option", de: "Option" },
        texto_placeholder: { es: "Respuesta correcta", en: "Correct answer", de: "Richtige Antwort" },
        pregunta_placeholder: { es: "Escribe la pregunta...", en: "Write the question...", de: "Frage eingeben..." },
        verdadero: { es: "Verdadero", en: "True", de: "Richtig" },
        falso: { es: "Falso", en: "False", de: "Falsch" }
    };
    return traducciones[clave]?.[idioma] || clave;
}

    
    // Función para cargar el formulario (por id)
    function cargarFormulario() {
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-formularios.php",
            method: "POST",
            contentType: "application/json",
            success: function (formularios) {
                var formulario = formularios.find(function (f) { return f.id === formularioId; });
                if (!formulario) return alert("Error: Formulario no encontrado");

                // Rellenar datos formulario
                tituloInput.val(formulario.titulo);
                descripcionInput.val(formulario.descripcion);
                categoriaInput.val(formulario.categoria);

                // Rellenar preguntas existentes
                if (formulario.preguntas) {
                    formulario.preguntas.forEach(function (p) { crearCardPregunta(p); });
                }
                aplicarTextos();
                aplicarTooltips();
            }
        });
    }

    // Función para actualizar números de preguntas
   function actualizarNumerosPreguntas() {
    divPreguntas.find(".card").each(function (index) {
        $(this).find(".numero-pregunta").text(index + 1);
    });
    contadorPreguntas = divPreguntas.find(".card").length + 1;
}

    // Función para crear cada pregunta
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
'</label>'+
                       '<input type="text" class="form-control texto-pregunta" placeholder="' + traducirTexto("pregunta_placeholder") + '" value="' + (datos ? datos.texto : "") + '">' +
                    '</div>' +
                    '<div class="row g-3 mb-3">' +
                        '<div class="col-md-6">' +
                            '<label class="form-label" data-i18n="selecciona_tipo">Tipo de respuesta</label>' +
                            '<select class="form-select tipo-pregunta">' +
                                '<option value="opcion_unica"' + ((datos && datos.tipo === "opcion_unica") ? " selected" : "") + ' data-i18n="tipo_opcion_unica">Opción única</option>' +
                                '<option value="opcion_multiple"' + ((datos && datos.tipo === "opcion_multiple") ? " selected" : "") + ' data-i18n="tipo_opcion_multiple">Opción múltiple</option>' +
                                '<option value="texto"' + ((datos && datos.tipo === "texto") ? " selected" : "") + ' data-i18n="tipo_texto">Texto</option>' +
                                '<option value="verdadero_falso"' + ((datos && datos.tipo === "verdadero_falso") ? " selected" : "") + ' data-i18n="tipo_verdadero_falso">Verdadero/Falso</option>' +
                            '</select>' +
                        '</div>' +
                        '<div class="col-md-6 d-flex align-items-end">' +
                            '<div class="form-check form-switch mb-2">' +
                                '<input class="form-check-input check-correcta" type="checkbox"' + ((datos && datos.respuesta_correcta) ? " checked" : "") + '>' +
                                '<label class="form-check-label" data-i18n="respuesta_correcta_label">Habilitar respuesta correcta</label>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="contenedor-opciones border p-3 bg-light rounded"></div>' +
                '</div>' +
            '</div>'
        );

        var selectorTipo = card.find(".tipo-pregunta");
        var checkCorrecta = card.find(".check-correcta");
        var contenedorOpciones = card.find(".contenedor-opciones");

        // Función para poner las opciones dependiendo del tipo de pregunta
        function renderizarOpciones() {
            var tipo = selectorTipo.val();
            var activado = checkCorrecta.prop("checked");
            contenedorOpciones.empty();

           // OPCIÓN ÚNICA / MÚLTIPLE
if (tipo === "opcion_unica" || tipo === "opcion_multiple") {
    var inputType = (tipo === "opcion_unica") ? "radio" : "checkbox";
    var idGrupo = Math.random().toString(36).substring(7);

    for (var i = 0; i < 4; i++) {
        var textoOp = (datos && datos.opciones && datos.opciones[i]) ? datos.opciones[i] : "";
        var marked = false;

        if (datos && datos.respuesta_correcta && activado) {
            marked = Array.isArray(datos.respuesta_correcta)
                ? datos.respuesta_correcta.includes(textoOp)
                : datos.respuesta_correcta === textoOp;
        }

        contenedorOpciones.append(
            '<div class="form-check d-flex align-items-center mb-2">' +
                '<input class="form-check-input input-validador" type="' + inputType + '" name="grupo-' + idGrupo + '" ' + (activado ? "" : "disabled") + (marked ? " checked" : "") + '>' +
                '<input class="form-control ms-2 opcion-input" placeholder="' + traducirTexto("opcion_placeholder") + ' ' + (i + 1) + '" value="' + textoOp + '">' +
            '</div>'
        );
    }
}

// TEXTO
if (tipo === "texto") {
    contenedorOpciones.html(
        '<input class="form-control input-validador" placeholder="' + traducirTexto("texto_placeholder") + '" ' + (activado ? "" : "disabled") +
        ' value="' + ((activado && datos && datos.respuesta_correcta) ? datos.respuesta_correcta : "") + '">'
    );
}

// VERDADERO / FALSO
if (tipo === "verdadero_falso") {
    var esV = (datos && datos.respuesta_correcta === "Verdadero");
    var esF = (datos && datos.respuesta_correcta === "Falso");
    var idGrupoVF = "vf-" + Math.random().toString(36).substring(7);

    contenedorOpciones.html(
        '<div class="form-check">' +
            '<input class="form-check-input input-validador" type="radio" name="' + idGrupoVF + '" ' + (activado ? "" : "disabled") + (esV ? " checked" : "") + '>' +
            '<label class="form-check-label">' + traducirTexto("verdadero") + '</label>' +
        '</div>' +
        '<div class="form-check">' +
            '<input class="form-check-input input-validador" type="radio" name="' + idGrupoVF + '" ' + (activado ? "" : "disabled") + (esF ? " checked" : "") + '>' +
            '<label class="form-check-label">' + traducirTexto("falso") + '</label>' +
        '</div>'
    );
}

        }

        selectorTipo.on("change", renderizarOpciones);
        checkCorrecta.on("change", renderizarOpciones);
        renderizarOpciones();

        // Eliminar preguntas
        card.find(".btn-eliminar").on("click", function () {
            card.remove();
            actualizarNumerosPreguntas();
        });

        divPreguntas.append(card);
        contadorPreguntas++;
        aplicarTextos();
        aplicarTooltips();
    }

    // Función para actualizar el enlace
    function actualizarLink() {
        $("#survey-link").val("http://192.168.80.1/ENFOR/Frontend/html/ver-formulario.html?id=" + formularioId);
        // CAMBIAR IP DEL ORDENADOR EN EL QUE SE ABRE EL LINK
    }

    // Función para copiar el enlace
    function copiarLink() {
        var surveyLinkInput = $("#survey-link");
        surveyLinkInput.select();
        surveyLinkInput[0].setSelectionRange(0, 99999);
        navigator.clipboard.writeText(surveyLinkInput.val()).then(function () {
            alert("URL copiada al portapapeles");
        });
    }

    // Botón para agregar pregunta
    btnAgregarPregunta.on("click", function () {
        crearCardPregunta();
    });

    // Botón para guardar cambios manteniendo el mismo ID
    btnGuardar.on("click", function () {
        var cards = divPreguntas.find(".card");
        var listaPreguntas = [];

        var titulo = tituloInput.val().trim();
        var descripcion = descripcionInput.val().trim();
        var categoria = categoriaInput.val().trim();

        var regexTextoNumero = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/;
        var regexSoloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

        if (!titulo) { alert("Introduzca el titulo del formulario"); return; }
        if (!regexTextoNumero.test(titulo)) { alert("El título solo puede contener letras y números"); return; }

        if (!descripcion) { alert("Introduzca la descripcion del formulario"); return; }
        if (!regexTextoNumero.test(descripcion)) { alert("La descripción solo puede contener letras y números"); return; }

        if (!categoria) { alert("Introduzca la categoria del formulario"); return; }
        if (!regexSoloLetras.test(categoria)) { alert("La categoría solo puede contener letras"); return; }

        try {
            cards.each(function (i) {
                var card = $(this);
                var texto = card.find(".texto-pregunta").val().trim();
                var tipo = card.find(".tipo-pregunta").val();
                var activado = card.find(".check-correcta").prop("checked");

                
                if (!texto) { alert("La pregunta #" + (i + 1) + " no tiene titulo"); throw new Error(); }
                if (!tipo) { alert("La pregunta #" + (i + 1) + " no tiene un tipo seleccionado"); throw new Error(); }

                var opciones = [];
                var respuesta_correcta = null;

                if (tipo === "opcion_unica" || tipo === "opcion_multiple") {
                    opciones = card.find(".opcion-input").map(function () { return $(this).val().trim(); }).get();
                    if (opciones.some(function (o) { return !o; })) { alert("Rellena todas las opciones de la pregunta #" + (i + 1)); throw new Error(); }

                    if (activado) {
                        var inputs = card.find(".input-validador");

                        if (tipo === "opcion_unica") {
                            var idx = inputs.toArray().findIndex(function (c) { return c.checked; });
                            if (idx === -1) { alert("Selecciona una respuesta correcta en la pregunta #" + (i + 1)); throw new Error(); }
                            respuesta_correcta = opciones[idx];
                        } else {
                            respuesta_correcta = [];
                            inputs.each(function (idx) {
                                if (this.checked) respuesta_correcta.push(opciones[idx]);
                            });
                            if (respuesta_correcta.length === 0) { alert("Selecciona una respuesta correcta en la pregunta #" + (i + 1)); throw new Error(); }
                        }
                    }
                }

                if (tipo === "texto") {
                    if (activado) {
                        var inputVal = card.find(".input-validador").val().trim();
                        if (!inputVal) { alert("La respuesta correcta de la pregunta #" + (i + 1) + " está vacía"); throw new Error(); }
                        respuesta_correcta = inputVal;
                    }
                }

                if (tipo === "verdadero_falso") {
                    if (activado) {
                        var seleccion = card.find(".input-validador:checked");
                        if (seleccion.length === 0) { alert("Selecciona Verdadero o Falso en la pregunta #" + (i + 1)); throw new Error(); }
                        respuesta_correcta = seleccion.next("label").text();
                    }
                }

                listaPreguntas.push({
                    numero: i + 1,
                    texto: texto,
                    tipo: tipo,
                    opciones: opciones,
                    respuesta_correcta: respuesta_correcta
                });
            });
        } catch {
            return;
        }

        var dataFinal = {
            id: formularioId,
            formulario: {
                id: formularioId,
                titulo: titulo,
                descripcion: descripcion,
                categoria: categoria,
                preguntas: listaPreguntas
            }
        };

        $.ajax({
            url: "../../Backend/Logica/Php/editar-formulario.php",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(dataFinal),
            dataType: "json",
            success: function (data) {
                if (data.success) {
                    alert("Formulario actualizado correctamente.");
                    window.location.href = "formularios.html";
                }
            },
            error: function (err) {
                console.error(err);
                alert("Error al guardar el formulario");
            }
        });
    });

    // Botón de copiar
    $("#copy-link").on("click", function () {
        copiarLink();
    });

    cargarFormulario();
    actualizarLink();

});
