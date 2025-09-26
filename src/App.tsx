import { RouterProvider, Link, Outlet, createRouter, createRoute, createRootRoute } from '@tanstack/react-router'
import { Suspense, type CSSProperties } from 'react'

const DATA_SOURCE = 'https://api.sampleapis.com/coffee/hot'

type CoffeeRecipe = {
  id: number
  title: string
  description: string
  ingredients: string[]
}

const loadHomeData = async (): Promise<CoffeeRecipe[]> => {
  const response = await fetch(DATA_SOURCE)

  if (!response.ok) {
    throw new Error('Não foi possível carregar os dados de café agora. Tente novamente mais tarde.')
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  const recipes: CoffeeRecipe[] = await response.json()

  return recipes.slice(0, 4)
}

const rootRoute = createRootRoute({
  component: RootLayout,
})

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: loadHomeData,
  component: HomePage,
})

const aboutRoute = createRoute({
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

function HomePage() {
  const recipes = homeRoute.useLoaderData()

  return (
    <section style={cardStyle}>
      <h2>Bem-vindo!</h2>
      <p>
        Para demonstrar o pré-carregamento, buscamos receitas reais de café de uma API pública.
        Passe o mouse sobre os links para notar o carregamento antecipado.
      </p>
      <ul style={listStyle}>
        {recipes.map((recipe) => (
          <li key={recipe.id} style={listItemStyle}>
            <h3 style={{ marginBottom: '0.25rem' }}>{recipe.title}</h3>
            <p style={{ marginTop: 0 }}>{recipe.description}</p>
            <strong>Ingredientes:</strong>
            <ul style={{ paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient}>{ingredient}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AboutPage() {
  return (
    <section style={cardStyle}>
      <h2>Sobre o Super App</h2>
      <p>
        Este pequeno exemplo usa TanStack Router v1 com carregamento de dados e estados de pending. É um ponto
        de partida para evoluir a navegação da aplicação real.
      </p>
      <p>
        A configuração de <code>defaultPreload</code> como <code>intent</code> faz com que o TanStack Router faça o preload
        dos dados quando o usuário demonstra interesse em navegar, entregando uma experiência mais fluida.
      </p>
    </section>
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

const cardStyle: CSSProperties = {
  background: '#fff',
  borderRadius: '0.75rem',
  padding: '1.5rem',
  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
  maxWidth: '720px',
}

const listStyle: CSSProperties = {
  listStyle: 'none',
  padding: 0,
  margin: '1.5rem 0 0',
  display: 'grid',
  gap: '1rem',
}

const listItemStyle: CSSProperties = {
  background: '#f1f5f9',
  borderRadius: '0.5rem',
  padding: '1rem',
}

const footerStyle: CSSProperties = {
  padding: '1rem 1.5rem',
  background: '#1f2933',
  color: '#cbd5f5',
  textAlign: 'center',
}

export default App
