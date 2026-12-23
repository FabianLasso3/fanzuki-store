export const OTHER_SERIES = 'Otros';

/** Reglas para deducir la serie desde el nombre cuando la hoja no la trae. */
const SERIES_RULES: ReadonlyArray<readonly [string, RegExp]> = [
  ['Dragon Ball', /dragon ?ball|goku|gohan|vegeta|beerus/i],
  ['One Piece', /one piece|luffy|shanks|ace\b|sunny|sombrero de paja/i],
  ['Naruto', /naruto|kakashi|itachi|might guy/i],
  ['Demon Slayer', /demon slayer|tanjiro|nezuko|zenitsu|inosuke|rengoku|obanai/i],
  ['Jujutsu Kaisen', /jujutsu|gojo|sukuna|yuji/i],
  ['BTS', /\bbts\b|bt21/i],
  ['Harry Potter', /harry potter|hogwarts|marcap/i],
  ['Hollow Knight', /hollow|hornet|quirrel/i],
  ['Chainsaw Man', /chainsaw|denji/i],
  ['Berserk', /berserk|guts/i],
  ['Death Note', /death note|ryuk/i],
  ['Pokémon', /pok[eé]mon|pikachu/i],
  ['Nintendo', /yoshi|mario/i],
  ['God of War', /god of war|kratos|espadas del caos/i],
];

export function inferSeries(productName: string): string {
  return SERIES_RULES.find(([, pattern]) => pattern.test(productName))?.[0] ?? OTHER_SERIES;
}
