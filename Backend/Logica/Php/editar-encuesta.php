<?php
header('Content-Type: application/json');

// Editar una encuesta existente (manteniendo id y fecha de creación)
$jsonFile = '../../JSON/encuestas.json';

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['id']) || !isset($data['encuesta'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Faltan datos: id o encuesta'
    ]);
    exit;
}

$idEncuesta = (int) $data['id'];
$encuestaNueva = $data['encuesta'];

$encuestas = json_decode(file_get_contents($jsonFile), true);
if (!$encuestas) $encuestas = [];

$existe = false;

foreach ($encuestas as $index => $enc) {
    if ($enc['id'] == $idEncuesta) {
        $encuestaNueva['fecha_creacion'] = $enc['fecha_creacion'];
        $encuestaNueva['id'] = $enc['id'];

        $encuestas[$index] = $encuestaNueva;
        $existe = true;
        break;
    }
}

if (!$existe) {
    echo json_encode([
        'success' => false,
        'message' => 'Encuesta no encontrada'
    ]);
    exit;
}

$encuesta = $encuestas[$index];
$encuestaNueva = [
    'id' => $encuesta['id'],
    'titulo' => $encuesta['titulo'],
    'descripcion' => $encuesta['descripcion'],
    'categoria' => $encuesta['categoria'],
    'preguntas' => $encuesta['preguntas'],
    'fecha_creacion' => $encuesta['fecha_creacion']
];

$encuestas[$index] = $encuestaNueva;

if (file_put_contents($jsonFile, json_encode($encuestas, JSON_PRETTY_PRINT))) {
    echo json_encode([
        'success' => true,
        'message' => 'Encuesta actualizada correctamente'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'No se pudo guardar el archivo'
    ]);
}
?>
