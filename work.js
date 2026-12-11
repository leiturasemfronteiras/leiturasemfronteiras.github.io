
console.log("Página individual: JavaScript carregado!");

function obterSeculo(ano) {
  if (!ano) return "";
  if (ano < 1901) return "SÉCULO XIX";
  if (ano <= 2000) return "SÉCULO XX";
  return "SÉCULO XXI";
}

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
    identificacao.textContent =
      `BIBLIOTECA · ${seculo} · ${ano}`;
  }

  if (descricaoMeta) {
    descricaoMeta.setAttribute(
      "content",
      `Material de estudo sobre ${obra.title}, de ${obra.author}.`
    );
  }

  // Atualiza a ilustração da capa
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

    elemento.querySelectorAll(":scope > p:not(.content-kicker)")
      .forEach((paragrafo) => paragrafo.remove());

    const paragrafos = secao.body
      .split(/\n\s*\n/)
      .filter((texto) => texto.trim() !== "");

    paragrafos.forEach((texto) => {
      const paragrafo = document.createElement("p");
      paragrafo.textContent = texto;
      elemento.appendChild(paragrafo);
    });
  });

  console.log("Obra carregada:", obra.title);
}

document.addEventListener("DOMContentLoaded", carregarObra);
