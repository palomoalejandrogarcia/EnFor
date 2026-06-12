$(document).ready(function () {

    // Variables
    var formsList = $("#forms-list");
    var recentList = $("#recent-forms-list");
    var inputBusqueda = $("#search-forms");
    var btnBusqueda = $("#search-button");

   // Función para cargar formularios
    function cargarFormularios() {
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-formularios.php",
            method: "POST",
            contentType: "application/json",
            success: function (formularios) {
                window.todosFormularios = formularios || [];
                mostrarFormularios(window.todosFormularios);
                mostrarFormulariosRecientes(window.todosFormularios);
            },
            error: function (err) {
                console.error("Error al cargar formularios:", err);
                alert("No se pudieron cargar los formularios.");
            }
        });
    }

    // Función para mostrar tarjetas en el contenedor principal
    function mostrarFormularios(formularios) {
        formsList.empty();
        let labelCreada = traducciones[idiomaActual]["creada"] || "Creada:"; // Aquí "preguntas" puede ser reemplazado por "fragen" si el idioma es alemán
        let labelPreguntaSingular = traducciones[idiomaActual]["pregunta"] || "pregunta"; 
        let labelPreguntaPlural = traducciones[idiomaActual]["preguntas"] || "preguntas"; 

$.each(formularios, function (_, f) {
    var div = $(
        '<div class="col-md-6 col-lg-4 mb-3">' +
            '<div class="card h-100">' +
                '<div class="card-body">' +
                    '<h5 class="card-title mb-2">' + f.titulo + '</h5>' +
                    '<p class="text-muted small mb-1"><i class="bi bi-tag me-1"></i> ' + f.categoria + '</p>' +
                    '<p class="text-muted small mb-1"><i class="bi bi-inbox me-1"></i> ' + 
                        (f.preguntas ? f.preguntas.length : 0) + ' ' + 
                        (f.preguntas && f.preguntas.length === 1 ? labelPreguntaSingular : labelPreguntaPlural) +
                    '</p>' +
                    '<p class="text-muted small mb-1"><i class="bi bi-clock me-1"></i> ' + labelCreada + ' ' + (f.fecha_creacion || "Sin fecha") + '</p>' +
                '</div>' +
                '<div class="card-footer bg-transparent border-top-0 pt-0">' +
                    '<div class="d-flex justify-content-between">' +
                        '<button class="btn btn-sm btn-outline-primary btn-ver-formulario" data-id="' + f.id + '" data-i18n-tooltip="ver_respuestas" title=""><i class="bi bi-eye"></i></button>' +
                        '<button class="btn btn-sm btn-outline-primary btn-editar-formulario" data-id="' + f.id + '" data-i18n-tooltip="editar_formulario" title=""><i class="bi bi-pencil"></i></button>' +
                        '<button class="btn btn-sm btn-outline-danger btn-eliminar-formulario" data-id="' + f.id + '" data-i18n-tooltip="eliminar_formulario" title=""><i class="bi bi-trash"></i></button>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>'
    );
            formsList.append(div);
        });

        aplicarTextos();
        aplicarTooltips();

        formsList.off("click", ".btn-ver-formulario").on("click", ".btn-ver-formulario", function () {
            var id = $(this).data("id");
            window.location.href = `ver-respuestas-formulario.html?id=${id}`;
        });

        formsList.off("click", ".btn-editar-formulario").on("click", ".btn-editar-formulario", function () {
            var id = $(this).data("id");
            window.location.href = `editar-formulario.html?id=${id}`;
        });

        formsList.off("click", ".btn-eliminar-formulario").on("click", ".btn-eliminar-formulario", function () {
            eliminarFormulario($(this).data("id"), this);
        });
    }

$(document).on("click", ".btn-eliminar-formulario", function() {
    const idFormulario = $(this).data("id"); // ID del formulario
    // Buscar título dentro de la card-body
    const tituloFormulario = $(this).closest(".card").find(".card-title").text().trim();
    const boton = this;

    $.post("../../Backend/Logica/Php/guardar-formularios-eliminados.php", {
        id: idFormulario,
        titulo: tituloFormulario
    }, function(response) {
        if(response.success){
            alert("Formulario eliminado y registrado correctamente.");
            $(boton).closest(".col-md-6").remove(); // eliminar toda la card
        } else {
            alert("Error al registrar el formulario eliminado: " + (response.message || ""));
        }
    }, "json");
});

    // Función para convertir fecha (dd-mm-yyyy hh:mm:ss) a Date
    function convertirFecha(fechaStr) {
        var partes = fechaStr.split(" ");
        if (partes.length !== 2) return null;

        var fechaPartes = partes[0].split("-");
        if (fechaPartes.length !== 3) return null;

        return new Date(fechaPartes[2] + "-" + fechaPartes[1] + "-" + fechaPartes[0] + "T" + partes[1]);
    }

    // Función para mostrar formularios recientes (últimas 24h)
    function mostrarFormulariosRecientes(formularios) {
        recentList.empty();
        var ahora = new Date();

        var recientes = $.grep(formularios, function (f) {
            var fecha = new Date(convertirFecha(f.fecha_creacion));
            var diffMin = (ahora - fecha) / (1000 * 60);
            return diffMin <= 1440;
        });

        if (recientes.length === 0) {
            var li = $('<li class="text-muted small"></li>');
            li.text(traducciones[idiomaActual]["no_formularios"]);
            recentList.append(li);
            return;
        }


        $.each(recientes, function (_, f) {
            var li = $(`
                <li class="mb-2">
                    <a href="../../Frontend/html/editar-formulario.html?id=${f.id}" class="text-decoration-none small" style="font-size: 0.95rem;">
                        <i class="bi bi-clock-history me-1 text-primary"></i> ${f.titulo}
                    </a>
                </li>
            `);
            recentList.append(li);
        });
    }

    // Función para filtrar formularios
    function filtrarFormularios() {
        var texto = inputBusqueda.val().trim().toLowerCase();
        var filtrados = window.todosFormularios;

        if (texto !== "") {
            filtrados = $.grep(filtrados, function (f) {
                var titulo = f.titulo.toLowerCase();
                var categoria = f.categoria.toLowerCase();
                var descripcion = f.descripcion ? f.descripcion.toLowerCase() : "";
                return titulo.includes(texto) || categoria.includes(texto) || descripcion.includes(texto);
            });
        }

        mostrarFormularios(filtrados);
    }

    // Función para eliminar un formulario
    function eliminarFormulario(id, btn) {
        
        // Preguntar antes de borrar
        if (!confirm("¿Deseas eliminar este formulario?")) return;

        $.ajax({
            url: "../../Backend/Logica/Php/eliminar-formulario.php",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify({ id: id }),
            success: function (data) {
                if (data.success) {
                    $(btn).closest(".col-md-6").remove();
                    alert("Formulario eliminado correctamente.");
                } else {
                    alert("No se pudo eliminar el formulario.");
                }
            },
            error: function (err) {
                console.error("Error al eliminar formulario:", err);
                alert("Error al eliminar formulario.");
            }
        });
    }

    // Evento traducciones cargadas
    $(document).on("traduccionesCargadas", function () {
        cargarFormularios();
    });

    // Eventos de búsqueda
    btnBusqueda.on("click", filtrarFormularios);
    inputBusqueda.on("keyup", filtrarFormularios);

    
    aplicarTooltips();
    aplicarTextos();
});
