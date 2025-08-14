import { test, expect } from '@playwright/test';

let emailAleatorio = "juan.torres" + Date.now() + "@atenea.com"

test('TC_01 Regsitro exitoso de nuevo usuario', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.locator('input[name="firstName"]').fill('Juan')
  await page.locator('input[name="lastName"]').fill('Torres')
  await page.locator('input[name="email"]').fill(emailAleatorio)
  await page.locator('input[name="password"]').fill('123456')
  await page.getByTestId('boton-registrarse').click()
  await expect(page.getByText('Registro exitoso!')).toBeVisible()
});

test('TC_02 Verificar que no se puede registrar con un email duplicado', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.locator('input[name="firstName"]').fill('Juan')
  await page.locator('input[name="lastName"]').fill('Torres')
  await page.locator('input[name="email"]').fill(emailAleatorio)
  await page.locator('input[name="password"]').fill('123456')
  await page.getByTestId('boton-registrarse').click()
  await expect(page.getByText('Email already in use')).toBeVisible()
});
