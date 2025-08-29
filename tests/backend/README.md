# 🎯 Pruebas de API/Backend con Playwright

## 📚 Contenido del Curso

### 1. **01-basic-api.spec.ts** - Introducción a API Testing
- Primera prueba GET simple
- Verificación de estructura de datos
- Manejo de errores (404)
- Headers y configuración
- Medición de tiempos de respuesta

### 2. **02-crud-operations.spec.ts** - Operaciones CRUD
- CREATE: Crear recursos (POST)
- READ: Obtener recursos (GET)
- UPDATE: Actualizar completo (PUT) y parcial (PATCH)
- DELETE: Eliminar recursos
- Query parameters y paginación

### 3. **03-auth-example.spec.ts** - Autenticación y Autorización
- Login exitoso y fallido
- Registro de usuarios
- Uso de tokens JWT
- Headers de autorización
- Flujo completo de autenticación

### 4. **04-advanced-scenarios.spec.ts** - Escenarios Avanzados
- Validación de esquemas JSON
- Pruebas de rendimiento
- Manejo de timeouts
- Retry automático
- Pruebas paralelas
- Data-driven testing

### 5. **05-real-world-example.spec.ts** - Ejemplo del Mundo Real
- Sistema de blog completo
- Pruebas de carga
- Validación de datos relacionados
- Manejo de errores
- Monitoreo de salud del API

## 🚀 Comandos de Ejecución

```bash
# Ejecutar SOLO pruebas de backend (sin navegador)
npm run test:backend

# Ejecutar SOLO pruebas de frontend (con navegador)
npm run test:frontend

# Ejecutar todas las pruebas
npm test

# Ejecutar con interfaz gráfica
npm run test:ui

# Ver reporte HTML
npm run report

# Debug mode
npm run test:debug
```

## 🎯 Ejecutar Tests Específicos

```bash
# Solo un archivo específico
npx playwright test tests/backend/01-basic-api.spec.ts

# Solo un test específico
npx playwright test -g "Mi primera prueba de API"

# Solo tests de autenticación
npx playwright test tests/backend/03-auth-example.spec.ts
```

## 🔧 Configuración

La configuración está en `playwright.config.ts`:
- **Frontend tests**: Se ejecutan en navegadores (Chrome, Firefox, Safari)
- **Backend tests**: Se ejecutan sin navegador, solo usando `request` API

## 📝 Notas Importantes

1. **NO se abre navegador** para las pruebas de backend
2. Las pruebas usan APIs públicas de prueba:
   - JSONPlaceholder (posts, users, comments)
   - ReqRes.in (autenticación)
3. Los tokens y recursos creados son simulados
4. Ideal para CI/CD pipelines

## 🏃‍♂️ Flujo de la Clase

1. **Introducción** (15 min)
   - ¿Por qué testear APIs con Playwright?
   - Ventajas sobre otras herramientas

2. **Conceptos Básicos** (30 min)
   - Archivo 01: GET, POST, estructura de datos

3. **CRUD Completo** (30 min)
   - Archivo 02: Todas las operaciones

4. **Autenticación** (20 min)
   - Archivo 03: Login, tokens, autorización

5. **Casos Avanzados** (15 min)
   - Archivo 04: Performance, paralelo, retry

6. **Ejemplo Real** (10 min)
   - Archivo 05: Sistema completo

## 💡 Tips para la Clase

- Ejecutar los tests mientras explicas
- Mostrar los reportes HTML
- Comparar con Postman/Insomnia
- Enfatizar la velocidad de ejecución
- Mostrar integración con CI/CD