<?php
header("Content-Type: application/json");
require_once "../../Clase/Encuesta.php";
require_once "../../Clase/Pregunta.php";

$ruta = "../../JSON/encuestas.json";

// Leer encuestas existentes
$contenido = @file_get_contents($ruta);
$encuestas = $contenido ? json_decode($contenido, true) : [];
if (!is_array($encuestas)) $encuestas = [];

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["encuesta"])) {
    echo json_encode(["success" => false, "message" => "No se recibió encuesta"]);
    exit;
}

$nuevaEncuestaData = $data["encuesta"];
$fecha_creacion = date("d-m-Y H:i:s");

// Validar datos
if (!isset($nuevaEncuestaData["titulo"]) || 
    !isset($nuevaEncuestaData["descripcion"]) || 
    !isset($nuevaEncuestaData["categoria"])) {
    echo json_encode(["success" => false, "message" => "Datos incompletos"]);
    exit;
}

// Calcular nuevo ID
$ids = array_column($encuestas, "id");
$id_encuesta = empty($ids) ? 1 : (max($ids) + 1);

// Crear objeto encuesta
$encuesta = new Encuesta(
    $id_encuesta,
    (string)$nuevaEncuestaData["titulo"],
    (string)$nuevaEncuestaData["descripcion"],
    (string)$nuevaEncuestaData["categoria"],
    $fecha_creacion
);

// Agregar preguntas
if (isset($nuevaEncuestaData["preguntas"]) && is_array($nuevaEncuestaData["preguntas"])) {
    foreach ($nuevaEncuestaData["preguntas"] as $preg) {
        if (isset($preg["texto"]) && isset($preg["tipo"])) {
            $numero = isset($preg["numero"]) ? $preg["numero"] : 1;
            $pregunta = new Pregunta($numero, (string)$preg["texto"], $preg["tipo"]);
            $encuesta->agregarPregunta($pregunta);
        }
    }
}

// Guardar encuesta en JSON
$encuestas[] = $encuesta->toArray();
if (file_put_contents($ruta, json_encode($encuestas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) === false) {
    echo json_encode(["success" => false, "message" => "Error al guardar la encuesta"]);
    exit;
}

// Respuesta
echo json_encode([
    "success" => true,
    "id_generado" => $id_encuesta,
    "encuesta" => $encuesta->toArray()
]);
?>
