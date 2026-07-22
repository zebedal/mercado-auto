export const APP_ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  newProperty: "/dashboard/novo-imovel",
  editProperty: (id: string) => `/dashboard/imoveis/${id}/editar`,
  applicationDetail: (id: string) => `/dashboard/interessados/${id}`,
  plans: "/planos",
  paymentSuccess: "/pagamento/sucesso",
  paymentCancelled: "/pagamento/cancelado",
  login: "/login",
  register: "/registar",
  checkEmail: "/verificar-email",
  authCallback: "/auth/callback",
  propertyApplication: (slug: string) => `/imoveis/${slug}`,
} as const

export type StaticAppRoute =
  | typeof APP_ROUTES.home
  | typeof APP_ROUTES.dashboard
  | typeof APP_ROUTES.newProperty
  | typeof APP_ROUTES.plans
  | typeof APP_ROUTES.paymentSuccess
  | typeof APP_ROUTES.paymentCancelled
  | typeof APP_ROUTES.login
  | typeof APP_ROUTES.register
  | typeof APP_ROUTES.checkEmail
  | typeof APP_ROUTES.authCallback
