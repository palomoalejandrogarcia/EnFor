$(document).ready(function () {

    // Variables
    var encuestasContenedor = $("#encuestas-registradas");
    encuestasContenedor.html("");

    // Función para cargar encuestas
    function cargarEncuestas() {
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "POST",
            contentType: "application/json",
            success: function (data) {
                try {
                    // Parsear si viene como string
                    var encuestas = typeof data === "string" ? JSON.parse(data) : data;

                    darleFormatoEncuestas(encuestas);

                    // Mostrar encuestas recientes (24h)
                    mostrarEncuestasRecientes(encuestas);
                } catch (e) {
                    console.error("Error parseando JSON:", e);
                    alert("Error al interpretar datos de encuestas.");
                }
            },
            error: function (error) {
                console.error("Error en fetch:", error);
                alert("Error al cargar encuestas.");
            }
        });
    }

    // Función para filtrar encuestas 
    function filtrarEncuestas() {
        var texto = $("#search-surveys").val().trim().toLowerCase();

        $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "POST",
            contentType: "application/json",
            success: function (encuestas) {
                var filtradas = encuestas;

                // Si hay texto, filtrar por título, categoría, descripción, nº preguntas o fecha
                if (texto !== "") {
                    filtradas = $.grep(encuestas, function (encuesta) {
                        var titulo = encuesta.titulo.toLowerCase();
                        var categoria = encuesta.categoria.toLowerCase();
                        var descripcion = encuesta.descripcion ? encuesta.descripcion.toLowerCase() : "";
                        var numPreguntas = encuesta.preguntas ? encuesta.preguntas.length.toString() : "0";
                        var fecha = encuesta.fecha_creacion ? encuesta.fecha_creacion.toLowerCase() : "";

                        return titulo.includes(texto) ||
                               categoria.includes(texto) ||
                               descripcion.includes(texto) ||
                               numPreguntas.includes(texto) ||
                               fecha.includes(texto);
                    });
                }

                darleFormatoEncuestas(filtradas);
            },
            error: function (err) {
                console.error("Error al filtrar encuestas:", err);
            }
        });
    }

    // Función para convertir fecha (dd-mm-yyyy hh:mm:ss) a Date
    function convertirFecha(fechaStr) {
        var partes = fechaStr.split(" ");
        if (partes.length !== 2) return null;

        var fechaPartes = partes[0].split("-");
        if (fechaPartes.length !== 3) return null;

        return new Date(fechaPartes[2] + "-" + fechaPartes[1] + "-" + fechaPartes[0] + "T" + partes[1]);
    }

    // Función para mostrar encuestas recientes (últimas 24h)
    function mostrarEncuestasRecientes(encuestas) {
        var lista = $("#lista-reciente-encuestas");
        lista.html("");

        var ahora = new Date();

        var recientes = $.grep(encuestas, function (encuesta) {
            var fechaEncuesta = new Date(convertirFecha(encuesta.fecha_creacion));
            var diferenciaMinutos = (ahora - fechaEncuesta) / (1000 * 60);
            return diferenciaMinutos <= 1440;
        });

          if (recientes.length === 0) {
        var li = $('<li class="text-muted small"></li>');
        li.text(traducciones[idiomaActual]["no_encuestas"]);
        lista.append(li); // ✅ aquí se usa lista, no recentList
        return;
    }
        $.each(recientes, function (_, encuesta) {
            var li = $(
                '<li class="mb-2">' +
                    '<a href="./editar-encuesta.html?id=' + encuesta.id + '" class="text-decoration-none small" style="font-size: 0.95rem;">' +
                        '<i class="bi bi-clock-history me-1 text-primary"></i>' +
                        encuesta.titulo +
                    '</a>' +
                '</li>'
            );
            lista.append(li);
        });
    }

    // Función para eliminar una encuesta
    function eliminarEncuesta(btn) {
        var boton = $(btn);
        var idEncuesta = boton.data("id");
        var tituloEncuesta = boton.data("titulo");

        if (!idEncuesta) return;

        // Preguntar antes de borrar
        if (!confirm('¿Deseas eliminar la encuesta: "' + tituloEncuesta + '"?')) return;

        $.ajax({
            url: "../../Backend/Logica/Php/eliminar-encuesta.php",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify({ id: idEncuesta }),
            success: function (data) {
                if (data.success) {
                    boton.closest(".col-md-6").remove();
                    alert('Encuesta "' + tituloEncuesta + '" eliminada correctamente.');
                } else {
                    alert("No se pudo eliminar la encuesta: " + data.message);
                }
            },
            error: function (error) {
                console.error("Error al eliminar encuesta:", error);
                alert("Ocurrió un error al eliminar la encuesta.");
            }
        });
    }

    // Función para pintar las encuestas en tarjetas
    function darleFormatoEncuestas(encuestas) {
        var contenedor = $("#encuestas-registradas");
        contenedor.html("");
         let labelPreguntaSingular = traducciones[idiomaActual]["pregunta"] || "pregunta"; 
        let labelPreguntaPlural = traducciones[idiomaActual]["preguntas"] || "preguntas"; 
        let labelCreada = traducciones[idiomaActual]["creada"] || "Creada:"; 

        $.each(encuestas, function (_, encuesta) {
            var div = $(
                '<div class="col-md-6 col-lg-4 mb-3">' +
                    '<div class="card h-100">' +
                        '<div class="card-body">' +
                            '<h5 class="card-title mb-2">' + encuesta.titulo + '</h5>' +
                            '<p class="text-muted small mb-1"><i class="bi bi-tag me-1"></i> ' + encuesta.categoria + '</p>' +
                            `<p class="text-muted small mb-1"><i class="bi bi-inbox me-1"></i> ${encuesta.preguntas ? encuesta.preguntas.length : 0} ${encuesta.preguntas && encuesta.preguntas.length === 1 ? labelPreguntaSingular : labelPreguntaPlural}</p>`
                            +'<p class="text-muted small mb-1"><i class="bi bi-clock me-1"></i>' +labelCreada + (encuesta.fecha_creacion || "Sin respuestas") + '</p>' +
                        '</div>' +
                        '<div class="card-footer bg-transparent border-top-0 pt-0">' +
                            '<div class="d-flex justify-content-between">' +
                                '<button data-i18n-tooltip="ver_respuestas" class="btn btn-sm btn-outline-primary btn-ver-encuesta" data-id="' + encuesta.id + '">' +
                                    '<i class="bi bi-eye"></i>' +
                                '</button>' +
                                '<button data-i18n-tooltip="editar_encuesta" class="btn btn-sm btn-outline-primary btn-editar-encuesta" data-id="' + encuesta.id + '">' +
                                    '<i class="bi bi-pencil"></i>' +
                                '</button>' +
                                '<button data-i18n-tooltip="eliminar_encuesta" class="btn btn-sm btn-outline-danger btn-eliminar-encuesta" data-id="' + encuesta.id + '" data-titulo="' + encuesta.titulo + '">' +
                                    '<i class="bi bi-trash"></i>' +
                                '</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>'
            );
            contenedor.append(div);
        });

        aplicarTextos();
        aplicarTooltips();
    }


    $(document).on("click", ".btn-eliminar-encuesta", function() {
    const idEncuesta = $(this).data("id"); // ID de la encuesta
    // Tomar título desde el atributo data-titulo o desde el card
    const tituloEncuesta = $(this).data("titulo") || $(this).closest(".card").find(".card-title").text().trim();
    const boton = this;

    $.post("../../Backend/Logica/Php/guardar-encuestas-eliminadas.php", {
        id: idEncuesta,
        titulo: tituloEncuesta
    }, function(response) {
        if(response.success){
            alert("Encuesta eliminada y registrada correctamente.");
            $(boton).closest(".col-md-6").remove(); // eliminar toda la card
        } else {
            alert("Error al registrar la encuesta eliminada: " + (response.message || ""));
        }
    }, "json");
});


    // Evento traducciones cargadas
    $(document).on("traduccionesCargadas", function () {
        cargarEncuestas();
    });

    // Capturar click eliminar
    $(document).on("click", ".btn-eliminar-encuesta", function () {
        eliminarEncuesta(this);
    });

    // Capturar click editar
    $(document).on("click", ".btn-editar-encuesta", function () {
        var idEncuesta = $(this).data("id");
        window.location.href = "editar-encuesta.html?id=" + idEncuesta;
    });

    // Capturar click ver
    $(document).on("click", ".btn-ver-encuesta", function () {
        var idEncuesta = $(this).data("id");
        window.location.href = "ver-respuestas-encuesta.html?id=" + idEncuesta;
    });

    // Capturar click general para filtrar
    $(document).on("click", function () {
        filtrarEncuestas();
    });

    // Filtrar al cambiar select
    $("#btn-filtrar-encuestas").on("change", function () {
        filtrarEncuestas();
    });

    // Filtrar mientras se escribe y al hacer click
    $("#btn-filtrar-encuestas").on("click", filtrarEncuestas);
    $("#search-surveys").on("keyup", filtrarEncuestas);

    // Cambiar idioma
    $(".language-option").on("click", function () {
        var idiomaSeleccionado = $(this).data("lang");
        cambiarIdioma(idiomaSeleccionado);
    });


    aplicarTooltips();
    aplicarTextos();
});
