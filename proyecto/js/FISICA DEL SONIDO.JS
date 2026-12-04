
// ======================================
// 1. ELEMENTOS HTML
// ======================================

const control = document.getElementById("controlFrecuencia");

const valorFrecuencia = document.getElementById("valorFrecuencia");
const datoFrecuencia = document.getElementById("datoFrecuencia");
const datoPeriodo = document.getElementById("datoPeriodo");
const datoTipo = document.getElementById("datoTipo");
const datoAngular = document.getElementById("datoAngular");

const botonIniciar = document.getElementById("iniciarSonido");
const botonDetener = document.getElementById("detenerSonido");
const botonReiniciar = document.getElementById("reiniciarSonido");

const textoEstado = document.getElementById("textoEstado");
const estadoAudio = document.getElementById("estadoAudio");


// ======================================
// 2. VARIABLES GENERALES
// ======================================

let frecuenciaActual = 50;

let animacionActiva = true;
let sonidoActivado = false;

let contextoAudio = null;
let oscilador = null;
let ganancia = null;

let tiempoInicio = performance.now();
let ultimoDibujo = 0;
let ultimoCambioAudio = 0;


// Frecuencias que recorrerá automáticamente
const frecuencias = [50, 200, 800, 200, 50];

const duracionEtapa = 2500;


// ======================================
// 3. GENERADOR DE ONDAS
// ======================================

function generarOnda(frecuencia, duracion = 0.05, tiempo = 0) {

    const puntos = [];

    for (let i = 0; i <= 400; i++) {

        const t = (i / 400) * duracion;

        const amplitud = Math.sin(
            2 * Math.PI * frecuencia * (t + tiempo)
        );

        puntos.push({
            x: t * 1000,
            y: amplitud
        });

    }

    return puntos;
}


// ======================================
// 4. CLASIFICACIÓN DEL SONIDO
// ======================================

function clasificarSonido(frecuencia) {

    if (frecuencia < 100) return "Grave";

    if (frecuencia < 500) return "Medio";

    return "Agudo";
}


// ======================================
// 5. GRÁFICA PRINCIPAL
// ======================================

