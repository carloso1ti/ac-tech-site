
"use strict";

/* ==========================================
   AC TECH 4.3 PRO - STABILITY EDITION
   CODIGO OFICIAL JAVASCRIPT
========================================== */

(function () {

  // 01 - CONFIGURACOES

  const CONFIG = {
    empresa: "AC TECH",
    whatsapp: "5584994192821",
    instagram: "ac_tech.info",
    minimo: 50,
    valorKm: 3.00,
    storage: "ac-tech-carrinho-v42"
  };

  // 02 - TABELA OFICIAL DE PRECOS

  const SERVICOS = [

    ["diagnostico", "Diagnóstico técnico",
      "Manutenção", 50,
      "Avaliação inicial do equipamento.", "serviço", false],

    ["pc", "Limpeza preventiva de computador",
      "Manutenção", 120,
      "Higienização preventiva do desktop.", "serviço", false],

    ["notebook", "Limpeza preventiva de notebook",
      "Manutenção", 100,
      "Higienização preventiva do notebook.", "serviço", false],

    ["corretiva", "Manutenção corretiva",
      "Manutenção", 150,
      "Reparo após avaliação técnica.", "serviço", true],

    ["formatacao", "Formatação e configuração",
      "Software", 80,
      "Instalação e configuração do sistema.", "serviço", false],

    ["drivers", "Instalação de drivers",
      "Software", 30,
      "Configuração de drivers compatíveis.", "serviço", false],

    ["montagem", "Montagem de computador",
      "Hardware", 150,
      "Montagem dos componentes fornecidos.", "serviço", false],

    ["ssd", "Instalação de SSD ou HD",
      "Hardware", 50,
      "Instalação física do armazenamento.", "unidade", false],

    ["ram", "Instalação de memória RAM",
      "Hardware", 15,
      "Instalação de memória compatível.", "unidade", false],

    ["fonte", "Substituição de fonte",
      "Hardware", 50,
      "Troca da fonte de alimentação.", "unidade", false],

    ["impressora", "Configuração de impressora",
      "Suporte", 80,
      "Instalação e configuração de impressora.", "unidade", false],

    ["roteador", "Configuração de roteador",
      "Redes", 80,
      "Configuração de rede e Wi-Fi.", "unidade", false],

    ["repetidor", "Configuração de repetidor Wi-Fi",
      "Redes", 50,
      "Configuração do repetidor de sinal.", "unidade", false],

    ["apconfig", "Configuração de access point",
      "Redes", 60,
      "Configuração lógica do equipamento.", "unidade", false],

    ["apinst", "Instalação física de access point",
      "Redes", 100,
      "Instalação conforme avaliação do local.", "unidade", true],

    ["rj45", "Crimpagem RJ45",
      "Redes", 10,
      "Mão de obra por conector.", "conector", false],

    ["ponto", "Instalação de ponto de rede",
      "Redes", 80,
      "Instalação conforme avaliação do cabeamento.", "ponto", true],

    ["remoto", "Suporte técnico remoto",
      "Suporte", 50,
      "Atendimento remoto por hora.", "hora", false],

    ["presencial", "Suporte técnico presencial",
      "Suporte", 60,
      "Atendimento presencial por hora.", "hora", false],

    ["pacotepc", "PC Essencial",
      "Pacotes", 150,
      "Limpeza de computador + formatação.", "pacote", false],

    ["pacotenote", "Notebook Plus",
      "Pacotes", 170,
      "Limpeza de notebook + formatação.", "pacote", false],

    ["pacotewifi", "Wi-Fi Residencial",
      "Pacotes", 95,
      "Configuração de roteador + repetidor.", "pacote", false],

    ["pacoteupgrade", "Upgrade Performance",
      "Pacotes", 170,
      "Instalação de SSD + RAM + formatação.", "pacote", false]

  ].map(function (item) {

    return {
      id: item[0],
      nome: item[1],
      categoria: item[2],
      preco: item[3],
      descricao: item[4],
      unidade: item[5],
      inicial: item[6]
    };

  });

  // 03 - COMPOSICAO DOS PACOTES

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
  let focoAnterior = null;

  // 04 - FUNCOES AUXILIARES

  function $(id) {
    return document.getElementById(id);
  }

  function valor(id) {
    return $(id).value.trim();
  }

  function moeda(numero) {
    return Number(numero).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function arredondar(numero) {
    return Math.round(
      (numero + Number.EPSILON) * 100
    ) / 100;
  }

  function normalizar(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function buscarServico(id) {
    return SERVICOS.find(function (s) {
      return s.id === id;
    });
  }

  function criar(tag, classe, texto) {

    const elemento = document.createElement(tag);

    if (classe) {
      elemento.className = classe;
    }

    if (texto !== undefined) {
      elemento.textContent = String(texto);
    }

    return elemento;
  }

  function criarBotao(texto, classe, acao, id) {

    const b = criar("button", classe, texto);

    b.type = "button";

    b.dataset.acao = acao;

    if (id !== undefined) {
      b.dataset.id = id;
    }

    return b;
  }

  function ouvir(id, evento, funcao) {

    const elemento = $(id);

    if (elemento) {
      elemento.addEventListener(evento, funcao);
    }
  }

  // 05 - NOTIFICACOES

  function notificar(texto) {

    const aviso = $("notificacao");

    if (!aviso) {
      return;
    }

    aviso.textContent = texto;

    aviso.hidden = false;

    clearTimeout(timerAviso);

    timerAviso = setTimeout(function () {
      aviso.hidden = true;
    }, 2800);
  }

  // 06 - SALVAR CARRINHO

  function salvarCarrinho() {

    try {

      const dados = {
        itens: Array.from(carrinho.entries()),
        tipo: $("tipo").value,
        km: $("km").value
      };

      localStorage.setItem(
        CONFIG.storage,
        JSON.stringify(dados)
      );

    } catch (erro) {

      console.warn(
        "Não foi possível salvar o carrinho.",
        erro
      );
    }
  }

  // 07 - RECUPERAR CARRINHO

  function carregarCarrinho() {

    try {

      const salvo = localStorage.getItem(CONFIG.storage);

      if (!salvo) {
        return;
      }

      const dados = JSON.parse(salvo);

      if (!dados || typeof dados !== "object") {
        return;
      }

      if (
        dados.tipo === "remoto" ||
        dados.tipo === "presencial"
      ) {
        $("tipo").value = dados.tipo;
      }

      if (
        typeof dados.km === "string" &&
        dados.km !== "" &&
        Number.isFinite(Number(dados.km)) &&
        Number(dados.km) >= 0 &&
        Number(dados.km) <= 500
      ) {
        $("km").value = dados.km;
      }

      if (Array.isArray(dados.itens)) {

        dados.itens.forEach(function (item) {

          if (!Array.isArray(item)) {
            return;
          }

          const id = item[0];
          const qtd = Number(item[1]);
          const servico = buscarServico(id);

          if (
            servico &&
            compativel(servico) &&
            Number.isInteger(qtd) &&
            qtd > 0 &&
            qtd <= 99
          ) {
            carrinho.set(id, qtd);
          }
        });
      }

    } catch (erro) {

      console.warn(
        "Carrinho anterior inválido ou indisponível.",
        erro
      );

      carrinho.clear();
    }
  }

  // 08 - TIPO DE ATENDIMENTO

  function compativel(servico) {

    const remoto = $("tipo").value === "remoto";

    return remoto
      ? servico.id === "remoto"
      : servico.id !== "remoto";
  }

  function atualizarTipo() {

    const remoto = $("tipo").value === "remoto";

    $("campoKm").hidden = remoto;

    $("km").disabled = remoto;

    $("km").required = !remoto;

    let removidos = 0;

    Array.from(carrinho.keys()).forEach(function (id) {

      const servico = buscarServico(id);

      if (!servico || !compativel(servico)) {

        carrinho.delete(id);

        removidos++;
      }
    });

    if (removidos > 0) {
      notificar("Serviços incompatíveis foram removidos.");
    }

    renderCarrinho();
  }

  // 09 - ADICIONAR AO ORCAMENTO

  function adicionarServico(id) {

    const servico = buscarServico(id);

    if (!servico) {
      return;
    }

    if (!compativel(servico)) {

      const novoTipo = id === "remoto"
        ? "remoto"
        : "presencial";

      if (
        carrinho.size > 0 &&
        !window.confirm(
          "Alterar para atendimento " +
          novoTipo +
          "? Os serviços incompatíveis serão removidos."
        )
      ) {
        return;
      }

      $("tipo").value = novoTipo;

      atualizarTipo();
    }

    const componentes = PACOTES[id] || [];

    const repetido = componentes.some(function (item) {
      return carrinho.has(item);
    });

    const dentroDePacote = Array.from(
      carrinho.keys()
    ).some(function (item) {
      return (PACOTES[item] || []).includes(id);
    });

    if (repetido || dentroDePacote) {

      if (
        !window.confirm(
          "Este serviço já pode estar incluído em um pacote. " +
          "Deseja adicionar mesmo assim?"
        )
      ) {
        return;
      }
    }

    const quantidade = carrinho.get(id) || 0;

    if (quantidade >= 99) {
      notificar("Quantidade máxima atingida.");
      return;
    }

    carrinho.set(id, quantidade + 1);

    renderCarrinho();

    notificar("✓ " + servico.nome + " adicionado.");
  }

  // 10 - FILTROS

  function renderCategorias() {

    const categorias = [
      "",
      ...new Set(SERVICOS.map(function (s) {
        return s.categoria;
      }))
    ];

    const area = $("categorias");

    area.textContent = "";

    categorias.forEach(function (categoria) {

      const texto = categoria
        ? (ICONES[categoria] || "") + " " + categoria
        : "Todos os serviços";

      const classe =
        "category-tab" +
        (categoria === categoriaAtual ? " active" : "");

      const botao = criarBotao(
        texto,
        classe,
        "categoria",
        categoria
      );

      botao.setAttribute(
        "aria-pressed",
        String(categoria === categoriaAtual)
      );

      area.appendChild(botao);
    });
  }

  // 11 - CATALOGO

  function renderCatalogo() {

    const pesquisa = normalizar(valor("busca"));

    const lista = SERVICOS.filter(function (s) {

      const categoriaOk =
        !categoriaAtual ||
        s.categoria === categoriaAtual;

      const pesquisaOk = normalizar(
        s.nome + " " +
        s.descricao + " " +
        s.categoria
      ).includes(pesquisa);

      return categoriaOk && pesquisaOk;
    });

    const area = $("catalogo");

    area.textContent = "";

    $("resultadoBusca").textContent =
      lista.length + " serviço(s) encontrado(s).";

    lista.forEach(function (s) {

      const card = criar("article", "service");

      card.dataset.category = s.categoria;

      card.appendChild(
        criar("span", "service-symbol",
          ICONES[s.categoria] || "+")
      );

      card.appendChild(
        criar("span", "service-category", s.categoria)
      );

      card.appendChild(
        criar("h3", "", s.nome)
      );

      card.appendChild(
        criar("p", "", s.descricao)
      );

      card.appendChild(
        criar("div", "price", moeda(s.preco))
      );

      card.appendChild(
        criar(
          "div",
          "price-label",
          (s.inicial ? "A partir de · " : "") +
          "Por " + s.unidade
        )
      );

      card.appendChild(
        criarBotao(
          "+ Adicionar ao orçamento",
          "btn",
          "adicionar",
          s.id
        )
      );

      area.appendChild(card);
    });

    if (!lista.length) {

      area.appendChild(
        criar(
          "p",
          "muted",
          "Nenhum serviço encontrado."
        )
      );
    }
  }

  // 12 - COMPARAR PACOTES

  function renderPacotes() {

    const area = $("listaPacotes");

    area.textContent = "";

    SERVICOS.filter(function (s) {
      return s.categoria === "Pacotes";
    }).forEach(function (s) {

      const componentes = PACOTES[s.id] || [];

      const separado = componentes.reduce(
        function (total, id) {

          const servico = buscarServico(id);

          return total + (
            servico ? servico.preco : 0
          );
        },
        0
      );

      const economia = separado - s.preco;

      const card = criar("article", "package-card");

      card.appendChild(
        criar("span", "service-symbol", "✦")
      );

      card.appendChild(
        criar("h3", "", s.nome)
      );

      card.appendChild(
        criar("p", "", s.descricao)
      );

      card.appendChild(
        criar(
          "p",
          "muted",
          "Separadamente: " + moeda(separado)
        )
      );

      if (economia > 0) {

        card.appendChild(
          criar(
            "span",
            "saving",
            "Economize " + moeda(economia)
          )
        );
      }

      card.appendChild(
        criar("div", "price", moeda(s.preco))
      );

      card.appendChild(
        criarBotao(
          "Selecionar pacote",
          "btn",
          "adicionar",
          s.id
        )
      );

      area.appendChild(card);
    });
  }

  // 13 - LISTA DO CARRINHO

  function itensCarrinho() {

    return SERVICOS.filter(function (s) {

      return carrinho.has(s.id);

    }).map(function (s) {

      return Object.assign({}, s, {
        qtd: carrinho.get(s.id)
      });
    });
  }

  // 14 - ALTERAR QUANTIDADES

  function alterarQuantidade(id, alteracao) {

    if (!carrinho.has(id)) {
      return;
    }

    const novaQuantidade =
      carrinho.get(id) + alteracao;

    if (novaQuantidade <= 0) {

      carrinho.delete(id);

    } else {

      carrinho.set(
        id,
        Math.min(99, novaQuantidade)
      );
    }

    renderCarrinho();
  }

  // 15 - REMOVER SERVICO

  function removerServico(id) {

    carrinho.delete(id);

    renderCarrinho();

    notificar("Serviço removido.");
  }

  // 16 - RENDERIZAR CARRINHO

  function renderCarrinho() {

    const area = $("carrinho");

    area.textContent = "";

    const lista = itensCarrinho();

    lista.forEach(function (s) {

      const row = criar("div", "cart-row");

      const info = criar("div");

      info.appendChild(
        criar("strong", "", s.nome)
      );

      info.appendChild(
        criar(
          "div",
          "muted",
          moeda(s.preco) +
          " × " + s.qtd +
          " = " + moeda(s.preco * s.qtd)
        )
      );

      const controles = criar("div", "quantity");

      const menos = criarBotao(
        "−", "outline", "menos", s.id
      );

      menos.setAttribute(
        "aria-label", "Reduzir " + s.nome
      );

      const mais = criarBotao(
        "+", "outline", "mais", s.id
      );

      mais.setAttribute(
        "aria-label", "Aumentar " + s.nome
      );

      const remover = criarBotao(
        "Remover", "outline", "remover", s.id
      );

      controles.appendChild(menos);

      controles.appendChild(
        criar("span", "", s.qtd)
      );

      controles.appendChild(mais);

      controles.appendChild(remover);

      row.appendChild(info);

      row.appendChild(controles);

      area.appendChild(row);
    });

    if (!lista.length) {

      area.appendChild(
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

    salvarCarrinho();
  }

  // 17 - CALCULO FINANCEIRO

  function calcular() {

    const lista = itensCarrinho();

    const subtotal = arredondar(
      lista.reduce(function (total, s) {
        return total + s.preco * s.qtd;
      }, 0)
    );

    const complemento = lista.length
      ? Math.max(0, CONFIG.minimo - subtotal)
      : 0;

    const mao = arredondar(
      subtotal + complemento
    );

    const remoto = $("tipo").value === "remoto";

    const km = Number($("km").value);

    const distanciaValida = remoto || (
      $("km").value.trim() !== "" &&
      Number.isFinite(km) &&
      km >= 0 &&
      km <= 500 &&
      $("km").validity.valid
    );

    const distancia =
      remoto || !distanciaValida
        ? 0
        : arredondar(km * 2);

    const deslocamento = lista.length
      ? arredondar(distancia * CONFIG.valorKm)
      : 0;

    return {
      subtotal: subtotal,
      complemento: complemento,
      mao: mao,
      distancia: distancia,
      distanciaValida: distanciaValida,
      deslocamento: deslocamento,
      total: arredondar(mao + deslocamento)
    };
  }

  // 18 - RESUMO DO ORCAMENTO

  function renderResumo() {

    const c = calcular();

    const area = $("resumo");

    area.textContent = "";

    function linha(titulo, texto) {

      const row = criar("div", "line");

      row.appendChild(
        criar("span", "", titulo)
      );

      row.appendChild(
        criar("strong", "", texto)
      );

      area.appendChild(row);
    }

    linha("Serviços", moeda(c.subtotal));

    linha(
      "Complemento do mínimo",
      moeda(c.complemento)
    );

    linha(
      "Mão de obra",
      moeda(c.mao)
    );

    linha(
      "Distância ida + volta",
      c.distanciaValida
        ? c.distancia.toLocaleString("pt-BR") + " km"
        : "A informar"
    );

    linha(
      "Deslocamento",
      c.distanciaValida
        ? moeda(c.deslocamento)
        : "A calcular"
    );

    const total = criar("div", "total");

    total.appendChild(
      criar(
        "small",
        "",
        c.distanciaValida
          ? "TOTAL ESTIMADO"
          : "SUBTOTAL SEM DESLOCAMENTO"
      )
    );

    total.appendChild(
      criar("strong", "", moeda(c.total))
    );

    total.appendChild(
      criar(
        "small",
        "",
        "Sujeito à confirmação da AC TECH."
      )
    );

    area.appendChild(total);

    atualizarFlutuante();
  }

  // 19 - CARRINHO FLUTUANTE

  function atualizarFlutuante() {

    const quantidade = itensCarrinho().reduce(
      function (total, s) {
        return total + s.qtd;
      }, 0
    );

    const c = calcular();

    $("quantidadeFlutuante").textContent =
      quantidade +
      (quantidade === 1 ? " item" : " itens");

    $("totalFlutuante").textContent =
      moeda(c.total) +
      (
        quantidade && !c.distanciaValida
          ? " + desloc."
          : ""
      );
  }

  // 20 - EVENTOS DE CLIQUE CENTRALIZADOS

  function tratarClique(evento) {

    if (!(evento.target instanceof Element)) {
      return;
    }

    const botao = evento.target.closest(
      "button[data-acao]"
    );

    if (!botao || botao.disabled) {
      return;
    }

    const acao = botao.dataset.acao;

    const id = botao.dataset.id || "";

    switch (acao) {

      case "adicionar":
        adicionarServico(id);
        break;

      case "remover":
        removerServico(id);
        break;

      case "mais":
        alterarQuantidade(id, 1);
        break;

      case "menos":
        alterarQuantidade(id, -1);
        break;

      case "categoria":

        categoriaAtual = id;

        renderCategorias();

        renderCatalogo();

        break;
    }
  }

  // 21 - LIMPAR CARRINHO

  function limparCarrinho() {

    if (!carrinho.size) {
      return;
    }

    if (!window.confirm("Deseja limpar o carrinho?")) {
      return;
    }

    carrinho.clear();

    renderCarrinho();

    notificar("Carrinho limpo.");
  }

  // 22 - MASCARA DE TELEFONE

  function mascaraTelefone() {

    const campo = $("telefone");

    const numero = campo.value
      .replace(/\D/g, "")
      .slice(0, 11);

    if (numero.length <= 2) {

      campo.value = numero;

    } else if (numero.length <= 6) {

      campo.value =
        "(" + numero.slice(0, 2) + ") " +
        numero.slice(2);

    } else {

      const corte = numero.length === 11
        ? 7
        : 6;

      campo.value =
        "(" + numero.slice(0, 2) + ") " +
        numero.slice(2, corte) + "-" +
        numero.slice(corte);
    }

    campo.setCustomValidity("");
  }

  // 23 - CONTADOR DE CARACTERES

  function atualizarContador() {

    $("contador").textContent =
      $("descricao").value.length +
      " / 1000 caracteres";
  }

  // 24 - DATAS

  function dataLocal() {

    const agora = new Date();

    return [
      agora.getFullYear(),
      String(agora.getMonth() + 1).padStart(2, "0"),
      String(agora.getDate()).padStart(2, "0")
    ].join("-");
  }

  function formatarData(data) {

    if (!data) {
      return "A combinar";
    }

    const partes = data.split("-");

    return partes[2] + "/" +
      partes[1] + "/" +
      partes[0];
  }

  // 25 - PROTOCOLO COM FALLBACK

  function gerarProtocolo() {

    let codigo;

    try {

      if (
        window.crypto &&
        window.crypto.getRandomValues
      ) {

        codigo = window.crypto
          .getRandomValues(new Uint32Array(1))[0]
          .toString(16)
          .toUpperCase()
          .padStart(8, "0");

      } else {

        codigo = Date.now()
          .toString(36)
          .toUpperCase();
      }

    } catch (erro) {

      codigo = Date.now()
        .toString(36)
        .toUpperCase();
    }

    return "ACT-" +
      dataLocal().replace(/-/g, "") +
      "-" + codigo;
  }

  // 26 - ABRIR E FECHAR ORCAMENTO

  function abrirModal() {

    focoAnterior = document.activeElement;

    $("modal").hidden = false;

    document.body.style.overflow = "hidden";

    $("fechar").focus();
  }

  function fecharModal() {

    $("modal").hidden = true;

    document.body.style.overflow = "";

    if (
      focoAnterior &&
      typeof focoAnterior.focus === "function"
    ) {

      focoAnterior.focus();
    }
  }

  // 27 - GERAR ORCAMENTO

  function gerarOrcamento(evento) {

    evento.preventDefault();

    $("erro").textContent = "";

    if (!carrinho.size) {

      $("erro").textContent =
        "Adicione pelo menos um serviço.";

      return;
    }

    const obrigatorios = [
      "nome",
      "telefone",
      "cidade",
      "bairro",
      "descricao"
    ];

    if (obrigatorios.some(function (id) {
      return !valor(id);
    })) {

      $("erro").textContent =
        "Preencha todos os campos obrigatórios.";

      return;
    }

    const numero = valor("telefone")
      .replace(/\D/g, "");

    if (![10, 11].includes(numero.length)) {

      $("telefone").setCustomValidity(
        "Informe um telefone válido com DDD."
      );

      $("telefone").reportValidity();

      return;
    }

    if (!$("consentimento").checked) {

      $("erro").textContent =
        "Autorize o compartilhamento dos dados.";

      return;
    }

    if (
      valor("data") &&
      valor("data") < dataLocal()
    ) {

      $("erro").textContent =
        "Escolha uma data atual ou futura.";

      return;
    }

    if (itensCarrinho().some(function (s) {
      return !compativel(s);
    })) {

      $("erro").textContent =
        "Revise o tipo de atendimento.";

      return;
    }

    const c = calcular();

    if (!c.distanciaValida) {

      $("erro").textContent =
        "Informe corretamente a distância de ida.";

      return;
    }

    if (!$("formulario").checkValidity()) {

      $("formulario").reportValidity();

      return;
    }

    if (!protocoloAtual) {

      protocoloAtual = gerarProtocolo();
    }

    const linhas = [

      "AC TECH — ORÇAMENTO ESTIMADO",

      "Protocolo: " + protocoloAtual,

      "Emissão: " +
        new Date().toLocaleString("pt-BR"),

      "",

      "DADOS DO CLIENTE",

      "Nome: " + valor("nome"),

      "WhatsApp: " + valor("telefone"),

      "Cidade: " + valor("cidade"),

      "Bairro: " + valor("bairro"),

      "",

      "ATENDIMENTO",

      "Tipo: " + valor("tipo"),

      "Data pretendida: " +
        formatarData(valor("data")),

      "Horário: " + valor("horario"),

      "Pagamento: " + valor("pagamento"),

      "",

      "SERVIÇOS SOLICITADOS"

    ];

    itensCarrinho().forEach(function (s) {

      linhas.push(

        s.qtd + " × " +
        s.nome + ": " +
        (s.inicial ? "a partir de " : "") +
        moeda(s.preco * s.qtd)

      );
    });

    linhas.push(

      "",

      "RESUMO FINANCEIRO",

      "Subtotal: " + moeda(c.subtotal),

      "Complemento do mínimo: " +
        moeda(c.complemento),

      "Mão de obra: " + moeda(c.mao),

      "Distância total: " +
        c.distancia.toLocaleString("pt-BR") + " km",

      "Taxa por km: " +
        moeda(CONFIG.valorKm),

      "Deslocamento: " +
        moeda(c.deslocamento),

      "",

      "TOTAL ESTIMADO: " +
        moeda(c.total),

      "",

      "DESCRIÇÃO",

      valor("descricao"),

      "",

      "OBSERVAÇÕES",

      "Peças e materiais não inclusos.",

      "Valores e distância sujeitos à confirmação.",

      "A solicitação não confirma o agendamento.",

      "",

      "AC TECH",

      "Redes • Manutenção • Tecnologia",

      "Instagram: @" + CONFIG.instagram

    );

    mensagemAtual = linhas.join("\n");

    $("previa").textContent = mensagemAtual;

    $("textoImpressao").textContent = mensagemAtual;

    // LINK DIRETO, SEM WINDOW.OPEN

    $("enviar").href =
      "https://wa.me/" +
      CONFIG.whatsapp +
      "?text=" +
      encodeURIComponent(mensagemAtual);

    $("feedback").textContent = "";

    abrirModal();
  }

  // 28 - COPIAR ORCAMENTO

  async function copiarOrcamento() {

    if (!mensagemAtual) {
      return;
    }

    try {

      if (
        !navigator.clipboard ||
        !navigator.clipboard.writeText
      ) {
        throw new Error("Clipboard indisponível");
      }

      await navigator.clipboard.writeText(
        mensagemAtual
      );

      $("feedback").textContent =
        "✓ Orçamento copiado.";

    } catch (erro) {

      const campo = document.createElement("textarea");

      campo.value = mensagemAtual;

      campo.style.position = "fixed";

      campo.style.left = "-9999px";

      $("modal").appendChild(campo);

      campo.select();

      let copiado = false;

      try {

        copiado = document.execCommand("copy");

      } catch (e) {

        copiado = false;
      }

      campo.remove();

      $("feedback").textContent = copiado
        ? "✓ Orçamento copiado."
        : "Selecione e copie o texto manualmente.";
    }
  }

  // 29 - IMPRIMIR ORCAMENTO

  function imprimirOrcamento() {

    if (!mensagemAtual) {
      return;
    }

    window.print();
  }

  // 30 - MODO CLARO E ESCURO

  function aplicarTema(escuro) {

    document.body.classList.toggle(
      "dark", escuro
    );

    $("tema").textContent = escuro
      ? "☀"
      : "☾";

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

  function alternarTema() {

    const escuro = !document.body
      .classList.contains("dark");

    aplicarTema(escuro);

    try {

      localStorage.setItem(
        "ac-tech-tema",
        escuro ? "dark" : "light"
      );

    } catch (erro) {

      console.warn(
        "Preferência de tema indisponível."
      );
    }
  }

  // 31 - MENU RESPONSIVO

  function fecharMenu() {

    $("menu").classList.remove("open");

    $("menuBtn").textContent = "☰";

    $("menuBtn").setAttribute(
      "aria-expanded", "false"
    );

    $("menuBtn").setAttribute(
      "aria-label", "Abrir menu"
    );
  }

  function alternarMenu() {

    const aberto = $("menu")
      .classList.toggle("open");

    $("menuBtn").textContent = aberto
      ? "✕"
      : "☰";

    $("menuBtn").setAttribute(
      "aria-expanded",
      String(aberto)
    );

    $("menuBtn").setAttribute(
      "aria-label",
      aberto ? "Fechar menu" : "Abrir menu"
    );
  }

  // 32 - TECLADO E ACESSIBILIDADE

  function tratarTeclado(evento) {

    if (evento.key === "Escape") {

      if (!$("modal").hidden) {
        fecharModal();
      }

      fecharMenu();
    }

    if (
      evento.key === "Tab" &&
      !$("modal").hidden
    ) {

      const focaveis = $("modal")
        .querySelectorAll(
          "button:not(:disabled), a[href], input, textarea"
        );

      if (!focaveis.length) {
        return;
      }

      const primeiro = focaveis[0];

      const ultimo = focaveis[focaveis.length - 1];

      if (
        evento.shiftKey &&
        document.activeElement === primeiro
      ) {

        evento.preventDefault();

        ultimo.focus();

      } else if (
        !evento.shiftKey &&
        document.activeElement === ultimo
      ) {

        evento.preventDefault();

        primeiro.focus();
      }
    }
  }

  // 33 - VERIFICAR ELEMENTOS HTML

  function verificarElementos() {

    const ids = [

      "menu", "menuBtn", "tema",

      "busca", "categorias", "catalogo",

      "resultadoBusca", "listaPacotes",

      "carrinho", "limpar", "resumo",

      "formulario", "nome", "telefone",

      "cidade", "bairro", "tipo",

      "campoKm", "km", "data",

      "horario", "pagamento", "descricao",

      "contador", "consentimento", "erro",

      "quantidadeFlutuante", "totalFlutuante",

      "notificacao", "modal", "fechar",

      "previa", "enviar", "copiar",

      "imprimir", "feedback",

      "textoImpressao", "ano"

    ];

    const ausentes = ids.filter(function (id) {
      return !$(id);
    });

    if (ausentes.length) {

      console.error(
        "Elementos HTML ausentes:",
        ausentes
      );

      const aviso = document.createElement("p");

      aviso.textContent =
        "O sistema detectou arquivos incompatíveis. " +
        "Atualize o HTML e o JavaScript para a versão 4.3.";

      aviso.style.background = "#fff1cd";

      aviso.style.color = "#714b00";

      aviso.style.padding = "15px";

      aviso.setAttribute("role", "alert");

      document.body.prepend(aviso);

      return false;
    }

    return true;
  }

  // 34 - INICIALIZACAO SEGURA

  function iniciarSistema() {

    if (!verificarElementos()) {
      return;
    }

    // EVENTOS DOS BOTOES DINAMICOS

    document.addEventListener(
      "click",
      tratarClique
    );

    // MENU

    ouvir("menuBtn", "click", alternarMenu);

    $("menu").querySelectorAll("a")
      .forEach(function (link) {

        link.addEventListener(
          "click",
          fecharMenu
        );
      });

    // TEMA

    ouvir("tema", "click", alternarTema);

    let temaSalvo = null;

    try {

      temaSalvo = localStorage.getItem(
        "ac-tech-tema"
      );

    } catch (erro) {

      console.warn("Tema anterior indisponível.");
    }

    aplicarTema(
      temaSalvo !== "light"
    );

    // BUSCA

    ouvir("busca", "input", renderCatalogo);

    // CARRINHO

    ouvir("limpar", "click", limparCarrinho);

    ouvir("tipo", "change", atualizarTipo);

    ouvir("km", "input", function () {

      renderResumo();

      salvarCarrinho();
    });

    // FORMULARIO

    ouvir("telefone", "input", mascaraTelefone);

    ouvir("descricao", "input", atualizarContador);

    ouvir("formulario", "submit", gerarOrcamento);

    ouvir("formulario", "input", function () {

      protocoloAtual = "";

      $("erro").textContent = "";
    });

    ouvir("formulario", "change", function () {

      protocoloAtual = "";
    });

    // MODAL

    ouvir("fechar", "click", fecharModal);

    ouvir("modal", "click", function (evento) {

      if (evento.target === $("modal")) {

        fecharModal();
      }
    });

    ouvir("copiar", "click", copiarOrcamento);

    ouvir("imprimir", "click", imprimirOrcamento);

    ouvir("enviar", "click", function () {

      $("feedback").textContent =
        "Confirme o envio dentro do WhatsApp.";
    });

    document.addEventListener(
      "keydown",
      tratarTeclado
    );

    // DATA E ANO

    $("ano").textContent =
      new Date().getFullYear();

    $("data").min = dataLocal();

    // RENDERIZACAO

    carregarCarrinho();

    renderCategorias();

    renderCatalogo();

    renderPacotes();

    atualizarTipo();

    atualizarContador();

    console.info(
      "AC TECH 4.3 PRO inicializada com sucesso."
    );
  }

  // AGUARDAR O HTML ESTAR PRONTO

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      iniciarSistema,
      { once: true }
    );

  } else {

    iniciarSistema();
  }

})();

/* ==========================================
   AC TECH 4.3 PRO
   FIM DO CODIGO OFICIAL
========================================== */
