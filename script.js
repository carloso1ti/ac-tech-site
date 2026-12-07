
"use strict";

/* ==========================================
   AC TECH 4.2 PRO - PREMIUM EXPERIENCE
   CODIGO OFICIAL JAVASCRIPT
========================================== */

// 01 - CONFIGURACOES COMERCIAIS

const CONFIG = {
  empresa: "AC TECH",
  whatsapp: "5584994192821",
  instagram: "ac_tech.info",
  minimo: 50,
  valorKm: 3.00,
  armazenamento: "ac-tech-carrinho-v42"
};

// 02 - TABELA OFICIAL DE PRECOS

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
    "Instalação e conexão da impressora.",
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

].map(
  ([id, nome, categoria, preco, descricao, unidade, inicial]) =>
  ({
    id,
    nome,
    categoria,
    preco,
    descricao,
    unidade,
    inicial
  })
);

// COMPOSICAO DOS PACOTES

const COMPOSICAO = {
  pacotepc: ["pc", "formatacao"],
  pacotenote: ["notebook", "formatacao"],
  pacotewifi: ["roteador", "repetidor"],
  pacoteupgrade: ["ssd", "ram", "formatacao"]
};

// ICONES DAS CATEGORIAS

const ICONES = {
  "Manutenção": "⚙",
  "Software": "▣",
  "Hardware": "💻",
  "Redes": "⌁",
  "Suporte": "◎",
  "Pacotes": "✦"
};

// 03 - FUNCOES AUXILIARES

const $ = id => document.getElementById(id);

const moeda = valor =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const arredondar = valor =>
  Math.round((valor + Number.EPSILON) * 100) / 100;

const normalizar = texto =>
  texto.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const servicoPorId = id =>
  SERVICOS.find(s => s.id === id);

const carrinho = new Map();

let categoriaAtual = "";

let mensagemAtual = "";

let protocoloAtual = "";

let timerNotificacao;

// CRIAR ELEMENTOS COM SEGURANCA

function elemento(tag, classe, texto) {

  const node = document.createElement(tag);

  if (classe) {
    node.className = classe;
  }

  if (texto !== undefined) {
    node.textContent = texto;
  }

  return node;

}

function botao(texto, acao, classe = "btn") {

  const b = elemento("button", classe, texto);

  b.type = "button";

  b.addEventListener("click", acao);

  return b;

}

// 04 - NOTIFICACOES

function notificar(texto) {

  const aviso = $("notificacao");

  aviso.textContent = texto;

  aviso.hidden = false;

  clearTimeout(timerNotificacao);

  timerNotificacao = setTimeout(() => {

    aviso.hidden = true;

  }, 2800);

}

// 05 - SALVAR CARRINHO

function salvarCarrinho() {

  try {

    const dados = {
      itens: [...carrinho.entries()],
      tipo: $("tipo").value,
      km: $("km").value
    };

    localStorage.setItem(
      CONFIG.armazenamento,
      JSON.stringify(dados)
    );

  } catch (erro) {

    console.warn("Armazenamento indisponível.");

  }

}

// RECUPERAR CARRINHO

function carregarCarrinho() {

  try {

    const salvo = localStorage.getItem(
      CONFIG.armazenamento
    );

    if (!salvo) {
      return;
    }

    const dados = JSON.parse(salvo);

    if (
      dados.tipo === "presencial" ||
      dados.tipo === "remoto"
    ) {

      $("tipo").value = dados.tipo;

    }

    if (
      typeof dados.km === "string" &&
      dados.km.trim() !== "" &&
      Number.isFinite(Number(dados.km)) &&
      Number(dados.km) >= 0 &&
      Number(dados.km) <= 500
    ) {

      $("km").value = dados.km;

    }

    if (Array.isArray(dados.itens)) {

      dados.itens.forEach(item => {

        if (!Array.isArray(item)) {
          return;
        }

        const [id, quantidade] = item;

        const servico = servicoPorId(id);

        if (
          servico &&
          compativel(servico) &&
          Number.isInteger(quantidade) &&
          quantidade > 0 &&
          quantidade <= 99
        ) {

          carrinho.set(id, quantidade);

        }

      });

    }

  } catch (erro) {

    console.warn("Não foi possível restaurar o carrinho.");

  }

}

// 06 - TIPO DE ATENDIMENTO

function compativel(servico) {

  return $("tipo").value === "remoto"

    ? servico.id === "remoto"

    : servico.id !== "remoto";

}

