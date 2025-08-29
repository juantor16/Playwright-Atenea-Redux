import { test, expect, request } from '@playwright/test';
import { generateTestData, measureResponseTime, TestCleanup } from '../shared/api-helpers';

test.describe('05 - Ejemplo Real: Sistema de Blog Completo', () => {
  let apiContext;
  let cleanup: TestCleanup;
  let createdResources = {
    posts: [],
    comments: []
  };

  test.beforeAll(async () => {
    apiContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
      extraHTTPHeaders: {
        'Content-Type': 'application/json'
      }
    });
    
    cleanup = new TestCleanup();
  });

  test.afterAll(async () => {
    // Limpiar recursos creados
    await cleanup.cleanup();
    await apiContext.dispose();
  });

  test('Escenario completo: Crear post, agregar comentarios y verificar', async () => {
    const testData = generateTestData();
    
    // Paso 1: Crear un nuevo post
    console.log('📝 Creando nuevo post...');
    const createPostResponse = await apiContext.post('/posts', {
      data: testData.post
    });
    
    expect(createPostResponse.status()).toBe(201);
    const createdPost = await createPostResponse.json();
    createdResources.posts.push(createdPost.id);
    
    console.log(`✅ Post creado con ID: ${createdPost.id}`);
    
    // Paso 2: Verificar que el post se creó correctamente
    const getPostResponse = await apiContext.get(`/posts/${createdPost.id}`);
    expect(getPostResponse.ok()).toBeTruthy();
    
    // Paso 3: Agregar comentarios al post
    console.log('💬 Agregando comentarios...');
    const comments = [];
    for (let i = 1; i <= 3; i++) {
      const commentData = {
        postId: createdPost.id,
        name: `Comentarista ${i}`,
        email: `user${i}@example.com`,
        body: `Este es el comentario número ${i}`
      };
      
      const commentResponse = await apiContext.post('/comments', {
        data: commentData
      });
      
      expect(commentResponse.status()).toBe(201);
      const comment = await commentResponse.json();
      comments.push(comment);
      createdResources.comments.push(comment.id);
    }
    
    console.log(`✅ ${comments.length} comentarios agregados`);
    
    // Paso 4: Obtener comentarios del post
    const getCommentsResponse = await apiContext.get(`/posts/${createdPost.id}/comments`);
    expect(getCommentsResponse.ok()).toBeTruthy();
    
    // Paso 5: Actualizar el post
    console.log('🔄 Actualizando post...');
    const updatedData = {
      ...createdPost,
      title: 'Post actualizado - ' + createdPost.title
    };
    
    const updateResponse = await apiContext.put(`/posts/${createdPost.id}`, {
      data: updatedData
    });
    
    expect(updateResponse.ok()).toBeTruthy();
    const updatedPost = await updateResponse.json();
    expect(updatedPost.title).toContain('Post actualizado');
    
    console.log('✅ Escenario completo ejecutado exitosamente');
  });

  test('Búsqueda y filtrado avanzado', async () => {
    // Buscar posts con diferentes criterios
    const searchTests = [
      { params: { userId: 1 }, description: 'Posts del usuario 1' },
      { params: { _limit: 5 }, description: 'Primeros 5 posts' },
      { params: { _page: 2, _limit: 10 }, description: 'Página 2 con 10 items' }
    ];

    for (const searchTest of searchTests) {
      const response = await apiContext.get('/posts', {
        params: searchTest.params
      });
      
      expect(response.ok()).toBeTruthy();
      const results = await response.json();
      
      console.log(`${searchTest.description}: ${results.length} resultados`);
      
      // Validaciones específicas
      if (searchTest.params.userId) {
        results.forEach(post => {
          expect(post.userId).toBe(searchTest.params.userId);
        });
      }
      
      if (searchTest.params._limit) {
        expect(results.length).toBeLessThanOrEqual(searchTest.params._limit);
      }
    }
  });

  test('Prueba de carga: Múltiples requests concurrentes', async () => {
    const numberOfRequests = 10;
    const requests = [];
    
    console.log(`🚀 Enviando ${numberOfRequests} requests en paralelo...`);
    
    const { result: responses, time } = await measureResponseTime(async () => {
      for (let i = 1; i <= numberOfRequests; i++) {
        requests.push(apiContext.get(`/posts/${i}`));
      }
      return await Promise.all(requests);
    });
    
    console.log(`⏱️ Tiempo total: ${time}ms`);
    console.log(`⏱️ Tiempo promedio por request: ${(time / numberOfRequests).toFixed(2)}ms`);
    
    // Verificar que todas las respuestas son exitosas
    responses.forEach(response => {
      expect(response.ok()).toBeTruthy();
    });
    
    // Verificar rendimiento
    expect(time).toBeLessThan(5000); // Menos de 5 segundos para todas
  });

  test('Validación de datos relacionados', async () => {
    // Obtener un usuario y todos sus posts
    const userId = 1;
    
    const [userResponse, postsResponse] = await Promise.all([
      apiContext.get(`/users/${userId}`),
      apiContext.get(`/posts?userId=${userId}`)
    ]);
    
    expect(userResponse.ok()).toBeTruthy();
    expect(postsResponse.ok()).toBeTruthy();
    
    const user = await userResponse.json();
    const userPosts = await postsResponse.json();
    
    console.log(`Usuario: ${user.name}`);
    console.log(`Posts del usuario: ${userPosts.length}`);
    
    // Para cada post, obtener sus comentarios
    const postsWithComments = [];
    for (const post of userPosts.slice(0, 3)) { // Solo los primeros 3 para ejemplo
      const commentsResponse = await apiContext.get(`/posts/${post.id}/comments`);
      const comments = await commentsResponse.json();
      
      postsWithComments.push({
        ...post,
        comments: comments
      });
    }
    
    // Generar reporte
    console.log('\n📊 Reporte de actividad:');
    postsWithComments.forEach(post => {
      console.log(`  - Post "${post.title.substring(0, 30)}...": ${post.comments.length} comentarios`);
    });
  });

  test('Manejo de errores y casos límite', async () => {
    const errorScenarios = [
      {
        name: 'ID inexistente',
        request: () => apiContext.get('/posts/999999'),
        expectedCheck: (response) => {
          // JSONPlaceholder devuelve {} para IDs inexistentes
          return response.ok();
        }
      },
      {
        name: 'Datos inválidos en POST',
        request: () => apiContext.post('/posts', { data: {} }),
        expectedCheck: (response) => {
          // JSONPlaceholder acepta cualquier dato
          return response.status() === 201;
        }
      },
      {
        name: 'Actualizar recurso inexistente',
        request: () => apiContext.put('/posts/999999', {
          data: { title: 'Test' }
        }),
        expectedCheck: (response) => {
          // JSONPlaceholder simula actualización exitosa
          return response.ok();
        }
      }
    ];

    for (const scenario of errorScenarios) {
      console.log(`🧪 Probando: ${scenario.name}`);
      
      try {
        const response = await scenario.request();
        const checkResult = scenario.expectedCheck(response);
        
        if (checkResult) {
          console.log(`  ✅ Comportamiento esperado`);
        } else {
          console.log(`  ❌ Comportamiento inesperado`);
        }
        
      } catch (error) {
        console.log(`  ⚠️ Error capturado: ${error.message}`);
      }
    }
  });

  test('Monitoreo de salud del API', async () => {
    const healthChecks = [
      { endpoint: '/posts', name: 'Posts' },
      { endpoint: '/users', name: 'Users' },
      { endpoint: '/comments', name: 'Comments' },
      { endpoint: '/albums', name: 'Albums' },
      { endpoint: '/photos', name: 'Photos' },
      { endpoint: '/todos', name: 'Todos' }
    ];

    console.log('🏥 Verificando salud del API...\n');
    
    const results = await Promise.all(
      healthChecks.map(async (check) => {
        const { result: response, time } = await measureResponseTime(
          () => apiContext.get(check.endpoint + '?_limit=1')
        );
        
        return {
          name: check.name,
          status: response.status(),
          ok: response.ok(),
          time: time
        };
      })
    );

    // Generar reporte de salud
    console.log('📋 Reporte de salud:');
    console.log('─'.repeat(50));
    
    results.forEach(result => {
      const status = result.ok ? '✅' : '❌';
      const timeIndicator = result.time < 500 ? '🟢' : result.time < 1000 ? '🟡' : '🔴';
      
      console.log(`${status} ${result.name.padEnd(15)} | Status: ${result.status} | ${timeIndicator} ${result.time}ms`);
    });
    
    console.log('─'.repeat(50));
    
    const avgTime = results.reduce((sum, r) => sum + r.time, 0) / results.length;
    console.log(`\nTiempo promedio de respuesta: ${avgTime.toFixed(2)}ms`);
    
    // Verificar que todos los endpoints están funcionando
    results.forEach(result => {
      expect(result.ok).toBeTruthy();
      expect(result.time).toBeLessThan(3000);
    });
  });
});