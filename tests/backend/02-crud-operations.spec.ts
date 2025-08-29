import { test, expect, request } from '@playwright/test';

test.describe('02 - Operaciones CRUD con API', () => {
  let apiContext;
  let createdPostId;

  test.beforeAll(async () => {
    // Configuración inicial para todas las pruebas
    apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
      extraHTTPHeaders: {
        'Content-Type': 'application/json'
      }
    });
  });

  test.afterAll(async () => {
    // Limpiar recursos
    await apiContext.dispose();
  });

  test('CREATE - Crear un nuevo post', async () => {
    const newPost = {
      title: 'Mi post de prueba',
      body: 'Este es el contenido de mi post de prueba',
      userId: 1
    };

    const response = await apiContext.post('/posts', {
      data: newPost
    });

    expect(response.status()).toBe(201); // 201 Created
    
    const createdPost = await response.json();
    console.log('Post creado:', createdPost);
    
    // Guardar el ID para pruebas posteriores
    createdPostId = createdPost.id;
    
    // Verificar que el post se creó con los datos correctos
    expect(createdPost.title).toBe(newPost.title);
    expect(createdPost.body).toBe(newPost.body);
    expect(createdPost.userId).toBe(newPost.userId);
    expect(createdPost).toHaveProperty('id');
  });

  test('READ - Obtener lista de posts', async () => {
    const response = await apiContext.get('/posts');
    
    expect(response.ok()).toBeTruthy();
    
    const posts = await response.json();
    
    // Verificar que es un array
    expect(Array.isArray(posts)).toBeTruthy();
    expect(posts.length).toBeGreaterThan(0);
    
    // Verificar estructura del primer post
    const firstPost = posts[0];
    expect(firstPost).toHaveProperty('id');
    expect(firstPost).toHaveProperty('userId');
    expect(firstPost).toHaveProperty('title');
    expect(firstPost).toHaveProperty('body');
  });

  test('READ - Obtener un post específico', async () => {
    const postId = 1;
    const response = await apiContext.get(`/posts/${postId}`);
    
    expect(response.status()).toBe(200);
    
    const post = await response.json();
    expect(post.id).toBe(postId);
  });

  test('UPDATE - Actualizar un post completo (PUT)', async () => {
    const updatedPost = {
      id: 1,
      title: 'Post actualizado completamente',
      body: 'Este es el contenido completamente actualizado',
      userId: 1
    };

    const response = await apiContext.put('/posts/1', {
      data: updatedPost
    });

    expect(response.status()).toBe(200);
    
    const result = await response.json();
    console.log('Post actualizado (PUT):', result);
    
    // Verificar que todos los campos se actualizaron
    expect(result.title).toBe(updatedPost.title);
    expect(result.body).toBe(updatedPost.body);
    expect(result.userId).toBe(updatedPost.userId);
  });

  test('UPDATE - Actualizar parcialmente un post (PATCH)', async () => {
    const partialUpdate = {
      title: 'Solo actualizo el título'
    };

    const response = await apiContext.patch('/posts/1', {
      data: partialUpdate
    });

    expect(response.status()).toBe(200);
    
    const result = await response.json();
    console.log('Post actualizado (PATCH):', result);
    
    // Verificar que solo el título cambió
    expect(result.title).toBe(partialUpdate.title);
    expect(result).toHaveProperty('body'); // El body original debe persistir
    expect(result).toHaveProperty('userId'); // El userId original debe persistir
  });

  test('DELETE - Eliminar un post', async () => {
    const response = await apiContext.delete('/posts/1');
    
    // La mayoría de las APIs devuelven 204 No Content para DELETE exitoso
    // JSONPlaceholder devuelve 200
    expect(response.status()).toBe(200);
    
    // Intentar obtener el post eliminado (en una API real devolvería 404)
    const getResponse = await apiContext.get('/posts/1');
    
    // Nota: JSONPlaceholder es una API fake, por lo que el post
    // seguirá existiendo. En una API real esperaríamos 404
    console.log('Nota: JSONPlaceholder no elimina realmente los recursos');
  });

  test('Búsqueda con query parameters', async () => {
    // Buscar posts de un usuario específico
    const response = await apiContext.get('/posts', {
      params: {
        userId: 1
      }
    });

    expect(response.ok()).toBeTruthy();
    
    const posts = await response.json();
    
    // Verificar que todos los posts son del usuario 1
    posts.forEach(post => {
      expect(post.userId).toBe(1);
    });
    
    console.log(`Se encontraron ${posts.length} posts del usuario 1`);
  });

  test('Paginación', async () => {
    // Obtener página 2 con 5 elementos por página
    const response = await apiContext.get('/posts', {
      params: {
        _page: 2,
        _limit: 5
      }
    });

    expect(response.ok()).toBeTruthy();
    
    const posts = await response.json();
    
    // Verificar que obtuvimos exactamente 5 posts
    expect(posts.length).toBe(5);
    
    // El primer post de la página 2 debería ser el post #6
    expect(posts[0].id).toBe(6);
  });
});