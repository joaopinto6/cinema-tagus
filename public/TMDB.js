const input = document.getElementById('movie-input');
const options = document.getElementById('movie-options');
const carousel = document.getElementById('movie-carousel');
const message = document.getElementById('message');
const modal = document.getElementById('movie-overview-modal');
const poster = (movie, size) => `https://image.tmdb.org/t/p/w${size}${movie.poster_path}`;

function addMovieToCarousel(movie, lazy = true) {
    const card = document.createElement('button');
    card.type = 'button';
    card.classList.add('movie-card');

    const image = document.createElement('img');
    image.loading = lazy ? 'lazy' : 'eager';
    image.src = poster(movie, 342);
    image.alt = '';
    card.append(image);

    if (movie.seen) {
        image.style.filter = 'blur(5px)';
        const overlay = document.createElement('img');
        overlay.src = 'assets/movie-seen.png';
        overlay.alt = 'Já vimos';
        overlay.classList.add('overlay');
        card.append(overlay);
    }

    const title = document.createElement('p');
    title.textContent = movie.title;
    card.append(title);
    card.addEventListener('click', () => {
        document.getElementById('movie-overview-text').textContent = movie.overview || 'Sem descrição.';
        modal.showModal();
    });
    carousel.prepend(card);
    return card;
}

async function getJSON(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
}

async function suggest(movie) {
    options.replaceChildren();
    input.value = '';
    message.textContent = `A adicionar ${movie.title}…`;
    try {
        const { movie: saved, added } = await getJSON('/api/movies', { method: 'POST', body: JSON.stringify({ id: movie.id }) });
        message.textContent = added ? `${saved.title} foi adicionado.` : `${saved.title} já estava na lista.`;
        if (added) addMovieToCarousel(saved, false);
    } catch {
        message.textContent = `Não foi possível adicionar ${movie.title}. Tenta outra vez.`;
    }
}

let timer, latest = 0;
input.addEventListener('input', () => {
    clearTimeout(timer);
    const term = input.value.trim();
    const search = ++latest;
    if (term.length < 2) { options.replaceChildren(); return; }
    timer = setTimeout(async () => {
        const movies = await getJSON(`/api/search?term=${encodeURIComponent(term)}`).catch(() => null);
        if (search !== latest) return; // a newer search has started
        message.textContent = movies ? (movies.length ? '' : 'Nenhum filme encontrado.') : 'A pesquisa falhou. Tenta outra vez.';
        options.replaceChildren(...(movies ?? []).map((movie) => {
            const option = document.createElement('button');
            option.type = 'button';
            option.classList.add('movie-option');
            const image = document.createElement('img');
            image.src = poster(movie, 92);
            image.alt = '';
            const year = movie.release_date?.split('-')[0];
            const name = document.createElement('p');
            name.textContent = year ? `${movie.title} (${year})` : movie.title;
            option.append(image, name);
            option.addEventListener('click', () => suggest(movie));
            return option;
        }));
    }, 250);
});

document.addEventListener('click', (event) => {
    options.style.display = event.composedPath().includes(document.getElementById('search-container')) ? 'flex' : 'none';
});
modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target.closest('.close')) modal.close();
});

async function start() {
    try {
        const movies = await getJSON('/api/movies');
        movies.sort((a, b) => a.vote_average - b.vote_average); // each one goes first, so the best ends up on top
        for (const movie of movies) addMovieToCarousel(movie);
    } catch {
        message.textContent = 'Não foi possível carregar os filmes. Recarrega a página.';
    }
    document.getElementById('loading-container').style.display = 'none';
    document.getElementById('content').style.display = 'block';
}
start();
