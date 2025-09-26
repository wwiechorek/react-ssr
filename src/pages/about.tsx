import { cardStyle } from "../style";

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

export default AboutPage;