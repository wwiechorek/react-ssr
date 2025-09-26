import { createRootRoute, createRoute, createRouter, Link, Outlet } from "@tanstack/react-router"
import { loadHomeData } from "./pages/home_loader"
import HomePage from "./pages/home"
import AboutPage from "./pages/about"
import { activeLinkStyle, cardStyle, footerStyle, headerStyle, layoutStyle, linkStyle, mainStyle, navStyle } from "./style"
import { Suspense } from "react"

const rootRoute = createRootRoute({
  component: RootLayout,
})

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: loadHomeData,
  component: HomePage,
})

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'about',
  component: AboutPage,
})

const routeTree = rootRoute.addChildren([homeRoute, aboutRoute])

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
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
        </nav>
      </header>
      <main style={mainStyle}>
        <Suspense fallback={<SuspenseLoading />}>
          <Outlet />
        </Suspense>
      </main>
      <footer style={footerStyle}>© {new Date().getFullYear()} Super App</footer>
    </div>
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