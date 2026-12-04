// Seleccionamos todas las secciones y todos los enlaces del nav
const boton =
document.querySelector('#resaltar');
const pista =
document.querySelector('#pista');
boton.addEventListener('click', function () {
const activo =
pista.classList.toggle('resaltada');
boton.setAttribute('aria-pressed', activo);
});