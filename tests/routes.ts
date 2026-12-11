export const SLUGS = ['pos-evo', 'accounting', 'hrms', 'sanctuary', 'crm', 'lms', 'kavana'];
export const ROUTES = ['/', '/id', ...SLUGS.map((s) => `/work/${s}`), ...SLUGS.map((s) => `/id/karya/${s}`)];
