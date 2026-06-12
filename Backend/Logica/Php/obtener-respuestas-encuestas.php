<?php
header("Content-Type: application/json");

// Ruta al archivo JSON
$archivo_respuestas_encuestas = "../../JSON/respuestas-encuestas.json";

// Verificar que exista el archivo
if (!file_exists($archivo_respuestas_encuestas)) {
    echo json_encode([]); // Devuelve un array vacío si no existe
    exit;
}

// Leer y decodificar el JSON
$respuestas_encuestas = json_decode(file_get_contents($archivo_respuestas_encuestas), true);

// Devolver el JSON como respuesta
echo json_encode($respuestas_encuestas);
