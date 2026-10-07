export const STATUS_FONTS = {
  roboto: { label: 'Roboto (Pixel / stock Android)', family: 'Roboto', query: 'Roboto:wght@400;500;700' },
  'noto-sans': { label: 'One UI style (Samsung)', family: 'Noto Sans', query: 'Noto+Sans:wght@400;500;700' },
  inter: { label: 'MiSans style (Xiaomi / Redmi)', family: 'Inter', query: 'Inter:wght@400;500;700' },
  manrope: { label: 'OnePlus Sans style', family: 'Manrope', query: 'Manrope:wght@400;500;700' },
  poppins: { label: 'HiOS / XOS style (Tecno / Infinix)', family: 'Poppins', query: 'Poppins:wght@400;500;700' },
  'open-sans': { label: 'OPPO Sans style (OPPO / Realme)', family: 'Open Sans', query: 'Open+Sans:wght@400;500;700' },
  'source-sans': { label: 'Vivo Sans style', family: 'Source Sans 3', query: 'Source+Sans+3:wght@400;500;700' },
} as const;
export type StatusFont = keyof typeof STATUS_FONTS;

export const DEVICE_STYLES = {
  pixel: { label: 'Google Pixel', font: 'roboto' },
  samsung: { label: 'Samsung Galaxy', font: 'noto-sans' },
  xiaomi: { label: 'Xiaomi / Redmi', font: 'inter' },
  oneplus: { label: 'OnePlus', font: 'manrope' },
  tecno: { label: 'Tecno', font: 'poppins' },
  infinix: { label: 'Infinix', font: 'poppins' },
  oppo: { label: 'OPPO / Realme', font: 'open-sans' },
  vivo: { label: 'Vivo', font: 'source-sans' },
  motorola: { label: 'Motorola', font: 'roboto' },
} as const satisfies Record<string, { label: string; font: StatusFont }>;
export type StatusStyle = keyof typeof DEVICE_STYLES;

export const fontStylesheetUrl = `https://fonts.googleapis.com/css2?${Object.values(STATUS_FONTS).map(f => `family=${f.query}`).join('&')}&display=swap`;

let embedCache: Promise<string> | null = null;
/** Inline every phone font as data URLs so exported images use the exact on-screen fonts. */
export function getFontEmbedCSS() {
  embedCache ??= (async () => {
    let css = await (await fetch(fontStylesheetUrl)).text();
    const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1] as string))];
    await Promise.all(urls.map(async url => {
      const blob = await (await fetch(url)).blob();
      const data = await new Promise<string>(r => { const fr = new FileReader(); fr.onload = () => r(fr.result as string); fr.readAsDataURL(blob); });
      css = css.split(url).join(data);
    }));
    return css;
  })().catch(e => { embedCache = null; throw e; });
  return embedCache;
}
