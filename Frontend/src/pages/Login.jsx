import { Link } from 'react-router-dom';
import { useLogin } from '../hooks/useLogin';

import '../assets/css/pages/Auth.css';

import BackButton from '../components/layout/BackButton';
import PasswordInput from '../components/auth/PasswordInput';

function Login() {
    const {
        email,
        setEmail,
        password,
        setPassword,
        showPassword,
        setShowPassword,
        error,
        loading,
        handleSubmit,
    } = useLogin();

    return (
        <div className="auth-page">
            <div className="auth-container">
                <BackButton label="Cancel" />

                <h2>Sign In</h2>

                <p className="auth-description">
                    Welcome back! Sign in to your account.
                </p>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="auth-field">
                        <label>Email</label>

                        <input
                            type="text"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <PasswordInput
                        label="Password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        autoComplete="current-password"
                    />

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button
                        className="auth-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Login'}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
