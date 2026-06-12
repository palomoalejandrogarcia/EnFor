$(document).ready(function () {

    //Variables
    let urlParams = new URLSearchParams(window.location.search);
    let idEncuesta = urlParams.get("id");

    let divPreguntas = $("#div-preguntas")[0];
    let tituloElem = $("#titulo-encuesta")[0];
    let descripcionElem = $("#descripcion-encuesta")[0];

    let encuestaActual = null;

    if (idEncuesta) {
        cargarEncuesta(idEncuesta);
    } else {
        tituloElem.textContent = "Encuesta no encontrada";
    }

    // Función para cargar la encuesta por id
    function cargarEncuesta(idEncuesta) {
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-encuestas.php",
            method: "POST",
            contentType: "application/json",
            success: function (encuestas) {

                let encuesta = null;

                // Buscar encuesta por id
                if (idEncuesta && !isNaN(idEncuesta)) {
                    encuesta = encuestas.find(function (e) {
                        return e.id === parseInt(idEncuesta);
                    });
                }

                if (!encuesta) {
                    tituloElem.textContent = "Encuesta no encontrada";
                    return;
                }

                encuestaActual = encuesta;
                tituloElem.textContent = encuesta.titulo;
                descripcionElem.textContent = encuesta.descripcion || "";

                renderizarPreguntas(encuesta.preguntas);
            },
            error: function (err) {
                console.error(err);
                tituloElem.textContent = "Error al cargar la encuesta";
            }
        });
    }

    // Función para mostrar preguntas de la encuesta
    function renderizarPreguntas(preguntas) {
        divPreguntas.innerHTML = "";

        let labelPregunta = traducciones[idiomaActual]["pregunta_label"] || "Pregunta";

        $.each(preguntas, function (index, preg) {
            let div = $("<div>").addClass("mb-4")[0];

            div.innerHTML = `<h6>${labelPregunta} #${index + 1}: ${preg.texto}</h6>`;

            let opcionesDiv = document.createElement("div");

            if (preg.tipo === "valoracion") {
                for (let i = 1; i <= 5; i++) {
                    opcionesDiv.innerHTML += `
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="pregunta-${index}" value="${i}">
                            <label class="form-check-label">${i}</label>
                        </div>
                    `;
                }
            } else if (preg.tipo === "sino") {
                let opcionesSiNo = traducciones[idiomaActual]["tipo_sino"]?.split("/") || ["Si", "No"];
                opcionesSiNo.forEach(function(opcion) {
                    opcionesDiv.innerHTML += `
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="pregunta-${index}" value="${opcion}">
                            <label class="form-check-label">${opcion}</label>
                        </div>
                    `;
                });
            } else if (preg.tipo === "texto") {
                let placeholderTexto = traducciones[idiomaActual]["respuesta_placeholder"] || "Escribe tu respuesta";
                opcionesDiv.innerHTML = `
                    <input type="text" class="form-control" name="pregunta-${index}" placeholder="${placeholderTexto}">
                `;
            } else if (preg.tipo === "multiple") {
                opcionesDiv.textContent = traducciones[idiomaActual]["tipo_opcion_multiple"] || "Opciones múltiples (selecciona manualmente si aplica)";
            }

            div.appendChild(opcionesDiv);
            divPreguntas.appendChild(div);
        });
    }

    // Envío de la encuesta
    $("#form-encuesta").on("submit", function (e) {
        e.preventDefault();

        if (!this.checkValidity()) {
            this.reportValidity();
            return;
        }

        if (!encuestaActual || !encuestaActual.id) {
            alert("Error: No se pudo encontrar la encuesta (por ID).");
            return;
        }

        // Recoger respuestas
let correo = $("#email").val().trim();        
let valor = []; 
let preguntasDivs = $("#div-preguntas div.mb-4");
let respuestasCompletas = true;

preguntasDivs.each(function (index, pregDiv) {
    let respuestaValor = "";

    let respuestaRadio = $(pregDiv).find("input[type='radio']:checked").val();
    if (respuestaRadio) respuestaValor = respuestaRadio;

    let respuestaTexto = $(pregDiv).find("input[type='text']").val();
    if (respuestaTexto) respuestaValor = respuestaTexto.trim();

    if (!respuestaValor) respuestasCompletas = false;

    valor.push({ 
        pregunta: index + 1,
        valor: respuestaValor || "Sin respuesta" 
    });
});

if (!respuestasCompletas) {
    alert("Por favor, responde todas las preguntas.");
    return;
}

// Enviar las respuestas al backend
$.ajax({
    url: "../../Backend/Logica/Php/guardar-respuestas-encuestas.php",
    method: "POST",
    contentType: "application/json",
    dataType: "json",
    data: JSON.stringify({
        email: correo,
        id: encuestaActual.id,
        respuestas: valor
    }),
    success: function (data) {
        if (data.success) {
            alert("¡Encuesta enviada correctamente!");
            window.location.href = "gracias.html";
        } else {
            alert("Error al enviar la encuesta: " + data.message);
        }
    },
    error: function (err) {
        console.error("Error al enviar la encuesta:", err);
        alert("Error al enviar la encuesta");
    }
        });
    });
});
