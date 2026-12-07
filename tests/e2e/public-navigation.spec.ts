import { test, expect } from '@playwright/test'

test.describe('Navegación pública', () => {
  test('muestra la home y enlaces principales', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/EMA DevOps/)
    await expect(page.getByRole('banner').getByRole('link', { name: /iniciar sesión/i })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: /cómo funciona/i })).toBeVisible()
  })

  test('navega a Cómo funciona y vuelve al inicio', async ({ page }) => {
    await page.goto('/')
    const comoFunciona = page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Cómo funciona' })
    await comoFunciona.scrollIntoViewIfNeeded()
    await comoFunciona.click()
    await expect(page).toHaveURL(/como-funciona/)
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: /^inicio$/i }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})