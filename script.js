
/* =========================================
   AC TECH - SISTEMA DE SOLICITACOES
========================================= */

// WhatsApp oficial da AC TECH
const WHATSAPP_AC_TECH = "5584994192821";

// Elementos do site
const formulario = document.getElementById("formSolicitacao");
const ano = document.getElementById("ano");

// Atualizar ano automaticamente
ano.textContent = new Date().getFullYear();

// Envio do formulário
formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    // Capturar informações
    const nome = document.getElementById("nome").value.trim();

    const telefone = document.getElementById("telefone").value.trim();

    const bairro = document.getElementById("bairro").value.trim();

    const servico = document.getElementById("servico").value;

    const equipamento = document.getElementById("equipamento").value;

    const descricao = document.getElementById("descricao").value.trim();

    // Verificar campos obrigatórios
    if (!nome || !telefone || !bairro || !servico || !descricao) {

        alert("Por favor, preencha todos os campos obrigatórios.");

        return;
    }

    // Montar mensagem para WhatsApp
    const mensagem = `
*AC TECH - NOVA SOLICITAÇÃO DE SERVIÇO*

Olá! Recebi uma solicitação pelo site.

*DADOS DO CLIENTE*

Nome: ${nome}
WhatsApp: ${telefone}
Bairro: ${bairro}

*SERVIÇO SOLICITADO*

Serviço: ${servico}
Equipamento: ${equipamento}

*DESCRIÇÃO*

${descricao}

------------------------------
AC TECH
Redes • Manutenção • Tecnologia
    `;

    // Preparar link do WhatsApp
    const mensagemCodificada = encodeURIComponent(mensagem);

    const linkWhatsApp =
        `https://wa.me/${WHATSAPP_AC_TECH}?text=${mensagemCodificada}`;

    // Abrir conversa
    window.open(linkWhatsApp, "_blank", "noopener,noreferrer");

});

// Preencher serviço automaticamente ao clicar nos cartões
document.querySelectorAll("[data-service]").forEach(function(botao) {

    botao.addEventListener("click", function() {

        const servicoSelecionado = this.dataset.service;

        const campoServico = document.getElementById("servico");

        campoServico.value = servicoSelecionado;

    });

});
