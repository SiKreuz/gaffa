const langPlaceholder = 'lang="%lang%"';
const brandPlaceholder = 'style="%brand%"';

export async function fillShell(
  html: string,
  locale: string,
  brandStyle: () => Promise<string>,
): Promise<string> {
  const withLang = html.replace(langPlaceholder, `lang="${locale}"`);
  if (!withLang.includes(brandPlaceholder)) {
    return withLang;
  }
  return withLang.replace(brandPlaceholder, `style="${await brandStyle()}"`);
}

export function refusalPage(text: string, locale: string, status: number): Response {
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${text}</title></head><body><p>${text}</p></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
