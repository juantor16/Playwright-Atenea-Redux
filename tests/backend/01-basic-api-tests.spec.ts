import {test, expect, request} from '@playwright/test';

test.describe('01 - Introduccion a API testing con playwright', () => {

    test('Ejemplo 1: Mi primera prueba de API - Get Simple', async() => {
        
        // Crear un contexto de apis similar a abrir un navegador
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        });

        // Realizar request de GET
        const response = await apiContext.get('/posts/1')
        
        // Verificar que la respuesta sea exitosa
        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)

        const responseBody = await response.json();
        console.log('Respuesta: ' , responseBody)

        // Verificamos la estructura de la respuesta
        expect(responseBody).toHaveProperty('id',1)
        expect(responseBody).toHaveProperty('title')
        expect(responseBody).toHaveProperty('body')
        expect(responseBody).toHaveProperty('userId')
    })

    test('Ejemplo 2: Verificar estructura de datos', async() => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        });
        const response = await apiContext.get('/posts/1')
        const post  = await response.json()

        //Validamos TIPOS de datos
        expect(typeof post.id).toBe('number')
        expect(typeof post.title).toBe('string')
        expect(typeof post.body).toBe('string')
        expect(typeof post.userId).toBe('number')

        // Validamos reglas de negocios
        expect(post.id).toBeGreaterThan(0)
        expect(post.userId).toBeGreaterThan(0)
        expect(post.title).toBeTruthy() // No esta vacio      

        })
})