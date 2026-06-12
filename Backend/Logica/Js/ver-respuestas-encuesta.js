$(document).ready(function () {

    // Variables
    let urlParams = new URLSearchParams(window.location.search);
    let encuestaId = parseInt(urlParams.get("id"));
    let tituloElem = $("#titulo-encuesta")[0];
    let contenidoRespuestas = $("#contenido-respuestas")[0];

    if (!encuestaId) {
        tituloElem.textContent = "ID de encuesta no válido o no especificado.";
        return;
    }

    // Cargar encuesta y respuestas 
    $.when(
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "POST",
            contentType: "application/json",
            dataType: "json"
        }),
        $.getJSON("../../Backend/JSON/respuestas-encuestas.json")
    )
        .done(function (encuestasData, respuestasData) {

            let encuestas = encuestasData[0];
            let respuestas = respuestasData[0];

            let encuesta = encuestas.find(function (f) {
                return f.id === encuestaId;
            });

            if (!encuesta) {
                tituloElem.textContent = "Encuesta no encontrada.";
                return;
            }

            // Mostrar título
            tituloElem.textContent = encuesta.titulo;

            // Filtrar respuestas de esta encuesta
            let respuestasEncuesta = respuestas.filter(function (r) {
                return r.id_encuesta === encuestaId;
            });

            if (respuestasEncuesta.length === 0) {
            contenidoRespuestas.innerHTML = `<p class="text-muted">${traducciones[idiomaActual]["no_respuesta_encuesta"]}</p>`;
                return;
            }

            // Mostrar cada respuesta de los diferentes usuarios
            $.each(respuestasEncuesta, function (idx, respuestaUsuario) {

                let divUsuario = $("<div>").addClass("mb-4 border rounded p-3 bg-light")[0];

                let fecha = new Date(respuestaUsuario.fecha).toLocaleString();
                divUsuario.innerHTML = `
                    <h5>${traducciones[idiomaActual]["respuesta"]} #${idx + 1} - ${respuestaUsuario.email} <small class="text-muted">(${fecha})</small></h5>
                `;

                $.each(encuesta.preguntas, function (i, pregunta) {

                    let resp = respuestaUsuario.respuestas.find(function (r) {
                        return r.pregunta === (i + 1);
                    });

                    let valor = traducciones[idiomaActual]["sin_respuesta"];
                    if (resp) {
                        valor = Array.isArray(resp.valor) ? resp.valor.join(", ") : resp.valor;
                    }

                    let p = document.createElement("p");
                    p.innerHTML = `<strong>${traducciones[idiomaActual]["pregunta_label"]} ${pregunta.numero}:</strong> ${pregunta.texto}<br/><em>${traducciones[idiomaActual]["respuesta"]}:</em> ${valor}`;
                    divUsuario.appendChild(p);
                });

                contenidoRespuestas.appendChild(divUsuario);
            });
        })
        .fail(function (error) {
            console.error(error);
            tituloElem.textContent = "Error cargando datos.";
        });
});
