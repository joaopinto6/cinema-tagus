import { getStore } from '@netlify/blobs';
import first from '../data/films.json' with { type: 'json' }; // the list from the old Google Sheet

// Each new suggestion is its own entry, under its TMDB id, so two people suggesting at once can't lose one.
const suggestions = () => getStore({ name: 'suggestions', consistency: 'strong' });

async function list() {
  const store = suggestions();
  const { blobs } = await store.list();
  const added = await Promise.all(blobs.map(({ key }) => store.get(key, { type: 'json' })));
  return [...first, ...added.filter(Boolean)];
}

export default async (request) => {
  if (request.method === 'GET') return Response.json(await list());

  // The browser only sends an id. The details come from TMDB, so nobody can add made-up ones.
  const body = await request.json().catch(() => null);
  const id = body?.id;
  if (!Number.isSafeInteger(id) || id < 1) return Response.json({ error: 'Filme inválido.' }, { status: 400 });
  const response = await fetch(`https://api.themoviedb.org/3/movie/${id}`, { headers: { Authorization: `Bearer ${Netlify.env.get('API_KEY')}` } });
  if (!response.ok) return Response.json({ error: 'Filme não encontrado.' }, { status: response.status === 404 ? 404 : 502 });

  const { title, release_date, poster_path, vote_average, overview } = await response.json();
  if (!poster_path) return Response.json({ error: 'Este filme não tem cartaz.' }, { status: 400 });
  const movie = { title, release_date, poster_path, vote_average, overview };
  const known = first.some((film) => film.poster_path === poster_path || (film.title === title && film.release_date === release_date));
  const added = !known && (await suggestions().setJSON(String(id), movie, { onlyIfNew: true })).modified;
  return Response.json({ movie, added });
};

export const config = {
  path: '/api/movies',
  method: ['GET', 'POST'],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
