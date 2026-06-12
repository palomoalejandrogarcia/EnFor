$(document).ready(function () {

    // Variables
    let urlParams = new URLSearchParams(window.location.search);
    let formularioId = parseInt(urlParams.get("id"));

    let divPreguntas = $("#div-preguntas")[0];
    let tituloElem = $("#titulo-formulario")[0];
    let descripcionElem = $("#descripcion-formulario")[0];

    if (!formularioId) {
        tituloElem.textContent = "Formulario no encontrado";
        return;
    }

    agregarCampoCorreo();

    cargarFormulario(formularioId);

    // Función para agregar el campo correo
    function agregarCampoCorreo() {
        let correoDiv = $("<div>").addClass("mb-3")[0];
        correoDiv.innerHTML = `
            <label for="correo" class="form-label" data-i18n="label_correo">Correo electrónico:</label>
            <input type="email" id="correo" class="form-control" data-i18n-placeholder="correo_placeholder" placeholder="Tu correo">
        `;
        divPreguntas.appendChild(correoDiv);
    }

    // Función para cargar el formulario por id
    function cargarFormulario(formularioId) {
        $.ajax({
            url: "../../Backend/Logica/Php/obtener-formularios.php",
            method: "POST",
            contentType: "application/json",
            success: function (formularios) {

                // Buscar formulario por id
                let formulario = formularios.find(function (f) {
                    return f.id === formularioId;
                });

                if (!formulario) {
                    tituloElem.textContent = "Formulario no encontrado";
                    return;
                }

                tituloElem.textContent = formulario.titulo;
                descripcionElem.textContent = formulario.descripcion || "";

                renderizarPreguntas(formulario.preguntas);
            },
            error: function (err) {
                console.error("Error al cargar formularios:", err);
                tituloElem.textContent = "Error al cargar el formulario";
            }
        });
    }

    // Función para mostrar preguntas del formulario
    function renderizarPreguntas(preguntas) {
    let labelPregunta = traducciones[idiomaActual]["pregunta_label"] || "Pregunta"; // Carga la traducción o "Pregunta" como valor por defecto

    $.each(preguntas, function (index, preg) {
        let div = $("<div>").addClass("mb-4")[0];
        
        // Usamos labelPregunta para mostrar el texto de la pregunta en el idioma seleccionado
        div.innerHTML = `<h6>${labelPregunta} #${index + 1}: ${preg.texto}</h6>`;

        let opcionesDiv = document.createElement("div");

        // Dependiendo del tipo de la pregunta, mostramos diferentes tipos de opciones
        if (preg.tipo === "texto") {
                let placeholderTexto = traducciones[idiomaActual]["respuesta_placeholder"] || "Escribe tu respuesta";
                opcionesDiv.innerHTML = `
                    <input type="text" class="form-control" name="pregunta-${index}" placeholder="${placeholderTexto}">
                `;
        } else if (preg.tipo === "opcion_multiple") {
            $.each(preg.opciones, function (_, op) {
                opcionesDiv.innerHTML += `
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" name="pregunta-${index}" value="${op}">
                        <label class="form-check-label">${op}</label>
                    </div>
                `;
            });
        } else if (preg.tipo === "verdadero_falso") {
            ["Si", "No"].forEach(function (op) {
                opcionesDiv.innerHTML += `
                    <div class="form-check form-check-inline">
                        <input class="form-check-input" type="radio" name="pregunta-${index}" value="${op}">
                        <label class="form-check-label">${op}</label>
                    </div>
                `;
            });
        } else if (preg.tipo === "opcion_unica") {
            $.each(preg.opciones, function (_, op) {
                opcionesDiv.innerHTML += `
                    <div class="form-check form-check-inline">
                        <input class="form-check-input" type="radio" name="pregunta-${index}" value="${op}">
                        <label class="form-check-label">${op}</label>
                    </div>
                `;
            });
        }

        div.appendChild(opcionesDiv);
        divPreguntas.appendChild(div);
    });
}


    // Envío del formulario
    $("#form-formulario").on("submit", function (e) {
        e.preventDefault();

        let correo = $("#correo").val().trim();
        if (!correo) {
            alert("Por favor ingresa tu correo.");
            return;
        }

        let respuestas = { correo: correo, id_formulario: formularioId, respuestas: [] };

        //Recoger respuesetas
        let totalPreguntas = $("#div-preguntas > div.mb-4").length;
        let preguntasRespondidas = new Set();
        let inputs = $("#div-preguntas input");

        inputs.each(function (_, input) {
            if (input.name && input.name.startsWith("pregunta-")) {
                let preguntaNombre = input.name;

                if (input.type === "radio" && input.checked) {
                    respuestas.respuestas.push({ pregunta: preguntaNombre, valor: input.value });
                    preguntasRespondidas.add(preguntaNombre);

                } else if (input.type === "text" && input.value.trim() !== "") {
                    respuestas.respuestas.push({ pregunta: preguntaNombre, valor: input.value.trim() });
                    preguntasRespondidas.add(preguntaNombre);

                } else if (input.type === "checkbox" && input.checked) {
                    let existente = respuestas.respuestas.find(function (r) {
                        return r.pregunta === preguntaNombre;
                    });

                    if (existente) {
                        existente.valor.push(input.value);
                    } else {
                        respuestas.respuestas.push({ pregunta: preguntaNombre, valor: [input.value] });
                    }

                    preguntasRespondidas.add(preguntaNombre);
                }
            }
        });

        if (preguntasRespondidas.size !== totalPreguntas) {
            alert("Por favor responde todas las preguntas antes de enviar.");
            return;
        }

        // Enviar las respuestas al backend
        $.ajax({
            url: "../../Backend/Logica/Php/guardar-respuestas-formularios.php",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(respuestas),
            success: function (data) {
                if (data.success) {
                    alert("¡Respuestas guardadas correctamente!");
                    window.location.href = "gracias.html";
                } else {
                    alert(data.message);
                }
            },
            error: function (err) {
                console.error("Error:", err);
                alert("Error de conexión al guardar");
            }
        });
    });
});
