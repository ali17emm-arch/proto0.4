
const A = 2;              // Amplitud
const f = 1;              // Frecuencia en Hz
const omega = 2 * Math.PI * f;
const T = 1 / f;          // Periodo

const velocidadAnimacion = 0.5; // Velocidad al 50%

const canvas = document.getElementById("graficaOnda");

// Elementos HTML
const tiempoActual = document.getElementById("tiempoActual");
const formulaSustitucion = document.getElementById("formulaSustitucion");
const resultadoActual = document.getElementById("resultadoActual");

// Generar puntos de la onda
const puntos = [];

for (let t = 0; t <= 3 * T; t += T / 150) {
    puntos.push({
        x: t,
        y: A * Math.sin(omega * t)
    });
}

// Crear gráfica
const grafica = new Chart(canvas, {
    type: "line",

    data: {
        datasets: [
            {
                label: "Onda senoidal",
                data: puntos,
                borderColor: "#174a8b",
                borderWidth: 3,
                pointRadius: 0,
                tension: 0,
                fill: false
            },
            {
                label: "Posición instantánea",
                data: [],
                borderColor: "#e5a900",
                backgroundColor: "#e5a900",
                pointRadius: 6,
                pointHoverRadius: 8,
                showLine: false
            }
        ]
    },

    options: {
        responsive: true,
        animation: false,

        plugins: {
            legend: {
                display: true
            }
        },

        scales: {
            x: {
                type: "linear",
                min: 0,
                max: 3 * T,
                title: {
                    display: true,
                    text: "Tiempo (segundos)"
                }
            },

            y: {
                min: -A - 0.5,
                max: A + 0.5,
                title: {
                    display: true,
                    text: "Desplazamiento"
                }
            }
        }
    }
});

// Animación automática
const inicio = performance.now();

function animar() {

    // Tiempo transcurrido con velocidad reducida
    const tiempo = ((performance.now() - inicio) / 1000)
        * velocidadAnimacion;

    // Tiempo dentro de los tres ciclos
    const t = tiempo % (3 * T);

    // Calcular posición de la onda
    const y = A * Math.sin(omega * t);

    // Actualizar punto amarillo
    grafica.data.datasets[1].data = [{
        x: t,
        y: y
    }];

    // Actualizar tiempo
    if (tiempoActual) {
        tiempoActual.textContent = t.toFixed(2) + " s";
    }

    // Actualizar sustitución matemática
    if (formulaSustitucion) {
        formulaSustitucion.textContent =
            `y = ${A} · sen(2π · ${f} · ${t.toFixed(2)})`;
    }

    // Actualizar resultado
    if (resultadoActual) {
        resultadoActual.textContent = y.toFixed(3);
    }

    // Actualizar gráfica
    grafica.update("none");

    // Repetir animación
    requestAnimationFrame(animar);
}

// Iniciar animación
animar();
