// Send www.iduckcalculator.com to the bare domain with a permanent redirect, so search engines see one host.
// Every other host (the apex, *.pages.dev previews) falls through to the static site.
interface Ctx {
  request: Request;
  next: () => Promise<Response>;
}

export const onRequest = async ({ request, next }: Ctx): Promise<Response> => {
  const url = new URL(request.url);
  if (url.hostname === 'www.iduckcalculator.com') {
    url.hostname = 'iduckcalculator.com';
    return Response.redirect(url.toString(), 301);
  }
  return next();
};
