// core/PageMeta.tsx
import { createContext, useContext, type PropsWithChildren, useMemo } from 'react'

export type MetaTag = { name?: string; property?: string; content: string }

export type PageMetaSnapshot = {
  lang?: string
  data: Record<string, any>   // espaço genérico p/ “dados de página” usados na injeção
}

export type PageMetaAPI = {
  setLang: (lang: string) => void
  setData: (k: string, v: any) => void
  getData: (k: string) => any
}

export type PageMetaAPIssr = {
  /** Apenas no SSR: snapshot atual */
  _ssrSnapshot?: () => PageMetaSnapshot
  _dehydrate?: () => Record<string, any>
  _hydrate?: (_: Record<string, any>) => void
}

export type PageMetaCollector = PageMetaAPI & Required<PageMetaAPIssr>

export function createPageMetaCollector(): PageMetaCollector {
  const snap: PageMetaSnapshot = { data: {} }

  const api: PageMetaCollector = {
    setLang: (l) => { snap.lang = l },
    setData: (k, v) => { snap.data[k] = v },
    getData: (k: string) => snap.data[k],
    
    _ssrSnapshot: () => snap,
    _hydrate: (data: Record<string, any>) => { snap.data = data },
    _dehydrate: () => snap.data,
  }
  return api
}

// Contexto: por padrão vira no-op no client (caso o Provider não envolva)
export const NoopAPI: PageMetaAPI = {
  setLang() {},
  setData() {},
  getData() {}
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
