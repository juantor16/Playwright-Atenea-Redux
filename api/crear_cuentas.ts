import { APIRequestContext, expect } from "@playwright/test";
import dotenv from 'dotenv';
dotenv.config();

export class CrearCuentas {
    static async crearCuenta(accountType: string, initialBalance: number, request: APIRequestContext, authToken: string) {
        const datosDeCuenta = {
            type: accountType,
            initialAmount: initialBalance
        }

        const response = await request.post('/api/accounts', {
            data: datosDeCuenta,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
        return response;
    }

    static async crearVariasCuentas(accountType: string, initialBalance: number, request: APIRequestContext, authToken: string, cantidad: number) {
        const datosDeCuenta = {
            type: accountType,
            initialAmount: initialBalance
        }

        for (let i = 0; i < cantidad; i++) {
            const response = await request.post('/api/accounts', {
                data: datosDeCuenta,
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            })
        }
    }

    static async obtenerCuentas(request: APIRequestContext, authToken: string) {
        const response = await request.get('/api/accounts', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
        return response;
    }
}