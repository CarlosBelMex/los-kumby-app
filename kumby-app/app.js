let total = 0;

/* 🔥 BASE DE DATOS LOCAL */
function guardarCotizacion(data){
    let db = JSON.parse(localStorage.getItem("kumby_db")) || [];
    db.push(data);
    localStorage.setItem("kumby_db", JSON.stringify(db));
}

function obtenerCotizaciones(){
    return JSON.parse(localStorage.getItem("kumby_db")) || [];
}

function calcularIngresos(){
    let db = obtenerCotizaciones();
    return db.reduce((acc, item) => acc + item.total, 0);
}

/* 🧠 CALCULO */
function calcular(){
    let turnos = document.getElementById("turnos").value * 3500;
    let extras = document.querySelectorAll(".extra-item input");

    let totalCalc = turnos;
    let audioActivo = false;

    extras.forEach(e=>{
        if(e.checked){
            totalCalc += parseInt(e.value);
            if(e.id === "audio") audioActivo = true;
        }
    });

    totalCalc += parseInt(document.getElementById("produccion").value);

    total = totalCalc;

    document.getElementById("p_cliente").innerText =
        document.getElementById("cliente").value || "—";

    document.getElementById("p_tel").innerText =
        document.getElementById("telefono").value || "—";

    document.getElementById("p_turnos").innerText =
        document.getElementById("turnos").value + " turnos";

    document.getElementById("p_total").innerText =
        "$" + totalCalc.toLocaleString();

    document.getElementById("p_total_tabla").innerText =
        "$" + totalCalc.toLocaleString();

    document.getElementById("audio_detalle").style.display =
        audioActivo ? "block" : "none";

    generarQR();
}

/* 🔲 QR */
function generarQR(){
    document.getElementById("qr").innerHTML = "";

    new QRCode(document.getElementById("qr"), {
        text: "Grupo Los Kumby",
        width: 80,
        height: 80
    });
}

/* 📄 PDF */
function generarPDF(){
    calcular();

    let element = document.getElementById("pdf");

    html2pdf().set({
        margin: 0,
        filename: 'Cotizacion_Los_Kumby.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4' }
    }).from(element).save();
}

/* 📲 WHATSAPP */
function enviarWhats(){
    let tel = document.getElementById("telefono").value;

    if(!tel){
        alert("Ingresa número");
        return;
    }

    generarPDF();

    setTimeout(()=>{
        let msg = "Te envío tu cotización en PDF de Grupo Los Kumby.";
        window.open(`https://wa.me/52${tel}?text=${encodeURIComponent(msg)}`);
    },1200);
}

/* 💾 GUARDAR */
function guardarSistema(){
    let data = {
        folio: Date.now(),
        cliente: document.getElementById("cliente").value,
        telefono: document.getElementById("telefono").value,
        total: total,
        fecha: new Date().toLocaleDateString(),
        estado: "Pendiente"
    };

    guardarCotizacion(data);
    alert("Cotización guardada");
}

/* 📋 HISTORIAL */
function verHistorial(){
    let db = obtenerCotizaciones();

    let html = "<h2>Historial</h2>";

    db.forEach(item=>{
        html += `
        <div style="margin:10px; padding:10px; border:1px solid gold;">
            <b>${item.cliente}</b><br>
            $${item.total}<br>
            ${item.estado}
        </div>`;
    });

    document.getElementById("pdf").innerHTML = html;
}

/* 📊 DASHBOARD */
function verDashboard(){
    let totalIngresos = calcularIngresos();

    document.getElementById("pdf").innerHTML = `
        <h2>Dashboard</h2>
        <p>Total ingresos: $${totalIngresos}</p>
    `;
}

window.onload = calcular;