export const SITE_NAME = 'EasyTo.ME'
export const SITE_URL = 'https://www.easyto.me'

export const ROUTE_META = {
  '/': {
    canonical: `${SITE_URL}/`,
    title: `${SITE_NAME} | Web Development, API Engineering & Software`,
    description: 'EasyTo.ME builds scalable web apps, robust APIs and clean software — custom web, API and full-stack development for teams that care how things work.'
  },
  '/privacy': {
    canonical: `${SITE_URL}/privacy`,
    title: `Privacy Policy | ${SITE_NAME}`,
    description: 'How EasyTo.ME collects, uses, stores and protects your personal data, and the rights you have over it.'
  },
  '/terms': {
    canonical: `${SITE_URL}/terms`,
    title: `Terms of Service | ${SITE_NAME}`,
    description: 'The terms governing use of the EasyTo.ME website, including intellectual property, acceptable use, liability and governing law.'
  }
}

export const ROUTE_ALIASES = {
  '/privacy-policy': '/privacy',
  '/terms-of-service': '/terms'
}

export const PRERENDER_ROUTES = ['/', '/privacy', '/terms']

export function resolveRoute(path) {
  return ROUTE_ALIASES[path] || path
}

export function getRouteMeta(path) {
  return ROUTE_META[resolveRoute(path)] || ROUTE_META['/']
}
