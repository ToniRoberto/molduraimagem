const upload = document.getElementById("upload");
const foto = document.getElementById("foto");
const editor = document.getElementById("editor");
const zoom = document.getElementById("zoom");
const baixar = document.getElementById("baixar");

const filtroPB = document.getElementById("filtroPB");
const filtroBrilho = document.getElementById("filtroBrilho");
const filtroContraste = document.getElementById("filtroContraste");

let pos = { x: 0, y: 0 };
let dragging = false;
let offset = { x: 0, y: 0 };
let escalaAtual = 1;
let fotoCarregada = false;

// ------------------------------------------------------
// GERA A STRING DE FILTROS CSS/CANVAS
// ------------------------------------------------------
function gerarFiltro() {
    let filtros = [];

    if (filtroPB.checked) filtros.push("grayscale(100%)");

    filtros.push(`brightness(${filtroBrilho.value}%)`);
    filtros.push(`contrast(${filtroContraste.value}%)`);

    return filtros.join(" ");
}

// ------------------------------------------------------
// APLICA FILTROS AO PREVIEW
// ------------------------------------------------------
function aplicarFiltrosPreview() {
    foto.style.filter = gerarFiltro();
}

// Atualiza preview quando filtros mudarem
[filtroPB, filtroBrilho, filtroContraste].forEach(el => {
    el.addEventListener("input", aplicarFiltrosPreview);
});

// ------------------------------------------------------
// CARREGAR IMAGEM
// ------------------------------------------------------
upload.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    fotoCarregada = false;
    foto.style.filter = "none";

    foto.onload = () => {
        fotoCarregada = true;

        foto.style.width = foto.naturalWidth + "px";
        foto.style.height = foto.naturalHeight + "px";

        // centraliza no editor
        const editorW = editor.clientWidth;
        const editorH = editor.clientHeight;

        pos.x = (editorW - foto.naturalWidth) / 2;
        pos.y = (editorH - foto.naturalHeight) / 2;

        foto.style.left = pos.x + "px";
        foto.style.top = pos.y + "px";

        escalaAtual = 1;
        zoom.value = 1;

        aplicarFiltrosPreview();
    };

    foto.src = URL.createObjectURL(file);
});

// ------------------------------------------------------
// ZOOM
// ------------------------------------------------------
zoom.addEventListener("input", () => {
    escalaAtual = parseFloat(zoom.value);
    foto.style.transform = `scale(${escalaAtual})`;
});

// ------------------------------------------------------
// ARRASTAR IMAGEM
// ------------------------------------------------------
editor.addEventListener("mousedown", (e) => {
    dragging = true;
    offset.x = e.clientX - pos.x;
    offset.y = e.clientY - pos.y;
});

editor.addEventListener("mousemove", (e) => {
    if (!dragging) return;

    pos.x = e.clientX - offset.x;
    pos.y = e.clientY - offset.y;

    foto.style.left = pos.x + "px";
    foto.style.top = pos.y + "px";
});

editor.addEventListener("mouseup", () => dragging = false);
editor.addEventListener("mouseleave", () => dragging = false);

// ------------------------------------------------------
// BAIXAR IMAGEM COMPLETA COM FILTROS
// ------------------------------------------------------
baixar.addEventListener("click", () => {
    if (!fotoCarregada) {
        alert("Carregue uma foto antes de baixar.");
        return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = editor.offsetWidth;
    canvas.height = editor.offsetHeight;

    const ctx = canvas.getContext("2d");

    // obter posições reais
    const fotoRect = foto.getBoundingClientRect();
    const editorRect = editor.getBoundingClientRect();

    const posX = fotoRect.left - editorRect.left;
    const posY = fotoRect.top - editorRect.top;

    // aplica os mesmos filtros do preview
    ctx.save();
    ctx.filter = gerarFiltro();

    ctx.translate(posX, posY);
    ctx.scale(escalaAtual, escalaAtual);

    ctx.drawImage(foto, 0, 0, foto.naturalWidth, foto.naturalHeight);
    ctx.restore();

    // Desenhar a moldura sem filtros
    ctx.filter = "none";
    ctx.drawImage(moldura, 0, 0, canvas.width, canvas.height);

    // download
    const link = document.createElement("a");
    link.download = "moldura-final.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
