<?php
header("Content-Type: application/json");

// Devolver el listado de encuestas desde el JSON
$archivo_encuestas = "../../JSON/encuestas.json";

if (!file_exists($archivo_encuestas)) {
    echo json_encode([]);
    exit;
}

$encuestas = json_decode(file_get_contents($archivo_encuestas), true);

echo json_encode($encuestas);
