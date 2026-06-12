<?php
class Pregunta {
    //Atributos
    public $numero;
    public $texto;
    public $tipo;
    public $opciones;
    public $respuesta_correcta; 

    //Constructor
    public function __construct($numero, $texto, $tipo, $opciones = [], $respuesta_correcta = null
    ) {
        $this->numero = $numero;
        $this->texto = $texto;
        $this->tipo = $tipo;
        $this->opciones = $opciones;
        $this->respuesta_correcta = $respuesta_correcta;
    }

    //Getters 
    public function getNumero() { 
        return $this->numero; 
    } 

    public function getTexto() { 
        return $this->texto; 
    } 

    public function getTipo() { 
        return $this->tipo; 
    } 

    public function getOpciones() { 
        return $this->opciones; 
    }

    public function getRespuesta_correcta() { 
        return $this->respuesta_correcta; 
    }

    //Funciones
    public function toArray() {
        return [
            "numero" => $this->numero,
            "texto" => $this->texto,
            "tipo" => $this->tipo,
            "opciones" => $this->opciones,
            "respuesta_correcta" => $this->respuesta_correcta
        ];
    }
}
?>
