import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '@/App'

describe('App (smoke)', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  it('renderiza la página de inicio pública', async () => {
    render(<App />)
    expect(await screen.findByText(/plan gratuito disponible/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /hacer mi diagnóstico/i })).toBeInTheDocument()
  })

  it('expone rutas de acceso en el encabezado', async () => {
    render(<App />)
    await screen.findByText(/plan gratuito disponible/i)
    const loginLinks = screen.getAllByRole('link', { name: /iniciar sesión/i })
    expect(loginLinks.some((el) => el.getAttribute('href') === '/login')).toBe(true)
  })
})