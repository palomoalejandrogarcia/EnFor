$(document).ready(function () {

    // Variables
    let urlParams = new URLSearchParams(window.location.search);
    let formularioId = parseInt(urlParams.get("id"));
    let tituloElem = $("#titulo-formulario")[0];
    let contenidoRespuestas = $("#contenido-respuestas")[0];

    if (!formularioId) {
        tituloElem.textContent = "ID de formulario no válido o no especificado.";
        return;
    }

    // Cargar formulario y respuestas
    $.when(
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-formularios.php",
            method: "POST",
            contentType: "application/json",
            dataType: "json"
        }),
        $.getJSON("../../Backend/JSON/respuestas-formularios.json")
    )
        .done(function (formulariosData, respuestasData) {

            let formularios = formulariosData[0];
            let respuestas = respuestasData[0];

            let formulario = formularios.find(function (f) {
                return f.id === formularioId;
            });

            if (!formulario) {
                tituloElem.textContent = "Formulario no encontrado.";
                return;
            }

            // Mostrar título
            tituloElem.textContent = formulario.titulo;

            // Filtrar respuestas de este formulario
            let respuestasFormulario = respuestas.filter(function (r) {
                return r.id_formulario === formularioId;
            });

           if (respuestasFormulario.length === 0) {
            contenidoRespuestas.innerHTML = `<p class="text-muted">${traducciones[idiomaActual]["no_respuestas_formulario"]}</p>`;
            return;
            }


            // Mostrar cada respuesta de los diferentes usuarios
            $.each(respuestasFormulario, function (idx, respuestaUsuario) {

                let divUsuario = $("<div>").addClass("mb-4 border rounded p-3 bg-light")[0];

                let fecha = new Date(respuestaUsuario.fecha).toLocaleString();
                divUsuario.innerHTML = `
                        <h5>${traducciones[idiomaActual]["respuesta"]} #${idx + 1} - ${respuestaUsuario.correo} <small class="text-muted">(${fecha})</small></h5>
                `;

               $.each(formulario.preguntas, function (i, pregunta) {

                // Traducir pregunta usando las claves
                let textoPregunta = traducciones[idiomaActual]["pregunta_label"] + " " + pregunta.numero + ": " + pregunta.texto;

                let resp = respuestaUsuario.respuestas.find(function (r) {
                    return r.pregunta === `pregunta-${i}`;
                });

                let valor = traducciones[idiomaActual]["sin_respuesta"];
                if (resp) {
                    valor = Array.isArray(resp.valor) ? resp.valor.join(", ") : resp.valor;
                }

                // Mostrar respuesta correcta (si hay)
                let respuestaCorrectaHTML = "";
                if (pregunta.respuesta_correcta !== null) {
                    if (Array.isArray(pregunta.respuesta_correcta)) {
                        respuestaCorrectaHTML = ` <span class="text-success">(Respuesta correcta: ${pregunta.respuesta_correcta.join(", ")})</span>`;
                    } else {
                        respuestaCorrectaHTML = ` <span class="text-success">(Respuesta correcta: ${pregunta.respuesta_correcta})</span>`;
                    }
                }

                let p = document.createElement("p");
                p.innerHTML = `
                    <strong>${textoPregunta}</strong>
                    ${respuestaCorrectaHTML}
                    <br/>
                    <em>${traducciones[idiomaActual]["respuesta"]}:</em> ${valor}
                `;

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
