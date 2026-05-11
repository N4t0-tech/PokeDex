//REFERENCIAS AL DOM

const contenedor = document.getElementById("pokedex");
const agregarBtn = document.getElementById("agregarBtn");
const quitarBtn = document.getElementById("quitarBtn");

let contadorPokemon = 1;


//FUNCIONES
async function obtenerPokemon(id) {
    const respuesta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const datos = await respuesta.json();

    return {
        nombre: datos.name,
        imagen: datos.sprites.other["official-artwork"].front_default,
        tipo: datos.types.map(t => t.type.name).join(", "),
        experiencia: datos.base_experience
    };
}



// Funcion para crear cartas en bootstrap
function crearCarta(pokemon) {
    const carta = `
    <div class="card">
        <img src="${pokemon.imagen}" class="card-img-top" alt="${pokemon.nombre}">
        <div class="card-body">
            <h5 class="card-title">${pokemon.nombre}</h5>
            <p class="card-text">Tipo: ${pokemon.tipo}</p>
            <p class="card-text">Experiencia: ${pokemon.experiencia}</p>
        </div>
    </div>
    `;

    contenedor.innerHTML += carta;
}

agregarBtn.addEventListener("click", async () => {
    const pokemon = await obtenerPokemon(contadorPokemon);
    crearCarta(pokemon);
    contadorPokemon++;
});

quitarBtn.addEventListener("click", () => {
    const ultimaCarta = contenedor.lastElementChild;
    if (ultimaCarta) {
        contenedor.removeChild(ultimaCarta);
        contadorPokemon--;
    }
});