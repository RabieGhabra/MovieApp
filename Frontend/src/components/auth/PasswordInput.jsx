function EyeIcon({ visible }) {
    return visible ? (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 3l18 18" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 4 10 7-.4 1.2-1.3 2.4-2.5 3.4" />
            <path d="M6.6 6.6C4.3 7.8 2.5 10 2 12c1.4 2.7 5 7 10 7 1.4 0 2.7-.3 3.8-.9" />
        </svg>
    ) : (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export default function PasswordInput({
    label,
    placeholder,
    value,
    onChange,
    showPassword,
    setShowPassword,
    autoComplete = 'new-password',
}) {
    return (
        <div className="auth-field">
            <label>{label}</label>

            <div className="password-input-wrapper">
                <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    autoComplete={autoComplete}
                    required
                />

                <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                    }
                >
                    <EyeIcon visible={showPassword} />
                </button>
            </div>
        </div>
    );
}
