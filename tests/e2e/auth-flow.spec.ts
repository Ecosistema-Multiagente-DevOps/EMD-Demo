import { test, expect } from '@playwright/test'

test.describe('Autenticación demo', () => {
  test('inicia sesión con cuenta de demostración y abre el panel', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: /qué bueno verle de nuevo/i })).toBeVisible()
    await page.getByRole('button', { name: /admin organización/i }).click()
    await page.getByRole('button', { name: /^iniciar sesión$/i }).click()
    await expect(page).toHaveURL(/\/app\/dashboard/)
    await expect(page.getByText(/hola,/i)).toBeVisible()
  })

  test('redirige al login al visitar ruta protegida sin sesión', async ({ page }) => {
    await page.goto('/app/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })
})