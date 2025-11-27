const API_KEY = "6799e296";
const API_URL = "https://www.omdbapi.com/";
const RESULTS_PER_PAGE = 10;

// elementi DOM
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const resultsContainer = document.getElementById("results");
const messageEl = document.getElementById("message");
const detailsContainer = document.getElementById("details");

// elementi paginazione
const paginationEl = document.getElementById("pagination");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const pageInfoEl = document.getElementById("page-info");

// stato corrente
let currentQuery = "";
let currentPage = 1;
let totalResults = 0;

// gestisce il submit della barra di ricerca
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;

    currentQuery = query;
    currentPage = 1;
    loadCurrentPage();
});

// click sulle frecce di paginazione
prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadCurrentPage();
    }
});

nextPageBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(totalResults / RESULTS_PER_PAGE);
    if (currentPage < totalPages) {
        currentPage++;
        loadCurrentPage();
    }
});

// carica la pagina corrente di risultati
function loadCurrentPage() {
    if (!currentQuery) return;
    searchMovies(currentQuery, currentPage);
    // opzionale: scroll all’inizio dei risultati
    resultsContainer.scrollIntoView({ behavior: "smooth", block: "start" });
}

// funzione per cercare i film (con pagina)
async function searchMovies(query, page = 1) {
    resultsContainer.innerHTML = "";
    messageEl.textContent = "Caricamento in corso...";
    paginationEl.hidden = true; // per ora nascondiamo le frecce

    try {
        const url = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.Response === "False") {
            messageEl.textContent = data.Error || "Nessun film trovato.";
            totalResults = 0;
            paginationEl.hidden = true;
            return;
        }

        totalResults = parseInt(data.totalResults, 10) || data.Search.length;

        messageEl.textContent = `Trovati ${totalResults} risultati per "${query}" (pagina ${page})`;
        renderResults(data.Search);
        updatePaginationUI();
    } catch (error) {
        console.error(error);
        messageEl.textContent = "Errore durante la ricerca. Riprova più tardi.";
        paginationEl.hidden = true;
    }
}

// disegna i risultati della ricerca
function renderResults(movies) {
    resultsContainer.innerHTML = "";

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";
        card.dataset.imdbid = movie.imdbID;

        const img = document.createElement("img");
        img.className = "movie-poster";
        img.alt = movie.Title;
        img.src = movie.Poster !== "N/A"
            ? movie.Poster
            : "https://via.placeholder.com/300x445?text=No+Image";

        const body = document.createElement("div");
        body.className = "movie-card-body";

        const title = document.createElement("div");
        title.className = "movie-title";
        title.textContent = movie.Title;

        const year = document.createElement("div");
        year.className = "movie-year";
        year.textContent = `${movie.Year} • ${movie.Type.toUpperCase()}`;

        body.appendChild(title);
        body.appendChild(year);

        card.appendChild(img);
        card.appendChild(body);

        // click sulla card → mostra dettagli
        card.addEventListener("click", () => {
            loadMovieDetails(movie.imdbID);
        });

        resultsContainer.appendChild(card);
    });
}

// aggiorna UI paginazione (freccine e testo)
function updatePaginationUI() {
    const totalPages = Math.ceil(totalResults / RESULTS_PER_PAGE);

    if (totalPages <= 1) {
        paginationEl.hidden = true;
        return;
    }

    paginationEl.hidden = false;

    pageInfoEl.textContent = `Pagina ${currentPage} di ${totalPages}`;

    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
}

// carica i dettagli del singolo film
async function loadMovieDetails(imdbID) {
    detailsContainer.innerHTML = "<p>Caricamento dettagli...</p>";

    try {
        const url = `${API_URL}?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.Response === "False") {
            detailsContainer.innerHTML = `<p>${data.Error || "Impossibile caricare i dettagli."}</p>`;
            return;
        }

        renderDetails(data);
    } catch (error) {
        console.error(error);
        detailsContainer.innerHTML = "<p>Errore nel caricamento dei dettagli.</p>";
    }
}

// disegna la scheda descrittiva del film
function renderDetails(movie) {
    detailsContainer.innerHTML = "";

    const poster = document.createElement("img");
    poster.className = "details-poster";
    poster.alt = movie.Title;
    poster.src = movie.Poster !== "N/A"
        ? movie.Poster
        : "https://via.placeholder.com/300x445?text=No+Image";

    const content = document.createElement("div");
    content.className = "details-content";

    const title = document.createElement("h3");
    title.textContent = movie.Title;

    const meta = document.createElement("div");
        meta.className = "details-meta";
    meta.textContent = `${movie.Year} • ${movie.Runtime} • ${movie.Genre}`;

    const plot = document.createElement("p");
    plot.className = "details-plot";
    plot.textContent = movie.Plot;

    const extra = document.createElement("div");
    extra.className = "details-extra";
    extra.innerHTML = `
        <p><strong>Regista:</strong> ${movie.Director}</p>
        <p><strong>Attori:</strong> ${movie.Actors}</p>
        <p><strong>Paese:</strong> ${movie.Country}</p>
        <p><strong>Lingua:</strong> ${movie.Language}</p>
        <p><strong>IMDb Rating:</strong> ${movie.imdbRating}</p>
    `;

    content.appendChild(title);
    content.appendChild(meta);
    content.appendChild(plot);
    content.appendChild(extra);

    detailsContainer.appendChild(poster);
    detailsContainer.appendChild(content);
}

// ricerca iniziale di default
window.addEventListener("DOMContentLoaded", () => {
    currentQuery = "Batman";
    currentPage = 1;
    loadCurrentPage();
});
