<?php
header('Content-Type: application/json');

// Ruta al JSON de formularios eliminados
$archivoJSON = '../../JSON/formularios-eliminados.json';

// Verificar si existe el archivo
if(file_exists($archivoJSON)) {
    $data = json_decode(file_get_contents($archivoJSON), true);
    if(!is_array($data)) $data = [];
} else {
    $data = [];
}

// Devolver JSON
echo json_encode($data, JSON_PRETTY_PRINT);
