import {
  Link,
  Outlet,
  createRoute,
  createRouter,
  lazyRouteComponent,
  createRootRoute,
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
  layoutStyle,
  linkStyle,
  mainStyle,
  navStyle,
} from "./style"
import { addLanguages, LazyLanguage } from "./core/i18n"
import { Helmet } from "@dr.pogodin/react-helmet"

const homeLoader = () => import("./pages/home_loader").then((x) => x.loadHomeData())

addLanguages({
  "ptBR": () => import("./ptbr.json")
})

const rootRoute = createRootRoute({
  component: RootLayout,
})

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  loader: homeLoader,
  component: lazyRouteComponent(() => import("./pages/home")),
  pendingComponent: lazyRouteComponent(() => import("./pages/home_loading")),
})

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "about",
  component: AboutPage,
})

export const loadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "load",
  component: lazyRouteComponent(() => import("./pages/loadRoute")),
})

const routeTree = rootRoute.addChildren([homeRoute, aboutRoute, loadRoute])

export const routeModules: Record<string, Array<string>> = {
  "/": ["src/pages/home.tsx"],
  "/about": ["src/pages/about.tsx"],
  "/load": ["src/pages/loadRoute/index.tsx"],
}

export const createAppRouter = (options?: {
  history?: RouterHistory
}) => {
  const history = options?.history

  return createRouter({
    routeTree,
    history,
    defaultPendingMs: 0,
    defaultErrorComponent: RouteError,
    defaultPendingComponent: Loading,
  })
}

export const router = createAppRouter()

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

function RootLayout() {
  return (
    <LazyLanguage lang={'ptBR'}>
      <Helmet>
        <html lang={'pt-BR'} />
        <title>Helmet</title>
      </Helmet>
      <div style={layoutStyle}>
        <header style={headerStyle}>
          <div style={headerStackStyle}>
            <h1 style={{ margin: 0 }}>Super App</h1>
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
