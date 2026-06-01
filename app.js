const URL_SCRIPT =
"https://script.google.com/macros/s/AKfycbwDwsziQPdLJxofSnSEo-mNKBixaUlY0plr2Hbi_9I_v_zUuUBMneBix7mK0Mc1eQk/exec";

let seleccionadas = [];
let codigoSolicitud = "";
let qrGenerado = false;

// ======================
// QR DE PAGO
// ======================
const QR_PAGO = "img/qr-pago.png";

// ======================
// PROPIEDADES
// ======================
const propiedades = [

{
id:1,
titulo:"Depto Sopocachi",
precio:350,
ciudad:"La Paz",
habitaciones:3,
banos:2,
garage:1,
imagen:"img/sopocachi.gif"
},

{
id:2,
titulo:"Casa Achumani",
precio:500,
ciudad:"La Paz",
habitaciones:5,
banos:4,
garage:2,
imagen:"img/achumani.gif"
},

{
id:3,
titulo:"Depto Equipetrol",
precio:450,
ciudad:"Santa Cruz",
habitaciones:4,
banos:3,
garage:2,
imagen:"img/equipetrol.gif"
},

{
id:4,
titulo:"Casa Cala Cala",
precio:400,
ciudad:"Cochabamba",
habitaciones:4,
banos:2,
garage:1,
imagen:"img/calacala.gif"
}

];

// ======================
// MOSTRAR PROPIEDADES
// ======================
function mostrarPropiedades(){

const contenedor =
document.getElementById("contenedorPropiedades");

if(!contenedor) return;

const filtro =
document.getElementById("filtroCiudad")?.value || "";

contenedor.innerHTML = "";

const lista =
filtro === ""
? propiedades
: propiedades.filter(
x => x.ciudad === filtro
);

lista.forEach(p=>{

const activa =
seleccionadas.some(
x => x.id === p.id
)
? "seleccionada"
: "";

contenedor.innerHTML += `

<div class="col-md-4 mb-4">

<div class="card shadow ${activa}">

<img src="${p.imagen}" class="card-img-top">

<div class="card-body">

<span class="badge-ciudad">
${p.ciudad}
</span>

<h5 class="mt-2">
${p.titulo}
</h5>

<p class="info">

🛏 ${p.habitaciones} Habitaciones<br>

🚿 ${p.banos} Baños<br>

🚗 ${p.garage} Garaje

</p>

<div class="precio">
Bs ${p.precio}
</div>

<button
class="btn btn-primary w-100 mt-2"
onclick="seleccionar(${p.id})">

${activa ? "Quitar" : "Seleccionar"}

</button>

</div>

</div>

</div>

`;

});

}

// ======================
// SELECCIONAR
// ======================
function seleccionar(id){

const existe =
seleccionadas.find(
x => x.id === id
);

if(existe){

seleccionadas =
seleccionadas.filter(
x => x.id !== id
);

}else{

const propiedad =
propiedades.find(
x => x.id === id
);

seleccionadas.push(propiedad);

}

actualizarTotal();
mostrarPropiedades();

}

// ======================
// TOTAL
// ======================
function actualizarTotal(){

let total = 0;

seleccionadas.forEach(p=>{
total += Number(p.precio);
});

const totalHTML =
document.getElementById("totalPagar");

if(totalHTML){
totalHTML.innerText = total;
}

}

// ======================
// INICIO
// ======================
window.onload = function(){

mostrarPropiedades();
actualizarTotal();

const filtro =
document.getElementById("filtroCiudad");

if(filtro){

filtro.addEventListener(
"change",
mostrarPropiedades
);

}

};

// ======================
// GENERAR QR
// ======================
document.addEventListener(
"DOMContentLoaded",
function(){

const btnQR =
document.getElementById("btnQR");

const btnEnviar =
document.getElementById("btnEnviar");

if(btnEnviar){
btnEnviar.disabled = true;
}

if(btnQR){

btnQR.addEventListener(
"click",
function(){

if(seleccionadas.length === 0){

alert(
"Seleccione al menos una propiedad"
);

return;

}

codigoSolicitud =
"SOL-" +
Date.now();

const total =
document.getElementById(
"totalPagar"
).innerText;

document.getElementById(
"mensaje"
).innerHTML = `

<div class="qr-box">

<h4>
💳 Pago Inmobiliaria Bolivia
</h4>

<p>
<b>Código:</b>
${codigoSolicitud}
</p>

<p>
<b>Total:</b>
Bs ${total}
</p>

<img
src="${QR_PAGO}"
class="img-fluid mt-2">

<hr>

<p>
Escanea este QR y realiza el pago.
</p>

<p>
Después sube el comprobante.
</p>

</div>

`;

qrGenerado = true;

if(btnEnviar){
btnEnviar.disabled = false;
}

}
);

}

}
);

// ======================
// ENVIAR SOLICITUD
// ======================
document.addEventListener(
"DOMContentLoaded",
function(){

const input =
document.getElementById(
"comprobante"
);

const btnEnviar =
document.getElementById(
"btnEnviar"
);

if(!btnEnviar) return;

btnEnviar.addEventListener(
"click",
function(){

if(!qrGenerado){

alert(
"Primero genere el QR"
);

return;

}

const archivo =
input.files[0];

if(!archivo){

alert(
"Debe subir el comprobante"
);

return;

}

const nombre =
document.getElementById(
"nombre"
).value;

const correo =
document.getElementById(
"correo"
).value;

const celular =
document.getElementById(
"celular"
).value;

const total =
document.getElementById(
"totalPagar"
).innerText;

const propiedadesTexto =
seleccionadas
.map(x=>x.titulo)
.join(", ");

const reader =
new FileReader();

reader.onload =
async function(){

const base64 =
reader.result.split(",")[1];

const datos = {

codigoSolicitud,

nombre,
correo,
celular,

whatsapp:
"https://wa.me/591" +
celular.replace(
/\D/g,
""
),

estado:
"Pendiente",

propiedades:
propiedadesTexto,

cantidad:
seleccionadas.length,

total,

archivo:
base64,

nombreArchivo:
archivo.name,

tipoArchivo:
archivo.type

};

try{

const res =
await fetch(
URL_SCRIPT,
{
method:"POST",
body:JSON.stringify(
datos
)
}
);

const r =
await res.json();

if(r.ok){

document.getElementById(
"mensaje"
).innerHTML = `

<div class="alert alert-success">

<h4>
✅ Solicitud registrada
</h4>

<p>
<b>Código:</b>
${codigoSolicitud}
</p>

<p>
Su solicitud fue enviada correctamente.
</p>

<a
href="https://wa.me/591${celular.replace(/\D/g,'')}"
target="_blank"
class="btn btn-success">

Abrir WhatsApp

</a>

</div>

`;

seleccionadas = [];

actualizarTotal();

mostrarPropiedades();

qrGenerado = false;

btnEnviar.disabled = true;

input.value = "";

document.getElementById(
"formulario"
).reset();

}else{

alert(
"Error: " +
r.error
);

}

}catch(error){

console.log(error);

alert(
"Error de conexión"
);

}

};

reader.readAsDataURL(
archivo
);

}
);

}
);