<?php

// Guardar respuestas de una encuesta (evitando duplicados por email + id)
$archivoRespuestas = '../../JSON/respuestas-encuestas.json';

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['email']) || !isset($data['id']) || !isset($data['respuestas'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Faltan datos: email, id o respuestas'
    ]);
    exit;
}

$email = $data['email'];
$idEncuesta = (int) $data['id'];
$respuestas = $data['respuestas'];
$fecha = date('Y-m-d H:i:s');

if (file_exists($archivoRespuestas)) {
    $respuestasGuardadas = json_decode(file_get_contents($archivoRespuestas), true);
    if (!is_array($respuestasGuardadas)) $respuestasGuardadas = [];
} else {
    $respuestasGuardadas = [];
}

foreach ($respuestasGuardadas as $respuestaExistente) {
    if ($respuestaExistente['email'] === $email && $respuestaExistente['id_encuesta'] === $idEncuesta) {
        echo json_encode([
            'success' => false,
            'message' => 'Ya has enviado esta encuesta con ese correo.'
        ]);
        exit;
    }
}

$nuevaRespuesta = [
    'email' => $email,
    'id_encuesta' => $idEncuesta,
    'fecha' => $fecha,
    'respuestas' => $respuestas
];

$respuestasGuardadas[] = $nuevaRespuesta;

if (file_put_contents($archivoRespuestas, json_encode($respuestasGuardadas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
    echo json_encode([
        'success' => true,
        'message' => 'Encuesta guardada correctamente'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Error al guardar las respuestas'
    ]);
}
?>
