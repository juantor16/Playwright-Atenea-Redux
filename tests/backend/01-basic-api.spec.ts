import { test, expect, request } from '@playwright/test';

test.describe('01 - Introducción a API Testing con Playwright', () => {
  
  test('Ejemplo 1: Mi primera prueba de API - GET simple', async () => {
    // Crear contexto de API (similar a crear un navegador)
    const apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com'
    });

    // Hacer una petición GET
    const response = await apiContext.get('/posts/1');
    
    // Verificar que la respuesta es exitosa
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    // Obtener el body de la respuesta
    const responseBody = await response.json();
    console.log('Respuesta:', responseBody);
    
    // Verificar el contenido
    expect(responseBody).toHaveProperty('id', 1);
    expect(responseBody).toHaveProperty('userId');
    expect(responseBody).toHaveProperty('title');
    expect(responseBody).toHaveProperty('body');
  });

  test('Ejemplo 2: Verificar estructura de datos', async () => {
    const apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com'
    });

    const response = await apiContext.get('/posts/1');
    const post = await response.json();
    
    // Verificar tipos de datos
    expect(typeof post.id).toBe('number');
    expect(typeof post.userId).toBe('number');
    expect(typeof post.title).toBe('string');
    expect(typeof post.body).toBe('string');
    
    // Verificar valores específicos
    expect(post.id).toBeGreaterThan(0);
    expect(post.userId).toBeGreaterThan(0);
    expect(post.title).toBeTruthy(); // No está vacío
    expect(post.body).toBeTruthy();
  });

  test('Ejemplo 3: Manejo de errores - 404', async () => {
    const apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com'
    });

    // Intentar obtener un post que no existe
    const response = await apiContext.get('/posts/999999');
    
    // JSONPlaceholder devuelve {} para recursos no encontrados
    // En una API real esperaríamos 404
    const responseBody = await response.json();
    expect(responseBody).toEqual({});
  });

  test('Ejemplo 4: Headers y configuración', async () => {
    const apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-Custom-Header': 'MiValorPersonalizado'
      }
    });

    const response = await apiContext.get('/posts/1');
    
    // Verificar headers de respuesta
    const headers = response.headers();
    expect(headers['content-type']).toContain('application/json');
    
    // Verificar tiempo de respuesta
    const timing = response.timing();
    console.log(`Tiempo de respuesta: ${timing.responseEnd}ms`);
    expect(timing.responseEnd).toBeLessThan(5000); // Menos de 5 segundos
  });
});