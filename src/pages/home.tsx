import type { CSSProperties } from "react"
import { cardStyle } from "../style"
import { homeRoute } from "../router"
import { Helmet } from "@dr.pogodin/react-helmet"

function HomePage() {
  const recipes = homeRoute.useLoaderData()

  return (
    <section style={cardStyle}>
      <Helmet>
        <title>{recipes[0].title}</title>
      </Helmet>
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

export default HomePage