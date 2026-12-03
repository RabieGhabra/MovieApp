import '../assets/css/components/ProfileForm.css';

function ProfileForm({
    email,
    fullName,
    phoneNumber,
    setFullName,
    setPhoneNumber,
    isEditing,
    isProfileComplete,
    hasChanges,
    saving,
    onSubmit,
    onCancel,
    onEdit,
}) {
    return (
        <section className="profile-section">
            <h3>
                {isProfileComplete
                    ? 'Personal Information'
                    : 'Complete Your Profile'}
            </h3>

            {isEditing ? (
                <form
                    className="auth-form"
                    onSubmit={onSubmit}
                >
                    <div className="auth-field">
                        <label>Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) =>
                                setFullName(e.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) =>
                                setPhoneNumber(e.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="profile-actions">
                        {hasChanges && (
                            <button
                                className="auth-button"
                                type="submit"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : isProfileComplete
                                        ? 'Save Changes'
                                        : 'Complete Profile'}
                            </button>
                        )}

                        {isProfileComplete && (
                            <button
                                className="profile-cancel"
                                type="button"
                                onClick={onCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            ) : (
                <>
                    <div className="profile-info">
                        <div className="profile-info-item">
                            <span>Email Address</span>
                            <strong>{email}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Full Name</span>
                            <strong>{fullName}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Phone Number</span>
                            <strong>{phoneNumber}</strong>
                        </div>
                    </div>

                    <button
                        className="auth-button profile-edit"
                        type="button"
                        onClick={onEdit}
                    >
                        Edit Profile
                    </button>
                </>
            )}
        </section>
    );
}

export default ProfileForm;
