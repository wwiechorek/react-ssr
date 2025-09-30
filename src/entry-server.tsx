import { RouterProvider } from "@tanstack/react-router"
import { createMemoryHistory } from "@tanstack/history"
import { renderToPipeableStream } from "react-dom/server"
import { attachRouterServerSsrUtils } from "@tanstack/router-core/ssr/server"
import { createAppRouter, routeModules } from "./router"
import { HelmetProvider, type HelmetDataContext, type HelmetServerState } from "@dr.pogodin/react-helmet"

type RenderResult = {
  status: number
  pipe: (destination: NodeJS.WritableStream) => NodeJS.WritableStream
  abort: () => void
  modules: Array<string>
  ssrHtml: Promise<string>
  helmet?: HelmetServerState
}

export async function render(url: string): Promise<RenderResult> {
  const router = createAppRouter({
    history: createMemoryHistory({ initialEntries: [url] }),
  })

  attachRouterServerSsrUtils({ router, manifest: undefined })

  await router.load()
  await router.serverSsr?.dehydrate()

  const usedModules = new Set<string>(["index.html"])
  router.state.matches.forEach((match) => {
    routeModules[match.routeId]?.forEach((moduleId) => usedModules.add(moduleId))
  })

  const helmetContext: HelmetDataContext = {};

  return await new Promise<RenderResult>((resolve, reject) => {
    let didError = false

    const stream = renderToPipeableStream(
      <HelmetProvider context={helmetContext}>  
        <RouterProvider router={router} />
      </HelmetProvider>
    , {
      onShellError(error) {
        reject(error)
      },
      onError(error) {
        didError = true
        console.error(error)
      },
      onAllReady() {
        clearTimeout(timeout)

        router.serverSsr?.setRenderFinished()
        const ssrHtml = Promise.all(router.serverSsr?.injectedHtml ?? []).then((parts) =>
          parts.join(""),
        )
        
        resolve({
          status: didError ? 500 : 200,
          pipe: (destination) => stream.pipe(destination),
          abort: () => stream.abort(),
          modules: Array.from(usedModules),
          ssrHtml,
          helmet: helmetContext.helmet,
        })
      },
    })

    const timeout = setTimeout(() => {
      stream.abort()
      reject(new Error("Stream rendering timed out."))
    }, 10000)
  })
}
