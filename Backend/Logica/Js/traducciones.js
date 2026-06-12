//varibles
let traducciones = {};
let idiomaActual = "es";

$(document).ready(function () {
    cargarTraducciones();
    inicializarSelectorIdioma();
});

// Función que carga el archivo JSON de las traducciones
function cargarTraducciones() {

    // se traduce con el cache (si existe)
    let cache = localStorage.getItem("traducciones-cache");
    if (cache) {
        try {
            traducciones = JSON.parse(cache);

            let idiomaGuardado = localStorage.getItem("idioma-preferido") || "es";
            cambiarIdioma(idiomaGuardado);

            document.documentElement.classList.remove("i18n-loading");
        } catch (e) {
            localStorage.removeItem("traducciones-cache");
        }
    }

    // Cargamos el JSON y actualizar cache
    $.getJSON("../../Backend/JSON/traducciones.json")
        .done(function (data) {

            traducciones = data;
            localStorage.setItem("traducciones-cache", JSON.stringify(data));

            let idiomaGuardado = localStorage.getItem("idioma-preferido") || "es";
            cambiarIdioma(idiomaGuardado);

            // Asegurar que la página se vea
            document.documentElement.classList.remove("i18n-loading");

            $(document).trigger("traduccionesCargadas");
        })
        .fail(function (error) {
            console.error("Error cargando traducciones:", error);
            document.documentElement.classList.remove("i18n-loading");
        });
}

// Funcion que cambia el idioma
function cambiarIdioma(idioma) {

    if (!traducciones[idioma]) return;

    idiomaActual = idioma;
    localStorage.setItem("idioma-preferido", idioma);

    aplicarTextos();
    aplicarAtributos();
    aplicarTooltips();
    actualizarIdiomaDropdown();
    
}

// Funicon que muestra los textos traducidos
function aplicarTextos() {
    $("[data-i18n]").each(function () {
        let clave = $(this).data("i18n");
        if (traducciones[idiomaActual][clave]) {
            $(this).text(traducciones[idiomaActual][clave]);
        }
    });
}

// Aplica atributos traducidos (placeholder, title, etc.)
function aplicarAtributos() {

    // Placeholder
    $("[data-i18n-placeholder]").each(function () {
        let clave = $(this).data("i18n-placeholder");
        if (traducciones[idiomaActual][clave]) {
            $(this).attr("placeholder", traducciones[idiomaActual][clave]);
        }
    });

    // Title
    $("[data-i18n-title]").each(function () {
        let clave = $(this).data("i18n-title");
        if (traducciones[idiomaActual][clave]) {
            $(this).attr("title", traducciones[idiomaActual][clave]);
        }
    });
}

// Aplica los textos de los tooltips
function aplicarTooltips() {
    $("[data-i18n-tooltip]").each(function () {
        let clave = $(this).data("i18n-tooltip");
        if (traducciones[idiomaActual][clave]) {
            $(this).attr("title", traducciones[idiomaActual][clave]);
        }
    });
}

// Funcion que actualiza el idioma visible en el dropdown
function actualizarIdiomaDropdown() {
    let currentLangSpan = $("#current-language");
    if (currentLangSpan.length && traducciones[idiomaActual]["idioma_seleccionado"]) {
        currentLangSpan.text(traducciones[idiomaActual]["idioma_seleccionado"]);
    }
}

// Funicon que inicializa el selector de idiomas
function inicializarSelectorIdioma() {
    $(".language-option").each(function () {
        $(this).on("click", function () {
            let idioma = $(this).data("lang");
            cambiarIdioma(idioma);
        });
    });
}
