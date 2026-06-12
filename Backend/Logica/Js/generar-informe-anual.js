$(document).ready(function () {

    let chart; // Variable global para el gráfico

    $("#btn-anual").click(function (e) {
        e.preventDefault();
        generarInformeAnualYPDF();
    });

    function generarInformeAnualYPDF() {

        $.when(
            $.getJSON("../../Backend/Logica/Php/obtener-formularios.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-encuestas.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-respuestas-formularios.php"),
            $.getJSON("../../Backend/Logica/Php/obtener-respuestas-encuestas.php")
        ).done(function (formulariosData, encuestasData, respuestasFormData, respuestasEncData) {

            generarPDFAnual(
                formulariosData[0] || [],
                encuestasData[0] || [],
                respuestasFormData[0] || [],
                respuestasEncData[0] || []
            );

        }).fail(function () {
            alert("Error al cargar los datos del informe anual.");
        });
    }

    function generarPDFAnual(formularios, encuestas, respuestasFormularios, respuestasEncuestas) {

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        const colors = {
            mediumBlue: [52, 152, 219],
            white: [255, 255, 255],
            darkGray: [52, 73, 94],
            black: [0, 0, 0],
            green: [46, 204, 113]
        };

        const anioActual = new Date().getFullYear();
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

        // ENCABEZADO
        doc.setFillColor(...colors.mediumBlue);
        doc.rect(0, 0, 210, 25, 'F');
        doc.setTextColor(...colors.white);
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text(`Informe Anual ENFOR - ${anioActual}`, 105, 15, { align: "center" });

        let y = 35;

        // AGRUPACIÓN POR MESES (respuestas totales)
        const resumenMensual = meses.map((mes, index) => {

            const rfMes = respuestasFormularios.filter(r => {
                const d = new Date(r.fecha);
                return d.getMonth() === index && d.getFullYear() === anioActual;
            });

            const reMes = respuestasEncuestas.filter(r => {
                const d = new Date(r.fecha);
                return d.getMonth() === index && d.getFullYear() === anioActual;
            });

            return [
                mes,
                rfMes.length + reMes.length
            ];
        });

        // TABLA
        doc.autoTable({
            startY: y,
            head: [['Mes', 'Respuestas totales']],
            body: resumenMensual,
            theme: 'grid',
            headStyles: { fillColor: colors.mediumBlue, textColor: colors.white }
        });

        y = doc.lastAutoTable.finalY + 15;


        // GRÁFICO DE BARRAS 

        // Destruir gráfico anterior si existe
        if (chart) {
            chart.destroy();
        }

        const ctx = document.getElementById("graficoAnual").getContext("2d");

        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: meses,
                datasets: [{
                    label: 'Respuestas totales',
                    data: resumenMensual.map(m => m[1]),
                    backgroundColor: 'rgba(52, 152, 219, 0.7)'
                }]
            },
            options: {
                responsive: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

        setTimeout(() => {

            const imgData = document.getElementById("graficoAnual").toDataURL("image/png");

            doc.addImage(imgData, 'PNG', 15, y, 180, 90);
            y += 100;

            // Destruye el gráfico tras usarlo para liberar canvas
            chart.destroy();

            // Evitar error si resumenMensual está vacío
            if (resumenMensual.length > 0) {
                const mesMasActivo = resumenMensual.reduce((a, b) => a[1] > b[1] ? a : b);

                doc.setFontSize(11);
                doc.setTextColor(...colors.green);
                doc.text(
                    `Mes con mayor actividad: ${mesMasActivo[0]} (${mesMasActivo[1]} respuestas)`,
                    15,
                    y
                );
            } else {
                doc.setFontSize(11);
                doc.setTextColor(...colors.black);
                doc.text("No hay datos para mostrar.", 15, y);
            }

            // Pie de página
            const pageHeight = doc.internal.pageSize.height;
            doc.setFontSize(8);
            doc.setTextColor(...colors.darkGray);
            doc.setFont("helvetica", "normal");
            doc.text(`Generado el: ${new Date().toLocaleString('es-ES')}`, 105, pageHeight - 10, { align: "center" });
            doc.text("ENFOR - Informe Anual", 105, pageHeight - 5, { align: "center" });

            doc.save(`informe_anual_enfor_${anioActual}.pdf`);

        }, 300);

    }
});
