export class MicroCmsError extends Error {
  constructor(
    readonly status: number,
    path: string,
  ) {
    super(`microCMS ${path}: HTTP ${status}`);
  }
}

export const fetchMicroCms = async <T>(
  path: string,
  limit = 10000,
): Promise<T> => {
  const root = 'https://hiro-official-website.microcms.io/api/v1/';
  const apiKey = process.env.MICROCMS_API_KEY;
  if (!apiKey) {
    throw new Error('MICROCMS_API_KEY is not set');
  }
  const request = () =>
    fetch(`${root}${path}?limit=${limit}`, {
      headers: { 'X-MICROCMS-API-KEY': apiKey },
    });
  let response = await request();
  for (let attempt = 0; response.status === 429 && attempt < 3; attempt++) {
    const delay = Number(response.headers.get('Retry-After')) || 2 ** attempt;
    await new Promise((resolve) => setTimeout(resolve, delay * 1000));
    response = await request();
  }
  if (!response.ok) throw new MicroCmsError(response.status, path);
  return response.json() as Promise<T>;
};
