
console.log("Página individual: JavaScript carregado!");

// Identifica o século da obra
function obterSeculo(ano) {
  if (!ano) return "";
  if (ano < 1901) return "SÉCULO XIX";
  if (ano <= 2000) return "SÉCULO XX";
  return "SÉCULO XXI";
}

// Formata negrito e itálico sem interpretar HTML
function formatarTexto(elemento, texto) {
  const padrao = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const partes = texto.split(padrao);

  partes.forEach((parte) => {
    if (!parte) return;

    if (parte.startsWith("**") && parte.endsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = parte.slice(2, -2);
      elemento.appendChild(strong);
    } else if (parte.startsWith("*") && parte.endsWith("*")) {
      const em = document.createElement("em");
      em.textContent = parte.slice(1, -1);
      elemento.appendChild(em);
    } else {
      elemento.appendChild(document.createTextNode(parte));
    }
  });
}

// Transforma o Markdown em elementos HTML seguros
function interpretarMarkdown(texto) {
  const fragmento = document.createDocumentFragment();
  const linhas = String(texto || "").replace(/\r\n/g, "\n").split("\n");

  let paragrafos = [];
  let lista = null;

  function fecharParagrafo() {
    if (!paragrafos.length) return;

    const p = document.createElement("p");

    paragrafos.forEach((linha, indice) => {
      if (indice > 0) {
        p.appendChild(document.createElement("br"));
      }

      formatarTexto(p, linha);
    });

    fragmento.appendChild(p);
    paragrafos = [];
  }

  function fecharLista() {
    if (lista) {
      fragmento.appendChild(lista);
      lista = null;
    }
  }

  linhas.forEach((linha) => {
    const textoLinha = linha.trim();

    // Linha vazia: encerra parágrafo ou lista
    if (!textoLinha) {
      fecharParagrafo();
      fecharLista();
      return;
    }

    // Título H3
    if (textoLinha.startsWith("### ")) {
      fecharParagrafo();
      fecharLista();

      const h3 = document.createElement("h3");
      formatarTexto(h3, textoLinha.slice(4));
      fragmento.appendChild(h3);
      return;
    }

    // Título H2
    if (textoLinha.startsWith("## ")) {
      fecharParagrafo();
      fecharLista();

      const h2 = document.createElement("h2");
      formatarTexto(h2, textoLinha.slice(3));
      fragmento.appendChild(h2);
      return;
    }

    // Item de lista
    if (textoLinha.startsWith("- ")) {
      fecharParagrafo();

      if (!lista) {
        lista = document.createElement("ul");
      }

      const item = document.createElement("li");
      formatarTexto(item, textoLinha.slice(2));
      lista.appendChild(item);
      return;
    }

    // Texto comum
    fecharLista();
    paragrafos.push(textoLinha);
  });

  fecharParagrafo();
  fecharLista();

  return fragmento;
}

// Carrega os dados da obra e suas seções
async function carregarObra() {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Conexão com Supabase não encontrada.");
    return;
  }

  const partes = window.location.pathname
    .split("/")
    .filter(Boolean);

  const slug = partes[partes.length - 1];

  const { data: obra, error } = await supabase
    .from("works")
    .select("id, title, author, publication_year, slug, short_description")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Erro ao carregar obra:", error);
    return;
  }

  if (!obra) {
    console.error("Obra não encontrada ou ainda não publicada.");
    return;
  }

  // Atualiza os dados principais da página
  document.title = `${obra.title} | Leituras sem Fronteiras`;

  const titulo = document.querySelector(".work-hero h1");
  const autora = document.querySelector(".work-author");
  const descricao = document.querySelector(".work-description");
  const identificacao = document.querySelector(".work-eyebrow");
  const descricaoMeta = document.querySelector('meta[name="description"]');

  if (titulo) titulo.textContent = obra.title;
  if (autora) autora.textContent = obra.author;

  if (descricao && obra.short_description) {
    descricao.textContent = obra.short_description;
  }

  const ano = obra.publication_year || "";
  const seculo = obterSeculo(ano);

  if (identificacao) {
    identificacao.textContent = `BIBLIOTECA · ${seculo} · ${ano}`;
  }

  if (descricaoMeta) {
    descricaoMeta.setAttribute(
      "content",
      `Material de estudo sobre ${obra.title}, de ${obra.author}.`
    );
  }

  // Atualiza a identificação da capa
  const tituloCapa = document.querySelector(".work-book strong");
  const dadosCapa = document.querySelector(".work-book small");

  if (tituloCapa) tituloCapa.textContent = obra.title;

  if (dadosCapa) {
    dadosCapa.textContent = `${obra.author} · ${ano}`;
  }

  // Busca as seções publicadas da obra
  const { data: secoes, error: erroSecoes } = await supabase
    .from("work_sections")
    .select("section_type, title, body, display_order")
    .eq("work_id", obra.id)
    .eq("status", "published")
    .order("display_order", { ascending: true });

  if (erroSecoes) {
    console.error("Erro ao carregar seções:", erroSecoes);
    return;
  }

  // Preenche as seções correspondentes da página
  secoes.forEach((secao) => {
    const elemento = document.getElementById(secao.section_type);

    if (!elemento) return;

    const tituloSecao = elemento.querySelector("h2");

    if (tituloSecao) {
      tituloSecao.textContent = secao.title;
    }

    // Remove o conteúdo dinâmico de carregamentos anteriores
    const conteudoAnterior = elemento.querySelector(
      ":scope > .section-dynamic-content"
    );

    if (conteudoAnterior) {
      conteudoAnterior.remove();
    }

    // Remove parágrafos antigos inseridos pela versão anterior
    elemento.querySelectorAll(":scope > p:not(.content-kicker)")
      .forEach((paragrafo) => paragrafo.remove());

    // Cria o espaço destinado ao conteúdo formatado
    const conteudo = document.createElement("div");
    conteudo.className = "section-dynamic-content";

    conteudo.appendChild(interpretarMarkdown(secao.body));

    // Posiciona o conteúdo logo depois do título da seção
    if (tituloSecao) {
      tituloSecao.insertAdjacentElement("afterend", conteudo);
    } else {
      elemento.appendChild(conteudo);
    }
  });

  console.log("Obra carregada:", obra.title);
}

// Inicia o carregamento quando a página estiver pronta
document.addEventListener("DOMContentLoaded", carregarObra);
