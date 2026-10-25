import type { RegistrationData, LoginData } from "../types/authTypes";
import { ApiError } from "../errors/errors";

const baseUrl: string = 'http://localhost:3000/user';

async function sendRegisterRequest(data: RegistrationData) {
    const response = await fetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new ApiError('Registration request failed', response.status);
    }

    if (!response.body) {
        throw new ApiError('Empty response', response.status);
    }
}


async function sendLoginRequest(data: LoginData) {
    const response = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new ApiError('Login request failed', response.status);
    }

    if (!response.body) {
        throw new ApiError('Empty response', response.status);
    }
}


export default { sendLoginRequest, sendRegisterRequest };