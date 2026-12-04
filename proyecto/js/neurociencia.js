
/* =====================================
   VISUALIZADOR INTERACTIVO EEG
===================================== */

const datosOndas = {

    delta: {
        nombre: "Ondas Delta",
        frecuencia: "0.5 – 4 Hz",
        color: "#36d9ff",
        velocidad: 0.8,
        amplitud: 48,
        ciclos: 2,
        estado: "Sueño profundo",
        actividad: "Muy lenta",
        relacion: "Fase N3",
        descripcion:
            "Son las ondas más lentas de esta clasificación. Se relacionan principalmente con el sueño profundo, especialmente durante la fase N3 del sueño no REM. Se asocian con procesos importantes de recuperación y descanso."
    },

    theta: {
        nombre: "Ondas Theta",
        frecuencia: "4 – 8 Hz",
        color: "#a78bfa",
        velocidad: 1.5,
        amplitud: 35,
        ciclos: 5,
        estado: "Somnolencia y relajación",
        actividad: "Lenta",
        relacion: "Memoria y sueño",
        descripcion:
            "Aparecen durante las primeras etapas del sueño y también pueden presentarse durante la somnolencia. Se relacionan con estados de relajación y determinadas actividades de memoria y creatividad."
    },

    alfa: {
        nombre: "Ondas Alfa",
        frecuencia: "8 – 13 Hz",
        color: "#35e6a1",
        velocidad: 2.5,
        amplitud: 27,
        ciclos: 8,
        estado: "Relajación",
        actividad: "Moderada",
        relacion: "Vigilia tranquila",
        descripcion:
            "Se observan principalmente cuando una persona está despierta, tranquila y con los ojos cerrados. Son características de estados de relajación."
    },

    beta: {
        nombre: "Ondas Beta",
        frecuencia: "13 – 30 Hz",
        color: "#ffbd59",
        velocidad: 3.5,
        amplitud: 20,
        ciclos: 14,
        estado: "Actividad mental",
        actividad: "Rápida",
        relacion: "Concentración",
        descripcion:
            "Se relacionan con la actividad mental durante la vigilia, como concentrarse, pensar, resolver problemas o prestar atención."
    },

    gamma: {
        nombre: "Ondas Gamma",
        frecuencia: "30 Hz en adelante",
        color: "#ff668f",
        velocidad: 5,
        amplitud: 14,
        ciclos: 23,
        estado: "Procesamiento cerebral",
        actividad: "Muy rápida",
        relacion: "Integración de información",
        descripcion:
            "Se relacionan con diferentes procesos de actividad cerebral, como la integración de información y ciertas funciones cognitivas."
    }

};


/* =====================================
   ELEMENTOS HTML
===================================== */

const canvas = document.getElementById("graficaOndas");
const ctx = canvas.getContext("2d");

const botones = document.querySelectorAll(".onda-btn");

const nombre = document.getElementById("nombreOnda");
const frecuencia = document.getElementById("frecuenciaOnda");
const estado = document.getElementById("estadoOnda");
const descripcion = document.getElementById("descripcionOnda");

const datoFrecuencia = document.getElementById("datoFrecuencia");
const datoActividad = document.getElementById("datoActividad");
const datoRelacion = document.getElementById("datoRelacion");

const panel = document.querySelector(".ondas-interactivas");


/* =====================================
   CONFIGURACIÓN DE LA GRÁFICA
===================================== */

let ondaActual = datosOndas.delta;
let tiempo = 0;

function ajustarCanvas() {

    const escala = window.devicePixelRatio || 1;

    const ancho = canvas.clientWidth;
    const alto = canvas.clientHeight;

    canvas.width = ancho * escala;
    canvas.height = alto * escala;

    ctx.setTransform(escala, 0, 0, escala, 0, 0);
}

ajustarCanvas();

window.addEventListener("resize", ajustarCanvas);


/* =====================================
   SELECCIÓN DE ONDAS
===================================== */

