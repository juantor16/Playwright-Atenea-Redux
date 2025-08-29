import { request, APIRequestContext } from '@playwright/test';

/**
 * Crear contexto de API autenticado
 */
export async function createAuthenticatedContext(
  baseURL: string,
  credentials?: { email: string; password: string }
): Promise<{ context: APIRequestContext; token: string }> {
  const apiContext = await request.newContext({ baseURL });
  
  // Si no se proporcionan credenciales, usar las por defecto
  const loginCredentials = credentials || {
    email: 'admin@example.com',
    password: 'password123'
  };
  
  // Intentar hacer login
  const loginResponse = await apiContext.post('/auth/login', {
    data: loginCredentials
  });
  
  if (!loginResponse.ok()) {
    throw new Error(`Login failed: ${loginResponse.status()}`);
  }
  
  const { token } = await loginResponse.json();
  
  // Crear nuevo contexto con el token
  const authenticatedContext = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return {
    context: authenticatedContext,
    token
  };
}

/**
 * Generar datos de prueba aleatorios
 */
export function generateTestData() {
  const timestamp = Date.now();
  
  return {
    user: {
      name: `Test User ${timestamp}`,
      email: `test.user.${timestamp}@example.com`,
      password: 'Test123!',
      role: 'user'
    },
    post: {
      title: `Test Post ${timestamp}`,
      body: `This is a test post created at ${new Date().toISOString()}`,
      userId: 1
    },
    comment: {
      body: `Test comment ${timestamp}`,
      email: `commenter.${timestamp}@example.com`
    }
  };
}

/**
 * Esperar con retry
 */
export async function retryRequest(
  fn: () => Promise<any>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<any> {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await fn();
      return result;
    } catch (error) {
      lastError = error;
      console.log(`Intento ${i + 1} falló:`, error.message);
      
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  }
  
  throw lastError;
}

/**
 * Validar esquema de respuesta
 */
export function validateSchema(data: any, schema: Record<string, string>): boolean {
  for (const [field, expectedType] of Object.entries(schema)) {
    if (!(field in data)) {
      console.error(`Campo faltante: ${field}`);
      return false;
    }
    
    if (typeof data[field] !== expectedType) {
      console.error(`Tipo incorrecto para ${field}: esperado ${expectedType}, recibido ${typeof data[field]}`);
      return false;
    }
  }
  
  return true;
}

/**
 * Helper para medir tiempo de respuesta
 */
export async function measureResponseTime(
  fn: () => Promise<any>
): Promise<{ result: any; time: number }> {
  const startTime = Date.now();
  const result = await fn();
  const endTime = Date.now();
  
  return {
    result,
    time: endTime - startTime
  };
}

/**
 * Limpiar recursos después de las pruebas
 */
export class TestCleanup {
  private cleanupFunctions: Array<() => Promise<void>> = [];
  
  addCleanup(fn: () => Promise<void>) {
    this.cleanupFunctions.push(fn);
  }
  
  async cleanup() {
    for (const fn of this.cleanupFunctions.reverse()) {
      try {
        await fn();
      } catch (error) {
        console.error('Error durante cleanup:', error);
      }
    }
  }
}

/**
 * Helper para construir query parameters
 */
export function buildQueryParams(params: Record<string, any>): string {
  const queryParams = new URLSearchParams();
  
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined) {
      queryParams.append(key, String(value));
    }
  }
  
  return queryParams.toString();
}

/**
 * Comparador de objetos profundo
 */
export function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;
  
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return false;
  if (obj1 === null || obj2 === null) return false;
  
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  
  if (keys1.length !== keys2.length) return false;
  
  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!deepEqual(obj1[key], obj2[key])) return false;
  }
  
  return true;
}