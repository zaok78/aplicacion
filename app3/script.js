let dataAutores = [];

// Cargar JSON
async function cargarJSON(){
  try{
    const res = await fetch("autores.json");
    const json = await res.json();
    dataAutores = json.autores || json;
    poblarFiltros();
    mostrarCitaInicial();
  } catch(e){
    console.error("No se pudo cargar autores.json:", e);
  }
}

// Poner opciones en filtroCorriente (buscar.html)
function poblarFiltros(){
  const filtroCorriente = document.getElementById("filtroCorriente");
  const filtroEtapa = document.getElementById("filtroEtapa");
  if(!filtroCorriente) return;

  // limpiar si hay algo
  const corrientes = Array.from(new Set(dataAutores.map(a=>a.corriente))).sort();
  corrientes.forEach(c=>{
    const op = document.createElement("option");
    op.value = c;
    op.textContent = c;
    filtroCorriente.appendChild(op);
  });

  // etapas ya vienen en HTML (opciones estáticas), pero podemos poblar si quisieras.
}

// Mostrar cita inicial en search
function mostrarCitaInicial(){
  const cont = document.getElementById("resultados");
  if(!cont) return;
  cont.innerHTML = `<div class="cita">"La literatura peruana es un mapa infinito de voces que siguen hablando a través del tiempo."</div>`;
}

// Manejar búsqueda y filtros
function buscarYMostrar(){
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const etapa = document.getElementById("filtroEtapa").value;
  const corriente = document.getElementById("filtroCorriente").value;

  const cont = document.getElementById("resultados");
  cont.innerHTML = "";

  let resultados = dataAutores.filter(a => {
    const matchNombre = a.nombre.toLowerCase().includes(q);
    return matchNombre;
  });

  if(corriente && corriente !== "todas"){
    resultados = resultados.filter(a => a.corriente === corriente);
  }
  if(etapa && etapa !== "todas"){
    resultados = resultados.filter(a => a.etapa === etapa);
  }

  if(q === "" && (corriente === "todas" || !corriente) && (etapa === "todas" || !etapa)){
    mostrarCitaInicial();
    return;
  }

  if(resultados.length === 0){
    cont.innerHTML = `<p class="cita">No se encontraron autores.</p>`;
    return;
  }

  resultados.forEach(a=>{
    const div = document.createElement("div");
    div.className = "autor-card";
    div.innerHTML = `
      <img src="${a.imagenAutor}" alt="${a.nombre}">
      <h3>${a.nombre}</h3>
      <p>${a.corriente} — ${a.etapa}</p>
      <a class="ver-btn" href="autor.html?id=${a.id}">Ver más</a>
    `;
    cont.appendChild(div);
  });
}

// Cargar detalle en autor.html
function cargarDetalleAutor(){
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get("id"));
  if(!id) return;

  const autor = dataAutores.find(x => x.id === id);
  if(!autor) return;

  document.getElementById("autorNombre").textContent = autor.nombre;
  document.getElementById("autorCorriente").textContent = autor.corriente;
  document.getElementById("autorEtapa").textContent = autor.etapa;
  document.getElementById("autorBiografia").textContent = autor.biografia;
  document.getElementById("autorImagen").src = autor.imagenAutor;
  document.getElementById("autorObra").textContent = autor.obra_principal;
  document.getElementById("autorObraImg").src = autor.imagenObra || autor.imagenObra;
  // premios
  const ul = document.getElementById("autorPremios");
  ul.innerHTML = "";
  (autor.premios||[]).forEach(p=>{
    const li = document.createElement("li");
    li.textContent = p;
    ul.appendChild(li);
  });
}

// Eventos: búsqueda dinámica
document.addEventListener("DOMContentLoaded", ()=>{
  cargarJSON();

  const input = document.getElementById("searchInput");
  if(input){
    input.addEventListener("input", ()=>buscarYMostrar());
  }
  const filtroC = document.getElementById("filtroCorriente");
  if(filtroC) filtroC.addEventListener("change", ()=>buscarYMostrar());
  const filtroE = document.getElementById("filtroEtapa");
  if(filtroE) filtroE.addEventListener("change", ()=>buscarYMostrar());

  // Si estamos en autor.html, cargar detalle
  if(window.location.pathname.endsWith("autor.html")){
    // espera JSON cargado y luego cargar detalle
    // si autores ya cargados, llamar; si no, esperar 300ms hasta que cargue (simple)
    const intento = setInterval(()=>{
      if(dataAutores.length>0){
        clearInterval(intento);
        cargarDetalleAutor();
      }
    },100);
  }
});
