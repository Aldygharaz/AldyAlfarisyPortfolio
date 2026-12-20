export const SLUGS = ['pos-evo', 'hrms', 'sanctuary'];
export const ROUTES = ['/', '/id', ...SLUGS.map((s) => `/work/${s}`), ...SLUGS.map((s) => `/id/karya/${s}`)];
/** Design prototype di public/prototypes/, disalin scripts/prototypes.mjs */
export const PROTOS = ['tabwell', 'tillkeep', 'chatcart', 'roomkeep', 'doneyet', 'paytally', 'fundable'];
