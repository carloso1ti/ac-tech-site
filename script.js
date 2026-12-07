
/* ======================================
   AC TECH 2.0 PRO
   SISTEMA DE ATENDIMENTO ONLINE
====================================== */

"use strict";

// ======================================
// CONFIGURAÇÕES OFICIAIS
// ======================================

const CONFIG = {
  empresa: "AC TECH",
  whatsapp: "5584994192821",
  instagram: "ac_tech.info"
};

// ======================================
// ELEMENTOS DO SITE
// ======================================

const formulario = document.getElementById("formSolicitacao");
const telefone = document.getElementById("telefone");
const descricao = document.getElementById("descricao");
const contador = document.getElementById("contador");

const modal = document.getElementById("modal");
const previa = document.getElementById("previa");
const feedback = document.getElementById("feedback");

const temaBtn = document.getElementById("temaBtn");
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");

let mensagemAtual = "";
let protocoloAtual = "";

// ======================================
// ANO AUTOMÁTICO
// ======================================

document.getElementById("ano").textContent =
  new Date().getFullYear();

// ======================================
// MODO CLARO E ESCURO
// ======================================

let temaSalvo = null;

try {
  temaSalvo = localStorage.getItem("ac-tech-tema");
} catch (erro) {
  console.warn("Preferência de tema indisponível.");
}

const prefereEscuro =
  window.matchMedia("(prefers-color-scheme: dark)").matches;

function aplicarTema(escuro) {

  document.body.classList.toggle("dark", escuro);

  temaBtn.textContent = escuro ? "☀" : "☾";

  temaBtn.setAttribute(
    "aria-label",
    escuro ? "Ativar modo claro" : "Ativar modo escuro"
  );

  temaBtn.setAttribute("aria-pressed", String(escuro));

}

aplicarTema(
  temaSalvo === "escuro" ||
  (temaSalvo === null && prefereEscuro)
);

temaBtn.addEventListener("click", function () {

  const escuro = !document.body.classList.contains("dark");

  aplicarTema(escuro);

  try {
    localStorage.setItem(
      "ac-tech-tema",
      escuro ? "escuro" : "claro"
    );
  } catch (erro) {
    console.warn("Não foi possível salvar o tema.");
  }

});

// ======================================
// MENU RESPONSIVO
// ======================================

function fecharMenu() {

  menu.classList.remove("open");
  menuBtn.textContent = "☰";
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Abrir menu");

}

menuBtn.addEventListener("click", function () {

  const aberto = menu.classList.toggle("open");

  menuBtn.textContent = aberto ? "✕" : "☰";

  menuBtn.setAttribute("aria-expanded", String(aberto));

  menuBtn.setAttribute(
    "aria-label",
    aberto ? "Fechar menu" : "Abrir menu"
  );

});

menu.querySelectorAll("a").forEach(function (link) {

  link.addEventListener("click", fecharMenu);

});

document.addEventListener("keydown", function (evento) {

  if (evento.key === "Escape") {
    fecharMenu();
  }

});

// ======================================
// MÁSCARA AUTOMÁTICA DE TELEFONE
// ======================================

telefone.addEventListener("input", function () {

  let numero = telefone.value.replace(/\D/g, "");

  numero = numero.substring(0, 11);

  if (numero.length === 0) {

    telefone.value = "";

  } else if (numero.length <= 2) {

    telefone.value = "(" + numero;

  } else if (numero.length <= 6) {

    telefone.value =
      "(" + numero.substring(0, 2) + ") " +
      numero.substring(2);

  } else if (numero.length <= 10) {

    telefone.value =
      "(" + numero.substring(0, 2) + ") " +
      numero.substring(2, 6) + "-" +
      numero.substring(6);

  } else {

    telefone.value =
      "(" + numero.substring(0, 2) + ") " +
      numero.substring(2, 7) + "-" +
      numero.substring(7);

  }

  telefone.setCustomValidity("");

});

// ======================================
// CONTADOR DA DESCRIÇÃO
// ======================================

function atualizarContador() {

  const quantidade = descricao.value.length;

  contador.textContent = quantidade + " / 1000 caracteres";

}

descricao.addEventListener("input", atualizarContador);

atualizarContador();

// ======================================
// SELEÇÃO AUTOMÁTICA DO SERVIÇO
// ======================================

document.querySelectorAll("[data-service]").forEach(function (botao) {

  botao.addEventListener("click", function () {

    const servico = this.dataset.service;

    const campoServico = document.getElementById("servico");

    campoServico.value = servico;

  });

});

// ======================================
// GERADOR DE PROTOCOLO
// ======================================

