<?php
header("Content-Type: application/json");

// Devolver el listado de formularios desde el JSON
$archivo_formularios = "../../JSON/formularios.json";

if (!file_exists($archivo_formularios)) {
    echo json_encode([]);
    exit;
}

$formularios = json_decode(file_get_contents($archivo_formularios), true);

echo json_encode($formularios);