function atualizarTipo() {

  const remoto = $("tipo").value === "remoto";

  $("campoKm").hidden = remoto;

  $("km").disabled = remoto;

  $("km").required = !remoto;

  let removidos = 0;

  for (const id of carrinho.keys()) {

    const servico = servicoPorId(id);

    if (!servico || !compativel(servico)) {

      carrinho.delete(id);

      removidos++;

    }

  }

  if (removidos) {

    notificar(
      "Serviços incompatíveis foram removidos do carrinho."
    );

  }

  renderCarrinho();

}

$("tipo").addEventListener("change", atualizarTipo);

// 07 - ADICIONAR SERVICOS

function adicionarServico(id) {

  const servico = servicoPorId(id);

  if (!servico) {
    return;
  }

  if (!compativel(servico)) {

    const novoTipo = id === "remoto"
      ? "remoto"
      : "presencial";

    const confirmar = window.confirm(

      "Este serviço exige atendimento " +
      novoTipo +
      ". Deseja alterar o tipo de atendimento? " +
      "Serviços incompatíveis serão removidos."

    );

    if (!confirmar) {
      return;
    }

    $("tipo").value = novoTipo;

    atualizarTipo();

  }

  // VERIFICAR SERVICOS REPETIDOS EM PACOTES

  const componentes = COMPOSICAO[id] || [];

  const possuiComponente = componentes.some(
    componente => carrinho.has(componente)
  );

  const possuiPacote = [...carrinho.keys()].some(
    item => (COMPOSICAO[item] || []).includes(id)
  );

  if (possuiComponente || possuiPacote) {

    const confirmar = window.confirm(

      "Existe um serviço semelhante dentro de " +
      "um pacote selecionado. Deseja adicionar " +
      "mesmo assim?"

    );

    if (!confirmar) {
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

// 08 - FILTROS POR CATEGORIA

function renderCategorias() {

  const categorias = [
    "",
    ...new Set(SERVICOS.map(s => s.categoria))
  ];

  $("categorias").replaceChildren();

  categorias.forEach(categoria => {

    const texto = categoria

      ? (ICONES[categoria] || "") + " " + categoria

      : "Todos os serviços";

    const classe =
      "category-tab" +
      (categoria === categoriaAtual ? " active" : "");

    const b = botao(texto, () => {

      categoriaAtual = categoria;

      renderCategorias();

      renderCatalogo();

    }, classe);

    b.setAttribute(

      "aria-pressed",

      String(categoria === categoriaAtual)

    );

    $("categorias").append(b);

  });

}

// 09 - CATALOGO

function renderCatalogo() {

  const busca = normalizar(
    $("busca").value.trim()
  );

  const lista = SERVICOS.filter(servico =>

    (
      !categoriaAtual ||
      servico.categoria === categoriaAtual
    ) &&

    normalizar(

      servico.nome + " " +
      servico.descricao + " " +
      servico.categoria

    ).includes(busca)

  );

  $("catalogo").replaceChildren();

  $("resultadoBusca").textContent =

    lista.length +
    (lista.length === 1
      ? " serviço encontrado"
      : " serviços encontrados");

  lista.forEach(servico => {

    const card = elemento("article", "service");

    card.dataset.category = servico.categoria;

    const adicionar = botao(

      "+ Adicionar ao orçamento",

      () => adicionarServico(servico.id)

    );

    card.append(

      elemento(
        "span",
        "service-symbol",
        ICONES[servico.categoria] || "+"
      ),

      elemento(
        "span",
        "service-category",
        servico.categoria
      ),

      elemento("h3", "", servico.nome),

      elemento("p", "", servico.descricao),

      elemento(
        "div",
        "price",
        moeda(servico.preco)
      ),

      elemento(

        "div",

        "price-label",

        (servico.inicial ? "A partir de · " : "") +
        "Por " + servico.unidade

      ),

      adicionar

    );

    $("catalogo").append(card);

  });

  if (!lista.length) {

    $("catalogo").append(

      elemento(
        "p",
        "muted",
        "Nenhum serviço encontrado. Tente outra pesquisa."
      )

    );

  }

}

$("busca").addEventListener(
  "input",
  renderCatalogo
);

// 10 - COMPARACAO DE PACOTES

function renderPacotes() {

  $("listaPacotes").replaceChildren();

  SERVICOS.filter(

    s => s.categoria === "Pacotes"

  ).forEach(servico => {

    const componentes =
      COMPOSICAO[servico.id] || [];

    const valorSeparado = componentes.reduce(

      (total, id) =>
        total + servicoPorId(id).preco,

      0

    );

    const economia = arredondar(
      valorSeparado - servico.preco
    );

    const card = elemento(
      "article",
      "package-card"
    );

    card.append(

      elemento(
        "span",
        "service-symbol",
        "✦"
      ),

      elemento("h3", "", servico.nome),

      elemento("p", "", servico.descricao)

    );

    if (economia > 0) {

      card.append(

        elemento(

          "span",

          "saving",

          "Economize " + moeda(economia)

        ),

        elemento(

          "p",

          "",

          "Separadamente: " + moeda(valorSeparado)

        )

      );

    } else {

      card.append(

        elemento(

          "p",

          "package-note",

          "Serviços separados: " +
          moeda(valorSeparado) +
          ". Compare as opções antes de contratar."

        )

      );

    }

    card.append(

      elemento("div", "price", moeda(servico.preco)),

      botao(
        "Selecionar pacote",
        () => adicionarServico(servico.id)
      )

    );

    $("listaPacotes").append(card);

  });

}

// 11 - ITENS DO CARRINHO

function itensCarrinho() {

  return SERVICOS

    .filter(s => carrinho.has(s.id))

    .map(s => ({

      ...s,

      qtd: carrinho.get(s.id)

    }));

}

// 12 - ATUALIZAR CARRINHO

function renderCarrinho() {

  $("carrinho").replaceChildren();

  itensCarrinho().forEach(servico => {

    const row = elemento("div", "cart-row");

    const info = elemento("div");

    info.append(

      elemento("strong", "", servico.nome),

      elemento(

        "div",

        "muted",

        moeda(servico.preco) +
        " × " +
        servico.qtd +
        " = " +
        moeda(servico.preco * servico.qtd)

      )

    );

    const controles = elemento("div", "quantity");

    const menos = botao("−", () => {

      if (servico.qtd <= 1) {

        carrinho.delete(servico.id);

      } else {

        carrinho.set(
          servico.id,
          servico.qtd - 1
        );

      }

      renderCarrinho();

    }, "outline");

    menos.setAttribute(

      "aria-label",

      "Reduzir " + servico.nome

    );

    const mais = botao("+", () => {

      if (servico.qtd < 99) {

        carrinho.set(
          servico.id,
          servico.qtd + 1
        );

        renderCarrinho();

      }

    }, "outline");

    mais.setAttribute(

      "aria-label",

      "Aumentar " + servico.nome

    );

    const remover = botao("Remover", () => {

      carrinho.delete(servico.id);

      renderCarrinho();

      notificar("Serviço removido.");

    }, "outline");

    controles.append(

      menos,

      elemento("span", "", servico.qtd),

      mais,

      remover

    );

    row.append(info, controles);

    $("carrinho").append(row);

  });

  if (!carrinho.size) {

    $("carrinho").append(

      elemento(

        "div",

        "empty-cart",

        "Seu carrinho está vazio. Escolha um serviço no catálogo."

      )

    );

  }

  $("limpar").disabled = !carrinho.size;

  protocoloAtual = "";

  renderResumo();

  salvarCarrinho();

}

// LIMPAR CARRINHO

$("limpar").addEventListener("click", () => {

  if (!carrinho.size) {
    return;
  }

  if (!window.confirm("Deseja limpar o carrinho?")) {
    return;
  }

  carrinho.clear();

  renderCarrinho();

  notificar("Carrinho limpo.");

});

// 13 - CALCULO FINANCEIRO

function calcular() {

  const itens = itensCarrinho();

  const subtotal = arredondar(

    itens.reduce(

      (total, s) =>
        total + s.preco * s.qtd,

      0

    )

  );

  const complemento = itens.length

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

  const deslocamento = itens.length

    ? arredondar(distancia * CONFIG.valorKm)

    : 0;

  return {

    subtotal,

    complemento,

    mao,

    distancia,

    distanciaValida,

    deslocamento,

    total: arredondar(mao + deslocamento)

  };

}

// 14 - RESUMO FINANCEIRO

function renderResumo() {

  const c = calcular();

  $("resumo").replaceChildren();

  function linha(nome, valor) {

    const node = elemento("div", "line");

    node.append(

      elemento("span", "", nome),

      elemento("strong", "", valor)

    );

    $("resumo").append(node);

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

  const total = elemento("div", "total");

  total.append(

    elemento(

      "small",

      "",

      c.distanciaValida

        ? "TOTAL ESTIMADO"

        : "SUBTOTAL SEM DESLOCAMENTO"

    ),

    elemento(

      "strong",

      "",

      moeda(c.total)

    ),

    elemento(

      "small",

      "",

      "Sujeito à confirmação da AC TECH"

    )

  );

  $("resumo").append(total);

  atualizarFlutuante();

}

// 15 - CARRINHO FLUTUANTE

function atualizarFlutuante() {

  const quantidade = itensCarrinho().reduce(

    (total, servico) =>
      total + servico.qtd,

    0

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

$("km").addEventListener("input", () => {

  renderResumo();

  salvarCarrinho();

});

// 16 - MASCARA DE TELEFONE

$("telefone").addEventListener("input", () => {

  const numero = $("telefone").value

    .replace(/\D/g, "")

    .slice(0, 11);

  if (numero.length <= 2) {

    $("telefone").value = numero;

  } else if (numero.length <= 6) {

    $("telefone").value =

      "(" + numero.slice(0, 2) + ") " +

      numero.slice(2);

  } else {

    const corte = numero.length === 11 ? 7 : 6;

    $("telefone").value =

      "(" + numero.slice(0, 2) + ") " +

      numero.slice(2, corte) +

      "-" + numero.slice(corte);

  }

  $("telefone").setCustomValidity("");

});

// 17 - CONTADOR DE CARACTERES

function atualizarContador() {

  $("contador").textContent =

    $("descricao").value.length +

    " / 1000 caracteres";

}

$("descricao").addEventListener(
  "input",
  atualizarContador
);

// 18 - DATA DE PREFERENCIA

function dataLocal() {

  const agora = new Date();

  return [

    agora.getFullYear(),

    String(
      agora.getMonth() + 1
    ).padStart(2, "0"),

    String(
      agora.getDate()
    ).padStart(2, "0")

  ].join("-");

}

$("data").min = dataLocal();

function formatarData(valor) {

  if (!valor) {
    return "A combinar";
  }

  const [ano, mes, dia] = valor.split("-");

  return dia + "/" + mes + "/" + ano;

}

// 19 - GERADOR DE PROTOCOLO

function gerarProtocolo() {

  const data = dataLocal().replace(/-/g, "");

  const codigo = window.crypto

    .getRandomValues(new Uint32Array(1))[0]

    .toString(16)

    .toUpperCase()

    .padStart(8, "0");

  return "ACT-" + data + "-" + codigo;

}

// 20 - GERAR SOLICITACAO

$("formulario").addEventListener("submit", evento => {

  evento.preventDefault();

  $("erro").textContent = "";

  const valor = id => $(id).value.trim();

  if (!carrinho.size) {

    $("erro").textContent =

      "Selecione pelo menos um serviço.";

    return;

  }

  if (

    ["nome", "telefone", "cidade", "bairro", "descricao"]

      .some(id => !valor(id))

  ) {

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

      "Autorize o compartilhamento para continuar.";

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

  if (itensCarrinho().some(s => !compativel(s))) {

    $("erro").textContent =

      "Existem serviços incompatíveis com o atendimento.";

    return;

  }

  const c = calcular();

  if (!c.distanciaValida) {

    $("erro").textContent =

      "Informe corretamente a distância de ida.";

    return;

  }

  if (!protocoloAtual) {

    protocoloAtual = gerarProtocolo();

  }

  const linhas = [

    "ORÇAMENTO ESTIMADO — AC TECH",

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

    "SERVIÇOS SOLICITADOS",

    ...itensCarrinho().map(s =>

      s.qtd + " × " +

      s.nome + " — " +

      (s.inicial ? "a partir de " : "") +

      moeda(s.preco * s.qtd)

    ),

    "",

    "RESUMO FINANCEIRO",

    "Subtotal: " + moeda(c.subtotal),

    "Complemento do mínimo: " +
      moeda(c.complemento),

    "Mão de obra: " + moeda(c.mao),

    "Distância total: " +
      c.distancia.toLocaleString("pt-BR") + " km",

    "Taxa por km: " + moeda(CONFIG.valorKm),

    "Deslocamento: " + moeda(c.deslocamento),

    "",

    "TOTAL ESTIMADO: " + moeda(c.total),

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

  ];

  mensagemAtual = linhas.join("\n");

  $("previa").textContent = mensagemAtual;

  $("textoImpressao").textContent = mensagemAtual;

  $("feedback").textContent = "";

  $("modal").showModal();

});

// GERAR NOVO PROTOCOLO APOS ALTERACAO

$("formulario").addEventListener("input", () => {

  protocoloAtual = "";

});

$("formulario").addEventListener("change", () => {

  protocoloAtual = "";

});

// 21 - FECHAR PREVIA

$("fechar").addEventListener("click", () => {

  $("modal").close();

});

// 22 - ENVIAR WHATSAPP

$("enviar").addEventListener("click", () => {

  if (!mensagemAtual) {
    return;
  }

  const link =

    "https://wa.me/" +

    CONFIG.whatsapp +

    "?text=" +

    encodeURIComponent(mensagemAtual);

  window.open(

    link,

    "_blank",

    "noopener,noreferrer"

  );

  $("feedback").textContent =

    "Confirme o envio da mensagem no WhatsApp.";

});

// 23 - COPIAR ORCAMENTO

$("copiar").addEventListener("click", async () => {

  if (!mensagemAtual) {
    return;
  }

  try {

    await navigator.clipboard.writeText(
      mensagemAtual
    );

    $("feedback").textContent =

      "✓ Orçamento copiado com sucesso.";

  } catch (erro) {

    $("feedback").textContent =

      "Selecione o texto da prévia e copie manualmente.";

  }

});

// 24 - IMPRESSAO E PDF

$("imprimir").addEventListener("click", () => {

  if (!mensagemAtual) {
    return;
  }

  $("modal").close();

  try {

    window.print();

  } finally {

    if (!$("modal").open) {

      $("modal").showModal();

    }

  }

});

// 25 - MODO CLARO E ESCURO

function aplicarTema(escuro) {

  document.body.classList.toggle(
    "dark",
    escuro
  );

  $("tema").textContent = escuro ? "☀" : "☾";

  $("tema").setAttribute(

    "aria-label",

    escuro

      ? "Ativar modo claro"

      : "Ativar modo escuro"

  );

  $("tema").setAttribute(
    "aria-pressed",
    String(escuro)
  );

}

let temaSalvo = null;

try {

  temaSalvo = localStorage.getItem("ac-tech-tema");

} catch (erro) {

  console.warn("Preferência de tema indisponível.");

}

// MODO ESCURO COMO PADRAO

aplicarTema(temaSalvo !== "light");

$("tema").addEventListener("click", () => {

  const escuro =

    !document.body.classList.contains("dark");

  aplicarTema(escuro);

  try {

    localStorage.setItem(

      "ac-tech-tema",

      escuro ? "dark" : "light"

    );

  } catch (erro) {

    console.warn("Não foi possível salvar o tema.");

  }

});

// 26 - MENU RESPONSIVO

function fecharMenu() {

  $("menu").classList.remove("open");

  $("menuBtn").textContent = "☰";

  $("menuBtn").setAttribute(
    "aria-expanded",
    "false"
  );

  $("menuBtn").setAttribute(
    "aria-label",
    "Abrir menu"
  );

}

$("menuBtn").addEventListener("click", () => {

  const aberto =

    $("menu").classList.toggle("open");

  $("menuBtn").textContent =

    aberto ? "✕" : "☰";

  $("menuBtn").setAttribute(

    "aria-expanded",

    String(aberto)

  );

  $("menuBtn").setAttribute(

    "aria-label",

    aberto ? "Fechar menu" : "Abrir menu"

  );

});

$("menu").querySelectorAll("a").forEach(link => {

  link.addEventListener("click", fecharMenu);

});

document.addEventListener("keydown", evento => {

  if (evento.key === "Escape") {

    fecharMenu();

  }

});

// 27 - VOLTAR AO TOPO

function atualizarBotaoTopo() {

  $("voltarTopo").hidden = window.scrollY < 450;

}

window.addEventListener(

  "scroll",

  atualizarBotaoTopo,

  { passive: true }

);

$("voltarTopo").addEventListener("click", () => {

  const reduzirMovimento = window.matchMedia(

    "(prefers-reduced-motion: reduce)"

  ).matches;

  window.scrollTo({

    top: 0,

    behavior: reduzirMovimento ? "auto" : "smooth"

  });

});

// 28 - INICIALIZAR SISTEMA

$("ano").textContent =

  new Date().getFullYear();

carregarCarrinho();

renderCategorias();

renderCatalogo();

renderPacotes();

atualizarTipo();

atualizarContador();

atualizarBotaoTopo();

/* ==========================================
   AC TECH 4.2 PRO
   FIM DO CODIGO OFICIAL
========================================== */
