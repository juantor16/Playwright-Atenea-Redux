import { test, expect, request } from '@playwright/test';

test.describe('02 - CRUD Operations', () => {

    test('CREATE - crear nuevo post', async () => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        })

        const newPost = {
            title: 'Mi Post de prueba',
            body: 'Este es el body de mi post de prueba',
            userId: 1
        }

        // POST envia datos en el body
        const response = await apiContext.post('/posts', {
            data: newPost // enviamos los datos del request post
        })

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(201)

        const createdPost = await response.json()

        //Verificamos que se creo correctamente
        expect(createdPost).toHaveProperty('id')
        expect(createdPost).toHaveProperty('title')
        expect(createdPost).toHaveProperty('body')
        expect(createdPost).toHaveProperty('userId')

        expect(createdPost.title).toBe(newPost.title)
        expect(createdPost.body).toBe(newPost.body)
        expect(createdPost.userId).toBe(newPost.userId)
    })

    test('READ - Obtener lista de posts', async () => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        })
        const response = await apiContext.get('/posts')
        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)

        const posts = await response.json()

        // Validacion de arrays
        expect(Array.isArray(posts)).toBeTruthy()
        expect(posts.length).toBeGreaterThan(0)
        expect(posts.length).toBeLessThanOrEqual(100)
    })

    test('UPDATE - Actualizar completo (PUT)', async () => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        })

        const updatedPost = {
            id: 1,
            title: 'Post actualizado completamente',
            body: 'Contenido nuevo',
            userId: 1
        }

        // Recordar que el put reemplaza TODO el recurso
        const response = await apiContext.put('/posts/1', {
            data: updatedPost
        })

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)
    })

    test('UPDATE - Actualizar parcial (PATCH)', async () => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        })

        const partialUpdate = {
            title: 'Solo actualizo el titulo',
        }

        // Recordar que el patch solo actualiza lo que se le envia
        const response = await apiContext.patch('/posts/1', {
            data: partialUpdate
        })

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)
        const result = await response.json()
        expect(result.title).toBe(partialUpdate.title)
        expect(result).toHaveProperty('body')
    })

    test('DELETE - Eliminar post', async () => {
        const apiContext = await request.newContext({
            baseURL: process.env.API_BASE_URL || 'https://jsonplaceholder.typicode.com',
        })
        const response = await apiContext.delete('/posts/1')
        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)
    })

})