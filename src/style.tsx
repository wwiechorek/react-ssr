import type { CSSProperties } from "react"


export const layoutStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  background: '#f5f5f5',
  color: '#1f2933',
}

export const headerStyle: CSSProperties = {
  padding: '1.5rem',
  background: '#1f2933',
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1rem',
}

export const headerStackStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.35rem',
}

export const headerTitleStyle: CSSProperties = {
  display: 'block',
  fontSize: '1.05rem',
}

export const headerSubtitleStyle: CSSProperties = {
  fontSize: '0.85rem',
  opacity: 0.85,
}

export const navStyle: CSSProperties = {
  display: 'flex',
  gap: '1rem',
}

export const linkStyle: CSSProperties = {
  color: '#f8f8f8',
  textDecoration: 'none',
  fontWeight: 500,
}

export const activeLinkStyle: CSSProperties = {
  color: '#9ae6b4',
}

export const mainStyle: CSSProperties = {
  padding: '2rem',
}

export const cardStyle: CSSProperties = {
  background: '#fff',
  borderRadius: '0.75rem',
  padding: '1.5rem',
  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
  maxWidth: '720px',
}

export const footerStyle: CSSProperties = {
  padding: '1rem 1.5rem',
  background: '#1f2933',
  color: '#cbd5f5',
  textAlign: 'center',
}
