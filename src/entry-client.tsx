import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { RouterClient } from "@tanstack/react-router/ssr/client"
import { createAppRouter } from "./router"

const router = createAppRouter()

const rootElement = document.getElementById("root")!
const app = (
  <StrictMode>
    <RouterClient router={router} />
  </StrictMode>
)

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
