import type { RegistrationData, LoginData } from "../types/authTypes";
import userApi from "../services/userApi";
import { useState } from "react";
import { ApiError } from "../errors/errors";

export function useUserAuthViewModel() {

    const [errorMessage, setErrorMessage] = useState<null | string>(null);
    const [displayError, setDisplayError] = useState(false);
    const [missingFields, setMissingFields] = useState({
        name: false, // only for registration
        email: false,
        password: false
    });

    const register = async (data: RegistrationData) => {

        if (data.name === '' || data.password === '' || data.email === '') {
            setDisplayError(true);
            setErrorMessage('All registration fields need to be filled out.');
            setMissingFields({
                name: data.name === '' && true,
                email: data.email === '' && true,
                password: data.password === '' && true
            });

            return false;
        }

        try {
            await userApi.sendRegisterRequest(data);
            return true;
        } catch (error) {
            setDisplayError(true);
            if (error instanceof ApiError) {
                switch (error.statusCode) {
                    case 500:
                        setErrorMessage('Sorry, there was an error on our server.');
                        break;
                    case 409:
                        setErrorMessage('This account for this email already exists. Please, provide a different one');
                        break;
                    default:
                        break;
                }
            }

            return false;
        }

    };

    const login = async (data: LoginData) => {
        await userApi.sendLoginRequest(data);
    };

    return {
        register,
        login,
        missingFields,
        errorMessage,
        displayError,
    }
}
