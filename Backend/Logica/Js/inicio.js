$(document).ready(function () {
    cargarDashboard();
});

// Funcion que obtiene los datos del dashboard
function cargarDashboard() {

    $.getJSON("../../Backend/Logica/Php/obtener-dashboard.php")
        .done(function (data) {

            // Totales
            $("#inicio-formulario-registrados").text(data.total_formularios);
            $("#inicio-encuestas").text(data.total_encuestas);
            $("#inicio-respuestas-encuestas").text(data.total_respuestas_encuestas);
            $("#inicio-respuestas-formularios").text(data.total_respuestas_formularios);

            // Listados recientes
            pintarRecientes($("#formularios-recientes"), data.formularios_recientes, "Formulario");
            pintarRecientes($("#encuestas-recientes"), data.encuestas_recientes, "Encuesta");
            pintarMix($("#recientes"), data.recientes_mix);

            if (typeof aplicarTextos === "function") aplicarTextos();
            if (typeof aplicarTooltips === "function") aplicarTooltips();
        })
        .fail(function (err) {
            console.error("Error dashboard:", err);
        });
}

// Función para mostra formularios o encuestas recientes
function pintarRecientes(contenedor, lista, tipo) {

    if (!contenedor.length) return;
    contenedor.empty();

    if (!lista || lista.length === 0) {
        contenedor.html(
            '<div class="list-group-item text-muted text-center" data-i18n="nada_reciente">' +
            'No se ha registrado nada recientemente' +
            '</div>'
        );
        return;
    }

    lista.forEach(function (item) {

        var div = $('<div>').addClass("list-group-item d-flex justify-content-between align-items-center");

        if (tipo === "Encuesta") {
            div.html(
                '<div>' +
                    '<a href="./editar-' + tipo.toLowerCase() + '.html?id=' + item.id + '" class="text-decoration-none small" style="font-size: 1.1rem;">' +
                        '<i class="bi bi-clock-history me-1 text-primary"></i> ' + item.titulo +
                    '</a>' +
                '</div>' +
                '<span class="badge-survey" data-i18n="encuesta">' + tipo + '</span>'
            );
        } else {
            div.html(
                '<div>' +
                    '<a href="./editar-' + tipo.toLowerCase() + '.html?id=' + item.id + '" class="text-decoration-none small" style="font-size: 1.1rem;">' +
                        '<i class="bi bi-clock-history me-1 text-primary"></i> ' + item.titulo +
                    '</a>' +
                '</div>' +
                '<span class="badge-form" data-i18n="formulario">' + tipo + '</span>'
            );
        }

        contenedor.append(div);
    });
}

// Muestra encuestas y formularios recientes mezclados
function pintarMix(contenedor, lista) {

    if (!contenedor.length) return;

    if (!lista || lista.length === 0) {
        contenedor.append(
            '<div class="small text-muted" data-i18n="nada_reciente">' +
            'No hay actividad reciente' +
            '</div>'
        );
        return;
    }

    lista.forEach(function (item) {

        var div = $('<div>').addClass("small text-muted mb-2");

        div.html(
            '<div>' +
                '<a href="./editar-' + item.tipo.toLowerCase() + '.html?id=' + item.id + '" class="text-decoration-none small" style="font-size: 0.95rem;">' +
                    '<i class="bi bi-clock-history me-1 text-primary"></i> ' + item.titulo +
                '</a>' +
            '</div>' +
            '<div class="text-muted small" data-i18n="' + item.tipo.toLowerCase() + '">' +
                item.tipo +
            '</div>'
        );

        contenedor.append(div);
    });
}
