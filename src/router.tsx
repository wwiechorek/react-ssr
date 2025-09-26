import { createRootRoute, createRoute, createRouter, HeadContent, lazyRouteComponent, Link, Outlet, Scripts } from "@tanstack/react-router"
import AboutPage from "./pages/about"
import { activeLinkStyle, cardStyle, footerStyle, headerStyle, layoutStyle, linkStyle, mainStyle, navStyle } from "./style"
import { Suspense } from "react"

const homeLoader = () => import('./pages/home_loader').then(x => x.loadHomeData())

const rootRoute = createRootRoute({
  component: RootLayout,
})

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: homeLoader,
  component: lazyRouteComponent(() => import('./pages/home')),
  pendingComponent: lazyRouteComponent(() => import('./pages/home_loading')),
  head: ({ match }) => {
    const data = match.loaderData?.[0]?.title
    return {
      meta: [
        { title: 'Hello . ' + data },
      ]
    }
  }
})

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'about',
  component: AboutPage,
  head: () => ({
    meta: [{ title: 'Sobre · Super App' }, { name: 'description', content: 'Sobre o projeto' }],
  }),
})

export const loadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'load',
  component: lazyRouteComponent(() => import("./pages/loadRoute")),
})

const routeTree = rootRoute.addChildren([homeRoute, aboutRoute, loadRoute])

const router = createRouter({
  routeTree,
  defaultPendingMs: 0,
  defaultErrorComponent: RouteError,
  defaultPendingComponent: Loading,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}


function RootLayout() {
  return (
    <html>
      <head>
        <HeadContent />
      </head>
      <body>

        <div style={layoutStyle}>
          <header style={headerStyle}>
            <h1 style={{ margin: 0 }}>Super App</h1>
            <nav style={navStyle}>
              <Link to="/" preload="intent" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
                Home
              </Link>
              <Link to="/about" preload="intent" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
                Sobre
              </Link>
              <Link to="/load" activeProps={{ style: activeLinkStyle }} style={linkStyle}>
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
        <Scripts />
      </body>
    </html>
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