<?php
header('Content-Type: application/json');

// Crear un formulario y guardarlo en el JSON
require_once "../../Clase/Formulario.php";
require_once "../../Clase/Pregunta.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Datos inválidos"]);
    exit;
}

$jsonFile = "../../JSON/formularios.json";

$formularios = [];
if (file_exists($jsonFile)) {
    $jsonData = file_get_contents($jsonFile);
    $formularios = json_decode($jsonData, true);
    if (!is_array($formularios)) $formularios = [];
} else {
    file_put_contents($jsonFile, json_encode([]));
}

$id = $data['id'];
$titulo = $data['titulo'] ?? "Sin título";
$descripcion = $data['descripcion'] ?? "";
$categoria = $data['categoria'] ?? "General";
$fecha_creacion = date("d-m-Y H:i:s");

$formulario = new Formulario($id, $titulo, $descripcion, $categoria, $fecha_creacion);

if (!empty($data['preguntas'])) {
    foreach ($data['preguntas'] as $p) {
        $numero = $p['numero'] ?? 0;
        $texto = $p['texto'] ?? "";
        $tipo = $p['tipo'] ?? "";
        $opciones = $p['opciones'] ?? [];
        $respuesta_correcta = $p['respuesta_correcta'] ?? null;

        $pregunta = new Pregunta($numero, $texto, $tipo, $opciones, $respuesta_correcta);
        $formulario->agregarPregunta($pregunta);
    }
}

$formularios[] = $formulario->toArray();

if (file_put_contents($jsonFile, json_encode($formularios, JSON_PRETTY_PRINT))) {
    echo json_encode([
        "success" => true,
        "formulario" => $formulario->toArray()
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    "success" => false,
    "message" => "No se pudo guardar el formulario"
]);
exit;
?>
