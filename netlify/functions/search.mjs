export default async (request) => {
  const term = new URL(request.url).searchParams.get('term')?.trim().slice(0, 100);
  if (!term) return Response.json([]);
  const response = await fetch(`https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(term)}`, {
    headers: { Authorization: `Bearer ${Netlify.env.get('API_KEY')}` },
  });
  if (!response.ok) return Response.json({ error: 'A pesquisa falhou.' }, { status: 502 });
  const { results } = await response.json();
  return Response.json(results.filter((movie) => movie.poster_path).map(({ id, title, release_date, poster_path }) => ({ id, title, release_date, poster_path })));
};

export const config = { path: '/api/search' };
