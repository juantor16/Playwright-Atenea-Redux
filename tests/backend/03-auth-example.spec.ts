import { test, expect, request } from '@playwright/test';

test.describe('03 - Autenticación y Autorización', () => {
  let apiContext;
  let authToken;

  test.beforeAll(async () => {
    apiContext = await request.newContext({
      baseURL: 'https://reqres.in/api', // API pública con autenticación simulada
      extraHTTPHeaders: {
        'Content-Type': 'application/json'
      }
    });
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test('Login exitoso', async () => {
    const loginData = {
      email: 'eve.holt@reqres.in',
      password: 'cityslicka'
    };

    const response = await apiContext.post('/login', {
      data: loginData
    });

    expect(response.status()).toBe(200);
    
    const responseBody = await response.json();
    console.log('Login exitoso:', responseBody);
    
    // Guardar el token para usar en pruebas posteriores
    authToken = responseBody.token;
    
    expect(responseBody).toHaveProperty('token');
    expect(authToken).toBeTruthy();
    expect(authToken.length).toBeGreaterThan(0);
  });

  test('Login fallido - Credenciales incorrectas', async () => {
    const loginData = {
      email: 'eve.holt@reqres.in',
      password: 'contraseña_incorrecta'
    };

    const response = await apiContext.post('/login', {
      data: loginData
    });

    expect(response.status()).toBe(400);
    
    const errorResponse = await response.json();
    console.log('Error de login:', errorResponse);
    
    expect(errorResponse).toHaveProperty('error');
  });

  test('Login fallido - Usuario no registrado', async () => {
    const loginData = {
      email: 'usuario.no.existe@example.com',
      password: 'password123'
    };

    const response = await apiContext.post('/login', {
      data: loginData
    });

    expect(response.status()).toBe(400);
    
    const errorResponse = await response.json();
    expect(errorResponse.error).toBe('user not found');
  });

  test('Registro de usuario exitoso', async () => {
    const registerData = {
      email: 'eve.holt@reqres.in',
      password: 'pistol'
    };

    const response = await apiContext.post('/register', {
      data: registerData
    });

    expect(response.status()).toBe(200);
    
    const responseBody = await response.json();
    console.log('Registro exitoso:', responseBody);
    
    expect(responseBody).toHaveProperty('id');
    expect(responseBody).toHaveProperty('token');
    expect(responseBody.id).toBeGreaterThan(0);
  });

  test('Registro fallido - Falta password', async () => {
    const registerData = {
      email: 'eve.holt@reqres.in'
      // Falta el password
    };

    const response = await apiContext.post('/register', {
      data: registerData
    });

    expect(response.status()).toBe(400);
    
    const errorResponse = await response.json();
    expect(errorResponse.error).toBe('Missing password');
  });

  test('Usar token en headers para autorización', async () => {
    // Crear un nuevo contexto con el token de autorización
    const authenticatedContext = await request.newContext({
      baseURL: 'https://reqres.in/api',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken || 'QpwL5tke4Pnpja7X4'}`
      }
    });

    // Hacer una petición que requiere autenticación
    const response = await authenticatedContext.get('/users/2');
    
    expect(response.status()).toBe(200);
    
    const userData = await response.json();
    console.log('Usuario obtenido con autorización:', userData.data);
    
    expect(userData.data).toHaveProperty('id');
    expect(userData.data).toHaveProperty('email');
    
    await authenticatedContext.dispose();
  });

  test('Simulación de token expirado', async () => {
    const expiredTokenContext = await request.newContext({
      baseURL: 'https://reqres.in/api',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer token_expirado_invalido'
      }
    });

    // En una API real, esto devolvería 401 Unauthorized
    // ReqRes.in no valida tokens realmente, es solo para demostración
    const response = await expiredTokenContext.get('/users/2');
    
    // En ReqRes.in siempre devuelve 200 porque no valida tokens
    // En una API real esperaríamos:
    // expect(response.status()).toBe(401);
    
    console.log('Nota: ReqRes.in no valida tokens realmente');
    expect(response.status()).toBe(200);
    
    await expiredTokenContext.dispose();
  });

  test('Flujo completo: Registro -> Login -> Acceso a recurso protegido', async () => {
    // Paso 1: Registro
    const registerResponse = await apiContext.post('/register', {
      data: {
        email: 'eve.holt@reqres.in',
        password: 'pistol'
      }
    });
    
    expect(registerResponse.status()).toBe(200);
    const registerData = await registerResponse.json();
    
    // Paso 2: Login
    const loginResponse = await apiContext.post('/login', {
      data: {
        email: 'eve.holt@reqres.in',
        password: 'cityslicka'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    const loginData = await loginResponse.json();
    const token = loginData.token;
    
    // Paso 3: Usar token para acceder a recurso
    const protectedContext = await request.newContext({
      baseURL: 'https://reqres.in/api',
      extraHTTPHeaders: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const userResponse = await protectedContext.get('/users/2');
    expect(userResponse.status()).toBe(200);
    
    console.log('Flujo completo ejecutado exitosamente');
    
    await protectedContext.dispose();
  });
});