<?php
header("Content-Type: application/json");

// Eliminar una encuesta y sus respuestas asociadas
$rutaEncuestas = "../../JSON/encuestas.json";
$rutaRespuestas = "../../JSON/respuestas-encuestas.json";

$contenidoEncuestas = file_get_contents($rutaEncuestas);
$encuestas = json_decode($contenidoEncuestas, true);

if (!is_array($encuestas)) {
    echo json_encode([
        "success" => false,
        "message" => "Error al leer el archivo de encuestas"
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["id"])) {
    echo json_encode([
        "success" => false,
        "message" => "No se recibió el ID de la encuesta"
    ]);
    exit;
}

$idEncuesta = $data["id"];

$indice = null;
foreach ($encuestas as $key => $encuesta) {
    if ($encuesta["id"] == $idEncuesta) {
        $indice = $key;
        break;
    }
}

if ($indice === null) {
    echo json_encode([
        "success" => false,
        "message" => "Encuesta no encontrada"
    ]);
    exit;
}

array_splice($encuestas, $indice, 1);

file_put_contents(
    $rutaEncuestas,
    json_encode($encuestas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
);

if (file_exists($rutaRespuestas)) {
    $contenidoRespuestas = file_get_contents($rutaRespuestas);
    $respuestas = json_decode($contenidoRespuestas, true);

    if (is_array($respuestas)) {
        $respuestasFiltradas = array_values(array_filter(
            $respuestas,
            function ($respuesta) use ($idEncuesta) {
                return $respuesta["id_encuesta"] != $idEncuesta;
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
    "message" => "Encuesta y respuestas eliminadas correctamente"
]);
