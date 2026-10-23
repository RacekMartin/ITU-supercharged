import type { RegistrationData, LoginData } from "../types/authTypes";

const baseUrl: string = 'http://localhost:3000/user';


async function sendRegisterRequest(data: RegistrationData) {
    const response = await fetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error('Registration request failed');
    }

    if (!response.body) {
        throw new Error('Empty response')
    }
}


async function sendLoginRequest(data: LoginData) {
    const response = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error('Login request failed');
    }

    if (!response.body) {
        throw new Error('Empty response')
    }
}


export default { sendLoginRequest, sendRegisterRequest };