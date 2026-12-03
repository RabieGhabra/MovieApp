const requirements = [
    { key: 'englishOnly', label: 'English characters only' },
    { key: 'noSpaces', label: 'No spaces allowed' },
    { key: 'uppercase', label: 'One uppercase letter (A-Z)' },
    { key: 'lowercase', label: 'One lowercase letter (a-z)' },
    { key: 'minLength', label: 'At least 8 characters' },
    { key: 'specialCharacter', label: 'One special character (@, #, $, !, %)' },
];

export default function PasswordRequirements({ passwordRules, password }) {
    const hasStartedTyping = password.length > 0;

    return (
        <div className="password-requirements">
            <p className="password-requirements-title">
                Password requirements
            </p>

            {requirements.map((requirement) => {
                const isValid = passwordRules[requirement.key];

                return (
                    <div
                        key={requirement.key}
                        className={`password-rule ${
                            hasStartedTyping && isValid ? 'valid' : ''
                        }`}
                    >
                        <span className="password-rule-icon">
                            {hasStartedTyping && isValid ? '✓' : ''}
                        </span>

                        <span>{requirement.label}</span>
                    </div>
                );
            })}
        </div>
    );
}
