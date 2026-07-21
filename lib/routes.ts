export const APP_ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  login: "/login",
  register: "/registar",
  authCallback: "/auth/callback",
  propertyApplication: (slug: string) => `/imoveis/${slug}`,
} as const

export type StaticAppRoute =
  | typeof APP_ROUTES.home
  | typeof APP_ROUTES.dashboard
  | typeof APP_ROUTES.login
  | typeof APP_ROUTES.register
  | typeof APP_ROUTES.authCallback
