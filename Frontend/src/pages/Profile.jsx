import { useProfile } from '../hooks/useProfile';
import ProfileForm from '../components/ProfileForm';
import BookingHistory from '../components/BookingHistory';
import '../assets/css/pages/Auth.css';
import '../assets/css/pages/Profile.css';

function Profile() {
    const {
        email,
        fullName,
        phoneNumber,
        handleFullNameChange,
        handlePhoneNumberChange,
        bookings,
        isEditing,
        isProfileComplete,
        hasChanges,
        error,
        success,
        loading,
        saving,
        handleSubmit,
        handleCancel,
        handleEdit,
        handleLogout,
    } = useProfile();

    if (loading) {
        return (
            <div className="auth-page">
                <div className="auth-container">
                    <p>Loading your account...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="profile-container">
                <div className="profile-header">
                    <h2>
                        {isProfileComplete
                            ? 'My Account'
                            : 'Complete Your Profile'}
                    </h2>

                    <div className="profile-header-actions">
                        {!isEditing && (
                            <button
                                type="button"
                                className="profile-back"
                                onClick={() => window.history.back()}
                            >
                                ← Back
                            </button>
                        )}

                        <button
                            type="button"
                            className="profile-logout"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <p className="auth-description">
                    {isProfileComplete
                        ? 'Manage your personal information and movie bookings.'
                        : 'Please complete your personal information to continue.'}
                </p>

                {error && (
                    <p className="auth-error">{error}</p>
                )}

                {success && (
                    <p className="auth-success">{success}</p>
                )}

                <ProfileForm
                    email={email}
                    fullName={fullName}
                    phoneNumber={phoneNumber}
                    setFullName={handleFullNameChange}
                    setPhoneNumber={handlePhoneNumberChange}
                    isEditing={isEditing}
                    isProfileComplete={isProfileComplete}
                    hasChanges={hasChanges}
                    saving={saving}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    onEdit={handleEdit}
                />

                {isProfileComplete && !isEditing && (
                    <BookingHistory bookings={bookings} />
                )}
            </div>
        </div>
    );
}

export default Profile;
