
console.log("Leituras sem Fronteiras: JavaScript carregado!");

// Obras carregadas diretamente do Supabase
let works = [];

function iniciarBiblioteca() {
  const grid = document.querySelector("#bookGrid");
  const search = document.querySelector("#searchInput");
  const empty = document.querySelector("#emptyState");

  if (!grid) {
    console.error("Não encontrei o elemento #bookGrid no HTML.");
    return;
  }

  let activeFilter = "todas";

  // Converte o ano em século e filtro
  function getPeriod(year) {
    if (year < 1901) return "Século XIX";
    if (year < 2001) return "Século XX";
    return "Século XXI";
  }

  function getFilter(year) {
    if (year < 1901) return "seculo-xix";
    if (year < 2001) return "seculo-xx";
    return "seculo-xxi";
  }

  // Protege o HTML contra caracteres especiais
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  // Cria os cards das obras
  function renderWorks() {
    const term = search
      ? search.value.trim().toLocaleLowerCase("pt-BR")
      : "";

    const filtered = works.filter(w => {
      const matchesFilter =
        activeFilter === "todas" || w.filter === activeFilter;

      const text = `${w.title} ${w.author} ${w.year}`
        .toLocaleLowerCase("pt-BR");

      return matchesFilter && text.includes(term);
    });

    grid.innerHTML = filtered.map((w, index) => `
      <button
        class="book-card"
        type="button"
        data-slug="${escapeHTML(w.slug)}"
        aria-label="Ver detalhes de ${escapeHTML(w.title)}"
      >
        <span class="card-top">
          <span class="card-number">${String(w.display_order || index + 1).padStart(2, "0")}</span>
          <span class="card-period">${escapeHTML(w.period)}</span>
        </span>

        <h3>${escapeHTML(w.title)}</h3>

        <span class="author">${escapeHTML(w.author)}</span>

        <span class="card-bottom">
          <span class="card-year">${escapeHTML(w.year)}</span>
          <span class="card-open">Conhecer obra ↗</span>
        </span>
      </button>
    `).join("");

    if (empty) {
      empty.hidden = filtered.length !== 0;
    }
  }

  // Abre a página individual da obra
  function openWork(slug) {
    const work = works.find(w => w.slug === slug);

    if (!work) {
      console.error("Obra não encontrada:", slug);
      return;
    }

    window.location.href = `/obras/${work.slug}/`;
  }

  // Clique nos cards
  grid.addEventListener("click", event => {
    const card = event.target.closest(".book-card");

    if (!card) return;

    openWork(card.dataset.slug);
  });

  // Busca
  if (search) {
    search.addEventListener("input", renderWorks);
  }

  // Filtros por século
  document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach(b => {
        b.classList.remove("active");
      });

      button.classList.add("active");
      activeFilter = button.dataset.filter || "todas";

      renderWorks();
    });
  });

  // Menu de navegação
  const menuToggle = document.querySelector("#menuToggle");
  const mainNav = document.querySelector("#mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Questão interativa
  const options = [...document.querySelectorAll(".option")];
  const feedback = document.querySelector("#quizFeedback");
  const resetQuiz = document.querySelector("#resetQuiz");

  options.forEach(button => {
    button.addEventListener("click", () => {
      options.forEach(option => {
        option.disabled = true;

        if (option.dataset.answer === "c") {
          option.classList.add("correct");
        }
      });

      if (button.dataset.answer === "c") {
        if (feedback) {
          feedback.textContent =
            "Correto! Conselhos à minha filha, de Nísia Floresta, integra a lista de 2028 e não constava na lista de 2027.";
        }
      } else {
        button.classList.add("wrong");

        if (feedback) {
          feedback.textContent =
            "Não é essa. A resposta correta é Conselhos à minha filha, de Nísia Floresta. Compare as listas de 2027 e 2028.";
        }
      }
    });
  });

  if (resetQuiz) {
    resetQuiz.addEventListener("click", () => {
      options.forEach(option => {
        option.disabled = false;
        option.classList.remove("correct", "wrong");
      });

      if (feedback) feedback.textContent = "";
    });
  }

  // Busca as obras publicadas no Supabase
  async function carregarObras() {
    grid.innerHTML = `
      <div class="list-message">Carregando biblioteca...</div>
    `;

    if (!window.supabaseClient) {
      console.error("Conexão com Supabase não encontrada.");
      grid.innerHTML = `
        <div class="list-message">
          Não foi possível conectar à biblioteca.
        </div>
      `;
      return;
    }

    const { data, error } = await window.supabaseClient
      .from("works")
      .select("id, title, author, publication_year, slug, display_order, status")
      .eq("status", "published")
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Erro ao carregar obras:", error);

      grid.innerHTML = `
        <div class="list-message">
          Não foi possível carregar as obras. Tente novamente mais tarde.
        </div>
      `;
      return;
    }

    works = (data || []).map(work => ({
      id: work.id,
      title: work.title,
      author: work.author,
      year: work.publication_year,
      slug: work.slug,
      display_order: work.display_order,
      period: getPeriod(work.publication_year),
      filter: getFilter(work.publication_year)
    }));

    renderWorks();

    console.log("Biblioteca carregada com", works.length, "obras.");
  }

  carregarObras();
}

// Inicialização segura
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarBiblioteca);
} else {
  iniciarBiblioteca();
}
