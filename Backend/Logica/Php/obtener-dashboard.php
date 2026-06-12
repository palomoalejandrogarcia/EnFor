<?php
header("Content-Type: application/json");

// Funciones auxiliares para contar respuestas y filtrar recientes
function contarRespuestas($ruta) {
    if (!file_exists($ruta)) return 0;

    $datos = json_decode(file_get_contents($ruta), true);
    if (!is_array($datos)) return 0;

    return count($datos);
}

function procesarArchivo($ruta, DateTime $limite) {
    $total = 0;
    $recientes = [];

    if (!file_exists($ruta)) {
        return compact("total", "recientes");
    }

    $datos = json_decode(file_get_contents($ruta), true);
    if (!is_array($datos)) {
        return compact("total", "recientes");
    }

    $total = count($datos);

    foreach ($datos as $item) {
        if (!empty($item["fecha_creacion"])) {
            $fecha = DateTime::createFromFormat("d-m-Y H:i:s", $item["fecha_creacion"]);

            if ($fecha && $fecha >= $limite) {
                $recientes[] = [
                    "id" => $item["id"],
                    "titulo" => $item["titulo"] ?? "",
                    "fecha_creacion" => $item["fecha_creacion"]
                ];
            }
        }
    }

    return compact("total", "recientes");
}

// Obtener totales y elementos recientes (últimas 24h)
$limite = (new DateTime())->modify("-1 day");

$encuestas = procesarArchivo("../../JSON/encuestas.json", $limite);
$formularios = procesarArchivo("../../JSON/formularios.json", $limite);

$total_respuestas_encuestas = contarRespuestas("../../JSON/respuestas-encuestas.json");
$total_respuestas_formularios = contarRespuestas("../../JSON/respuestas-formularios.json");

// Preparar listas recientes y mix para el dashboard
$encuestas_recientes = array_slice($encuestas["recientes"], 0, 3);
$formularios_recientes = array_slice($formularios["recientes"], 0, 3);

$mix = [];

foreach ($encuestas["recientes"] as $e) {
    $mix[] = array_merge($e, ["tipo" => "Encuesta"]);
}

foreach ($formularios["recientes"] as $f) {
    $mix[] = array_merge($f, ["tipo" => "Formulario"]);
}

usort($mix, function ($a, $b) {
    $fa = DateTime::createFromFormat("d-m-Y H:i:s", $a["fecha_creacion"]);
    $fb = DateTime::createFromFormat("d-m-Y H:i:s", $b["fecha_creacion"]);
    return $fb <=> $fa;
});

$recientes_mix = array_slice($mix, 0, 6);

// Respuesta final del dashboard
echo json_encode([
    "total_encuestas" => $encuestas["total"],
    "total_respuestas_encuestas" => $total_respuestas_encuestas,
    "encuestas_recientes" => $encuestas_recientes,

    "total_formularios" => $formularios["total"],
    "total_respuestas_formularios" => $total_respuestas_formularios,
    "formularios_recientes" => $formularios_recientes,

    "recientes_mix" => $recientes_mix
]);
