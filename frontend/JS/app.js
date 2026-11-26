import { redibujar } from "./view/Tabla.js"
import Producto from "./model/Producto.js";
import { Toast } from "./view/NotificacionesToast.js";

const API_URL = "http://localhost:3000/api/products";

async function cargarProductos() {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) throw new Error("No se pudieron cargar los productos");
    const { data } = await respuesta.json();
    Producto.listaProductos = data.map(producto => ({
        ...producto,
        codigo: producto.code,
        nombre: producto.name,
        precio: producto.price
    }));
    redibujar(Producto.listaProductos);
}

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("agregar").addEventListener("click", agregarProducto)

    cargarProductos().catch(() => Toast("No se pudo conectar con el servidor ❌", "red"));
});

function agregarProducto(){

    let codigo = document.getElementById('codigo').value;
    let nombreProdcuto = document.getElementById('nombreProdcuto').value.trim();
    let precio = document.getElementById('precio').value;
    let stock = document.getElementById('stock').value;

    if(codigo && nombreProdcuto && precio && stock){
        fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: Number(codigo), name: nombreProdcuto, price: Number(precio), stock: Number(stock) }) })
            .then(async respuesta => {
                if (!respuesta.ok) throw new Error();
                await cargarProductos();
                cerrarDialogoAlta();
                Toast("Se cargo el producto ✅", "green");
            })
            .catch(() => {
                cerrarDialogoAlta();
                Toast("No se pudo cargar el producto ❌", "red");
            });

        document.getElementById('codigo').value = "";
        document.getElementById('nombreProdcuto').value = "";
        document.getElementById('precio').value = "";
        document.getElementById('stock').value = "";

    } else {
        Toast("No se pudo cargar el producto, complete los campos ❌", "red")
    }
}

export async function modificar(producto){
    const actualizado = { code: Number(document.getElementById("codigoModificar").value), name: document.getElementById("nombreProdcutoModificar").value.trim(), price: Number(document.getElementById("precioModificar").value), stock: Number(document.getElementById("stockModificar").value) };
    try {
        const respuesta = await fetch(`${API_URL}/${producto.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(actualizado) });
        if (!respuesta.ok) throw new Error();
        await cargarProductos();
        cerrarPopupAccion();
        Toast("Se modificó el producto ✅", "green");
    } catch {
        cerrarPopupAccion();
        Toast("No se pudo modificar el producto ❌", "red");
    }
}

export async function eliminarXId(id){
    try {
        const respuesta = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!respuesta.ok) throw new Error();
        await cargarProductos();
        cerrarPopupAccion();
        Toast("Se elimino correctamente el producto ✅", "green");
    } catch {
        cerrarPopupAccion();
        Toast("No se pudo eliminar el producto ❌", "red");
    }
}

function cerrarPopupAccion() {
    const dialog = document.getElementById("popupAccion");
    if (dialog.open) dialog.close();
    dialog.innerHTML = "";
}

function cerrarDialogoAlta() {
    const dialog = document.getElementById("info");
    if (dialog.open) dialog.close();
}
