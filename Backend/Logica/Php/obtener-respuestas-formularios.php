<?php
header("Content-Type: application/json");

// Ruta al archivo JSON
$archivo_respuestas_formularios = "../../JSON/respuestas-formularios.json";

// Verificar que exista el archivo
if (!file_exists($archivo_respuestas_formularios)) {
    echo json_encode([]); // Devuelve un array vacío si no existe
    exit;
}

// Leer y decodificar el JSON
$respuestas_formularios = json_decode(file_get_contents($archivo_respuestas_formularios), true);

// Devolver el JSON como respuesta
echo json_encode($respuestas_formularios);
