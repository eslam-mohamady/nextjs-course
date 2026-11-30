import "server-only";
const dictionaries={ar:()=>import('@/dictionaries/ar.json').then(m=>m.default),en:()=>import('@/dictionaries/en.json').then(m=>m.default)};
export async function getDictionary(lang){if(!dictionaries[lang])throw Error('Unsupported locale');return dictionaries[lang]();}
