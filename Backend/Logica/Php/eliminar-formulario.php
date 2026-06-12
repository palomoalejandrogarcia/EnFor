<?php
header("Content-Type: application/json");

// Eliminar un formulario y sus respuestas asociadas
$rutaFormularios = "../../JSON/formularios.json";
$rutaRespuestas = "../../JSON/respuestas-formularios.json";

$formularios = [];
if (file_exists($rutaFormularios)) {
    $contenido = file_get_contents($rutaFormularios);
    $formularios = json_decode($contenido, true);
    if (!is_array($formularios)) $formularios = [];
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["id"])) {
    echo json_encode([
        "success" => false,
        "message" => "ID de formulario no proporcionado"
    ]);
    exit;
}

$idFormulario = (int)$data["id"];

$formulariosFiltrados = array_values(array_filter(
    $formularios,
    function ($f) use ($idFormulario) {
        return $f["id"] != $idFormulario;
    }
));

file_put_contents(
    $rutaFormularios,
    json_encode($formulariosFiltrados, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
);

if (file_exists($rutaRespuestas)) {
    $contenidoRespuestas = file_get_contents($rutaRespuestas);
    $respuestas = json_decode($contenidoRespuestas, true);

    if (is_array($respuestas)) {
        $respuestasFiltradas = array_values(array_filter(
            $respuestas,
            function ($r) use ($idFormulario) {
                return $r["id_formulario"] != $idFormulario;
            }
        ));

        file_put_contents(
            $rutaRespuestas,
            json_encode($respuestasFiltradas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );
    }
}

echo json_encode([
    "success" => true,
    "message" => "Formulario y respuestas eliminados correctamente"
]);
