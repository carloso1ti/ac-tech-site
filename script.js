
"use strict";

/* =========================================
   AC TECH 4.0 PRO - CODIGO OFICIAL
   SISTEMA DE ORCAMENTOS E ATENDIMENTO
========================================= */

// CONFIGURACOES COMERCIAIS

const CONFIG = {
  whatsapp: "5584994192821",
  minimo: 50,
  valorKm: 3.00,
  precosAprovados: true
};

// =========================================
// TABELA OFICIAL DE SERVICOS
// =========================================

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
    "Reparo após diagnóstico.",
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
    "Montagem de componentes fornecidos.",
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
    "Configuração e conexão da impressora.",
    "unidade", false],

  ["roteador", "Configuração de roteador",
    "Redes", 80,
    "Configuração de rede e Wi-Fi.",
    "unidade", false],

  ["repetidor", "Configuração de repetidor Wi-Fi",
    "Redes", 50,
    "Configuração do repetidor.",
    "unidade", false],

  ["apconfig", "Configuração de access point",
    "Redes", 60,
    "Configuração lógica do equipamento.",
    "unidade", false],

  ["apinst", "Instalação física de access point",
    "Redes", 100,
    "Instalação conforme condições do local.",
    "unidade", true],

  ["rj45", "Crimpagem RJ45",
    "Redes", 10,
    "Mão de obra por conector.",
    "conector", false],

  ["ponto", "Instalação de ponto de rede",
    "Redes", 80,
    "Cabeamento conforme avaliação do local.",
    "ponto", true],

  ["remoto", "Suporte técnico remoto",
    "Suporte", 50,
    "Suporte por hora, se disponível.",
    "hora", false],

  ["presencial", "Suporte técnico presencial",
    "Suporte", 60,
    "Suporte por hora.",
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

// =========================================
// FUNCOES AUXILIARES
// =========================================

const $ = id => document.getElementById(id);

const moeda = v => v.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const arred = v =>
  Math.round((v + Number.EPSILON) * 100) / 100;

const carrinho = new Map();

let mensagem = "";
let textoImpressao = "";

const normalizar = s =>
  s.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function el(tag, classe, texto) {

  const n = document.createElement(tag);

  if (classe) {
    n.className = classe;
  }

  if (texto !== undefined) {
    n.textContent = texto;
  }

  return n;

}

function botao(texto, acao, classe = "btn") {

  const b = el("button", classe, texto);

  b.type = "button";

  b.addEventListener("click", acao);

  return b;

}

// =========================================
// COMPATIBILIDADE DE ATENDIMENTO
// =========================================

function compat(s) {

  return $("tipo").value === "remoto"
    ? s.id === "remoto"
    : s.id !== "remoto";

}

// =========================================
// CATALOGO DE SERVICOS
// =========================================

function renderCatalogo() {

  const busca = normalizar(
    $("busca").value.trim()
  );

  const cat = $("categoria").value;

  const lista = SERVICOS.filter(s =>
    (!cat || s.categoria === cat) &&
    normalizar(
      s.nome + " " + s.descricao
    ).includes(busca)
  );

  $("catalogo").replaceChildren();

  lista.forEach(s => {

    const card = el("article", "service");

    const b = botao("Adicionar ao orçamento", () => {

      if (!compat(s)) {

        alert(
          s.id === "remoto"
            ? "Selecione atendimento remoto no formulário."
            : "Este serviço exige atendimento presencial. Altere o tipo de atendimento."
        );

        return;

      }

      carrinho.set(
        s.id,
        Math.min(99, (carrinho.get(s.id) || 0) + 1)
      );

      renderCarrinho();

      b.textContent = "Adicionado ✓";

      setTimeout(() => {

        b.textContent = "Adicionar ao orçamento";

      }, 900);

    });

    card.dataset.category = s.categoria;

    const simbolos = {
      "Manutenção": "⚙",
      "Software": "⌘",
      "Hardware": "▣",
      "Redes": "⌁",
      "Suporte": "◎",
      "Pacotes": "✦"
    };

    card.append(

      el(
        "span",
        "service-symbol",
        simbolos[s.categoria] || "+"
      ),

      el("span", "category", s.categoria),

      el("h3", "", s.nome),

      el("p", "muted", s.descricao),

      el(
        "div",
        "price",
        (s.inicial ? "A partir de " : "") +
        moeda(s.preco)
      ),

      el(
        "p",
        "muted",
        "Por " + s.unidade
      ),

      b

    );

    $("catalogo").append(card);

  });

  if (!lista.length) {

    $("catalogo").append(
      el(
        "p",
        "muted",
        "Nenhum serviço encontrado."
      )
    );

  }

}

// =========================================
// ITENS DO CARRINHO
// =========================================

function itens() {

  return SERVICOS

    .filter(s => carrinho.has(s.id))

    .map(s => ({
      ...s,
      qtd: carrinho.get(s.id)
    }));

}

// =========================================
// ATUALIZAR CARRINHO
// =========================================

function renderCarrinho() {

  $("carrinho").replaceChildren();

  itens().forEach(s => {

    const row = el("div", "cart-row");

    const info = el("div");

    info.append(

      el("strong", "", s.nome),

      el(
        "div",
        "muted",
        moeda(s.preco) +
        " × " +
        s.qtd +
        " = " +
        moeda(s.preco * s.qtd)
      )

    );

    const qty = el("div", "qty");

    const menos = botao("−", () => {

      if (s.qtd === 1) {

        carrinho.delete(s.id);

      } else {

        carrinho.set(s.id, s.qtd - 1);

      }

      renderCarrinho();

    }, "outline");

    menos.setAttribute(
      "aria-label",
      "Reduzir " + s.nome
    );

    const mais = botao("+", () => {

      carrinho.set(
        s.id,
        Math.min(99, s.qtd + 1)
      );

      renderCarrinho();

    }, "outline");

    mais.setAttribute(
      "aria-label",
      "Aumentar " + s.nome
    );

    const remover = botao("Remover", () => {

      carrinho.delete(s.id);

      renderCarrinho();

    }, "outline");

    qty.append(

      menos,

      el("span", "", s.qtd),

      mais,

      remover

    );

    row.append(info, qty);

    $("carrinho").append(row);

  });

  if (!carrinho.size) {

    $("carrinho").append(

      el(
        "p",
        "muted",
        "Seu carrinho está vazio. Escolha um serviço no catálogo."
      )

    );

  }

  $("limpar").disabled = !carrinho.size;

  $("navCount").textContent = itens().reduce(
    (a, s) => a + s.qtd,
    0
  );

  renderResumo();

}

// =========================================
// CALCULO FINANCEIRO AUTOMATICO
// =========================================

function calcular() {

  const subtotal = arred(

    itens().reduce(
      (a, s) => a + s.preco * s.qtd,
      0
    )

  );

  const minimo = carrinho.size

    ? Math.max(0, CONFIG.minimo - subtotal)

    : 0;

  const remoto =
    $("tipo").value === "remoto";

  const km = Number($("km").value);

  const distanciaValida = remoto || (

    $("km").value.trim() !== "" &&

    Number.isFinite(km) &&

    km >= 0 &&

    km <= 500 &&

    $("km").validity.valid

  );

  const distancia = remoto

    ? 0

    : distanciaValida

      ? km * 2

      : 0;

  const taxa = arred(
    distancia * CONFIG.valorKm
  );

  return {

    subtotal,

    minimo,

    mao: arred(subtotal + minimo),

    distancia,

    distanciaValida,

    taxa,

    total: arred(subtotal + minimo + taxa)

  };

}

// =========================================
// RESUMO DO ORCAMENTO
// =========================================

function renderResumo() {

  const c = calcular();

  $("resumo").replaceChildren();

  const linha = (nome, valor) => {

    const r = el("div", "line");

    r.append(

      el("span", "", nome),

      el("strong", "", valor)

    );

    $("resumo").append(r);

  };

  linha(
    "Serviços",
    moeda(c.subtotal)
  );

  linha(
    "Complemento do mínimo",
    moeda(c.minimo)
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
      ? moeda(c.taxa)
      : "A calcular"
  );

  const total = el("div", "total");

  total.append(

    el(
      "small",
      "",
      c.distanciaValida
        ? "TOTAL ESTIMADO"
        : "SUBTOTAL SEM DESLOCAMENTO"
    ),

    el(
      "strong",
      "",
      moeda(
        c.distanciaValida
          ? c.total
          : c.mao
      )
    ),

    el(
      "small",
      "",
      CONFIG.precosAprovados
        ? "Sujeito à confirmação"
        : "SIMULAÇÃO — preços provisórios"
    )

  );

  $("resumo").append(total);

}

// =========================================
// TIPO DE ATENDIMENTO
// =========================================

function atualizarTipo() {

  const remoto =
    $("tipo").value === "remoto";

  $("campoKm").hidden = remoto;

  $("km").disabled = remoto;

  $("km").required = !remoto;

  const removidos = itens().filter(
    s => !compat(s)
  );

  removidos.forEach(
    s => carrinho.delete(s.id)
  );

  if (removidos.length) {

    $("erro").textContent =
      "Serviços incompatíveis com o novo tipo de atendimento foram removidos.";

  }

  renderCarrinho();

}

$("tipo").addEventListener(
  "change",
  atualizarTipo
);

$("km").addEventListener(
  "input",
  renderResumo
);

// =========================================
// LIMPAR CARRINHO
// =========================================

$("limpar").addEventListener("click", () => {

  carrinho.clear();

  renderCarrinho();

});

// =========================================
// BUSCA E FILTROS
// =========================================

$("busca").addEventListener(
  "input",
  renderCatalogo
);

$("categoria").addEventListener(
  "change",
  renderCatalogo
);

[...new Set(
  SERVICOS.map(s => s.categoria)
)]

.sort()

.forEach(c => {

  const o = el("option", "", c);

  o.value = c;

  $("categoria").append(o);

});

// =========================================
// MASCARA AUTOMATICA DE TELEFONE
// =========================================

$("telefone").addEventListener("input", () => {

  const n = $("telefone").value

    .replace(/\D/g, "")

    .slice(0, 11);

  $("telefone").value =

    n.length <= 2

      ? n

      : n.length <= 6

        ? `(${n.slice(0, 2)}) ${n.slice(2)}`

        : `(${n.slice(0, 2)}) ${n.slice(
            2,
            n.length === 11 ? 7 : 6
          )}-${n.slice(
            n.length === 11 ? 7 : 6
          )}`;

  $("telefone").setCustomValidity("");

});

// =========================================
// GERADOR DE PROTOCOLO
// =========================================

function protocolo() {

  const data = new Date();

  const dia = [

    data.getFullYear(),

    String(
      data.getMonth() + 1
    ).padStart(2, "0"),

    String(
      data.getDate()
    ).padStart(2, "0")

  ].join("");

  const id = crypto

    .getRandomValues(new Uint32Array(1))[0]

    .toString(16)

    .toUpperCase()

    .padStart(8, "0");

  return `ACT-${dia}-${id}`;

}

// =========================================
// FORMULARIO DE ATENDIMENTO
// =========================================

$("formulario").addEventListener("submit", e => {

  e.preventDefault();

  $("erro").textContent = "";

  if (!carrinho.size) {

    $("erro").textContent =
      "Adicione pelo menos um serviço ao carrinho.";

    return;

  }

  if (itens().some(s => !compat(s))) {

    $("erro").textContent =
      "Revise o tipo de atendimento.";

    return;

  }

  const val = id => $(id).value.trim();

  if (

    ["nome", "bairro", "cidade", "descricao"]

      .some(id => !val(id))

  ) {

    $("erro").textContent =
      "Preencha todos os campos obrigatórios.";

    return;

  }

  if (

    ![10, 11].includes(
      val("telefone").replace(/\D/g, "").length
    )

  ) {

    $("telefone").setCustomValidity(
      "Informe um telefone com DDD válido."
    );

    $("telefone").reportValidity();

    return;

  }

  const c = calcular();

  if (!c.distanciaValida) {

    $("erro").textContent =
      "Informe a distância de ida corretamente.";

    return;

  }

  // MONTAR ORCAMENTO

  const linhas = [

    "AC TECH — " +

    (
      CONFIG.precosAprovados

        ? "ORÇAMENTO ESTIMADO"

        : "SIMULAÇÃO DE ORÇAMENTO — PREÇOS PROVISÓRIOS"
    ),

    "Protocolo: " + protocolo(),

    "Data: " + new Date().toLocaleString("pt-BR"),

    "",

    "DADOS DO CLIENTE",

    "Nome: " + val("nome"),

    "WhatsApp: " + val("telefone"),

    "Local: " + val("bairro") + " — " + val("cidade"),

    "Atendimento: " + val("tipo"),

    "Horário: " + val("horario"),

    "Pagamento preferido: " + val("pagamento"),

    "",

    "SERVIÇOS",

    ...itens().map(s =>

      `${s.qtd} × ${s.nome}: ${
        s.inicial ? "a partir de " : ""
      }${moeda(s.preco * s.qtd)}`

    ),

    "",

    "Subtotal: " + moeda(c.subtotal),

    "Complemento do mínimo: " + moeda(c.minimo),

    "Mão de obra: " + moeda(c.mao),

    "Distância total: " +
      c.distancia.toLocaleString("pt-BR") + " km",

    "Deslocamento: " + moeda(c.taxa),

    "TOTAL ESTIMADO: " + moeda(c.total),

    "",

    "DESCRIÇÃO",

    val("descricao"),

    "",

    "Peças, materiais e extras não inclusos.",

    "Valores, distância e agendamento sujeitos à confirmação.",

    "Instagram: @ac_tech.info"

  ];

  mensagem = linhas.join("\n");

  textoImpressao = mensagem;

  $("previa").textContent = mensagem;

  $("papel").textContent = textoImpressao;

  $("feedback").textContent = "";

  $("modal").showModal();

});

// =========================================
// FECHAR ORCAMENTO
// =========================================

$("fechar").addEventListener(
  "click",
  () => $("modal").close()
);

// =========================================
// ENVIAR ORCAMENTO PELO WHATSAPP
// =========================================

$("enviar").addEventListener("click", () => {

  if (!CONFIG.precosAprovados) {

    return;

  }

  window.open(

    `https://wa.me/${CONFIG.whatsapp}?text=${
      encodeURIComponent(mensagem)
    }`,

    "_blank",

    "noopener,noreferrer"

  );

  $("feedback").textContent =
    "Confirme o envio dentro do WhatsApp.";

});

// =========================================
// COPIAR ORCAMENTO
// =========================================

$("copiar").addEventListener("click", async () => {

  try {

    await navigator.clipboard.writeText(mensagem);

    $("feedback").textContent =
      "Orçamento copiado.";

  } catch {

    $("feedback").textContent =
      "Selecione e copie o texto manualmente.";

  }

});

// =========================================
// IMPRIMIR / SALVAR PDF
// =========================================

$("imprimir").addEventListener(
  "click",
  () => window.print()
);

// =========================================
// MODO CLARO E ESCURO
// =========================================

function tema(escuro) {

  document.body.classList.toggle(
    "dark",
    escuro
  );

  $("tema").textContent =
    escuro ? "☀" : "☾";

  $("tema").setAttribute(
    "aria-pressed",
    String(escuro)
  );

}

let salvo;

try {

  salvo = localStorage.getItem(
    "ac-tech-tema"
  );

} catch {}

tema(

  salvo

    ? salvo === "dark"

    : matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches

);

$("tema").addEventListener("click", () => {

  const escuro =
    !document.body.classList.contains("dark");

  tema(escuro);

  try {

    localStorage.setItem(

      "ac-tech-tema",

      escuro ? "dark" : "light"

    );

  } catch {}

});

// =========================================
// MENU RESPONSIVO
// =========================================

function fecharMenu() {

  $("menu").classList.remove("open");

  $("menuBtn").setAttribute(
    "aria-expanded",
    "false"
  );

}

$("menuBtn").addEventListener("click", () => {

  $("menuBtn").setAttribute(

    "aria-expanded",

    String(
      $("menu").classList.toggle("open")
    )

  );

});

$("menu").querySelectorAll("a").forEach(a => {

  a.addEventListener(
    "click",
    fecharMenu
  );

});

document.addEventListener("keydown", e => {

  if (e.key === "Escape") {

    fecharMenu();

  }

});

// =========================================
// INICIALIZACAO DO SISTEMA
// =========================================

$("ano").textContent =
  new Date().getFullYear();

$("regraKm").textContent =

  `Deslocamento: ${moeda(CONFIG.valorKm)} por km percorrido (ida + volta). Mínimo de mão de obra: ${moeda(CONFIG.minimo)} por atendimento.`;

$("avisoPrecos").hidden =
  CONFIG.precosAprovados;

$("enviar").disabled =
  !CONFIG.precosAprovados;

if (!CONFIG.precosAprovados) {

  $("enviar").textContent =
    "Envio liberado após aprovação dos preços";

}

renderCatalogo();

atualizarTipo();

/* =========================================
   AC TECH 4.0 PRO
   FIM DO CODIGO OFICIAL
========================================= */