function gerarProtocolo() {

  const agora = new Date();

  const ano = agora.getFullYear();

  const mes = String(
    agora.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    agora.getDate()
  ).padStart(2, "0");

  let codigo;

  if (window.crypto && window.crypto.getRandomValues) {

    const valores = new Uint32Array(1);

    window.crypto.getRandomValues(valores);

    codigo = valores[0].toString(16)
      .toUpperCase()
      .padStart(8, "0");

  } else {

    codigo = Date.now().toString(36).toUpperCase();

  }

  return `ACT-${ano}${mes}${dia}-${codigo}`;

}

// ======================================
// CAPTURA DE INFORMAÇÕES
// ======================================

function obterValor(id) {

  return document.getElementById(id).value.trim();

}

// ======================================
// FORMULÁRIO DE SOLICITAÇÃO
// ======================================

formulario.addEventListener("submit", function (evento) {

  evento.preventDefault();

  const nome = obterValor("nome");
  const numero = obterValor("telefone");
  const bairro = obterValor("bairro");
  const cidade = obterValor("cidade");
  const servico = obterValor("servico");
  const equipamento = obterValor("equipamento");
  const prioridade = obterValor("prioridade");
  const atendimento = obterValor("atendimento");
  const horario = obterValor("horario");
  const textoDescricao = obterValor("descricao");

  const consentimento =
    document.getElementById("consentimento").checked;

  const numeroLimpo = numero.replace(/\D/g, "");

  // VALIDAR CAMPOS

  if (!nome || !numero || !bairro ||
      !cidade || !servico || !textoDescricao) {

    alert("Preencha todos os campos obrigatórios.");

    return;

  }

  // VALIDAR TELEFONE

  if (numeroLimpo.length !== 10 &&
      numeroLimpo.length !== 11) {

    telefone.setCustomValidity(
      "Digite um telefone válido com DDD."
    );

    telefone.reportValidity();

    return;

  }

  if (!consentimento) {

    alert("Autorize o compartilhamento dos dados para continuar.");

    return;

  }

  // GERAR PROTOCOLO

  if (!protocoloAtual) {

    protocoloAtual = gerarProtocolo();

  }

  const data = new Date().toLocaleString("pt-BR");

  // MONTAR MENSAGEM

  mensagemAtual = [
    "*AC TECH - NOVA SOLICITAÇÃO*",
    "",
    "Olá! Gostaria de solicitar um atendimento.",
    "",
    "*PROTOCOLO*",
    protocoloAtual,
    "",
    "Data: " + data,
    "",
    "*DADOS DO CLIENTE*",
    "Nome: " + nome,
    "WhatsApp: " + numero,
    "Bairro: " + bairro,
    "Cidade: " + cidade,
    "",
    "*SERVIÇO SOLICITADO*",
    "Serviço: " + servico,
    "Equipamento: " + equipamento,
    "Prioridade: " + prioridade,
    "Atendimento: " + atendimento,
    "Horário: " + horario,
    "",
    "*DESCRIÇÃO*",
    textoDescricao,
    "",
    "------------------------------",
    "AC TECH",
    "Redes • Manutenção • Tecnologia",
    "Instagram: @" + CONFIG.instagram
  ].join("\n");

  // EXIBIR PRÉVIA

  previa.textContent = mensagemAtual;

  feedback.textContent = "";

  modal.showModal();

});

// ======================================
// FECHAR JANELA DE PRÉVIA
// ======================================

document.getElementById("fecharModal")
  .addEventListener("click", function () {

    modal.close();

  });

// ======================================
// ENVIO PARA O WHATSAPP
// ======================================

document.getElementById("enviarWhatsApp")
  .addEventListener("click", function () {

    if (!mensagemAtual) {

      alert("Nenhuma solicitação foi preparada.");

      return;

    }

    const mensagemCodificada =
      encodeURIComponent(mensagemAtual);

    const link =
      `https://wa.me/${CONFIG.whatsapp}?text=${mensagemCodificada}`;

    window.open(
      link,
      "_blank",
      "noopener,noreferrer"
    );

    feedback.textContent =
      "Confirme o envio da mensagem dentro do WhatsApp.";

  });

// ======================================
// COPIAR SOLICITAÇÃO
// ======================================

document.getElementById("copiarMensagem")
  .addEventListener("click", async function () {

    if (!mensagemAtual) {

      return;

    }

    try {

      await navigator.clipboard.writeText(mensagemAtual);

      feedback.textContent =
        "Solicitação copiada com sucesso!";

    } catch (erro) {

      feedback.textContent =
        "Não foi possível copiar automaticamente. Selecione o texto da prévia e copie manualmente.";

    }

  });

// ======================================
// NOVO PROTOCOLO AO ALTERAR OS DADOS
// ======================================

formulario.addEventListener("input", function () {

  protocoloAtual = "";

});

formulario.addEventListener("change", function () {

  protocoloAtual = "";

});

// ======================================
// AC TECH 2.0 PRO
// FIM DO CÓDIGO
// ======================================
