<?php
header('Content-Type: application/json');

// Guardar respuestas de un formulario (evitando duplicados por correo + id)
$archivoRespuestas = '../../JSON/respuestas-formularios.json';

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!isset($data['correo']) || !isset($data['id_formulario'])) {
    echo json_encode(['success' => false, 'message' => 'Error: No se recibieron datos']);
    exit;
}

$email = $data['correo'];
$idForm = (int)$data['id_formulario'];
$respuestasNuevas = $data['respuestas'];

$historial = [];
if (file_exists($archivoRespuestas)) {
    $historial = json_decode(file_get_contents($archivoRespuestas), true) ?: [];
}

foreach ($historial as $registro) {
    if ($registro['correo'] === $email && (int)$registro['id_formulario'] === $idForm) {
        echo json_encode([
            'success' => false,
            'message' => 'Ya has enviado una respuesta para este formulario.'
        ]);
        exit;
    }
}

$historial[] = [
    'correo' => $email,
    'id_formulario' => $idForm,
    'respuestas' => $respuestasNuevas,
    'fecha' => date('Y-m-d H:i:s')
];

if (file_put_contents($archivoRespuestas, json_encode($historial, JSON_PRETTY_PRINT))) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error de permisos en el servidor']);
}
?>
