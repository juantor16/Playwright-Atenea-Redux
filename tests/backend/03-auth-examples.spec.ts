import { test, expect, request } from '@playwright/test'

test.describe('03 - Autenticacion y Autorizacion', () => {

    let authToken;

    test('Login exitoso', async () => {
        const apiContext = await request.newContext({
            baseURL: 'http://localhost:6007',
            extraHTTPHeaders: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        })

        const loginData = { 
            email: "prueba@prueba.com", 
            password: "prueba" 
        }


        const response = await apiContext.post('/api/auth/login', {
            data: loginData
        })

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)

        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)

        expect(responseBody).toHaveProperty('token')
        expect(typeof responseBody.token).toBe('string')
        expect(responseBody).toHaveProperty('user')
        expect(responseBody.user).toHaveProperty('id')
        expect(responseBody.user).toHaveProperty('firstName')
        expect(responseBody.user).toHaveProperty('lastName')
        expect(responseBody.user).toHaveProperty('email')
        expect(responseBody.user).toEqual(expect.objectContaining({
            id: expect.any(String),
            firstName: 'prueba',
            lastName: 'prueba',
            email: 'prueba@prueba.com'
        }))
        authToken = responseBody.token
    })
})