// core/PageMeta.tsx
import { createContext, useContext, type PropsWithChildren, useMemo } from 'react'

export type MetaTag = { name?: string; property?: string; content: string }
export type LinkTag = { rel: string; href: string; as?: string; crossOrigin?: string }

export type PageMetaSnapshot = {
  lang?: string
  title?: string
  metas: MetaTag[]
  links: LinkTag[]
  data: Record<string, any>   // espaço genérico p/ “dados de página” usados na injeção
}

export type PageMetaAPI = {
  setLang: (lang: string) => void
  setTitle: (title: string) => void
  addMeta: (m: MetaTag) => void
  addLink: (l: LinkTag) => void
  setData: (k: string, v: any) => void
}

export type PageMetaAPIssr = {
  /** Apenas no SSR: snapshot atual */
  _ssrSnapshot?: () => PageMetaSnapshot
}

export type PageMetaCollector = PageMetaAPI & Required<PageMetaAPIssr>

export function createPageMetaCollector(): PageMetaCollector {
  const snap: PageMetaSnapshot = { metas: [], links: [], data: {} }

  const api: PageMetaCollector = {
    setLang: (l) => { snap.lang = l },
    setTitle: (t) => { snap.title = t },
    addMeta: (m) => { snap.metas.push(m) },
    addLink: (l) => { snap.links.push(l) },
    setData: (k, v) => { snap.data[k] = v },
    _ssrSnapshot: () => snap,
  }
  return api
}

// Contexto: por padrão vira no-op no client (caso o Provider não envolva)
const NoopAPI: PageMetaAPI = {
  setLang() {}, setTitle() {}, addMeta() {}, addLink() {}, setData() {}
}

const PageMetaContext = createContext<PageMetaAPI>(NoopAPI)

export function PageMetaProvider(
  { api, children }: PropsWithChildren<{ api: PageMetaAPI }>
) {
  const value = useMemo(() => api, [api])
  return <PageMetaContext.Provider value={value}>{children}</PageMetaContext.Provider>
}

export function usePageMeta() {
  return useContext(PageMetaContext)
}
