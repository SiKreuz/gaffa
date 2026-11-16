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
