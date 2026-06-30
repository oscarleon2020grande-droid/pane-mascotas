import {
    db,
    storage,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    getDoc,
    ref,
    uploadBytes,
    getDownloadURL
} from "../firebase.js";


// ===========================
// VARIABLES
// ===========================
const buscar = document.getElementById("buscar");
const tabla = document.getElementById("tablaProductos");
const modal = document.getElementById("modal");
const btnNuevo = document.getElementById("btnNuevo");
const cerrar = document.getElementById("cerrar");
const form = document.getElementById("formProducto");

let editando = false;
let idEditar = null;

let productosGlobal = [];


// ===========================
// ABRIR MODAL
// ===========================
btnNuevo.onclick = () => {
    editando = false;
    idEditar = null;
    form.reset();
    modal.classList.add("active");
};


// ===========================
// CERRAR MODAL
// ===========================
cerrar.onclick = () => {
    modal.classList.remove("active");
};

modal.onclick = (e) => {
    if (e.target === modal) {
        modal.classList.remove("active");
    }
};


// ===========================
// RENDER TABLA
// ===========================
function renderTabla(lista) {
    tabla.innerHTML = "";

    lista.forEach((p) => {
        tabla.innerHTML += `
        <tr>
            <td><img src="${p.imagen}" width="70"></td>
            <td>${p.nombre}</td>
            <td>${p.categoria}</td>
            <td>$${p.precio}</td>
            <td>${p.stock}</td>
            <td>
                <button class="btnEditar" onclick="editarProducto('${p.id}')">Editar</button>
                <button class="btnEliminar" onclick="eliminarProducto('${p.id}')">Eliminar</button>
            </td>
        </tr>`;
    });
}


// ===========================
// FIREBASE REALTIME
// ===========================
onSnapshot(collection(db, "productos"), (snapshot) => {

    productosGlobal = [];

    let ofertas = 0;

    snapshot.forEach((docu) => {
        const p = docu.data();
        p.id = docu.id;

        productosGlobal.push(p);

        if (p.oferta) ofertas++;
    });

    document.getElementById("totalProductos").innerText = snapshot.size;
    document.getElementById("totalOfertas").innerText = ofertas;

    renderTabla(productosGlobal);
});


// ===========================
// BUSCADOR
// ===========================
buscar.addEventListener("keyup", () => {

    const texto = buscar.value.toLowerCase();

    const filtrados = productosGlobal.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.categoria.toLowerCase().includes(texto)
    );

    renderTabla(filtrados);
});


// ===========================
// ELIMINAR
// ===========================
window.eliminarProducto = async (id) => {

    const confirmar = confirm("¿Eliminar producto?");
    if (!confirmar) return;

    await deleteDoc(doc(db, "productos", id));
};


// ===========================
// EDITAR
// ===========================
window.editarProducto = async (id) => {

    editando = true;
    idEditar = id;

    const documento = await getDoc(doc(db, "productos", id));
    const p = documento.data();

    document.getElementById("nombre").value = p.nombre;
    document.getElementById("descripcion").value = p.descripcion;
    document.getElementById("precio").value = p.precio;
    document.getElementById("precioAnterior").value = p.precioAnterior;
    document.getElementById("stock").value = p.stock;
    document.getElementById("categoria").value = p.categoria;
    document.getElementById("oferta").checked = p.oferta;

    document.getElementById("tituloModal").innerText = "Editar Producto";

    modal.classList.add("active");
};


// ===========================
// GUARDAR PRODUCTO
// ===========================
form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;
    const precio = Number(document.getElementById("precio").value);
    const precioAnterior = Number(document.getElementById("precioAnterior").value);
    const stock = Number(document.getElementById("stock").value);
    const categoria = document.getElementById("categoria").value;
    const oferta = document.getElementById("oferta").checked;

    const archivo = document.getElementById("imagen").files[0];

    

    // =========================
    // SUBIR IMAGEN
    // =========================
    let urlImagen = "";

if (archivo) {
    urlImagen = prompt("Pega la URL de la imagen (imgur, postimages, etc)");
}


    // =========================
    // NUEVO PRODUCTO
    // =========================
    if (!editando) {

        await addDoc(collection(db, "productos"), {
            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta,
            imagen: urlImagen
        });

    } else {

        const datos = {
            nombre,
            descripcion,
            precio,
            precioAnterior,
            stock,
            categoria,
            oferta
        };

        if (urlImagen !== "") {
            datos.imagen = urlImagen;
        }

        await updateDoc(doc(db, "productos", idEditar), datos);
    }

    modal.classList.remove("active");
    form.reset();
});


// ===========================
// PREVIEW IMAGEN
// ===========================
const preview = document.getElementById("preview");

document.getElementById("imagen").addEventListener("change", (e) => {

    const archivo = e.target.files[0];
    if (!archivo) return;

    preview.src = URL.createObjectURL(archivo);
    preview.style.display = "block";
});