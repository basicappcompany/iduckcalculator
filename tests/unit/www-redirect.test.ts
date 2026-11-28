import { describe, expect, it } from 'vitest';
import { onRequest } from '../../functions/_middleware';

const run = (url: string) => onRequest({ request: new Request(url), next: async () => new Response('page', { status: 200 }) });

describe('www redirect', () => {
  it('sends www to the bare domain with a 301, keeping path and query', async () => {
    const res = await run('https://www.iduckcalculator.com/tr/fraction-calculator/?a=1');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://iduckcalculator.com/tr/fraction-calculator/?a=1');
  });
  it('leaves the bare domain and pages.dev alone', async () => {
    for (const u of ['https://iduckcalculator.com/', 'https://iduckcalculator.pages.dev/']) expect((await run(u)).status).toBe(200);
  });
});
