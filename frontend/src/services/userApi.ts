import type { AuthenticatedUser, RegistrationData, LoginData } from "../types/authTypes";
import { ApiError } from "../errors/errors";

const baseUrl: string = 'http://localhost:3000/user';

type AuthResponse = {
    data: AuthenticatedUser;
};

async function sendRegisterRequest(data: RegistrationData): Promise<AuthenticatedUser> {
    const response = await fetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new ApiError('Registration request failed', response.status);
    }

    const result = await response.json() as AuthResponse;
    return result.data;
}


async function sendLoginRequest(data: LoginData): Promise<AuthenticatedUser> {
    const response = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new ApiError('Login request failed', response.status);
    }

    const result = await response.json() as AuthResponse;
    return result.data;
}


export default { sendLoginRequest, sendRegisterRequest };