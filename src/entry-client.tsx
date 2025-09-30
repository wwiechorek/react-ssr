import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { RouterClient } from "@tanstack/react-router/ssr/client"
import { createAppRouter } from "./router"
import { HelmetProvider } from "@dr.pogodin/react-helmet"

const router = createAppRouter()

const rootElement = document.body!
const app = (
  <StrictMode>
    <HelmetProvider>
      <RouterClient router={router} />
    </HelmetProvider>
  </StrictMode>
)

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