const graficaPrincipal = new Chart(
    document.getElementById("graficaFrecuencias"),
    {
        type: "line",

        data: {
            datasets: [{
                label: "Onda sonora",
                data: generarOnda(50),

                borderColor: "#2583e8",
                borderWidth: 3,

                pointRadius: 0,
                tension: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            animation: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {

                x: {
                    type: "linear",

                    title: {
                        display: true,
                        text: "Tiempo (ms)"
                    }
                },

                y: {
                    min: -1.2,
                    max: 1.2,

                    title: {
                        display: true,
                        text: "Amplitud relativa"
                    }
                }

            }
        }
    }
);


// ======================================
// 6. GRÁFICA COMPARATIVA
// ======================================

const graficaComparacion = new Chart(
    document.getElementById("graficaComparacion"),
    {
        type: "line",

        data: {
            datasets: [

                {
                    label: "Grave (50 Hz)",
                    data: generarOnda(50),

                    borderColor: "#16a085",
                    borderWidth: 2,
                    pointRadius: 0
                },

                {
                    label: "Medio (200 Hz)",
                    data: generarOnda(200),

                    borderColor: "#2583e8",
                    borderWidth: 2,
                    pointRadius: 0
                },

                {
                    label: "Agudo (800 Hz)",
                    data: generarOnda(800),

                    borderColor: "#d69e24",
                    borderWidth: 2,
                    pointRadius: 0
                }

            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            animation: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            },

            scales: {

                x: {
                    type: "linear",

                    title: {
                        display: true,
                        text: "Tiempo (ms)"
                    }
                },

                y: {
                    min: -1.2,
                    max: 1.2,

                    title: {
                        display: true,
                        text: "Amplitud relativa"
                    }
                }

            }
        }
    }
);


// ======================================
// 7. ACTUALIZAR INFORMACIÓN
// ======================================

function actualizarInformacion(frecuencia) {

    frecuenciaActual = frecuencia;

    const periodo = 1 / frecuencia;

    const angular = 2 * Math.PI * frecuencia;

    valorFrecuencia.textContent =
        frecuencia.toFixed(0) + " Hz";

    datoFrecuencia.textContent =
        frecuencia.toFixed(0) + " Hz";

    datoPeriodo.textContent =
        (periodo * 1000).toFixed(3) + " ms";

    datoTipo.textContent =
        clasificarSonido(frecuencia);

    datoAngular.textContent =
        angular.toFixed(2) + " rad/s";

    control.value = frecuencia;

    // Cambiar el tono si el audio está activo
    if (sonidoActivado && oscilador) {

        cambiarTono(frecuencia);

    }

}


// ======================================
// 8. CREAR SONIDO
// ======================================

async function iniciarAudio() {

    if (!contextoAudio) {

        contextoAudio = new AudioContext();

    }

    if (contextoAudio.state === "suspended") {

        await contextoAudio.resume();

    }

    if (sonidoActivado) return;

    oscilador = contextoAudio.createOscillator();

    ganancia = contextoAudio.createGain();

    // Onda sinusoidal
    oscilador.type = "sine";

    oscilador.frequency.setValueAtTime(
        frecuenciaActual,
        contextoAudio.currentTime
    );

    // Volumen moderado
    ganancia.gain.setValueAtTime(
        0.0001,
        contextoAudio.currentTime
    );

    oscilador.connect(ganancia);

    ganancia.connect(contextoAudio.destination);

    oscilador.start();

    ganancia.gain.setTargetAtTime(
        0.04,
        contextoAudio.currentTime,
        0.08
    );

    sonidoActivado = true;

    actualizarEstado();

}


// ======================================
// 9. CAMBIAR TONO DEL SONIDO
// ======================================

function cambiarTono(frecuencia) {

    if (!oscilador || !contextoAudio) return;

    oscilador.frequency.setTargetAtTime(
        frecuencia,
        contextoAudio.currentTime,
        0.08
    );

}


// ======================================
// 10. DETENER SONIDO
// ======================================

function detenerAudio() {

    if (!sonidoActivado) return;

    const audioAnterior = oscilador;

    sonidoActivado = false;

    ganancia.gain.cancelScheduledValues(
        contextoAudio.currentTime
    );

    ganancia.gain.setTargetAtTime(
        0.0001,
        contextoAudio.currentTime,
        0.04
    );

    oscilador = null;

    setTimeout(() => {

        try {

            audioAnterior.stop();

            audioAnterior.disconnect();

        } catch (error) {}

    }, 200);

    actualizarEstado();

}


// ======================================
// 11. ANIMACIÓN AUTOMÁTICA
// ======================================

function obtenerFrecuenciaAutomatica(tiempo) {

    const etapa = tiempo / duracionEtapa;

    const indice = Math.floor(etapa) % (frecuencias.length - 1);

    const progreso = etapa % 1;

    const inicio = frecuencias[indice];

    const final = frecuencias[indice + 1];

    // Interpolación logarítmica para una transición
    // más natural entre frecuencias.
    return Math.exp(
        Math.log(inicio) * (1 - progreso) +
        Math.log(final) * progreso
    );

}


// ======================================
// 12. BUCLE DE ANIMACIÓN
// ======================================

function animar(tiempoActual) {

    if (!animacionActiva) return;

    requestAnimationFrame(animar);

    // Limitar actualizaciones gráficas
    if (tiempoActual - ultimoDibujo < 33) return;

    ultimoDibujo = tiempoActual;

    const tiempoTranscurrido = tiempoActual - tiempoInicio;

    const frecuencia = obtenerFrecuenciaAutomatica(
        tiempoTranscurrido
    );

    actualizarInformacion(frecuencia);

    // Movimiento de la onda
    graficaPrincipal.data.datasets[0].data =
        generarOnda(frecuencia, 0.05, tiempoTranscurrido / 1000);

    graficaPrincipal.update("none");

}


// ======================================
// 13. ESTADO VISUAL
// ======================================

function actualizarEstado() {

    if (sonidoActivado && animacionActiva) {

        textoEstado.textContent =
            "Animación y sonido activos";

        estadoAudio.classList.add("activo");

    } else if (animacionActiva) {

        textoEstado.textContent =
            "Animación automática sin sonido";

        estadoAudio.classList.remove("activo");

    } else {

        textoEstado.textContent =
            "Demostración pausada";

        estadoAudio.classList.remove("activo");

    }

}


// ======================================
// 14. CONTROLES
// ======================================

// Activar sonido
botonIniciar.addEventListener("click", async () => {

    try {

        await iniciarAudio();

        // Si estaba pausada, también reanuda la animación
        if (!animacionActiva) {

            iniciarAnimacion();

        }

    } catch (error) {

        textoEstado.textContent =
            "No se pudo activar el audio";

    }

});


// Pausar animación y sonido
botonDetener.addEventListener("click", () => {

    animacionActiva = false;

    detenerAudio();

    actualizarEstado();

});


// Reiniciar demostración
botonReiniciar.addEventListener("click", () => {

    tiempoInicio = performance.now();

    animacionActiva = true;

    actualizarInformacion(frecuencias[0]);

    requestAnimationFrame(animar);

    actualizarEstado();

});


// Control manual
control.addEventListener("input", () => {

    animacionActiva = false;

    actualizarInformacion(Number(control.value));

    actualizarEstado();

});


// Botones Grave, Medio y Agudo
document.querySelectorAll("[data-frecuencia]").forEach(boton => {

    boton.addEventListener("click", () => {

        animacionActiva = false;

        const frecuencia = Number(
            boton.dataset.frecuencia
        );

        actualizarInformacion(frecuencia);

        actualizarEstado();

    });

});


// ======================================
// 15. REANUDAR ANIMACIÓN
// ======================================

function iniciarAnimacion() {

    if (animacionActiva) return;

    tiempoInicio = performance.now();

    animacionActiva = true;

    requestAnimationFrame(animar);

}


// ======================================
// 16. INICIAR AUTOMÁTICAMENTE
// ======================================

actualizarInformacion(50);

requestAnimationFrame(animar);

actualizarEstado();
