import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5155/api"
  : "https://movieapp-api.runasp.net/api";

const specialCharacters = "!@#$%^&*(),.?\":{}|<>_-+=~`[]\\;/'";

export function useRegister() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const returnTo = location.state?.from || "/";

  const passwordRules = {
    englishOnly: /^[\x21-\x7E]*$/.test(password),
    noSpaces: !/\s/.test(password),
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    minLength: password.length >= 8,
    specialCharacter: [...password].some((character) =>
      specialCharacters.includes(character),
    ),
  };

  const emailPattern =
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+$/;

  const isEmailValid = emailPattern.test(email.trim());

  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isEmailValid) {
      setError("Invalid email format.");
      return;
    }

    if (!isPasswordValid) {
      setError(
        "The password does not meet all the required criteria.\nPlease check it and try again.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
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
        throw new Error(data.message || "Registration failed.");
      }

      navigate("/login", {
        state: { from: returnTo },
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
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    passwordRules,
    isEmailValid,
    isPasswordValid,
    error,
    loading,
    handleSubmit,
  };
}
