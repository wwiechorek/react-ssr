import { RouterProvider } from '@tanstack/react-router'
import router from './router'
import { addLanguages, LazyLanguage } from './core/i18n'

addLanguages({
  "ptBR": () => import("./ptbr.json")
})

function App() {
  return (
    <LazyLanguage lang={'ptBR'}>
      <RouterProvider router={router} />
    </LazyLanguage>
  )
}

export default App