botones.forEach(boton => {

    boton.addEventListener("click", () => {

        const tipo = boton.dataset.onda;

        ondaActual = datosOndas[tipo];

        // Cambiar botón activo

        botones.forEach(b => {
            b.classList.remove("activa");
        });

        boton.classList.add("activa");

        // Cambiar color principal

        panel.style.setProperty(
            "--onda-color",
            ondaActual.color
        );

        // Actualizar información

        nombre.textContent = ondaActual.nombre;
        frecuencia.textContent = ondaActual.frecuencia;
        estado.textContent = ondaActual.estado;
        descripcion.textContent = ondaActual.descripcion;

        datoFrecuencia.textContent = ondaActual.frecuencia;
        datoActividad.textContent = ondaActual.actividad;
        datoRelacion.textContent = ondaActual.relacion;

    });

});


/* =====================================
   DIBUJAR LA GRÁFICA
===================================== */

function dibujarGrafica() {

    const ancho = canvas.clientWidth;
    const alto = canvas.clientHeight;

    ctx.clearRect(0, 0, ancho, alto);

    const centro = alto / 2;

    // Cuadrícula horizontal y vertical

    ctx.strokeStyle = "rgba(120,160,200,0.13)";
    ctx.lineWidth = 1;

    for (let x = 0; x < ancho; x += ancho / 8) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, alto);
        ctx.stroke();

    }

    for (let y = 0; y < alto; y += alto / 4) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(ancho, y);
        ctx.stroke();

    }

    // Línea central

    ctx.strokeStyle = "rgba(180,200,220,0.3)";

    ctx.beginPath();
    ctx.moveTo(0, centro);
    ctx.lineTo(ancho, centro);
    ctx.stroke();

    // Dibujar onda

    ctx.beginPath();

    ctx.lineWidth = 3;
    ctx.strokeStyle = ondaActual.color;

    ctx.shadowBlur = 15;
    ctx.shadowColor = ondaActual.color;

    for (let x = 0; x < ancho; x++) {

        const posicion = x / ancho;

        const fase =
            posicion * Math.PI * 2 * ondaActual.ciclos
            - tiempo;

        const y =
            centro +
            Math.sin(fase) * ondaActual.amplitud +
            Math.sin(fase * 2) * (ondaActual.amplitud * 0.08);

        if (x === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

    }

    ctx.stroke();

    ctx.shadowBlur = 0;

    // Efecto de luz inferior

    const degradado = ctx.createLinearGradient(
        0, centro - 70,
        0, centro + 70
    );

    degradado.addColorStop(0, "transparent");
    degradado.addColorStop(0.5, ondaActual.color + "18");
    degradado.addColorStop(1, "transparent");

    ctx.fillStyle = degradado;

    ctx.fillRect(0, centro - 70, ancho, 140);

    tiempo += 0.035 * ondaActual.velocidad;

    requestAnimationFrame(dibujarGrafica);

}


/* =====================================
   INICIAR ANIMACIÓN
===================================== */

dibujarGrafica();


/* =====================================
   GENERADOR DE AUDIO DE ONDAS CEREBRALES
===================================== */

// Frecuencias representativas para la demostración.

const frecuenciasAudio = {

    delta: {
        frecuencia: 2,
        nombre: "Delta",
        color: "#36d9ff"
    },

    theta: {
        frecuencia: 6,
        nombre: "Theta",
        color: "#a78bfa"
    },

    alfa: {
        frecuencia: 10,
        nombre: "Alfa",
        color: "#35e6a1"
    },

    beta: {
        frecuencia: 20,
        nombre: "Beta",
        color: "#ffbd59"
    },

    gamma: {
        frecuencia: 35,
        nombre: "Gamma",
        color: "#ff668f"
    }

};

// Elementos HTML

const botonesAudio = document.querySelectorAll(".audio-btn");
const botonDetener = document.getElementById("detenerAudio");

const estadoAudio = document.getElementById("estadoAudio");
const puntoAudio = document.querySelector(".audio-punto");

