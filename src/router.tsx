import {
  Link,
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from "@tanstack/react-router"
import { Suspense } from "react"
import AboutPage from "./pages/about"
import {
  activeLinkStyle,
  cardStyle,
  footerStyle,
  headerStackStyle,
  headerStyle,
  headerSubtitleStyle,
  headerTitleStyle,
  layoutStyle,
  linkStyle,
  mainStyle,
  navStyle,
} from "./style"
import { addLanguages, LazyLanguage } from "./core/i18n"
import { usePageMeta, type PageMetaCollector } from './context/PageMeta'

const homeLoader = () => import("./pages/home_loader").then((x) => x.loadHomeData())

export type HeaderState = {
  title: string
  subtitle?: string
}

export type RouterContext = {
  header: HeaderState,
  meta?: PageMetaCollector
}

addLanguages({
  "ptBR": () => import("./ptbr.json")
})

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  loader: homeLoader,
  component: lazyRouteComponent(() => import("./pages/home")),
  pendingComponent: lazyRouteComponent(() => import("./pages/home_loading")),
  beforeLoad: () => ({
    header: {
      title: "Receitas em destaque",
      subtitle: "Dados pré-carregados com TanStack Router",
    },
  }),
  head: ({ match }) => {
    const data = match.loaderData?.[0]?.title
    const title = data ? `Hello · ${data}` : 'Super App'
    return {
      meta: [
        { title },
      ]
    }
  }
})

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "about",
  component: AboutPage,
  loader: ({ context }) => {
    context.meta?.setData("name", "William")
  }, 
  beforeLoad: () => ({
    header: {
      title: "Sobre o projeto",
      subtitle: "TanStack Router com loaders e suspense",
    },
  }),
  head: () => ({
    meta: [{ title: 'Sobre · Super App' }, { name: 'description', content: 'Sobre o projeto' }],
  }),
})

export const loadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "load",
  component: lazyRouteComponent(() => import("./pages/loadRoute")),
  beforeLoad: () => ({
    header: {
      title: "LoadRoute demo",
      subtitle: "Exemplo com CSS Module isolado",
    },
  }),
})

const routeTree = rootRoute.addChildren([homeRoute, aboutRoute, loadRoute])

export type AppRouterContext = RouterContext

export const routeModules: Record<string, Array<string>> = {
  "/": ["src/pages/home.tsx"],
  "/about": ["src/pages/about.tsx"],
  "/load": ["src/pages/loadRoute/index.tsx"],
}

export const createAppRouter = (options?: {
  history?: RouterHistory
  context?: Partial<RouterContext>
  meta?: PageMetaCollector
}) => {
  const history = options?.history
  const baseContext: RouterContext = {
    header: {
      title: "Super App",
      subtitle: undefined,
      ...options?.context?.header,
    },
    meta: options?.meta
  }

  return createRouter({
    routeTree,
    history,
    defaultPendingMs: 0,
    defaultErrorComponent: RouteError,
    defaultPendingComponent: Loading,
    context: baseContext,
  })
}

export const router = createAppRouter()

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

function RootLayout() {
  const { header } = rootRoute.useRouteContext()

  const meta = usePageMeta();
  meta.setLang('pt-BR')

  return (
    <LazyLanguage lang={'ptBR'}>
      <div style={layoutStyle}>
        <header style={headerStyle}>
          <div style={headerStackStyle}>
            <h1 style={{ margin: 0 }}>Super App</h1>
            <div>
              <strong style={headerTitleStyle}>{header.title}</strong>
              {header.subtitle ? <span style={headerSubtitleStyle}>{header.subtitle}</span> : null}
            </div>
          </div>
          <nav style={navStyle}>
            <Link to="/" preload="intent" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
              Home
            </Link>
            <Link to="/about" preload="intent" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
              Sobre
            </Link>
            <Link to="/load" preload="intent" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
              Load
            </Link>
          </nav>
        </header>
        <main style={mainStyle}>
          <Suspense fallback={<SuspenseLoading />}>
            <Outlet />
          </Suspense>
        </main>
        <footer style={footerStyle}>© {new Date().getFullYear()} Super App</footer>
      </div>
    </LazyLanguage>
  )
}

function SuspenseLoading() {
  return <div>Suspense loading...</div>
}

function Loading() {
  return (
    <section style={cardStyle}>
      <p>Carregando...</p>
    </section>
  )
}

function RouteError({ error }: { error: Error }) {
  return (
    <section style={cardStyle}>
      <h2>Ops!</h2>
      <p>{error.message}</p>
    </section>
  )
}

export default router
