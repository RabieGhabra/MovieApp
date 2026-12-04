import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5155/api"
  : "https://movieapp-api.runasp.net/api";

const emailPattern =
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+$/;

export function useLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleEmailChange = (value) => {
        setEmail(value);
        setError("");
    };

    const handlePasswordChange = (value) => {
        setPassword(value);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        const trimmedEmail = email.trim();

        if (!trimmedEmail && !password) {
            setError("Email and password are required.");
            return;
        }

        if (!trimmedEmail) {
            setError("Email is required.");
            return;
        }

        if (!password) {
            setError("Password is required.");
            return;
        }

        if (!emailPattern.test(trimmedEmail)) {
            setError("Invalid email format.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: trimmedEmail,
                    password,
                }),
            });

            const responseText = await response.text();

            let data;
            try {
                data = JSON.parse(responseText);
            } catch {
                data = { message: responseText };
            }

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error(
                        "Incorrect email or password."
                    );
                }

                throw new Error(
                    data.message || "Login failed. Please try again."
                );
            }

            login(data.token);

            navigate(location.state?.from || "/", {
                replace: true,
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return {
        email,
        setEmail: handleEmailChange,
        password,
        setPassword: handlePasswordChange,
        showPassword,
        setShowPassword,
        error,
        loading,
        handleSubmit,
    };
}
