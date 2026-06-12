$(document).ready(function () {

    $("#btn-mensual").click(function (e) {
        e.preventDefault();
        generarInformeMensualYPDF();
    });

    function normalizarFecha(fechaTexto) {

        if (!fechaTexto) return null;

        // Quitamos la hora
        let soloFecha = fechaTexto.split(" ")[0];

        // Si viene en formato DD-MM-YYYY
        if (soloFecha.split("-")[0].length === 2) {

            let partes = soloFecha.split("-");
            soloFecha = `${partes[2]}-${partes[1]}-${partes[0]}`;

        }

        return new Date(soloFecha);
    }

    function generarInformeMensualYPDF() {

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

            generarPDFMensual(
                formularios,
                encuestas,
                respuestasFormularios,
                respuestasEncuestas,
                encuestasEliminadasJSON,
                formulariosEliminadosJSON
            );

        }).fail(function () {
            alert("Error al cargar los datos del informe mensual.");
        });
    }

    function generarPDFMensual(formularios, encuestas, respuestasFormularios, respuestasEncuestas, encuestasEliminadasJSON, formulariosEliminadosJSON) {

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

        const fechaActual = new Date();
        const mesActual = fechaActual.getMonth();
        const anioActual = fechaActual.getFullYear();
        let nombreMes = fechaActual.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
        nombreMes = nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);

        doc.setTextColor(colors.black[0], colors.black[1], colors.black[2]);

        // Encabezado principal
        doc.setFillColor(...colors.mediumBlue);
        doc.rect(0, 0, 210, 25, 'F');
        doc.setTextColor(...colors.white);
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text(`Informe Mensual ENFOR - ${nombreMes}`, 105, 15, { align: "center" });
        doc.setTextColor(...colors.black);

        let y = 35;
        let finalY = y;
        let rectX = 10, rectWidth = 190, rectHeight = 10;

        // Información general
        doc.setFillColor(...colors.lightGray);
        doc.rect(rectX, y - 5, rectWidth, rectHeight, 'FD');
        doc.setTextColor(...colors.darkBlue);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Información general", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(...colors.black);
        y += 15;
        finalY = y;

        // Filtrado de datos del mes
        const formulariosMes = formularios.filter(f => {
            const fecha = normalizarFecha(f.fecha_creacion);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });
        const encuestasMes = encuestas.filter(e => {
            const fecha = normalizarFecha(e.fecha_creacion);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });
        const respuestasFormMes = respuestasFormularios.filter(r => {
            const fecha = normalizarFecha(r.fecha);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });
        const respuestasEncMes = respuestasEncuestas.filter(r => {
            const fecha = normalizarFecha(r.fecha);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });
        const formulariosEliminadosMes = formulariosEliminadosJSON.filter(f => {
            const fecha = normalizarFecha(f.fecha_eliminacion);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });
        const encuestasEliminadasMes = encuestasEliminadasJSON.filter(e => {
            const fecha = normalizarFecha(e.fecha_eliminacion);
            return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
        });

        // Resumen general
        const resumenBody = [
            ['Formularios creados', { content: formulariosMes.length.toString(), styles: { textColor: formulariosMes.length > 0 ? colors.green : colors.black } }],
            ['Encuestas creadas', { content: encuestasMes.length.toString(), styles: { textColor: encuestasMes.length > 0 ? colors.green : colors.black } }],
            ['Formularios eliminados', { content: formulariosEliminadosMes.length.toString(), styles: { textColor: formulariosEliminadosMes.length > 0 ? colors.red : colors.black } }],
            ['Encuestas eliminadas', { content: encuestasEliminadasMes.length.toString(), styles: { textColor: encuestasEliminadasMes.length > 0 ? colors.red : colors.black } }]
        ];

        doc.autoTable({
            startY: y,
            head: [['Resumen', 'Cantidad']],
            body: resumenBody,
            theme: 'grid',
            styles: { cellPadding: 5, fontSize: 10, overflow: 'linebreak' },
            tableWidth: 'auto',
            headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [250, 250, 250] }
        });

        y = doc.lastAutoTable.finalY + 15;

        // SECCIÓN FORMULARIOS 
        doc.setFillColor(...colors.lightGray);
        doc.rect(rectX, y - 5, rectWidth, rectHeight, 'FD');
        doc.setTextColor(...colors.darkBlue);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Formularios", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(...colors.black);
        y += 15;

        const tableBodyFormularios = formulariosMes.length > 0
            ? formulariosMes.map(f => {
                const respuestas = respuestasFormMes.filter(r => r.id_formulario === f.id);
                const tieneRespuestas = respuestas.length > 0;
                return [
                    f.titulo,
                    tieneRespuestas ? respuestas[respuestas.length - 1].fecha : 'Sin respuestas',
                    { content: respuestas.length.toString(), styles: { textColor: tieneRespuestas ? colors.green : colors.red } }
                ];
            })
            : [[{
                content: 'No se han creado formularios este mes',
                colSpan: 3,
                styles: { halign: 'center', fillColor: colors.lightGray, textColor: colors.darkGray, fontStyle: 'italic' }
            }]];

        doc.autoTable({
            startY: y,
            head: [['Título', 'Última respuesta', 'Respuestas']],
            body: tableBodyFormularios,
            theme: 'grid',
            styles: { cellPadding: 4, fontSize: 9, overflow: 'linebreak' },
            tableWidth: 'auto',
            headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [250, 250, 250] }
        });

        finalY = doc.lastAutoTable.finalY + 5;

        // Estadísticas Formularios
        if (respuestasFormMes.length > 0 && formulariosMes.length > 0) {
            const maxForm = formulariosMes.reduce((a, b) =>
                respuestasFormMes.filter(r => r.id_formulario === a.id).length >
                    respuestasFormMes.filter(r => r.id_formulario === b.id).length ? a : b
            );
            const minForm = formulariosMes.reduce((a, b) =>
                respuestasFormMes.filter(r => r.id_formulario === a.id).length <
                    respuestasFormMes.filter(r => r.id_formulario === b.id).length ? a : b
            );
            const maxCount = respuestasFormMes.filter(r => r.id_formulario === maxForm.id).length;
            const minCount = respuestasFormMes.filter(r => r.id_formulario === minForm.id).length;

            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");

            if (maxForm.id === minForm.id) {
                doc.setTextColor(...colors.green);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Formulario contestado: ${maxForm.titulo} (${maxCount} respuesta${maxCount > 1 ? 's' : ''})`, 15, finalY);
                finalY += 12;
            } else {
                doc.setTextColor(...colors.green);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Formulario con más respuestas: ${maxForm.titulo} (${maxCount})`, 15, finalY);
                finalY += 7;

                doc.setTextColor(...colors.red);
                doc.text("✗ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Formulario con menos respuestas: ${minForm.titulo} (${minCount})`, 15, finalY);
                finalY += 12;
            }
        } else if (formulariosMes.length > 0) {
            doc.setTextColor(...colors.darkGray);
            doc.setFontSize(10);
            doc.setFont("helvetica", "italic");
            doc.text("• Los formularios creados este mes no han recibido respuestas.", 15, finalY);
            finalY += 7;
            doc.setTextColor(...colors.black);
        }

        y = finalY + 10;

        // --- SECCIÓN ENCUESTAS ---
        doc.setFillColor(...colors.lightGray);
        doc.rect(rectX, y - 5, rectWidth, rectHeight, 'FD');
        doc.setTextColor(...colors.darkBlue);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Encuestas", rectX + rectWidth / 2, y + 2, { align: "center" });
        doc.setTextColor(...colors.black);
        y += 15;

        const tableBodyEncuestas = encuestasMes.length > 0
            ? encuestasMes.map(e => {
                const respuestas = respuestasEncMes.filter(r => r.id_encuesta === e.id);
                const tieneRespuestas = respuestas.length > 0;
                return [
                    e.titulo,
                    tieneRespuestas ? respuestas[respuestas.length - 1].fecha : 'Sin respuestas',
                    { content: respuestas.length.toString(), styles: { textColor: tieneRespuestas ? colors.green : colors.red } }
                ];
            })
            : [[{
                content: 'No se han creado encuestas este mes',
                colSpan: 3,
                styles: { halign: 'center', fillColor: colors.lightGray, textColor: colors.darkGray, fontStyle: 'italic' }
            }]];

        doc.autoTable({
            startY: y,
            head: [['Título', 'Última respuesta', 'Respuestas']],
            body: tableBodyEncuestas,
            theme: 'grid',
            styles: { cellPadding: 4, fontSize: 9, overflow: 'linebreak' },
            tableWidth: 'auto',
            headStyles: { fillColor: colors.mediumBlue, textColor: colors.white, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [250, 250, 250] }
        });

        finalY = doc.lastAutoTable.finalY + 5;

        // Estadísticas Encuestas
        if (respuestasEncMes.length > 0 && encuestasMes.length > 0) {
            const maxEnc = encuestasMes.reduce((a, b) =>
                respuestasEncMes.filter(r => r.id_encuesta === a.id).length >
                    respuestasEncMes.filter(r => r.id_encuesta === b.id).length ? a : b
            );
            const minEnc = encuestasMes.reduce((a, b) =>
                respuestasEncMes.filter(r => r.id_encuesta === a.id).length <
                    respuestasEncMes.filter(r => r.id_encuesta === b.id).length ? a : b
            );
            const maxCount = respuestasEncMes.filter(r => r.id_encuesta === maxEnc.id).length;
            const minCount = respuestasEncMes.filter(r => r.id_encuesta === minEnc.id).length;

            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");

            if (maxEnc.id === minEnc.id) {
                doc.setTextColor(...colors.green);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Encuesta contestada: ${maxEnc.titulo} (${maxCount} respuesta${maxCount > 1 ? 's' : ''})`, 15, finalY);
                finalY += 12;
            } else {
                doc.setTextColor(...colors.green);
                doc.text("✓ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Encuesta con más respuestas: ${maxEnc.titulo} (${maxCount})`, 15, finalY);
                finalY += 7;

                doc.setTextColor(...colors.red);
                doc.text("✗ ", 10, finalY);
                doc.setTextColor(...colors.black);
                doc.text(`Encuesta con menos respuestas: ${minEnc.titulo} (${minCount})`, 15, finalY);
                finalY += 12;
            }
        } else if (encuestasMes.length > 0) {
            doc.setTextColor(...colors.darkGray);
            doc.setFontSize(10);
            doc.setFont("helvetica", "italic");
            doc.text("• Las encuestas creadas este mes no han recibido respuestas.", 15, finalY);
            finalY += 7;
            doc.setTextColor(...colors.black);
        }

        // Pie de página
        const pageHeight = doc.internal.pageSize.height;
        doc.setFontSize(8);
        doc.setTextColor(...colors.darkGray);
        doc.setFont("helvetica", "normal");
        doc.text(`Generado el: ${new Date().toLocaleString('es-ES')}`, 105, pageHeight - 10, { align: "center" });
        doc.text("ENFOR - Informe Mensual", 105, pageHeight - 5, { align: "center" });

        doc.save(`informe_mensual_enfor_${anioActual}-${mesActual + 1}.pdf`);
    }

});
