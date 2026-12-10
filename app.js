
console.log("Leituras sem Fronteiras: JavaScript carregado!");

const works = [
  {
    id: 1,
    title: "Conselhos à minha filha",
    author: "Nísia Floresta",
    year: 1842,
    period: "Século XIX",
    filter: "seculo-xix"
  },
  {
    id: 2,
    title: "Nebulosas",
    author: "Narcisa Amália",
    year: 1872,
    period: "Século XIX",
    filter: "seculo-xix"
  },
  {
    id: 3,
    title: "Memórias de Martha",
    author: "Júlia Lopes de Almeida",
    year: 1899,
    period: "Século XIX",
    filter: "seculo-xix"
  },
  {
    id: 4,
    title: "João Miguel",
    author: "Rachel de Queiroz",
    year: 1932,
    period: "Século XX",
    filter: "seculo-xx"
  },
  {
    id: 5,
    title: "A paixão segundo G. H.",
    author: "Clarice Lispector",
    year: 1964,
    period: "Século XX",
    filter: "seculo-xx"
  },
  {
    id: 6,
    title: "Geografia",
    author: "Sophia de Mello Breyner Andresen",
    year: 1967,
    period: "Século XX",
    filter: "seculo-xx"
  },
  {
    id: 7,
    title: "Balada de amor ao vento",
    author: "Paulina Chiziane",
    year: 1990,
    period: "Século XX",
    filter: "seculo-xx"
  },
  {
    id: 8,
    title: "Canção para ninar menino grande",
    author: "Conceição Evaristo",
    year: 2018,
    period: "Século XXI",
    filter: "seculo-xxi"
  },
  {
    id: 9,
    title: "A visão das plantas",
    author: "Djaimilia Pereira de Almeida",
    year: 2019,
    period: "Século XXI",
    filter: "seculo-xxi"
  }
];

const grid = document.querySelector("#bookGrid");
const search = document.querySelector("#searchInput");
const empty = document.querySelector("#emptyState");

let activeFilter = "todas";

// ======================================
// BIBLIOTECA: EXIBIR E FILTRAR AS OBRAS
// ======================================

function renderWorks() {
  const term = search.value.trim().toLocaleLowerCase("pt-BR");

  const filtered = works.filter(w =>
    (activeFilter === "todas" || w.filter === activeFilter) &&
    (`${w.title} ${w.author} ${w.year}`)
      .toLocaleLowerCase("pt-BR")
      .includes(term)
  );

  grid.innerHTML = filtered.map(w => `
    <button class="book-card" data-id="${w.id}" aria-label="Ver detalhes de ${w.title}">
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

  empty.hidden = filtered.length > 0;

  // AÇÃO DOS CARDS
  grid.querySelectorAll(".book-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = Number(card.dataset.id);

      // Primeira obra: abrir página individual
      if (id === 1) {
        window.location.href = "/obras/conselhos-a-minha-filha/";
      }

      // Demais obras: abrir janela individual
      else {
        openWork(id);
      }
    });
  });
}

// ======================================
// JANELAS INDIVIDUAIS DAS OBRAS
// ======================================

function openWork(id) {
  const w = works.find(item => item.id === id);

  if (!w) return;

  document.querySelector("#dialogTitle").textContent = w.title;
  document.querySelector("#dialogAuthor").textContent = w.author;
  document.querySelector("#dialogYear").textContent = w.year;

  const dialog = document.querySelector("#workDialog");

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  }
}

// ======================================
// BUSCA
// ======================================

search.addEventListener("input", renderWorks);

// ======================================
// FILTROS POR SÉCULO
// ======================================

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => {
      b.classList.remove("active");
    });

    btn.classList.add("active");

    activeFilter = btn.dataset.filter;

    renderWorks();
  });
});

// ======================================
// FECHAR JANELAS
// ======================================

document.querySelector("#dialogClose").addEventListener("click", () => {
  document.querySelector("#workDialog").close();
});

document.querySelector("#dialogOk").addEventListener("click", () => {
  document.querySelector("#workDialog").close();
});

document.querySelector("#workDialog").addEventListener("click", e => {
  if (e.target === e.currentTarget) {
    e.currentTarget.close();
  }
});

// ======================================
// MENU DE NAVEGAÇÃO
// ======================================

document.querySelector("#menuToggle").addEventListener("click", () => {
  const nav = document.querySelector("#mainNav");

  const open = nav.classList.toggle("open");

  document.querySelector("#menuToggle")
    .setAttribute("aria-expanded", String(open));
});

document.querySelectorAll("#mainNav a").forEach(a => {
  a.addEventListener("click", () => {
    document.querySelector("#mainNav").classList.remove("open");
  });
});

// ======================================
// QUESTÃO INTERATIVA
// ======================================

const options = [...document.querySelectorAll(".option")];
const feedback = document.querySelector("#quizFeedback");

options.forEach(btn => {
  btn.addEventListener("click", () => {

    options.forEach(b => {
      b.disabled = true;

      if (b.dataset.answer === "c") {
        b.classList.add("correct");
      }
    });

    if (btn.dataset.answer === "c") {
      feedback.textContent =
        "Correto! Conselhos à minha filha, de Nísia Floresta, integra a lista de 2028 e não constava na lista de 2027.";
    } else {
      btn.classList.add("wrong");

      feedback.textContent =
        "Não é essa. A resposta correta é Conselhos à minha filha, de Nísia Floresta. Compare as listas de 2027 e 2028.";
    }
  });
});

// ======================================
// REINICIAR QUESTÃO
// ======================================

document.querySelector("#resetQuiz").addEventListener("click", () => {

  options.forEach(b => {
    b.disabled = false;
    b.classList.remove("correct", "wrong");
  });

  feedback.textContent = "";
});

// ======================================
// INICIALIZAR A BIBLIOTECA
// ======================================

renderWorks();

console.log("Biblioteca carregada com sucesso!");

