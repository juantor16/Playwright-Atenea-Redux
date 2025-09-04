import { expect } from '@playwright/test';

export const EstructuraDeCuenta = {
    user: expect.any(String),
    type: expect.any(String),
    last4: expect.any(String),
    name: expect.any(String),
    frozen: expect.any(Boolean),
    balance: expect.any(Number),
    _id: expect.any(String),
    createdAt: expect.any(String),
    updatedAt: expect.any(String),
    __v: expect.any(Number)
}

export default EstructuraDeCuenta;
