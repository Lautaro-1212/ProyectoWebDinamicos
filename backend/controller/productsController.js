import express from 'express';
import { getProdutcs, getProductById, getProductByCode, saveProduct, updateProduct, deleteProduct } from '../service/productsService.js';

const router = express.Router();

router.get("/", (req,res) => {
    let data = getProdutcs();
    res.send({data});
});

router.get("/code/:code", (req, res) => {
    const data = getProductByCode(req.params.code);
    res.send({ data });
});

router.get("/:id", (req, res) =>{
    const data = getProductById(req.params.id);
    if (!data) return res.status(404).send({ error: "Producto no encontrado" });
    res.send({data});
});

function validProduct(product) {
    return product && Number.isInteger(Number(product.code)) && String(product.name || "").trim() !== "" &&
        Number.isFinite(Number(product.price)) && Number(product.price) >= 0 &&
        Number.isInteger(Number(product.stock)) && Number(product.stock) >= 0;
}

router.post("/", (req, res) => {
    const product = req.body;
    if (!validProduct(product)) return res.status(400).send({ error: "Datos de producto inválidos" });
    const data = saveProduct(product);

    res.status(201).send({ data });
})

router.put("/:id", (req, res) => {
    const id = req.params.id;
    const product = req.body;
    if (!validProduct(product)) return res.status(400).send({ error: "Datos de producto inválidos" });

    const data = updateProduct(id, product);
    if (data.changes === 0) return res.status(404).send({ error: "Producto no encontrado" });

    res.send({ data });
});

router.delete("/:id", (req, res) => {
    const id = req.params.id;
    const data = deleteProduct(id);
    if (data.changes === 0) return res.status(404).send({ error: "Producto no encontrado" });

    res.send({ data });
});

export default router;
