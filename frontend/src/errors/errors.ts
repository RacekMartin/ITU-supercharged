export class UserApiError extends Error {
    readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.name = 'UserApiError';
        this.statusCode = statusCode;
    }
}
