import { test, expect, request } from '@playwright/test';

test.describe('04 - Escenarios Avanzados de API Testing', () => {
  let apiContext;

  test.beforeAll(async () => {
    apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com'
    });
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test('Validación de esquema JSON', async () => {
    const response = await apiContext.get('/posts/1');
    const post = await response.json();
    
    // Definir el esquema esperado
    const expectedSchema = {
      id: 'number',
      userId: 'number', 
      title: 'string',
      body: 'string'
    };
    
    // Validar que todos los campos existen y tienen el tipo correcto
    for (const [field, expectedType] of Object.entries(expectedSchema)) {
      expect(post).toHaveProperty(field);
      expect(typeof post[field]).toBe(expectedType);
    }
    
    // Validar que no hay campos extras inesperados
    const actualFields = Object.keys(post);
    const expectedFields = Object.keys(expectedSchema);
    expect(actualFields.sort()).toEqual(expectedFields.sort());
  });

  test('Prueba de rendimiento - Tiempo de respuesta', async () => {
    const startTime = Date.now();
    
    const response = await apiContext.get('/posts');
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    console.log(`Tiempo de respuesta: ${responseTime}ms`);
    
    // Verificar que la respuesta es menor a 2 segundos
    expect(responseTime).toBeLessThan(2000);
    
    // También podemos usar el timing nativo de Playwright
    const timing = response.timing();
    console.log('Timing detallado:', {
      dns: timing.domainLookupEnd - timing.domainLookupStart,
      tcp: timing.connectEnd - timing.connectStart,
      request: timing.responseStart - timing.requestStart,
      response: timing.responseEnd - timing.responseStart,
      total: timing.responseEnd
    });
  });

  test('Manejo de timeouts', async () => {
    // Crear contexto con timeout personalizado
    const contextWithTimeout = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
      timeout: 5000 // 5 segundos
    });

    try {
      const response = await contextWithTimeout.get('/posts/1');
      expect(response.ok()).toBeTruthy();
    } catch (error) {
      // Si hay timeout, capturamos el error
      console.log('Error de timeout:', error.message);
      expect(error.message).toContain('timeout');
    }

    await contextWithTimeout.dispose();
  });

  test('Retry automático en caso de fallo', async () => {
    let attemptCount = 0;
    
    // Simular reintentos manualmente
    const maxRetries = 3;
    let lastError;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        attemptCount++;
        console.log(`Intento #${attemptCount}`);
        
        const response = await apiContext.get('/posts/1');
        
        if (response.ok()) {
          console.log('Respuesta exitosa en intento:', attemptCount);
          expect(response.status()).toBe(200);
          break;
        }
      } catch (error) {
        lastError = error;
        console.log(`Fallo en intento ${attemptCount}:`, error.message);
        
        if (i === maxRetries - 1) {
          throw lastError;
        }
        
        // Esperar antes de reintentar (backoff exponencial)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }
  });

  test('Pruebas paralelas de múltiples endpoints', async () => {
    // Ejecutar múltiples peticiones en paralelo
    const [postsResponse, usersResponse, commentsResponse] = await Promise.all([
      apiContext.get('/posts'),
      apiContext.get('/users'),
      apiContext.get('/comments')
    ]);
    
    // Verificar todas las respuestas
    expect(postsResponse.ok()).toBeTruthy();
    expect(usersResponse.ok()).toBeTruthy();
    expect(commentsResponse.ok()).toBeTruthy();
    
    const posts = await postsResponse.json();
    const users = await usersResponse.json();
    const comments = await commentsResponse.json();
    
    console.log('Resultados paralelos:', {
      posts: posts.length,
      users: users.length,
      comments: comments.length
    });
    
    expect(posts.length).toBeGreaterThan(0);
    expect(users.length).toBeGreaterThan(0);
    expect(comments.length).toBeGreaterThan(0);
  });

  test('Validación de relaciones entre recursos', async () => {
    // Obtener un post
    const postResponse = await apiContext.get('/posts/1');
    const post = await postResponse.json();
    
    // Obtener el usuario que creó el post
    const userResponse = await apiContext.get(`/users/${post.userId}`);
    const user = await userResponse.json();
    
    // Obtener comentarios del post
    const commentsResponse = await apiContext.get(`/posts/${post.id}/comments`);
    const comments = await commentsResponse.json();
    
    // Validar relaciones
    expect(user.id).toBe(post.userId);
    
    comments.forEach(comment => {
      expect(comment.postId).toBe(post.id);
      expect(comment).toHaveProperty('email');
      expect(comment).toHaveProperty('body');
    });
    
    console.log(`Post #${post.id} creado por ${user.name} tiene ${comments.length} comentarios`);
  });

  test('Manejo de diferentes formatos de respuesta', async () => {
    // JSON (por defecto)
    const jsonResponse = await apiContext.get('/posts/1');
    const jsonData = await jsonResponse.json();
    expect(jsonData).toHaveProperty('id');
    
    // Texto plano
    const textData = await jsonResponse.text();
    expect(typeof textData).toBe('string');
    expect(textData).toContain('"id"');
    
    // Body como buffer
    const bodyBuffer = await jsonResponse.body();
    expect(bodyBuffer).toBeInstanceOf(Buffer);
    
    console.log('Diferentes formatos procesados correctamente');
  });

  test('Interceptación y modificación de requests', async () => {
    // Crear contexto con headers personalizados
    const customContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
      extraHTTPHeaders: {
        'X-Custom-Header': 'TestValue',
        'X-Test-Id': `test-${Date.now()}`
      }
    });

    const response = await customContext.get('/posts/1');
    expect(response.ok()).toBeTruthy();
    
    // En una API real podríamos verificar que los headers fueron recibidos
    console.log('Request con headers personalizados enviado');
    
    await customContext.dispose();
  });

  test('Carga de archivos (multipart/form-data)', async () => {
    // Ejemplo de cómo enviar archivos
    // Nota: JSONPlaceholder no acepta uploads, esto es solo demostrativo
    
    const formData = {
      title: 'Mi archivo',
      file: {
        name: 'test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Contenido del archivo de prueba')
      }
    };

    try {
      const response = await apiContext.post('/posts', {
        multipart: formData
      });
      
      // JSONPlaceholder aceptará esto pero no procesará el archivo
      console.log('Ejemplo de upload preparado (no funcional en JSONPlaceholder)');
    } catch (error) {
      console.log('Upload no soportado en esta API de prueba');
    }
  });

  test('Data-Driven Testing - Múltiples casos de prueba', async () => {
    const testCases = [
      { id: 1, expectedUserId: 1 },
      { id: 2, expectedUserId: 1 },
      { id: 11, expectedUserId: 2 },
      { id: 21, expectedUserId: 3 }
    ];

    for (const testCase of testCases) {
      const response = await apiContext.get(`/posts/${testCase.id}`);
      const post = await response.json();
      
      expect(post.id).toBe(testCase.id);
      expect(post.userId).toBe(testCase.expectedUserId);
      
      console.log(`✓ Post ${testCase.id} pertenece al usuario ${testCase.expectedUserId}`);
    }
  });
});