<?php
header('Content-Type: application/json');

// Editar un formulario existente (manteniendo el id y la fecha de creación)
$jsonFile = '../../JSON/formularios.json';

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['id']) || !isset($data['formulario'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Faltan datos: id o formulario'
    ]);
    exit;
}

$formularioId = $data['id'];
$formularioNuevo = $data['formulario'];

$formularios = json_decode(file_get_contents($jsonFile), true);
if (!$formularios) $formularios = [];

$existe = false;

foreach ($formularios as $index => $form) {
    if ($form['id'] == $formularioId) {
        $formularioNuevo['fecha_creacion'] = $form['fecha_creacion'];
        $formularios[$index] = $formularioNuevo;
        $existe = true;
        break;
    }
}

if (!$existe) {
    echo json_encode([
        'success' => false,
        'message' => 'Formulario no encontrado'
    ]);
    exit;
}

if (file_put_contents($jsonFile, json_encode(array_values($formularios), JSON_PRETTY_PRINT))) {
    echo json_encode([
        'success' => true,
        'message' => 'Formulario actualizado correctamente'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'No se pudo guardar el archivo'
    ]);
}
?>
