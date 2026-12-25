"use strict";

/* ==========================================
   AC TECH 5.0.1 - PROFESSIONAL EDITION
   CÓDIGO OFICIAL JAVASCRIPT
   VERSÃO GITHUB PAGES
========================================== */

window.AC_TECH_SERVER = false;

(function () {

  // 01 - CONFIGURAÇÕES

  const CONFIG = {
    whatsapp: "5584994192821",
    minimo: 50,
    valorKm: 3,
    storage: "ac-tech-carrinho-v42",
    tema: "ac-tech-tema"
  };

  // 02 - CATÁLOGO OFICIAL

  const SERVICOS = [

    ["diagnostico", "Diagnóstico técnico",
      "Manutenção", 50,
      "Avaliação inicial do equipamento.",
      "serviço", false],

    ["pc", "Limpeza preventiva de computador",
      "Manutenção", 120,
      "Higienização preventiva do desktop.",
      "serviço", false],

    ["notebook", "Limpeza preventiva de notebook",
      "Manutenção", 100,
      "Higienização preventiva do notebook.",
      "serviço", false],

    ["corretiva", "Manutenção corretiva",
      "Manutenção", 150,
      "Reparo após avaliação técnica.",
      "serviço", true],

    ["formatacao", "Formatação e configuração",
      "Software", 80,
      "Instalação e configuração do sistema.",
      "serviço", false],

    ["drivers", "Instalação de drivers",
      "Software", 30,
      "Configuração de drivers compatíveis.",
      "serviço", false],

    ["montagem", "Montagem de computador",
      "Hardware", 150,
      "Montagem dos componentes fornecidos.",
      "serviço", false],

    ["ssd", "Instalação de SSD ou HD",
      "Hardware", 50,
      "Instalação física do armazenamento.",
      "unidade", false],

    ["ram", "Instalação de memória RAM",
      "Hardware", 15,
      "Instalação de memória compatível.",
      "unidade", false],

    ["fonte", "Substituição de fonte",
      "Hardware", 50,
      "Troca da fonte de alimentação.",
      "unidade", false],

    ["impressora", "Configuração de impressora",
      "Suporte", 80,
      "Instalação e configuração de impressora.",
      "unidade", false],

    ["roteador", "Configuração de roteador",
      "Redes", 80,
      "Configuração de rede e Wi-Fi.",
      "unidade", false],

    ["repetidor", "Configuração de repetidor Wi-Fi",
      "Redes", 50,
      "Configuração do repetidor de sinal.",
      "unidade", false],

    ["apconfig", "Configuração de access point",
      "Redes", 60,
      "Configuração lógica do equipamento.",
      "unidade", false],

    ["apinst", "Instalação física de access point",
      "Redes", 100,
      "Instalação conforme avaliação do local.",
      "unidade", true],

    ["rj45", "Crimpagem RJ45",
      "Redes", 10,
      "Mão de obra por conector.",
      "conector", false],

    ["ponto", "Instalação de ponto de rede",
      "Redes", 80,
      "Instalação conforme avaliação do cabeamento.",
      "ponto", true],

    ["remoto", "Suporte técnico remoto",
      "Suporte", 50,
      "Atendimento remoto por hora.",
      "hora", false],

    ["presencial", "Suporte técnico presencial",
      "Suporte", 60,
      "Atendimento presencial por hora.",
      "hora", false],

    ["pacotepc", "PC Essencial",
      "Pacotes", 150,
      "Limpeza de computador + formatação.",
      "pacote", false],

    ["pacotenote", "Notebook Plus",
      "Pacotes", 170,
      "Limpeza de notebook + formatação.",
      "pacote", false],

    ["pacotewifi", "Wi-Fi Residencial",
      "Pacotes", 95,
      "Configuração de roteador + repetidor.",
      "pacote", false],

    ["pacoteupgrade", "Upgrade Performance",
      "Pacotes", 170,
      "Instalação de SSD + RAM + formatação.",
      "pacote", false]

  ].map(([id, nome, categoria, preco, descricao, unidade, inicial]) => ({
    id, nome, categoria, preco, descricao, unidade, inicial
  }));

  // 03 - COMPOSIÇÃO DOS PACOTES

  const PACOTES = {
    pacotepc: ["pc", "formatacao"],
    pacotenote: ["notebook", "formatacao"],
    pacotewifi: ["roteador", "repetidor"],
    pacoteupgrade: ["ssd", "ram", "formatacao"]
  };

  const ICONES = {
    "Manutenção": "⚙",
    "Software": "▣",
    "Hardware": "💻",
    "Redes": "⌁",
    "Suporte": "◎",
    "Pacotes": "✦"
  };

  const carrinho = new Map();

  let categoriaAtual = "";
  let mensagemAtual = "";
  let protocoloAtual = "";
  let timerAviso;
  let focoAnterior;

  // 04 - FUNÇÕES AUXILIARES

  const $ = id => document.getElementById(id);

  const valor = id => $(id).value.trim();

  const moeda = n => Number(n).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  const arred = n =>
    Math.round((n + Number.EPSILON) * 100) / 100;

  const normalizar = t =>
    String(t)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const servico = id =>
    SERVICOS.find(s => s.id === id);

  const itens = () =>
    SERVICOS
      .filter(s => carrinho.has(s.id))
      .map(s => ({
        ...s,
        qtd: carrinho.get(s.id)
      }));

  function criar(tag, classe = "", texto) {

    const e = document.createElement(tag);

    if (classe) {
      e.className = classe;
    }

    if (texto !== undefined) {
      e.textContent = String(texto);
    }

    return e;
  }

  function botao(texto, classe, acao, id = "") {

    const b = criar("button", classe, texto);

    b.type = "button";
    b.dataset.acao = acao;
    b.dataset.id = id;

    return b;
  }

  function ouvir(id, evento, fn) {

    const e = $(id);

    if (e) {
      e.addEventListener(evento, fn);
    }

  }

  // 05 - NOTIFICAÇÕES

  function avisar(texto) {

    $("notificacao").textContent = texto;
    $("notificacao").hidden = false;

    clearTimeout(timerAviso);

    timerAviso = setTimeout(() => {

      $("notificacao").hidden = true;

    }, 2800);

  }

  // 06 - ARMAZENAMENTO LOCAL

  function ler(chave) {

    try {
      return localStorage.getItem(chave);
    } catch (e) {
      return null;
    }

  }

  function gravar(chave, dados) {

    try {
      localStorage.setItem(chave, dados);
    } catch (e) {
      console.warn("Armazenamento indisponível.");
    }

  }

  function salvar() {

    gravar(CONFIG.storage, JSON.stringify({

      itens: [...carrinho.entries()],
      tipo: valor("tipo"),
      km: valor("km")

    }));

  }

  function compativel(s) {

    return s && (
      (s.id === "remoto") ===
      (valor("tipo") === "remoto")
    );

  }

  function carregar() {

    try {

      const dados = JSON.parse(
        ler(CONFIG.storage) || "{}"
      );

      if (!dados || typeof dados !== "object") {
        return;
      }

      if (["presencial", "remoto"].includes(dados.tipo)) {
        $("tipo").value = dados.tipo;
      }

      const km = Number(dados.km);

      if (
        typeof dados.km === "string" &&
        dados.km !== "" &&
        Number.isFinite(km) &&
        km >= 0 &&
        km <= 500
      ) {

        $("km").value = dados.km;

      }

      if (Array.isArray(dados.itens)) {

        dados.itens.forEach(item => {

          if (!Array.isArray(item)) {
            return;
          }

          const [id, qtd] = item;

          if (
            compativel(servico(id)) &&
            Number.isInteger(qtd) &&
            qtd > 0 &&
            qtd <= 99
          ) {

            carrinho.set(id, qtd);

          }

        });

      }

    } catch (e) {

      console.warn("Carrinho anterior inválido.");

    }

  }

  // 07 - TIPOS DE ATENDIMENTO

  function atualizarTipo() {

    const remoto = valor("tipo") === "remoto";

    $("campoKm").hidden = remoto;
    $("km").disabled = remoto;
    $("km").required = !remoto;

    let removidos = 0;

    for (const id of carrinho.keys()) {

      if (!compativel(servico(id))) {

        carrinho.delete(id);
        removidos++;

      }

    }

    if (removidos) {

      avisar("Serviços incompatíveis foram removidos.");

    }

    renderCarrinho();

  }

  // 08 - ADICIONAR SERVIÇOS

  function adicionar(id) {

    const s = servico(id);

    if (!s) {
      return;
    }

    if (!compativel(s)) {

      const novo = id === "remoto"
        ? "remoto"
        : "presencial";

      if (
        carrinho.size &&
        !confirm(
          "Alterar para atendimento " + novo +
          "? Serviços incompatíveis serão removidos."
        )
      ) {
        return;
      }

      $("tipo").value = novo;

      atualizarTipo();

    }

    const componentes = PACOTES[id] || [id];

    const duplicado = [...carrinho.keys()].some(outro =>

      outro !== id &&
      (PACOTES[outro] || [outro])
        .some(c => componentes.includes(c))

    );

    if (
      duplicado &&
      !confirm(
        "Há serviços repetidos entre os itens ou pacotes. Adicionar mesmo assim?"
      )
    ) {
      return;
    }

    const qtd = carrinho.get(id) || 0;

    if (qtd >= 99) {

      return avisar("Quantidade máxima atingida.");

    }

    carrinho.set(id, qtd + 1);

    renderCarrinho();

    avisar("✓ " + s.nome + " adicionado.");

  }

  function alterar(id, delta) {

    if (!carrinho.has(id)) {
      return;
    }

    const qtd = carrinho.get(id) + delta;

    if (qtd <= 0) {

      carrinho.delete(id);

    } else {

      carrinho.set(id, Math.min(99, qtd));

    }

    renderCarrinho();

  }

  // 09 - CATEGORIAS

  function renderCategorias() {

    const area = $("categorias");

    area.replaceChildren();

    const categorias = [
      "",
      ...new Set(SERVICOS.map(s => s.categoria))
    ];

    categorias.forEach(c => {

      const b = botao(

        c
          ? ICONES[c] + " " + c
          : "Todos os serviços",

        "category-tab" +
          (c === categoriaAtual ? " active" : ""),

        "categoria",
        c

      );

      b.setAttribute(
        "aria-pressed",
        String(c === categoriaAtual)
      );

      area.append(b);

    });

  }

  // 10 - CATÁLOGO INTELIGENTE

  function renderCatalogo() {

    const q = normalizar(valor("busca"));

    const lista = SERVICOS.filter(s =>

      (!categoriaAtual || s.categoria === categoriaAtual) &&

      normalizar(
        s.nome + " " +
        s.descricao + " " +
        s.categoria
      ).includes(q)

    );

    const ordem = $("ordenar")
      ? valor("ordenar")
      : "padrao";

    if (ordem === "menor") {

      lista.sort((a, b) => a.preco - b.preco);

    }

    if (ordem === "maior") {

      lista.sort((a, b) => b.preco - a.preco);

    }

    if (ordem === "nome") {

      lista.sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR")
      );

    }

    const area = $("catalogo");

    area.replaceChildren();

    $("resultadoBusca").textContent =
      lista.length + " serviço(s) encontrado(s).";

    lista.forEach(s => {

      const card = criar("article", "service");

      card.dataset.category = s.categoria;

      const visual = criar("div", "service-visual");

      visual.setAttribute("aria-hidden", "true");

      visual.append(

        criar(
          "span",
          "service-symbol",
          ICONES[s.categoria]
        )

      );

      card.append(

        visual,

        criar("span", "service-category", s.categoria),

        criar("h3", "", s.nome),

        criar("p", "", s.descricao),

        criar("div", "price", moeda(s.preco)),

        criar(
          "div",
          "price-label",
          (s.inicial ? "A partir de · " : "") +
          "Por " + s.unidade
        ),

        botao(
          "+ Adicionar ao orçamento",
          "btn",
          "adicionar",
          s.id
        )

      );

      area.append(card);

    });

    if (!lista.length) {

      area.append(
        criar("p", "muted", "Nenhum serviço encontrado.")
      );

    }

  }

  // 11 - PACOTES PROMOCIONAIS

  function renderPacotes() {

    const area = $("listaPacotes");

    area.replaceChildren();

    SERVICOS
      .filter(s => s.categoria === "Pacotes")
      .forEach(s => {

        const avulso = PACOTES[s.id].reduce(
          (a, id) => a + servico(id).preco,
          0
        );

        const economia = avulso - s.preco;

        const card = criar("article", "package-card");

        card.append(

          criar("span", "service-symbol", "✦"),

          criar("h3", "", s.nome),

          criar("p", "", s.descricao),

          criar(
            "p",
            "muted",
            "Separadamente: " + moeda(avulso)
          )

        );

        if (economia > 0) {

          card.append(
            criar(
              "span",
              "saving",
              "Economize " + moeda(economia)
            )
          );

        }

        if (economia < 0) {

          card.append(
            criar(
              "p",
              "muted",
              "Itens avulsos custam " +
              moeda(-economia) + " a menos."
            )
          );

        }

        card.append(

          criar("div", "price", moeda(s.preco)),

          botao(
            "Selecionar pacote",
            "btn",
            "adicionar",
            s.id
          )

        );

        area.append(card);

      });

  }

  // 12 - RENDERIZAÇÃO DO CARRINHO

  function renderCarrinho() {

    const area = $("carrinho");

    area.replaceChildren();

    const lista = itens();

    lista.forEach(s => {

      const linha = criar("div", "cart-row");

      const info = criar("div");

      info.append(

        criar("strong", "", s.nome),

        criar(
          "div",
          "muted",
          moeda(s.preco) +
          " × " + s.qtd +
          " = " + moeda(s.preco * s.qtd)
        )

      );

      const controles = criar("div", "quantity");

      const menos = botao(
        "−", "outline", "menos", s.id
      );

      const mais = botao(
        "+", "outline", "mais", s.id
      );

      menos.setAttribute(
        "aria-label", "Reduzir " + s.nome
      );

      mais.setAttribute(
        "aria-label", "Aumentar " + s.nome
      );

      controles.append(

        menos,

        criar("span", "", s.qtd),

        mais,

        botao(
          "Remover",
          "outline",
          "remover",
          s.id
        )

      );

      linha.append(info, controles);

      area.append(linha);

    });

    if (!lista.length) {

      area.append(

        criar(
          "div",
          "empty-cart",
          "Seu carrinho está vazio. Escolha um serviço no catálogo."
        )

      );

    }

    $("limpar").disabled = !lista.length;

    protocoloAtual = "";

    renderResumo();

    salvar();

  }

  // 13 - CÁLCULO FINANCEIRO

  function calcular() {

    const lista = itens();

    const subtotal = arred(

      lista.reduce(
        (a, s) => a + s.preco * s.qtd,
        0
      )

    );

    const complemento = lista.length

      ? Math.max(0, CONFIG.minimo - subtotal)
      : 0;

    const mao = arred(subtotal + complemento);

    const remoto = valor("tipo") === "remoto";

    const km = Number(valor("km"));

    const valida = remoto || (

      valor("km") !== "" &&
      Number.isFinite(km) &&
      km >= 0 &&
      km <= 500 &&
      $("km").validity.valid

    );

    const distancia = remoto || !valida

      ? 0
      : arred(km * 2);

    const deslocamento = lista.length

      ? arred(distancia * CONFIG.valorKm)
      : 0;

    return {

      subtotal,
      complemento,
      mao,
      distancia,
      deslocamento,

      total: arred(mao + deslocamento),

      valida

    };

  }

  // 14 - RESUMO FINANCEIRO

  function renderResumo() {

    const c = calcular();

    const area = $("resumo");

    area.replaceChildren();

    [

      ["Serviços", moeda(c.subtotal)],

      ["Complemento do mínimo", moeda(c.complemento)],

      ["Mão de obra", moeda(c.mao)],

      [
        "Distância ida + volta",
        c.valida
          ? c.distancia.toLocaleString("pt-BR") + " km"
          : "A informar"
      ],

      [
        "Deslocamento",
        c.valida
          ? moeda(c.deslocamento)
          : "A calcular"
      ]

    ].forEach(([nome, valor]) => {

      const linha = criar("div", "line");

      linha.append(

        criar("span", "", nome),

        criar("strong", "", valor)

      );

      area.append(linha);

    });

    const total = criar("div", "total");

    total.append(

      criar(
        "small",
        "",
        c.valida
          ? "TOTAL ESTIMADO"
          : "SUBTOTAL SEM DESLOCAMENTO"
      ),

      criar("strong", "", moeda(c.total)),

      criar(
        "small",
        "",
        "Sujeito à confirmação da AC TECH."
      )

    );

    area.append(total);

    const qtd = itens().reduce(
      (a, s) => a + s.qtd,
      0
    );

    $("quantidadeFlutuante").textContent =

      qtd + (qtd === 1 ? " item" : " itens");

    $("totalFlutuante").textContent =

      moeda(c.total) +
      (qtd && !c.valida ? " + desloc." : "");

  }

  // 15 - DATA E PROTOCOLO

  function hoje() {

    const d = new Date();

    return [

      d.getFullYear(),

      String(d.getMonth() + 1).padStart(2, "0"),

      String(d.getDate()).padStart(2, "0")

    ].join("-");

  }

  const dataBR = data => data

    ? data.split("-").reverse().join("/")
    : "A combinar";

  function protocolo() {

    let codigo;

    try {

      codigo = crypto

        .getRandomValues(new Uint32Array(1))[0]

        .toString(16)

        .toUpperCase()

        .padStart(8, "0");

    } catch (e) {

      codigo = Date.now()
        .toString(36)
        .toUpperCase();

    }

    return "ACT-" +
      hoje().replace(/-/g, "") +
      "-" + codigo;

  }

  // 16 - MÁSCARA DE TELEFONE

  function mascara() {

    const campo = $("telefone");

    const n = campo.value
      .replace(/\D/g, "")
      .slice(0, 11);

    const corte = n.length === 11 ? 7 : 6;

    if (n.length <= 2) {

      campo.value = n;

    } else if (n.length <= 6) {

      campo.value =
        "(" + n.slice(0, 2) + ") " +
        n.slice(2);

    } else {

      campo.value =
        "(" + n.slice(0, 2) + ") " +
        n.slice(2, corte) + "-" +
        n.slice(corte);

    }

    campo.setCustomValidity("");

  }

  function contador() {

    $("contador").textContent =

      $("descricao").value.length +
      " / 1000 caracteres";

  }

  // 17 - JANELA DO ORÇAMENTO

  function abrirModal() {

    focoAnterior = document.activeElement;

    $("modal").hidden = false;

    document.body.style.overflow = "hidden";

    $("fechar").focus();

  }

  function fecharModal() {

    $("modal").hidden = true;

    document.body.style.overflow = "";

    if (focoAnterior) {

      focoAnterior.focus();

    }

  }

  // 18 - GERAR ORÇAMENTO PROFISSIONAL

  function gerarOrcamento(e) {

    e.preventDefault();

    $("erro").textContent = "";

    const erro = t => {

      $("erro").textContent = t;

    };

    if (!carrinho.size) {

      return erro("Adicione pelo menos um serviço.");

    }

    if (
      ["nome", "telefone", "cidade"]
        .some(id => !valor(id))
    ) {

      return erro("Preencha os campos obrigatórios.");

    }

    if (
      ![10, 11].includes(
        valor("telefone").replace(/\D/g, "").length
      )
    ) {

      $("telefone").setCustomValidity(
        "Informe um telefone válido com DDD."
      );

      $("telefone").reportValidity();

      return;

    }

    if (!$("consentimento").checked) {

      return erro("Autorize o uso dos dados.");

    }

    if (valor("data") && valor("data") < hoje()) {

      return erro("Escolha uma data atual ou futura.");

    }

    if (itens().some(s => !compativel(s))) {

      return erro("Revise o tipo de atendimento.");

    }

    const c = calcular();

    if (!c.valida) {

      return erro("Informe corretamente a distância de ida.");

    }

    if (!$("formulario").reportValidity()) {

      return;

    }

    if (!protocoloAtual) {

      protocoloAtual = protocolo();

    }

    const descricao = valor("descricao") ||
      "A detalhar com o técnico.";

    const bairro = valor("bairro") || "A combinar";

    const tipo = valor("tipo") === "remoto"
      ? "Remoto"
      : "Presencial";

    const emissao = new Date().toLocaleString("pt-BR");

    const linhas = [

      "AC TECH — ORÇAMENTO ESTIMADO",

      "Protocolo: " + protocoloAtual,

      "Emissão: " + emissao,

      "",

      "DADOS DO CLIENTE",

      "Nome: " + valor("nome"),

      "WhatsApp: " + valor("telefone"),

      "Cidade: " + valor("cidade"),

      "Bairro: " + bairro,

      "",

      "ATENDIMENTO",

      "Tipo: " + tipo,

      "Data pretendida: " + dataBR(valor("data")),

      "Horário: " + valor("horario"),

      "Pagamento: " + valor("pagamento"),

      "",

      "SERVIÇOS SOLICITADOS",

      ...itens().map(s =>

        s.qtd + " × " +
        s.nome + ": " +
        (s.inicial ? "a partir de " : "") +
        moeda(s.preco * s.qtd)

      ),

      "",

      "RESUMO FINANCEIRO",

      "Subtotal: " + moeda(c.subtotal),

      "Complemento do mínimo: " + moeda(c.complemento),

      "Mão de obra: " + moeda(c.mao),

      "Distância total: " +
        c.distancia.toLocaleString("pt-BR") + " km",

      "Taxa por km: " + moeda(CONFIG.valorKm),

      "Deslocamento: " + moeda(c.deslocamento),

      "",

      "TOTAL ESTIMADO: " + moeda(c.total),

      "",

      "DESCRIÇÃO",

      descricao,

      "",

      "OBSERVAÇÕES",

      "Peças e materiais não inclusos.",

      "Valores e distância sujeitos à confirmação.",

      "Validade da estimativa: 7 dias.",

      "A solicitação não confirma o agendamento.",

      "",

      "AC TECH",

      "Redes • Manutenção • Tecnologia",

      "Instagram: @ac_tech.info"

    ];

    mensagemAtual = linhas.join("\n");

    $("previa").textContent = mensagemAtual;

    $("textoImpressao").textContent = mensagemAtual;

    // DOCUMENTO PARA IMPRESSÃO

    $("printProtocolo").textContent =

      "Protocolo: " + protocoloAtual +
      " | Emissão: " + emissao;

    $("printCliente").replaceChildren(

      criar(
        "p",
        "",
        "Cliente: " + valor("nome") +
        " · WhatsApp: " + valor("telefone")
      ),

      criar(
        "p",
        "",
        "Local: " + valor("cidade") +
        " / " + bairro + " · " + tipo
      ),

      criar(
        "p",
        "",
        "Preferência: " + dataBR(valor("data")) +
        " · " + valor("horario") +
        " · Pagamento: " + valor("pagamento")
      )

    );

    $("printItens").replaceChildren();

    itens().forEach(s => {

      const tr = criar("tr");

      [

        s.nome + (s.inicial ? " (a partir de)" : ""),
        s.qtd,
        moeda(s.preco),
        moeda(s.preco * s.qtd)

      ].forEach(v => {

        tr.append(criar("td", "", v));

      });

      $("printItens").append(tr);

    });

    $("printResumo").replaceChildren(

      criar(
        "p",
        "",
        "Subtotal: " + moeda(c.subtotal) +
        " · Complemento mínimo: " +
        moeda(c.complemento)
      ),

      criar(
        "p",
        "",
        "Deslocamento: " + c.distancia +
        " km × " + moeda(CONFIG.valorKm) +
        " = " + moeda(c.deslocamento)
      ),

      criar(
        "strong",
        "print-total",
        "TOTAL ESTIMADO: " + moeda(c.total)
      )

    );

    $("printDescricao").replaceChildren(

      criar("h3", "", "Descrição"),

      criar("p", "", descricao)

    );

    // INTEGRACAO COM WHATSAPP

    $("enviar").href =

      "https://wa.me/" +
      CONFIG.whatsapp +
      "?text=" +
      encodeURIComponent(mensagemAtual);

    $("feedback").textContent = "";

    abrirModal();

  }

  // 19 - COPIAR ORÇAMENTO

  async function copiar() {

    if (!mensagemAtual) {
      return;
    }

    try {

      await navigator.clipboard.writeText(mensagemAtual);

      $("feedback").textContent = "✓ Orçamento copiado.";

    } catch (e) {

      const campo = criar("textarea");

      campo.value = mensagemAtual;

      $("modal").append(campo);

      campo.select();

      let sucesso = false;

      try {

        sucesso = document.execCommand("copy");

      } catch (e) {}

      campo.remove();

      $("feedback").textContent = sucesso

        ? "✓ Orçamento copiado."

        : "Selecione e copie o texto da prévia manualmente.";

    }

  }

  // 20 - AC TECH IA

  function recomendar(pergunta) {

    const q = normalizar(pergunta);

    const regras = [

      [
        /impress|scanner|toner/,
        "Podemos avaliar a conexão e a configuração da impressora.",
        ["impressora", "diagnostico"]
      ],

      [
        /wifi|wi-fi|roteador|internet|rede|sinal|repetidor/,
        "Confirme se o problema ocorre em todos os dispositivos. Podemos avaliar roteador e alcance.",
        ["roteador", "repetidor", "apconfig"]
      ],

      [
        /lento|trav|demora|ssd|memoria|ram|upgrade/,
        "A lentidão pode ter várias causas. Recomendamos diagnóstico antes de comprar componentes.",
        ["diagnostico", "ssd", "ram"]
      ],

      [
        /limpez|poeira|esquent|aquec/,
        "Evite utilizar equipamento superaquecendo. A limpeza preventiva ou avaliação pode ajudar.",
        ["pc", "notebook", "diagnostico"]
      ],

      [
        /format|windows|driver|sistema|software/,
        "Proteja seus arquivos antes de formatar. Podemos avaliar o sistema e os drivers.",
        ["formatacao", "drivers"]
      ],

      [
        /remoto|online/,
        "Suporte remoto para problemas compatíveis, sem deslocamento.",
        ["remoto"]
      ],

      [
        /preco|valor|orcamento/,
        "Consulte o catálogo. Mão de obra mínima de R$ 50, peças separadas.",
        ["diagnostico"]
      ]

    ];

    const r = regras.find(x => x[0].test(q)) ||

      [
        null,
        "Recomendamos avaliação técnica para identificar o problema.",
        ["diagnostico"]
      ];

    const area = $("respostaIA");

    area.replaceChildren(

      criar("p", "", r[1])

    );

    r[2].forEach(id => {

      const s = servico(id);

      const b = botao(

        s.nome + " · " + moeda(s.preco),

        "outline",

        "adicionar",

        id

      );

      b.style.margin = "4px";

      area.append(b);

    });

  }

  // 21 - TEMA CLARO E ESCURO

  function tema(escuro) {

    document.body.classList.toggle("dark", escuro);

    $("tema").textContent = escuro ? "☀" : "☾";

    $("tema").setAttribute(

      "aria-pressed",

      String(escuro)

    );

    $("tema").setAttribute(

      "aria-label",

      escuro
        ? "Ativar modo claro"
        : "Ativar modo escuro"

    );

  }

  // 22 - MENU RESPONSIVO

  function menu(aberto) {

    $("menu").classList.toggle("open", aberto);

    $("menuBtn").textContent = aberto ? "✕" : "☰";

    $("menuBtn").setAttribute(

      "aria-expanded",

      String(aberto)

    );

    $("menuBtn").setAttribute(

      "aria-label",

      aberto ? "Fechar menu" : "Abrir menu"

    );

  }

  // 23 - INICIALIZAÇÃO DO SISTEMA

  function iniciar() {

    const obrigatorios = [

      "menu", "menuBtn", "tema",
      "busca", "categorias", "catalogo",
      "resultadoBusca", "listaPacotes",
      "carrinho", "limpar", "resumo",
      "formulario", "nome", "telefone",
      "cidade", "bairro", "tipo",
      "campoKm", "km", "data", "horario",
      "pagamento", "descricao", "contador",
      "consentimento", "erro",
      "quantidadeFlutuante", "totalFlutuante",
      "notificacao", "modal", "fechar",
      "previa", "enviar", "copiar",
      "imprimir", "feedback", "textoImpressao",
      "ano", "printProtocolo", "printCliente",
      "printItens", "printResumo",
      "printDescricao", "pergunta", "respostaIA"

    ];

    const faltando = obrigatorios.filter(id => !$(id));

    if (faltando.length) {

      console.error(
        "HTML incompatível. IDs ausentes:",
        faltando
      );

      return;

    }

    if (!valor("descricao")) {

      $("descricao").value = "";

    }

    $("ano").textContent = new Date().getFullYear();

    $("data").min = hoje();

    tema(ler(CONFIG.tema) !== "light");

    carregar();

    renderCategorias();

    renderCatalogo();

    renderPacotes();

    atualizarTipo();

    contador();

    // 24 - EVENTOS DO CATÁLOGO

    document.addEventListener("click", e => {

      const b = e.target.closest("button[data-acao]");

      if (!b || b.disabled) {

        return;

      }

      const id = b.dataset.id;

      switch (b.dataset.acao) {

        case "adicionar":

          adicionar(id);

          break;

        case "menos":

          alterar(id, -1);

          break;

        case "mais":

          alterar(id, 1);

          break;

        case "remover":

          carrinho.delete(id);

          renderCarrinho();

          break;

        case "categoria":

          categoriaAtual = id;

          renderCategorias();

          renderCatalogo();

          break;

      }

    });

    // 25 - EVENTOS DE PESQUISA E CARRINHO

    ouvir("busca", "input", renderCatalogo);

    ouvir("ordenar", "change", renderCatalogo);

    ouvir("tipo", "change", atualizarTipo);

    ouvir("km", "input", () => {

      renderResumo();

      salvar();

    });

    ouvir("limpar", "click", () => {

      if (
        carrinho.size &&
        confirm("Deseja limpar o carrinho?")
      ) {

        carrinho.clear();

        renderCarrinho();

        avisar("Carrinho limpo.");

      }

    });

    // 26 - EVENTOS DO FORMULÁRIO

    ouvir("telefone", "input", mascara);

    ouvir("descricao", "input", contador);

    ouvir("formulario", "submit", gerarOrcamento);

    ouvir("formulario", "input", () => {

      protocoloAtual = "";

      $("erro").textContent = "";

    });

    ouvir("formulario", "change", () => {

      protocoloAtual = "";

    });

    // 27 - EVENTOS DE TEMA E MENU

    ouvir("tema", "click", () => {

      const escuro = !document.body
        .classList.contains("dark");

      tema(escuro);

      gravar(
        CONFIG.tema,
        escuro ? "dark" : "light"
      );

    });

    ouvir("menuBtn", "click", () => {

      menu(!$("menu").classList.contains("open"));

    });

    $("menu")
      .querySelectorAll("a")
      .forEach(a => {

        a.addEventListener("click", () => menu(false));

      });

    // 28 - EVENTOS DO ORÇAMENTO

    ouvir("fechar", "click", fecharModal);

    ouvir("modal", "click", e => {

      if (e.target === $("modal")) {

        fecharModal();

      }

    });

    ouvir("copiar", "click", copiar);

    ouvir("imprimir", "click", () => {

      if (mensagemAtual) {

        window.print();

      }

    });

    ouvir("enviar", "click", () => {

      $("feedback").textContent =

        "Confirme o envio dentro do WhatsApp.";

    });

    // 29 - EVENTOS DO ASSISTENTE

    ouvir("assistenteForm", "submit", e => {

      e.preventDefault();

      recomendar(valor("pergunta"));

    });

    document
      .querySelectorAll("[data-pergunta]")
      .forEach(b => {

        b.addEventListener("click", () => {

          $("pergunta").value = b.dataset.pergunta;

          recomendar(b.dataset.pergunta);

        });

      });

    // 30 - PRIVACIDADE E LIMPEZA DE DADOS

    ouvir("limparDados", "click", () => {

      if (
        !confirm("Limpar carrinho e tema deste navegador?")
      ) {

        return;

      }

      try {

        localStorage.removeItem(CONFIG.storage);

        localStorage.removeItem(CONFIG.tema);

      } catch (e) {}

      location.reload();

    });

    // 31 - ACESSIBILIDADE POR TECLADO

    document.addEventListener("keydown", e => {

      if (e.key === "Escape") {

        if (!$("modal").hidden) {

          fecharModal();

        }

        menu(false);

      }

      if (e.key === "Tab" && !$("modal").hidden) {

        const f = [

          ...$("modal").querySelectorAll(
            "button:not(:disabled),a[href],input"
          )

        ].filter(x => !x.closest("[hidden]"));

        if (!f.length) {

          return;

        }

        if (
          e.shiftKey &&
          document.activeElement === f[0]
        ) {

          e.preventDefault();

          f[f.length - 1].focus();

        } else if (
          !e.shiftKey &&
          document.activeElement === f[f.length - 1]
        ) {

          e.preventDefault();

          f[0].focus();

        }

      }

    });

    console.info(
      "AC TECH 5.0.1 inicializada com sucesso."
    );

  }

  // 32 - CARREGAMENTO SEGURO

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      iniciar,

      { once: true }

    );

  } else {

    iniciar();

  }

})();

/* ==========================================
   AC TECH 5.0.1 - PROFESSIONAL EDITION
   FIM DO CÓDIGO OFICIAL JAVASCRIPT
========================================== */
