import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { useRegister } from '../hooks/useRegister';
import BackButton from '../components/layout/BackButton';
import PasswordInput from '../components/auth/PasswordInput';
import PasswordRequirements from '../components/auth/PasswordRequirements';

import '../assets/css/pages/Auth.css';

function Register() {
    const location = useLocation();
    const returnTo = location.state?.from || '/';

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [emailTouched, setEmailTouched] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const {
        email,
        setEmail,
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        passwordRules,
        isEmailValid,
        error,
        loading,
        handleSubmit,
    } = useRegister();

    const getValidationMessage = () => {
        if (email.trim() === '' && password === '') {
            return 'Email and password are required.';
        }

        if (email.trim() === '') {
            return 'Email is required.';
        }

        if (!isEmailValid) {
            return 'Invalid email format.';
        }

        if (password === '') {
            return 'Password is required.';
        }

        if (confirmPassword === '') {
            return 'Please confirm your password.';
        }

        if (!Object.values(passwordRules).every(Boolean)) {
            return 'The password does not meet all the required criteria.\nPlease check it and try again.';
        }

        if (password !== confirmPassword) {
            return 'Passwords do not match.';
        }

        return error;
    };

    const validationMessage = submitted ? getValidationMessage() : '';

    const showEmailError =
        emailTouched &&
        email.trim() !== '' &&
        !isEmailValid &&
        !submitted;

    const handleRegisterSubmit = (e) => {
        e.preventDefault();

        setEmailTouched(false);
        setSubmitted(true);

        handleSubmit(e);
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <BackButton label="Cancel" to={returnTo} />

                <h2>Create Account</h2>

                <p className="auth-description">
                    Create your account to start booking movie tickets.
                </p>

                <form
                    className="auth-form"
                    onSubmit={handleRegisterSubmit}
                    noValidate
                >
                    <div className="auth-field">
                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setEmailTouched(false);
                                setSubmitted(false);
                            }}
                            onBlur={() => setEmailTouched(true)}
                            autoComplete="email"
                            required
                        />

                        {showEmailError && (
                            <p className="auth-error">
                                Invalid email format.
                            </p>
                        )}
                    </div>

                    <PasswordInput
                        label="Password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setSubmitted(false);
                        }}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                    />

                    <PasswordRequirements
                        passwordRules={passwordRules}
                        password={password}
                    />

                    <PasswordInput
                        label="Confirm Password"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setSubmitted(false);
                        }}
                        showPassword={showConfirmPassword}
                        setShowPassword={setShowConfirmPassword}
                    />

                    {validationMessage && (
                        <p
                            className="auth-error"
                            style={{ whiteSpace: 'pre-line' }}
                        >
                            {validationMessage}
                        </p>
                    )}

                    <button
                        className="auth-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Register'}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account?{' '}
                    <Link to="/login" state={{ from: returnTo }}>
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
