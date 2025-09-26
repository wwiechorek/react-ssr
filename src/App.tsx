import { RouterProvider, Link, Outlet, createRouter, createRoute, createRootRoute } from '@tanstack/react-router'
import { Suspense, type CSSProperties } from 'react'
import { loadHomeData } from './pages/home_loader'
import HomePage from './pages/home'
import AboutPage from './pages/about'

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

function App() {
  return <RouterProvider router={router} />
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
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <footer style={footerStyle}>© {new Date().getFullYear()} Super App</footer>
    </div>
  )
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

const layoutStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  background: '#f5f5f5',
  color: '#1f2933',
}

const headerStyle: CSSProperties = {
  padding: '1.5rem',
  background: '#1f2933',
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1rem',
}

const navStyle: CSSProperties = {
  display: 'flex',
  gap: '1rem',
}

const linkStyle: CSSProperties = {
  color: '#f8f8f8',
  textDecoration: 'none',
  fontWeight: 500,
}

const activeLinkStyle: CSSProperties = {
  color: '#9ae6b4',
}

const mainStyle: CSSProperties = {
  padding: '2rem',
}

export const cardStyle: CSSProperties = {
  background: '#fff',
  borderRadius: '0.75rem',
  padding: '1.5rem',
  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
  maxWidth: '720px',
}

const footerStyle: CSSProperties = {
  padding: '1rem 1.5rem',
  background: '#1f2933',
  color: '#cbd5f5',
  textAlign: 'center',
}

export default App
