<?php
header('Content-Type: application/json');

// Ruta del archivo JSON donde se guardarán los formularios eliminados
$archivoJSON = '../../JSON/formularios-eliminados.json';

// Recibir datos desde POST
$id = isset($_POST['id']) ? $_POST['id'] : null;
$titulo = isset($_POST['titulo']) ? $_POST['titulo'] : null;

if (!$id || !$titulo) {
    echo json_encode(['success' => false, 'message' => 'Faltan datos obligatorios']);
    exit;
}

// Crear fecha de eliminación aquí mismo
$fecha_eliminacion = date('c'); // Formato ISO 8601: 2026-01-27T15:30:00+00:00

// Leer archivo existente
if (file_exists($archivoJSON)) {
    $data = json_decode(file_get_contents($archivoJSON), true);
    if (!is_array($data)) $data = [];
} else {
    $data = [];
}

// Agregar nuevo registro
$data[] = [
    'id' => $id,
    'titulo' => $titulo,
    'fecha_eliminacion' => $fecha_eliminacion
];

// Guardar nuevamente
if (file_put_contents($archivoJSON, json_encode($data, JSON_PRETTY_PRINT))) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'No se pudo guardar el archivo JSON']);
}