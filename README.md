# Cinema Tagus

Film suggestions for the Taguspark cinema club: search for a film, tap it, and it joins the wall of posters. Posters marked as seen are the ones the club has already watched.

**https://cinema-tagus.netlify.app**

## How it works

- The site is in `public/` (HTML, CSS and JavaScript, no build step).
- `netlify/functions/search.mjs` searches films with the [TMDB](https://www.themoviedb.org/) API.
- `netlify/functions/movies.mjs` returns the list and saves new suggestions in Netlify Blobs.
- The first 154 suggestions, from the club's old Google Sheet, are in `netlify/data/films.json`.

## Run it

```
npm install
npx netlify-cli dev
```

It needs a TMDB access token in `API_KEY`, in a `.env` file or in the Netlify project.
