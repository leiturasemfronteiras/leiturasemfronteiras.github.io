
console.log("Leituras sem Fronteiras: JavaScript carregado!");

const works = [
  { id: 1, title: "Conselhos à minha filha", author: "Nísia Floresta", year: 1842, period: "Século XIX", filter: "seculo-xix" },
  { id: 2, title: "Nebulosas", author: "Narcisa Amália", year: 1872, period: "Século XIX", filter: "seculo-xix" },
  { id: 3, title: "Memórias de Martha", author: "Júlia Lopes de Almeida", year: 1899, period: "Século XIX", filter: "seculo-xix" },
  { id: 4, title: "João Miguel", author: "Rachel de Queiroz", year: 1932, period: "Século XX", filter: "seculo-xx" },
  { id: 5, title: "A paixão segundo G. H.", author: "Clarice Lispector", year: 1964, period: "Século XX", filter: "seculo-xx" },
  { id: 6, title: "Geografia", author: "Sophia de Mello Breyner Andresen", year: 1967, period: "Século XX", filter: "seculo-xx" },
  { id: 7, title: "Balada de amor ao vento", author: "Paulina Chiziane", year: 1990, period: "Século XX", filter: "seculo-xx" },
  { id: 8, title: "Canção para ninar menino grande", author: "Conceição Evaristo", year: 2018, period: "Século XXI", filter: "seculo-xxi" },
  { id: 9, title: "A visão das plantas", author: "Djaimilia Pereira de Almeida", year: 2019, period: "Século XXI", filter: "seculo-xxi" }
];

function iniciarBiblioteca() {
  const grid = document.querySelector("#bookGrid");
  const search = document.querySelector("#searchInput");
  const empty = document.querySelector("#emptyState");

  if (!grid) {
    console.error("Não encontrei o elemento #bookGrid no HTML.");
    return;
  }

  let activeFilter = "todas";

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

    grid.innerHTML = filtered.map(w => `
      <button
        class="book-card"
        type="button"
        data-id="${w.id}"
        aria-label="Ver detalhes de ${w.title}"
      >
        <span class="card-top">
          <span class="card-number">${String(w.id).padStart(2, "0")}</span>
          <span class="card-period">${w.period}</span>
        </span>

        <h3>${w.title}</h3>

        <span class="author">${w.author}</span>

        <span class="card-bottom">
          <span class="card-year">${w.year}</span>
          <span class="card-open">Conhecer obra ↗</span>
        </span>
      </button>
    `).join("");

    if (empty) {
      empty.hidden = filtered.length !== 0;
    }
  }

  // Abre a página ou janela correspondente à obra
  function openWork(id) {
    if (id === 1) {
      window.location.href =
        "/obras/conselhos-a-minha-filha/";
      return;
    }
    if (id === 2) {
    window.location.href =
      "/obras/nebulosas/";
    return;
  }
    if (id === 3) {
    window.location.href =
      "/obras/memorias-de-martha/";
    return;
  }
if (id === 4) {
  window.location.href =
    "/obras/joao-miguel/";
  return;
}
    if (id === 5) {
  window.location.href =
    "/obras/a-paixao-segundo-g-h/";
  return;
}
    if (id === 6) {
  window.location.href =
    "/obras/geografia/";
  return;
}
    if (id === 7) {
  window.location.href =
    "/obras/balada-de-amor-ao-vento/";
  return;
}
    if (id === 8) {
  window.location.href =
    "/obras/cancao-para-ninar-menino-grande/";
  return;
}
     if (id === 9) {
  window.location.href =
    "/obras/a-visao-das-plantas/";
  return;
}
  const work = works.find(w => w.id === id);
  const dialog = document.querySelector("#workDialog");


    if (!work || !dialog) {
      console.error("Obra ou janela não encontrada:", id);
      return;
    }

    const title = document.querySelector("#dialogTitle");
    const author = document.querySelector("#dialogAuthor");
    const year = document.querySelector("#dialogYear");

    if (title) title.textContent = work.title;
    if (author) author.textContent = work.author;
    if (year) year.textContent = work.year;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  // Clique nos cards
  grid.addEventListener("click", event => {
    const card = event.target.closest(".book-card");

    if (!card) return;

    openWork(Number(card.dataset.id));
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

  // Fechar janelas
  const dialog = document.querySelector("#workDialog");

  const closeDialog = () => {
    if (dialog && typeof dialog.close === "function") {
      dialog.close();
    } else if (dialog) {
      dialog.removeAttribute("open");
    }
  };

  const closeButton = document.querySelector("#dialogClose");
  const okButton = document.querySelector("#dialogOk");

  if (closeButton) {
    closeButton.addEventListener("click", closeDialog);
  }

  if (okButton) {
    okButton.addEventListener("click", closeDialog);
  }

  if (dialog) {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) closeDialog();
    });
  }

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

  // Exibe as nove obras ao carregar a biblioteca
  renderWorks();

  console.log("Biblioteca carregada com", works.length, "obras.");
}

// Inicialização segura
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarBiblioteca);
} else {
  iniciarBiblioteca();
}