// Componentes de sonido

let contextoAudio = null;
let osciladorAudio = null;
let osciladorModulador = null;
let gananciaAudio = null;
let gananciaModulacion = null;

let audioActivo = false;


/* =====================================
   INICIAR SONIDO
===================================== */

async function reproducirOnda(tipo) {

    // Detener sonido anterior

    detenerOnda();

    const datos = frecuenciasAudio[tipo];

    if (!datos) return;

    // Crear contexto de audio

    const AudioContext =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
        estadoAudio.textContent = "Audio no compatible";
        return;
    }

    if (!contextoAudio || contextoAudio.state === "closed") {
        contextoAudio = new AudioContext();
    }

    await contextoAudio.resume();

    const ahora = contextoAudio.currentTime;

    // Oscilador principal: tono audible de referencia

    osciladorAudio = contextoAudio.createOscillator();

    osciladorAudio.type = "sine";

    osciladorAudio.frequency.setValueAtTime(
        220,
        ahora
    );

    // Ganancia principal

    gananciaAudio = contextoAudio.createGain();

    gananciaAudio.gain.setValueAtTime(
        0,
        ahora
    );

    gananciaAudio.gain.linearRampToValueAtTime(
        0.08,
        ahora + 0.5
    );

    // Modulador de frecuencia lenta

    osciladorModulador = contextoAudio.createOscillator();

    osciladorModulador.type = "sine";

    osciladorModulador.frequency.setValueAtTime(
        datos.frecuencia,
        ahora
    );

    // Control de profundidad de modulación

    gananciaModulacion = contextoAudio.createGain();

    gananciaModulacion.gain.setValueAtTime(
        0.35,
        ahora
    );

    // Conexiones

    osciladorModulador.connect(gananciaModulacion);

    gananciaModulacion.connect(gananciaAudio.gain);

    osciladorAudio.connect(gananciaAudio);

    gananciaAudio.connect(contextoAudio.destination);

    // Reproducir

    osciladorAudio.start();
    osciladorModulador.start();

    audioActivo = true;

    // Actualizar interfaz

    botonesAudio.forEach(boton => {
        boton.classList.remove("reproduciendo");
    });

    const botonSeleccionado = document.querySelector(
        `[data-audio="${tipo}"]`
    );

    if (botonSeleccionado) {
        botonSeleccionado.classList.add("reproduciendo");
    }

    estadoAudio.textContent =
        `Reproduciendo ${datos.nombre}: ${datos.frecuencia} Hz`;

    puntoAudio.classList.add("activo");

}


/* =====================================
   DETENER SONIDO
===================================== */

function detenerOnda() {

    if (gananciaAudio && contextoAudio &&
        contextoAudio.state !== "closed") {

        const ahora = contextoAudio.currentTime;

        gananciaAudio.gain.cancelScheduledValues(ahora);

        gananciaAudio.gain.setTargetAtTime(
            0,
            ahora,
            0.04
        );

        const oscilador = osciladorAudio;
        const modulador = osciladorModulador;

        setTimeout(() => {

            try {
                if (oscilador) oscilador.stop();
                if (modulador) modulador.stop();
            } catch (error) {
                // Los osciladores ya pueden estar detenidos.
            }

        }, 250);

    }

    osciladorAudio = null;
    osciladorModulador = null;
    gananciaAudio = null;
    gananciaModulacion = null;

    audioActivo = false;

    botonesAudio.forEach(boton => {
        boton.classList.remove("reproduciendo");
    });

    puntoAudio.classList.remove("activo");

    estadoAudio.textContent = "Reproductor detenido";

}


/* =====================================
   EVENTOS DE LOS BOTONES
===================================== */

botonesAudio.forEach(boton => {

    boton.addEventListener("click", () => {

        const tipo = boton.dataset.audio;

        reproducirOnda(tipo);

    });

});

botonDetener.addEventListener("click", detenerOnda);
