import { RouterProvider } from "@tanstack/react-router"
import { createMemoryHistory } from "@tanstack/history"
import { renderToPipeableStream } from "react-dom/server"
import { attachRouterServerSsrUtils } from "@tanstack/router-core/ssr/server"
import { createAppRouter, routeModules } from "./router"
import { PageMetaProvider, createPageMetaCollector, type PageMetaAPI, type PageMetaSnapshot } from './context/PageMeta'

type RenderResult = {
  status: number
  pipe: (destination: NodeJS.WritableStream) => NodeJS.WritableStream
  abort: () => void
  modules: Array<string>
  ssrHtml: Promise<string>
  head: string
  meta: PageMetaAPI
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const createTag = (
  tag: string,
  attrs: Record<string, unknown> = {},
  children?: string,
) => {
  const attrString = Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== false)
    .map(([key, value]) => {
      if (value === true) return key
      return `${key}="${escapeHtml(String(value))}"`
    })
    .join(" ")

  const open = attrString ? `<${tag} ${attrString}>` : `<${tag}>`

  const voidTags = new Set(["meta", "link"]) as Set<string>
  if (voidTags.has(tag)) {
    return open
  }

  return `${open}${children ?? ""}</${tag}>`
}

const collectHeadMarkup = (router: ReturnType<typeof createAppRouter>) => {
  const matches = router.state.matches

  const metaEntries: Array<Record<string, any>> = matches
    .map((match) => match.meta)
    .filter(Boolean) as Array<Array<Record<string, any>>>

  const metaTags: Array<string> = []
  const metaByAttribute = new Set<string>()
  let titleTag: string | undefined

  for (let i = metaEntries.length - 1; i >= 0; i--) {
    const metas = metaEntries[i]!
    for (let j = metas.length - 1; j >= 0; j--) {
      const meta = metas[j]
      if (!meta) continue

      if (meta.title) {
        if (!titleTag) {
          titleTag = createTag("title", {}, escapeHtml(String(meta.title)))
        }
      } else {
        const attribute = meta.name ?? meta.property
        if (attribute && metaByAttribute.has(attribute)) continue
        if (attribute) metaByAttribute.add(attribute)
        metaTags.push(createTag("meta", meta as Record<string, unknown>))
      }
    }
  }

  if (titleTag) {
    metaTags.push(titleTag)
  }

  metaTags.reverse()

  const linkTags = matches
    .map((match) => match.links)
    .filter(Boolean)
    .flat()
    .map((link) => createTag("link", link as Record<string, unknown>))

  const styleTags = matches
    .map((match) => match.styles)
    .filter(Boolean)
    .flat()
    .map((style) => {
      const { children, ...attrs } = style as Record<string, any>
      return createTag("style", attrs, children)
    })

  const headScripts = matches
    .map((match) => match.headScripts)
    .filter(Boolean)
    .flat()
    .map((script) => {
      const { children, ...attrs } = script as Record<string, any>
      return createTag("script", attrs, children)
    })

  return [...metaTags, ...linkTags, ...styleTags, ...headScripts].join("\n")
}

export async function render(url: string): Promise<RenderResult> {
  const metaAPI = createPageMetaCollector()

  const router = createAppRouter({
    history: createMemoryHistory({ initialEntries: [url] }),
    context: {
      meta: metaAPI
    }
  })

  attachRouterServerSsrUtils({ router, manifest: undefined })

  await router.load()
  await router.serverSsr?.dehydrate()

  const usedModules = new Set<string>(["index.html"])
  router.state.matches.forEach((match) => {
    routeModules[match.routeId]?.forEach((moduleId) => usedModules.add(moduleId))
  })

  const head = collectHeadMarkup(router)

  return await new Promise<RenderResult>((resolve, reject) => {
    let didError = false

    const stream = renderToPipeableStream(
      <PageMetaProvider api={metaAPI}>
        <RouterProvider router={router} />
      </PageMetaProvider>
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
          head,
          meta: metaAPI,
        })
      },
    })

    const timeout = setTimeout(() => {
      stream.abort()
      reject(new Error("Stream rendering timed out."))
    }, 10000)
  })
}
