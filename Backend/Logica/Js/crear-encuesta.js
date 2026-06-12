$(document).ready(function () {

    // Variables
    var tipoPregunta = $("#tipo-pregunta");
    var contenedorOpciones = $("#contenedor-opciones");
    var btnAgregar = $("#agregar-pregunta");
    var listaPreguntas = $("#lista-preguntas");

    var tituloInput = $("#encuesta-titulo");
    var surveyLinkInput = $("#survey-link");
    var botonCrearEncuesta = $("#guardar-encuesta");

    var preguntas = [];
    var contadorPreguntas = 1;
    var siguienteIdEncuesta = null;

    // Traduce la etiqueta "Tipo"
    function traducirLabelTipo() {
        const idioma = localStorage.getItem("idioma-preferido") || "es";
        return {
            es: "Tipo",
            en: "Type",
            de: "Typ"
        }[idioma] || "Tipo";
    }

    // Traduce los tipos de pregunta
    function traducirTipoPregunta(tipo) {
        const mapaTipos = {
        opcion_unica: { es: "Opción única", en: "Single choice", de: "Einzelauswahl" },
        opcion_multiple: { es: "Opción múltiple", en: "Multiple choice", de: "Mehrfachauswahl" },
        texto: { es: "Texto", en: "Text", de: "Text" },
        verdadero_falso: { es: "Verdadero / Falso", en: "True / False", de: "Richtig / Falsch" },
        valoracion: { es: "Valoración", en: "Rating", de: "Bewertung" },
        sino: { es: "Sí / No", en: "Yes / No", de: "Ja / Nein" }
        };

        const idioma = localStorage.getItem("idioma-preferido") || "es";
        return mapaTipos[tipo]?.[idioma] || tipo;
    }

    
    // Función para obtener el siguiente ID
    function obtenerYGuardarSiguienteId() {
        return $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "GET",
            dataType: "json"
        }).then(function (data) {
            if (!Array.isArray(data) || data.length === 0) {
                siguienteIdEncuesta = 1;
                return siguienteIdEncuesta;
            }

            var ids = data.map(e => parseInt(e.id, 10)).filter(n => !isNaN(n));
            var maxId = ids.length > 0 ? Math.max(...ids) : 0;
            siguienteIdEncuesta = maxId + 1;
            return siguienteIdEncuesta;
        });
    }

    // Función para actualizar el link
    function actualizarLink(id) {
        var url = "http://192.168.80.1/ENFOR/Frontend/html/ver-encuesta.html?id=" + id;
        surveyLinkInput.val(url);
    }

    // Función para vaciar campos
    function resetCamposPregunta() {
        $("#pregunta-texto").val("");
        tipoPregunta.val("");
        contenedorOpciones.empty();
    }

    // Función para crear encuesta
    function crearEncuesta() {
    var titulo = tituloInput.val().trim();
    var descripcion = $("#encuesta-descripcion").val().trim();
    var categoria = $("#encuesta-categoria").val().trim();

    // Validaciones
    if (preguntas.length === 0) {
        alert("La encuesta debe tener al menos una pregunta");
        return;
    }
    if (!titulo) { 
        alert("Introduzca el título de la encuesta"); 
        return; 
    }
    if (!descripcion) { 
        alert("Introduzca la descripción de la encuesta"); 
        return; 
    }
    if (!categoria) { 
        alert("Introduzca la categoría de la encuesta"); 
        return; 
    }

    // Construir objeto encuesta (sin ID, backend lo genera)
    var encuesta = {
        titulo: titulo,
        descripcion: descripcion,
        categoria: categoria,
        preguntas: preguntas
    };

    // Deshabilitar botón mientras se envía
    botonCrearEncuesta.prop('disabled', true);

    $.ajax({
        url: "../../Backend/Logica/Php/crear-encuesta.php",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ encuesta: encuesta }),
        dataType: "json"
    })
    .done(function (data) {
        if (data.success) {
            // Usar el ID generado por el backend
            var idGenerado = data.id_generado;
            actualizarLink(idGenerado);
            alert("Encuesta creada correctamente (ID: " + idGenerado + ")");
            // Redirigir a la página de encuestas
            window.location.href = "encuestas.html";
        } else {
            alert("Error al crear encuesta: " + (data.message || "Error desconocido"));
        }
    })
    .fail(function (err) {
        console.error("Error en AJAX:", err);
        alert("Error al conectar con el servidor");
    })
    .always(function() {
        // Reactivar el botón
        botonCrearEncuesta.prop('disabled', false);
    });
}

    // Botón para agregar pregunta
    btnAgregar.on("click", function () {
        var texto = $("#pregunta-texto").val().trim();
        var tipo = tipoPregunta.val();

        if (!texto) {
            alert("Introduzca el texto de la pregunta");
            return;
        }

        if (!tipo) {
            alert("Seleccione un tipo de respuesta");
            return;
        }

        var pregunta = {
            numero: contadorPreguntas++,
            texto: texto,
            tipo: tipo
        };

        preguntas.push(pregunta);

        // Crear card para mostrar la pregunta
        var card = $('<div class="card mb-3"></div>');

        card.html(
            '<div class="card-body">' +
                '<div class="d-flex justify-content-between align-items-center">' +
                    '<strong>' + texto + '</strong>' +
                    '<button type="button" class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>' +
                '</div>' +
               '<small class="text-muted">' + 
                traducirLabelTipo() + ': ' + traducirTipoPregunta(tipo) +
                '</small>' +
            '</div>'
        );

        // Eliminar pregunta
        card.find("button").on("click", function () {
            preguntas = preguntas.filter(function (p) {
                return p.numero !== pregunta.numero;
            });
            card.remove();
        });

        listaPreguntas.append(card);
        resetCamposPregunta();
    });

    // Botón para crear la encuesta
    botonCrearEncuesta.on("click", function (e) {
        e.preventDefault();
        crearEncuesta();
    });

    // Botón para copiar link
    $("#copy-link").on("click", function () {
        surveyLinkInput.select();
        surveyLinkInput[0].setSelectionRange(0, 99999);
        navigator.clipboard.writeText(surveyLinkInput.val()).then(function () {
            alert("URL copiada al portapapeles");
        }).catch(function (err) {
            console.error("Error al copiar:", err);
            alert("Error al copiar la URL");
        });
    });

    // Inicializar: obtener el ID y actualizar el link
    obtenerYGuardarSiguienteId().done(function(id) {
        console.log("ID obtenido:", id);
        actualizarLink(id);
    }).fail(function(err) {
        console.error("Error al obtener ID:", err);
        surveyLinkInput.val("Error al generar el enlace");
    });

});