import { test, expect } from '@playwright/test';
import { Registro } from '../../api/registro';
import testData from '../../data/testData.json';
import { generarEmailAleatorio } from '../../utils/generators';
import dotenv from 'dotenv';
dotenv.config();

test('TC_01 Regsitro exitoso de nuevo usuario', async ({ page }) => {
  await page.goto(process.env.URL_FRONTEND || 'http://localhost:3000');
  await page.locator('input[name="firstName"]').fill(testData.usuarioValido.firstName)
  await page.locator('input[name="lastName"]').fill(testData.usuarioValido.lastName)
  await page.locator('input[name="email"]').fill(generarEmailAleatorio(testData.usuarioValido.email))
  await page.locator('input[name="password"]').fill(testData.usuarioValido.password)
  await page.getByTestId('boton-registrarse').click()
  await expect(page.getByText('Registro exitoso!')).toBeVisible()
});

test('TC_02 Verificar que no se puede registrar con un email duplicado', async ({ page }) => {
  await page.goto(process.env.URL_FRONTEND || 'http://localhost:3000');
  await page.locator('input[name="firstName"]').fill(testData.usuarioValido.firstName)
  await page.locator('input[name="lastName"]').fill(testData.usuarioValido.lastName)
  await page.locator('input[name="email"]').fill(testData.usuarioValido.email)
  await page.locator('input[name="password"]').fill(testData.usuarioValido.password)
  await page.getByTestId('boton-registrarse').click()
  await expect(page.getByText('Email already in use')).toBeVisible()
});

test('TC_03 Verificar que el usuario puede crearse desde el backend', async ({ page, request }) => {
  const response = await Registro.crearUsuario(request,  testData.usuarioValido.email, testData.usuarioValido.password, testData.usuarioValido.firstName, testData.usuarioValido.lastName)
  const responseBody = await response.json()
  const status = response.status()
  expect(status === 201 || status === 204).toBeTruthy()

  expect(responseBody).toHaveProperty('token')
  expect(typeof responseBody.token).toBe('string')
  expect(responseBody).toHaveProperty('user');
  expect(responseBody.user).toEqual(expect.objectContaining({
    id: expect.any(String),
    firstName: testData.usuarioValido.firstName,
    lastName: testData.usuarioValido.lastName,
    email: responseBody.user.email
  }))

})

test('TC_04 Verificar que el usuario no puede crearse desde el backend', async ({ page, request }) => {
  const response = await Registro.crearUsuario(request,  testData.usuarioValido.email, '123456', testData.usuarioValido.firstName, testData.usuarioValido.lastName, false)
  const responseBody = await response.json()
  const status = response.status()
  expect(status === 409).toBeTruthy()

  expect(responseBody).toHaveProperty('message')
  expect(responseBody.message).toBe('Email already in use')
})