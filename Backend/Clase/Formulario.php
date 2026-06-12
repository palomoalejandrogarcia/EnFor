<?php
require_once "Pregunta.php";

class Formulario {
    //Atributos
    public $id;
    public $titulo;
    public $descripcion;
    public $categoria;
    public $preguntas;
    public $fecha_creacion;

    // Constructor
    public function __construct($id, $titulo, $descripcion, $categoria, $fecha_creacion) {
        $this->id = $id;
        $this->titulo = $titulo;
        $this->descripcion = $descripcion;
        $this->categoria = $categoria;
        $this->preguntas = [];
        $this->fecha_creacion = $fecha_creacion;
    }

    //Getters
    public function getId(){
        return  $this->id;
    }

    public function getTitulo() {
        return $this->titulo;
    }

    public function getDescripcion() {
        return $this->descripcion;
    }

    public function getCategoria() {
        return $this->categoria;
    }

    public function getPreguntas() {
        return $this->preguntas;
    }

    public function getFechaCreacion() {
        return $this->fecha_creacion;
    }

    //Funciones
    public function agregarPregunta(Pregunta $pregunta) {
        $this->preguntas[] = $pregunta;
    }

    public function toArray() {
        $preguntasArray = [];
        foreach ($this->preguntas as $preg) {
            $preguntasArray[] = $preg->toArray();
        }

        return [
            "id" => $this->id,
            "titulo" => $this->titulo,
            "descripcion" => $this->descripcion,
            "categoria" => $this->categoria,
            "preguntas" => $preguntasArray,
            "fecha_creacion" => $this->fecha_creacion
        ];
    }
}
?>
