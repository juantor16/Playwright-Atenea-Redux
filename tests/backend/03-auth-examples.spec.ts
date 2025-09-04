import { test, expect, request } from '@playwright/test'
import { Registro } from '../../api/registro';
import { CrearCuentas } from '../../api/crear_cuentas';
import { EstructuraDeCuenta } from '../../fixtures/estructuraDeCuenta';

test.describe('03 - Autenticacion y Autorizacion', () => {

    let authToken;
    let apiContext

    test.beforeAll(async () => {
        // Aquí podrías agregar código para preparar el entorno antes de ejecutar las pruebas, si es necesario.
        apiContext = await request.newContext({
            baseURL: process.env.DOMINIO || 'http://localhost:6007',
            extraHTTPHeaders: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        })
    });


    test('Login exitoso', async () => {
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

    })

    test('Login Fallido - Credenciales incorrectas', async () => {
        const loginData = {
            email: "eve@hotmail.com",
            password: "wrongpassword"
        }

        const response = await apiContext.post('/api/auth/login', {
            data: loginData
        })

        expect(response.ok()).toBeFalsy()
        expect(response.status()).toBe(401)

        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)

        expect(responseBody).toHaveProperty('message')
        expect(responseBody.message).toBe('Invalid credentials')
    })

    test('Registro de usuario exitoso', async () => {
        const datosDeRegistro = {
            firstName: "Nuevo",
            lastName: "Usuario",
            email: `nuevo_usuario_${Date.now()}@prueba.com`,
            password: "nuevousuario123"
        }

        const response = await apiContext.post('/api/auth/signup', {
            data: datosDeRegistro
        })

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(201)

        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)

        expect(responseBody).toHaveProperty('token')
        expect(typeof responseBody.token).toBe('string')
        expect(responseBody).toHaveProperty('user');
        expect(responseBody.user).toEqual(expect.objectContaining({
            id: expect.any(String),
            firstName: datosDeRegistro.firstName,
            lastName: datosDeRegistro.lastName,
            email: responseBody.user.email
        }))
        authToken = responseBody.token
    })

    test('Generacion de nueva cuenta en nuevo usuario', async () => {
        const responseRegistro = Registro.crearUsuario(apiContext, `usuario_cuenta_${Date.now()}@prueba.com`, 'usuario123', 'Usuario', 'Cuenta', true)

        const responseBodyRegistro = await (await responseRegistro).json()
        const authTokenPropio = responseBodyRegistro.token

        const datosDeCuenta = {
            type: "debit",
            initialAmount: 100
        }

        const response = await CrearCuentas.crearCuenta(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenPropio)

        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(201)

        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)
        expect(responseBody).toMatchObject(EstructuraDeCuenta);
    })

    test('Verificar que no se puedan crear mas de 4 cuentas', async () => {
        // Crear un usuario nuevo
        const responseRegistro = Registro.crearUsuario(apiContext, `usuario_limite_${Date.now()}@prueba.com`, 'usuario123', 'Usuario', 'Limite', true)
        const responseBodyRegistro = await (await responseRegistro).json()
        const authTokenPropio = responseBodyRegistro.token
        const datosDeCuenta = {
            type: "debit",
            initialAmount: 100
        }
        // Crear 4 cuentas - Deben ser exitosas
        await CrearCuentas.crearVariasCuentas(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenPropio, 5)

        // Crear una 5ta cuenta - Debe fallar
        const response = await CrearCuentas.crearCuenta(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenPropio)
        expect(response.ok()).toBeFalsy()
        expect(response.status()).toBe(400)
        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)
        expect(responseBody.message).toEqual('No puedes crear más de 4 cuentas. Has alcanzado el límite máximo.');
    })

    test('Verificar que las cuentas se muestren en el request GET', async () => {
        // Crear un usuario nuevo
        const responseRegistro = Registro.crearUsuario(apiContext, `usuario_limite_${Date.now()}@prueba.com`, 'usuario123', 'Usuario', 'Limite', true)
        const responseBodyRegistro = await (await responseRegistro).json()
        const authTokenPropio = responseBodyRegistro.token
        const datosDeCuenta = {
            type: "debit",
            initialAmount: 100
        }
        // Crear 4 cuentas - Deben ser exitosas
        await CrearCuentas.crearVariasCuentas(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenPropio, 5)

        // Hacer el request GET para obtener las cuentas
        const response = await CrearCuentas.obtenerCuentas(apiContext, authTokenPropio)
        expect(response.ok()).toBeTruthy()
        expect(response.status()).toBe(200)
        const responseBody = await response.json()
        console.log("Respuesta: ", responseBody)
        expect(responseBody.length).toBe(4) // Deben ser 4 cuentas
        for (const cuenta of responseBody) {
            expect(cuenta).toMatchObject(EstructuraDeCuenta);
        }
    })

    test('Verificar que un usuario pueda enviar dinero a otro', async () => {
        // Crear un usuario nuevo
        const responseRegistro = Registro.crearUsuario(apiContext, `usuario_limite_${Date.now()}@prueba.com`, 'usuario123', 'Usuario', 'Limite', true)

        const responseBodyRegistro = await (await responseRegistro).json()
        const authTokenPropio = responseBodyRegistro.token
        const datosDeCuenta = {
            type: "debit",
            initialAmount: 100
        }
        // Crear 4 cuentas - Deben ser exitosas
        await CrearCuentas.crearCuenta(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenPropio)


        //Creamos otro usuario, con 1 cuenta, y le enviamos dinero
        const responseRegistroDestino = Registro.crearUsuario(apiContext, `usuario_destino_${Date.now()}@prueba.com`, 'usuario123', 'Usuario', 'Destino', true)
        const responseBodyRegistroDestino = await (await responseRegistroDestino).json()
        const authTokenDestino = responseBodyRegistroDestino.token

        // Crear 1 cuenta - Debe ser exitosa
        await CrearCuentas.crearCuenta(datosDeCuenta.type, datosDeCuenta.initialAmount, apiContext, authTokenDestino)

        // Hacer el request GET para obtener las cuentas del usuario que envia
        const responseDesde = await CrearCuentas.obtenerCuentas(apiContext, authTokenPropio)
        expect(responseDesde.ok()).toBeTruthy()
        expect(responseDesde.status()).toBe(200)
        const responseBodyDesde = await responseDesde.json()
        console.log("Respuesta Desde: ", responseBodyDesde)
        expect(responseBodyDesde.length).toBe(1) // Debe ser 1 cuenta


        // Enviar dinero de una cuenta a otra
        const cuentaOrigen = responseBodyDesde[0];
        const cuentaDestino = responseBodyRegistroDestino.user.email;
        const montoEnvio = 50;

        const datosEnvio = {
            fromAccountId: cuentaOrigen._id,
            toEmail: cuentaDestino,
            amount: montoEnvio
        }

        // se envia a api/transactions/transfer
        const responseEnvio = await apiContext.post('/api/transactions/transfer', {
            data: datosEnvio,
            headers: {
                Authorization: `Bearer ${authTokenPropio}`
            }
        })
        expect(responseEnvio.ok()).toBeTruthy()
        expect(responseEnvio.status()).toBe(200)
        const responseBodyEnvio = await responseEnvio.json()
        console.log("Respuesta Envio: ", responseBodyEnvio)
        expect(responseBodyEnvio).toHaveProperty('message')
        expect(responseBodyEnvio.message).toBe('Transfer successful')

    })

})