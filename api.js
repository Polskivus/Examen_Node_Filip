const pc = require('picocolors');
const express = require('express');
const fs = require('fs');

const port = 4567;

const verde = pc.green;
const rojo = pc.red;

const app = express();

app.use(express.json());

const juegos = require("./BBDD/juegos.json");
const compras = require("./BBDD/compras.json");

app.use((req, res, next) => {
    res.on("finish", () => {
        const status = res.statusCode < 400 ? verde : rojo;
        const metodo = req.method;
        const url = req.url;

        console.log(status(`[Metodo: ${metodo}] Codigo devuelto: ${res.statusCode} Url: ${url}`));
    });
    next();
});

app.get("/Api/juegos", (req, res) => {
    res.json(juegos);
});

app.get("/Api/juegos/:id", (req, res) => {
    const id_juego = Number(req.params.id);
    const juego = juegos.find(c => c.id === id_juego);

    if(!juego){
        return res.status(404).json({error: 'No existe un juego con ese id.'})
    };

    res.json(juego);
});

app.post("/Api/juegos", (req, res) => {
    
    const juego_nuevo = {
        id: juegos[length] + 1,
        titulo: req.body.titulo,
        desarollador: req.body.desarollador,
        anio: req.body.anio,
        genero: req.body.genero,
        precio: req.body.precio,
        retirado: false,
        copiasVendidas: 0
    };

    juegos.push(juego_nuevo);

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));

    res.status(201).json(juego_nuevo);
});

app.put("/Api/juegos/:id", (req, res) => {
    const id_juego = Number(req.params.id);
    const juego_index = juegos.findIndex(c => c.id === id_juego);

    if(juego_index === -1){
        return res.status(404).json({error: 'No existe el id del juego que buscas.'});
    }

    juegos[juego_index] = {
        titulo: req.body.titulo || juegos[juego_index].titulo,
        desarrollador: req.body.desarollador || juegos[juego_index].desarrollador,
        anio: req.body.anio || juegos[juego_index].anio,
        genero: req.body.genero || juegos[juego_index].genero,
        precio: req.body.precio || juegos[juego_index].precio
    };

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));

    res.json(juegos[juego_index]);
});

app.delete("/Api/juegos/:id", (req, res) => {
    const id_juego = Number(req.params.id);
    const juego_index = juegos.findIndex(c => c.id === id_juego);
    const compra_activa = compras.findIndex(c => c.juegoId === id_juego);

    if(compra_activa){
        return res.status(409).json({error: 'No se puede borrar un juego con compra activa.'});
    }

    if(juego_index === -1){
        return res.status(404).json({error: 'No existe el juego con ese id.'});
    };

    juegos.splice(juego_index, 1);

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));
});

app.delete("/Api/juegos/titulo/:titulo", (req, res) => {
    const titulo_juego = String(req.params.titulo);
    const juego_activo = juegos.find(c => c.titulo === titulo_juego);
    const juego_index = juegos.findIndex(c => c.titulo === titulo_juego);
    const compra_activa = compras.findIndex(c => c.juegoId === juego_activo.id);

    if(compra_activa){
        return res.status(409).json({error: 'No se puede borrar un juego con compra activa.'})
    };

    if(juego_index === -1){
        return res.status(404).json({error: 'No existe el juego con ese titulo.'});
    };

    juegos.splice(juego_index, 1);

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));
});

app.get("/Api/compras", (req, res) => {
    res.status(200).json(compras);
});

app.get("/Api/compras/:titulo", (req, res) => {
    const titulo_juego = (req.params.titulo);
    const juego = juegos.find(c => c.titulo === titulo_juego);
    const compra = compras.find(c => c.juegoId === juego.id);
    
    if(!juego){
        return res.status(404).json({error: 'No existe un juego con ese titulo.'});
    };

    if(!compra){
        return res.status(200).json({error: 'Existe el juego pero no tiene compra.'})
    };

    res.json(compra);
});

app.post("/Api/compras", (req, res) => {
    const id_juego = Number(req.body.juegoId)
    const juego = juegos.find(c => c.id === id_juego);
    const compra = compras.findIndex(c => c.juegoId === id_juego);

    if(!juego){
        return res.status(404).json({error: 'No existe ese juego'});
    };

    if(juego.retirado = true){
        return res.status(409).json({error: 'El juego no esta disponible'});
    };

    if(compra.estado = "Activo"){
        return res.status(409).json({error: 'Ya tienes el juego comprado.'})
    }

    compra_nueva = {
        codigo: "C" + "00" + "2", //Esta echo gitano, no me acuerdo y no me escondo
        juegoId: req.body.juegoId,
        usuario: req.body.usuario,
        fecha: req.body.fecha,
        estado: "Activo"
    };

    juego = {
        copiasVendidas: juegos[juego].copiasVendidas + 1
    };

    compras.push(compra_nueva);
    juegos.push(juego);

    fs.writeFileSync("./BBDD/compras.json", JSON.stringify(compras, null, 2));
    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));
});

app.put("/Api/compras/:codigo/reembolsar", (req, res) => {
    const codigo = req.params.codigo;
    const compra = compras.findIndex(c => c.codigo === codigo);
    const juego = juegos.find(c => c.id === compra.juegoId);

    if(!compra){
        return res.status(404).json({error: 'No existe esta compra.'});
    };

    if(compra.estado = "Reembolsada"){
        return res.status(409).json({error: 'No se puede reembolsar un juego ya reembolsado'});
    };

    compras[compra] = {
        estado: "Reembolsada" || compras[compra].estado
    };

    juego = {
        copiasVendidas: juegos[juego].copiasVendidas - 1
    };

    fs.writeFileSync("./BBDD/compras.json", JSON.stringify(compras, null, 2));
    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null, 2));

    res.status(200).json(compras[compra]);

});

app.use((req, res) =>{
    res.status(404).send("Pagina no encontrada.");
});

app.listen(port, () =>{
    console.log(verde(`Servidor corriendo y escuchando en: http://127.0.0.0:${port}`));
});