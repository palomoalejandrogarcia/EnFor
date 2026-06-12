$(document).ready(function () {

    //Variables
    var tipoPregunta = $("#tipo-pregunta");
    var contenedorOpciones = $("#contenedor-opciones");
    var marcarCorrecta = $("#marcar-correcta");
    var btnAgregar = $("#btn-agregar-pregunta");
    var listaPreguntas = $("#lista-preguntas");
    var btnGuardar = $("#btn-guardar-formulario");
    var surveyLinkInput = $("#survey-link");

    var preguntas = [];
    var contador = 1;

    //Traduce el placeholder de opciones de multiopciones
    function traducirOpcion() {
    var idioma = localStorage.getItem("idioma-preferido") || "es";
    return {
        es: "Opción",
        en: "Option",
        de: "Option"
    }[idioma];
}
// Normaliza el tipo de pregunta: convierte a minúsculas, reemplaza acentos, espacios y barras
function normalizarTipo(tipo) {
    return tipo
        .toLowerCase()
        .replace("ó", "o")
        .replace("í", "i")
        .replace(/\s+/g, "_")
        .replace("/", "")
        .trim();
}

// Traduce la etiqueta genérica "Tipo" según el idioma seleccionado
        function traducirLabelTipo() {
        var idioma = localStorage.getItem("idioma-preferido") || "es";
        return {
        es: "Tipo",
        en: "Type",
        de: "Typ"
         }[idioma];
     }

     // Traduce el tipo de pregunta (opción única, múltiple, texto, verdadero/falso) según el idioma
    function traducirTipoPregunta(tipo) {
    const mapaTipos = {
        opcion_unica: {
            es: "Opción única",
            en: "Single choice",
            de: "Einzelauswahl"
        },
        opcion_multiple: {
            es: "Opción múltiple",
            en: "Multiple choice",
            de: "Mehrfachauswahl"
        },
        texto: {
            es: "Texto",
            en: "Text",
            de: "Text"
        },
        verdadero_falso: {
            es: "Verdadero / Falso",
            en: "True / False",
            de: "Richtig / Falsch"
        }
    };


    const idioma = localStorage.getItem("idioma-preferido") || "es";

    return mapaTipos[tipo]?.[idioma] || tipo;

}
        // Traduce el placeholder del tipo texto
        function traducirPlaceholderTexto() {
            var idioma = localStorage.getItem("idioma-preferido") || "es";
            return {
                es: "Respuesta correcta",
                en: "Correct answer",
                de: "Richtige Antwort"
            }[idioma];
        }

    // Función para coger el id del formulario (coge el último id y suma uno)
    function obtenerSiguienteIdFormulario() {
        return $.ajax({
            url: "../../Backend/Logica/Php/obtener-formularios.php",
            method: "GET",
            dataType: "json"
        }).then(function (data) {
            if (!Array.isArray(data) || data.length === 0) return 1;

            var ultimoId = parseInt(data[data.length - 1].id, 10);
            if (isNaN(ultimoId)) throw new Error("El último ID no es válido");

            return ultimoId + 1;
        });
    }

    // Función para actualizar el input con el link que incluye el ID
    function actualizarLink() {
        obtenerSiguienteIdFormulario().done(function (id) {
            var url = "http://192.168.80.1/ENFOR/Frontend/html/ver-formulario.html?id=" + id;
            // CAMBIAR IP DEL ORDENADOR EN EL QUE SE ABRE EL LINK
            surveyLinkInput.val(url);
        }).fail(function (err) {
            console.error("Error obteniendo nuevo ID:", err);
            surveyLinkInput.val("Error al obtener link");
        });
    }

    // Función para poner las opciones dependiendo del tipo de pregunta
    function renderOpcionesPorTipo() {
        contenedorOpciones.html("");

        var activar = marcarCorrecta.is(":checked");
        var tipo = tipoPregunta.val();

        // OPCIÓN ÚNICA / MÚLTIPLE
        if (tipo === "opcion_unica" || tipo === "opcion_multiple") {
            var tipoInput = (tipo === "opcion_unica") ? "radio" : "checkbox";

            var textoOpcion = traducirOpcion();

            for (var i = 1; i <= 4; i++) {
                contenedorOpciones.append(
                    '<div class="form-check d-flex align-items-center mb-2">' +
                        '<input class="form-check-input respuesta-correcta" type="' + tipoInput + '" name="correcta" ' + (activar ? "" : "disabled") + '>' +
                        '<input class="form-control ms-2 opcion" placeholder="' + textoOpcion + ' ' + i + '">' +
                    '</div>'
                );
            }
        }

        // TEXTO
        if (tipo === "texto") {
            contenedorOpciones.html(
                '<input class="form-control respuesta-texto" placeholder="' + traducirPlaceholderTexto() + '"  ' + (activar ? "" : "disabled") + '>'
            );
        }

        // VERDADERO / FALSO
        if (tipo === "verdadero_falso") {
            contenedorOpciones.html(
                '<div class="form-check">' +
                    '<input class="form-check-input vf" type="radio" name="vf" value="Verdadero" ' + (activar ? "" : "disabled") + '>' +
                    '<label class="form-check-label">Verdadero</label>' +
                '</div>' +
                '<div class="form-check">' +
                    '<input class="form-check-input vf" type="radio" name="vf" value="Falso" ' + (activar ? "" : "disabled") + '>' +
                    '<label class="form-check-label">Falso</label>' +
                '</div>'
            );
        }
    }

    // Función para habilitar/deshabilitar la respuesta correcta
    function toggleCorrecta() {
        var activar = marcarCorrecta.is(":checked");

        contenedorOpciones.find(".respuesta-correcta, .vf, .respuesta-texto").each(function () {
            $(this).prop("disabled", !activar);

            // Si se desmarca, limpiamos la respuesta correcta (solo en texto)
            if (!activar && $(this).hasClass("respuesta-texto")) {
                $(this).val("");
            }

            // Si se desmarca, quitamos checks
            if (!activar && ($(this).hasClass("respuesta-correcta") || $(this).hasClass("vf"))) {
                $(this).prop("checked", false);
            }
        });
    }

    // Función para validar la pregunta antes de añadirla
    function validarPregunta(texto, tipo) {
        if (!texto || !tipo) {
            alert("Introduzca el título de la pregunta o el tipo de respuesta");
            return false;
        }

        // Si es texto y marcar correcta está activado, tiene que tener respuesta
        if (tipo === "texto" && marcarCorrecta.is(":checked")) {
            var inputTexto = contenedorOpciones.find(".respuesta-texto").val().trim();
            if (!inputTexto) {
                alert("Debe introducir la respuesta correcta para la pregunta de tipo texto");
                return false;
            }
        }

        // Si es opción única o múltiple, todas las opciones deben estar rellenas
        if (tipo === "opcion_unica" || tipo === "opcion_multiple") {
            var opcionesInputs = contenedorOpciones.find(".opcion");
            var empty = false;

            opcionesInputs.each(function () {
                if ($(this).val().trim() === "") empty = true;
            });

            if (empty) {
                alert("Rellene todas las opciones");
                return false;
            }
        }

        return true;
    }

    // Función para construir el array con las opciones
    function obtenerOpciones(tipo) {
        var opciones = [];

        if (tipo === "opcion_unica" || tipo === "opcion_multiple") {
            contenedorOpciones.find(".opcion").each(function () {
                opciones.push($(this).val());
            });
        }

        return opciones;
    }

    // Función para obtener la respuesta correcta
    function obtenerRespuestaCorrecta(tipo, opciones) {
        if (!marcarCorrecta.is(":checked")) return null;

        // OPCIÓN ÚNICA
        if (tipo === "opcion_unica") {
            var r = contenedorOpciones.find(".respuesta-correcta:checked");
            if (!r.length) return null;

            var idx = contenedorOpciones.find(".respuesta-correcta").index(r);
            return opciones[idx] || null;
        }

        // OPCIÓN MÚLTIPLE
        if (tipo === "opcion_multiple") {
            var correctas = [];
            contenedorOpciones.find(".respuesta-correcta").each(function (i) {
                if ($(this).is(":checked")) correctas.push(opciones[i]);
            });
            return correctas.length ? correctas : null;
        }

        // TEXTO
        if (tipo === "texto") {
            var txt = contenedorOpciones.find(".respuesta-texto").val().trim();
            return txt || null;
        }

        // VERDADERO/FALSO
        if (tipo === "verdadero_falso") {
            var vf = contenedorOpciones.find(".vf:checked");
            return vf.length ? vf.val() : null;
        }

        return null;
    }

    // Función para vaciar los campos al añadir la pregunta
    function resetCamposPregunta() {
        $("#pregunta-texto").val("");
        tipoPregunta.val("");
        contenedorOpciones.html("");
        marcarCorrecta.prop("checked", false);
    }

    // Al cambiar el tipo, se pintan las opciones
    tipoPregunta.on("change", function () {
        renderOpcionesPorTipo();
    });

    // Si se marca/desmarca “marcar correcta”, se activan/desactivan inputs
    marcarCorrecta.on("change", function () {
        toggleCorrecta();
    });

    // Botón para agregar pregunta
    btnAgregar.on("click", function () {
        console.log(
  "idioma:", localStorage.getItem("idioma-preferido"),
  "label:", traducirLabelTipo(),
  "tipo:", traducirTipoPregunta(tipo)
);

        var texto = $("#pregunta-texto").val().trim();
        var tipo = tipoPregunta.val();

        if (!validarPregunta(texto, tipo)) return;

        var opciones = obtenerOpciones(tipo);
        var respuesta_correcta = obtenerRespuestaCorrecta(tipo, opciones);

        // Crear la pregunta
        var pregunta = {
            numero: contador++,
            texto: texto,
            tipo: tipo,
            opciones: opciones,
            respuesta_correcta: respuesta_correcta
        };

        preguntas.push(pregunta);

        // Pintar la card del formulario
        var htmlOpciones = opciones.length
            ? "<ul>" + opciones.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ul>"
            : "";

        var respCorrecta = (respuesta_correcta !== null && respuesta_correcta !== undefined)
            ? "<div><strong>Respuesta correcta:</strong> " + (Array.isArray(respuesta_correcta) ? respuesta_correcta.join(", ") : respuesta_correcta) + "</div>"
            : "";
console.log("VALOR REAL DE tipo:", tipo);
var tipoNormalizado = normalizarTipo(tipo);

        var card = $(
            '<div class="card mb-3">' +
                '<div class="card-body">' +
                    '<div class="d-flex justify-content-between align-items-center">' +
                        '<strong>' + texto + '</strong>' +
                        '<button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>' +
                    '</div>' +
'<small class="text-muted">' +
    traducirLabelTipo() + ': ' +
    traducirTipoPregunta(tipoNormalizado) +
'</small>'
 +
                    htmlOpciones +
                    respCorrecta +
                '</div>' +
            '</div>'
        );

        // Eliminar preguntas
        card.find("button").on("click", function () {
            preguntas = preguntas.filter(function (p) { return p.numero !== pregunta.numero; });
            card.remove();
        });

        listaPreguntas.append(card);

        // Vaciar campos
        resetCamposPregunta();
    });

    // Botón para guardar el formulario
    btnGuardar.on("click", function () {
        var titulo = $("#formulario-titulo").val().trim();
        var descripcion = $("#formulario-descripcion").val().trim();
        var categoria = $("#formulario-categoria").val().trim();

        var regexTextoNumero = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/;
        var regexSoloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

        if (preguntas.length === 0) { alert("El formulario debe tener al menos una pregunta"); return; }

        if (!titulo) { alert("Introduzca el titulo del formulario"); return; }
        if (!regexTextoNumero.test(titulo)) { alert("El título solo puede contener letras y números"); return; }

        if (!descripcion) { alert("Introduzca la descripcion del formulario"); return; }
        if (!regexTextoNumero.test(descripcion)) { alert("La descripción solo puede contener letras y números"); return; }

        if (!categoria) { alert("Introduzca la categoria del formulario"); return; }
        if (!regexSoloLetras.test(categoria)) { alert("La categoría solo puede contener letras"); return; }

        obtenerSiguienteIdFormulario().done(function (nuevoId) {
            var formulario = {
                id: nuevoId,
                titulo: titulo,
                descripcion: descripcion,
                categoria: categoria,
                preguntas: preguntas,
                fecha_creacion: new Date().toISOString()
            };

            $.ajax({
                url: "../../Backend/Logica/Php/crear-formulario.php",
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(formulario),
                dataType: "json"
            }).done(function (data) {
                if (data.success) {
                    window.location.href = "formularios.html";
                } else {
                    alert("Error al guardar formulario");
                }
            }).fail(function (err) {
                console.error(err);
                alert("Error de conexión");
            });

        }).fail(function (err) {
            console.error(err);
            alert("Error de conexión");
        });
    });

    // Botón de copiar link
    $("#copy-link").on("click", function () {
        surveyLinkInput.select();
        surveyLinkInput[0].setSelectionRange(0, 99999);
        navigator.clipboard.writeText(surveyLinkInput.val()).then(function () {
            alert("URL copiada al portapapeles");
        });
    });
    
    actualizarLink();

});
