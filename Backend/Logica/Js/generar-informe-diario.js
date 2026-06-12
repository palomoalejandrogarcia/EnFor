$(document).ready(function () {

    $("#btn-diario").click(function (e) {
        e.preventDefault();
        generarInformeDiarioYPDF();
    });

    function esHoy(fechaString) {

        if (!fechaString) return false;

        let fecha;

        // Detectar formato DD-MM-YYYY
        if (fechaString.includes("-") && fechaString.split("-")[0].length === 2) {
            const partes = fechaString.split(" ")[0].split("-");
            fecha = new Date(partes[2], partes[1] - 1, partes[0]);
        } else {
            fecha = new Date(fechaString);
        }

        const hoy = new Date();

        return fecha.getDate() === hoy.getDate() &&
            fecha.getMonth() === hoy.getMonth() &&
            fecha.getFullYear() === hoy.getFullYear();
    }

    function capitalizarMes(fecha) {
        // Convierte a "lunes, 27 de enero de 2026"
        let partes = fecha.split(' ');
        // Busca el mes (asumiendo que siempre está después de "de")
        for (let i = 0; i < partes.length; i++) {
            if (partes[i] === 'de' && i + 1 < partes.length) {
                partes[i + 1] = partes[i + 1].charAt(0).toUpperCase() + partes[i + 1].slice(1);
                break;
            }
        }
        return partes.join(' ');
    }

    function generarInformeDiarioYPDF() {

        $.when(
            $.getJSON("../../Backend/Logica/Php/obtener-formularios.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-encuestas.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-respuestas-formularios.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-respuestas-encuestas.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-encuestas-eliminadas.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-formularios-eliminados.php")
        ).done(function (formulariosData, encuestasData, respuestasFormData, respuestasEncData, encuestasElimData, formulariosElimData) {

            const formularios = formulariosData[0] || [];
            const encuestas = encuestasData[0] || [];
            const respuestasFormularios = Array.isArray(respuestasFormData[0]) ? respuestasFormData[0] : [];
            const respuestasEncuestas = Array.isArray(respuestasEncData[0]) ? respuestasEncData[0] : [];
            const encuestasEliminadasJSON = encuestasElimData[0] || [];
            const formulariosEliminadosJSON = formulariosElimData[0] || [];

            generarPDFCompleto(
                formularios,
                encuestas,
                respuestasFormularios,
                respuestasEncuestas,
                encuestasEliminadasJSON,
                formulariosEliminadosJSON
            );

        }).fail(function () {
            alert("Error al cargar los datos del informe diario.");
        });
    }

    function generarPDFCompleto(formularios, encuestas, respuestasFormularios, respuestasEncuestas, encuestasEliminadasJSON, formulariosEliminadosJSON) {

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        const colors = {
            darkBlue: [44, 62, 80],
            mediumBlue: [52, 152, 219],
            lightGray: [236, 240, 241],
            darkGray: [52, 73, 94],
            white: [255, 255, 255],
            black: [0, 0, 0],
            green: [46, 204, 113],
            red: [231, 76, 60]
        };

        const hoy = new Date().toLocaleDateString('sv-SE');

        console.log("HOY:", hoy);

        formularios.forEach(f => {
            console.log("Formulario:", f.titulo, f.fecha_creacion);
        });


        const fechaFormateada = new Date().toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Capitaliza el mes
        const fechaConMesMayuscula = capitalizarMes(fechaFormateada);

        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);

        // Encabezado principal
        doc.setFillColor(colors.mediumBlue[0], colors.mediumBlue[1], colors.mediumBlue[2]);
        doc.rect(0, 0, 210, 25, 'F');
        doc.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text("Informe Diario ENFOR", 105, 15, { align: "center" });

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        // Aquí usamos la fecha con mes capitalizado
        doc.text(fechaConMesMayuscula, 105, 22, { align: "center" });

        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);

        let y = 35;
        let finalY = y;

        // Información general
        let rectX = 10, rectY = y - 5, rectWidth = 190, rectHeight = 10;
        doc.setFillColor(colors.lightGray[0], colors.lightGray[1], colors.lightGray[2]);
        doc.rect(rectX, rectY, rectWidth, rectHeight, 'FD');
        doc.setTextColor(colors.darkBlue[0], colors.darkBlue[1], colors.darkBlue[2]);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Información general", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);

        y += 15;
        finalY = y;

        // Filtrado de datos del día
        const formulariosHoy = formularios.filter(f =>
            esHoy(f.fecha_creacion)
        );
        const encuestasHoy = encuestas.filter(e => esHoy(e.fecha_creacion));
        const respuestasFormHoy = respuestasFormularios.filter(r => r.fecha?.startsWith(hoy));
        const respuestasEncHoy = respuestasEncuestas.filter(r => r.fecha?.startsWith(hoy));

        // Eliminados hoy
        const formulariosEliminadosHoy = formulariosEliminadosJSON.filter(f => f.fecha_eliminacion?.startsWith(hoy));
        const encuestasEliminadasHoy = encuestasEliminadasJSON.filter(e => e.fecha_eliminacion?.startsWith(hoy));

        // Resumen general
        const resumenBody = [
            ['Formularios creados hoy', { content: formulariosHoy.length.toString(), styles: { textColor: formulariosHoy.length > 0 ? colors.green : colors.black } }],
            ['Encuestas creadas hoy', { content: encuestasHoy.length.toString(), styles: { textColor: encuestasHoy.length > 0 ? colors.green : colors.black } }],
            ['Formularios eliminados hoy', { content: formulariosEliminadosHoy.length.toString(), styles: { textColor: formulariosEliminadosHoy.length > 0 ? colors.red : colors.black } }],
            ['Encuestas eliminadas hoy', { content: encuestasEliminadasHoy.length.toString(), styles: { textColor: encuestasEliminadasHoy.length > 0 ? colors.red : colors.black } }]
        ];

        doc.autoTable({
            startY: y,
            head: [[
                { content: 'Resumen', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } },
                { content: 'Cantidad', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } }
            ]],
            body: resumenBody,
            theme: 'grid',
            styles: { cellPadding: 5, fontSize: 10, textColor: colors.black, fillColor: colors.white },
            headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [250, 250, 250] }
        });

        y = doc.lastAutoTable.finalY + 15;

        // SECCIÓN FORMULARIOS
        rectY = y - 5;
        doc.setFillColor(colors.lightGray[0], colors.lightGray[1], colors.lightGray[2]);
        doc.rect(rectX, rectY, rectWidth, rectHeight, 'FD');
        doc.setTextColor(colors.darkBlue[0], colors.darkBlue[1], colors.darkBlue[2]);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Formularios", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
        y += 15;

        if (formulariosHoy.length > 0) {
            const tableBody = formulariosHoy.map(f => {
                const respuestas = respuestasFormHoy.filter(r => r.id_formulario === f.id);
                const tieneRespuestas = respuestas.length > 0;
                return [
                    f.titulo,
                    tieneRespuestas ? respuestas[respuestas.length - 1].fecha : 'Sin respuestas',
                    { content: respuestas.length.toString(), styles: { textColor: tieneRespuestas ? colors.green : colors.red } }
                ];
            });

            doc.autoTable({
                startY: y,
                head: [[
                    { content: 'Título', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } },
                    { content: 'Última respuesta', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } },
                    { content: 'Respuestas hoy', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } }
                ]],
                body: tableBody,
                theme: 'grid',
                styles: { cellPadding: 4, fontSize: 9, textColor: colors.black, fillColor: colors.white },
                headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
                alternateRowStyles: { fillColor: [250, 250, 250] },
                columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 60 }, 2: { cellWidth: 30, halign: 'center' } }
            });
        } else {
            doc.autoTable({
                startY: y,
                body: [[{
                    content: 'No se han creado formularios hoy',
                    colSpan: 3,
                    styles: { halign: 'center', fillColor: colors.lightGray, textColor: colors.darkGray, fontStyle: 'italic' }
                }]],
                theme: 'grid',
                styles: { cellPadding: 5, fontSize: 10 }
            });
        }

        finalY = doc.lastAutoTable.finalY + 10;

        // Estadísticas de formularios
        if (respuestasFormHoy.length > 0 && formulariosHoy.length > 0) {
            const maxForm = formulariosHoy.reduce((a, b) =>
                respuestasFormHoy.filter(r => r.id_formulario === a.id).length >
                    respuestasFormHoy.filter(r => r.id_formulario === b.id).length ? a : b
            );

            const minForm = formulariosHoy.reduce((a, b) =>
                respuestasFormHoy.filter(r => r.id_formulario === a.id).length <
                    respuestasFormHoy.filter(r => r.id_formulario === b.id).length ? a : b
            );

            const maxCount = respuestasFormHoy.filter(r => r.id_formulario === maxForm.id).length;
            const minCount = respuestasFormHoy.filter(r => r.id_formulario === minForm.id).length;

            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");

            if (maxForm.id === minForm.id) {
                doc.setTextColor(colors.green[0], colors.green[1], colors.green[2]);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Formulario contestado: ${maxForm.titulo} (${maxCount} respuesta${maxCount > 1 ? 's' : ''})`, 15, finalY);
                finalY += 12;
            } else {
                doc.setTextColor(colors.green[0], colors.green[1], colors.green[2]);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Formulario con más respuestas: ${maxForm.titulo} (${maxCount})`, 15, finalY);
                finalY += 7;

                doc.setTextColor(colors.red[0], colors.red[1], colors.red[2]);
                doc.text("✗ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Formulario con menos respuestas: ${minForm.titulo} (${minCount})`, 15, finalY);
                finalY += 12;
            }
        } else if (formulariosHoy.length > 0) {
            doc.setTextColor(colors.darkGray[0], colors.darkGray[1], colors.darkGray[2]);
            doc.setFontSize(10);
            doc.setFont("helvetica", "italic");
            doc.text("• Los formularios creados hoy no han recibido respuestas.", 15, finalY);
            finalY += 7;
            doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
        }

        y = finalY + 10;


        // SECCIÓN ENCUESTAS
        rectY = y - 5;
        doc.setFillColor(colors.lightGray[0], colors.lightGray[1], colors.lightGray[2]);
        doc.rect(rectX, rectY, rectWidth, rectHeight, 'FD');
        doc.setTextColor(colors.darkBlue[0], colors.darkBlue[1], colors.darkBlue[2]);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Encuestas", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
        y += 15;

        if (encuestasHoy.length > 0) {
            const tableBody = encuestasHoy.map(e => {
                const respuestas = respuestasEncHoy.filter(r => r.id_encuesta === e.id);
                const tieneRespuestas = respuestas.length > 0;
                return [
                    e.titulo,
                    tieneRespuestas ? respuestas[respuestas.length - 1].fecha : 'Sin respuestas',
                    { content: respuestas.length.toString(), styles: { textColor: tieneRespuestas ? colors.green : colors.red } }
                ];
            });

            doc.autoTable({
                startY: y,
                head: [[
                    { content: 'Título', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } },
                    { content: 'Última respuesta', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } },
                    { content: 'Respuestas hoy', styles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' } }
                ]],
                body: tableBody,
                theme: 'grid',
                styles: { cellPadding: 4, fontSize: 9, textColor: colors.black, fillColor: colors.white },
                headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
                alternateRowStyles: { fillColor: [250, 250, 250] },
                columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 60 }, 2: { cellWidth: 30, halign: 'center' } }
            });
        } else {
            doc.autoTable({
                startY: y,
                body: [[{
                    content: 'No se han creado encuestas hoy',
                    colSpan: 3,
                    styles: { halign: 'center', fillColor: colors.lightGray, textColor: colors.darkGray, fontStyle: 'italic' }
                }]],
                theme: 'grid',
                styles: { cellPadding: 5, fontSize: 10 }
            });
        }

        finalY = doc.lastAutoTable.finalY + 10;

        // Estadísticas de encuestas
        if (respuestasEncHoy.length > 0 && encuestasHoy.length > 0) {
            const maxEnc = encuestasHoy.reduce((a, b) =>
                respuestasEncHoy.filter(r => r.id_encuesta === a.id).length >
                    respuestasEncHoy.filter(r => r.id_encuesta === b.id).length ? a : b
            );
            const minEnc = encuestasHoy.reduce((a, b) =>
                respuestasEncHoy.filter(r => r.id_encuesta === a.id).length <
                    respuestasEncHoy.filter(r => r.id_encuesta === b.id).length ? a : b
            );

            const maxCount = respuestasEncHoy.filter(r => r.id_encuesta === maxEnc.id).length;
            const minCount = respuestasEncHoy.filter(r => r.id_encuesta === minEnc.id).length;

            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");

            if (maxEnc.id === minEnc.id) {
                doc.setTextColor(colors.green[0], colors.green[1], colors.green[2]);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Encuesta contestada: ${maxEnc.titulo} (${maxCount} respuesta${maxCount > 1 ? 's' : ''})`, 15, finalY);
                finalY += 12;
            } else {
                doc.setTextColor(colors.green[0], colors.green[1], colors.green[2]);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Encuesta con más respuestas: ${maxEnc.titulo} (${maxCount})`, 15, finalY);
                finalY += 7;

                doc.setTextColor(colors.red[0], colors.red[1], colors.red[2]);
                doc.text("✗ ", 10, finalY);
                doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);
                doc.text(`Encuesta con menos respuestas: ${minEnc.titulo} (${minCount})`, 15, finalY);
                finalY += 12;
            }
        } else if (encuestasHoy.length > 0) {
            doc.setTextColor(colors.darkGray[0], colors.darkGray[1], colors.darkGray[2]);
            doc.setFontSize(10);
            doc.setFont("helvetica", "italic");
            doc.text("• Las encuestas creadas hoy no han recibido respuestas.", 15, finalY);
            finalY += 10;
        }

        // Pie de página
        const pageHeight = doc.internal.pageSize.height;
        doc.setFontSize(8);
        doc.setTextColor(...colors.darkGray);
        doc.setFont("helvetica", "normal");
        doc.text(`Generado el: ${new Date().toLocaleString('es-ES')}`, 105, pageHeight - 10, { align: "center" });
        doc.text("ENFOR - Informe Anual", 105, pageHeight - 5, { align: "center" });

        // Guardar PDF
        doc.save(`Informe_diario_ENFOR_${hoy}.pdf`);
    }
});
