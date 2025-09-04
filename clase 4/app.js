const inputLimite = document.getElementById("limite");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");
const palabra = document.getElementById("palabra").textContent.trim();
const texto1 = document.getElementById("texto1").textContent;
const resultadoPalabra = document.getElementById("resultado-palabra");

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

function workerPares(e) {
  const limite = e.data;
  let pares = [];
  for (let i = 2; pares.length < limite; i += 2) {
    pares.push(i);
  }
  postMessage(pares.join(", "));
}

function workerImpares(e) {
  const limite = e.data;
  let impares = [];
  for (let i = 1; impares.length < limite; i += 2) {
    impares.push(i);
  }
  postMessage(impares.join(", "));
}

function workerBuscar(e) {
  const { texto, palabra } = e.data;
  let palabras = texto.replace(/[.,;:¡!¿?"']/g, "").split(/\s+/);
  let encontrado = palabras.includes(palabra);
  postMessage(encontrado);
}

botonGenerar.addEventListener("click", () => {
  salida.textContent = "Calculando...\n";
  resultadoPalabra.textContent = "Buscando palabra...";

  const limite = parseInt(inputLimite.value);
  const wPares = crearWorker(workerPares);
  const wImpares = crearWorker(workerImpares);
  const wBuscar = crearWorker(workerBuscar);

  wPares.onmessage = (e) => salida.textContent += `Pares: ${e.data}\n`;
  wImpares.onmessage = (e) => salida.textContent += `Impares: ${e.data}\n`;

  wBuscar.onmessage = (e) => {
    resultadoPalabra.textContent = e.data
      ? `La palabra '${palabra}' SÍ aparece en el texto.`
      : `La palabra '${palabra}' NO aparece en el texto.`;
  };

  wPares.postMessage(limite);
  wImpares.postMessage(limite);

  wBuscar.postMessage({ texto: texto1, palabra });
});