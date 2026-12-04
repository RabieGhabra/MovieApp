import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
    getPendingBooking,
    clearPendingBooking,
} from "../utils/pendingBookingStorage";

const API_URL = import.meta.env.DEV
    ? "http://localhost:5155/api"
    : "https://movieapp-api.runasp.net/api";

export function useProfile() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");

    const [savedProfile, setSavedProfile] = useState({
        fullName: "",
        phoneNumber: "",
    });

    const [bookings, setBookings] = useState([]);
    const [isEditing, setIsEditing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const isProfileComplete =
        savedProfile.fullName.trim() !== "" &&
        savedProfile.phoneNumber.trim() !== "";

    const hasChanges =
        fullName.trim() !== savedProfile.fullName ||
        phoneNumber.trim() !== savedProfile.phoneNumber;

    // Load profile and bookings
    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                setLoading(true);
                setError("");

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [profileResponse, bookingsResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/auth/profile`, { headers }),
                        fetch(`${API_URL}/bookings/my-bookings`, { headers }),
                    ]);

                if (!profileResponse.ok) {
                    throw new Error("Failed to load profile.");
                }

                if (!bookingsResponse.ok) {
                    throw new Error("Failed to load bookings.");
                }

                const profileData = await profileResponse.json();
                const bookingsData = await bookingsResponse.json();

                const userFullName = profileData.fullName || "";
                const userPhoneNumber = profileData.phoneNumber || "";

                setEmail(profileData.email || "");
                setFullName(userFullName);
                setPhoneNumber(userPhoneNumber);

                setSavedProfile({
                    fullName: userFullName,
                    phoneNumber: userPhoneNumber,
                });

                setBookings(bookingsData);

                setIsEditing(
                    !userFullName.trim() || !userPhoneNumber.trim()
                );
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchProfileData();
        } else {
            navigate("/login");
        }
    }, [token, navigate]);

    // Clear error when editing fields
    const handleFullNameChange = (value) => {
        setFullName(value);
        setError("");
    };

    const handlePhoneNumberChange = (value) => {
        setPhoneNumber(value);
        setError("");
    };

    // Update profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        const updatedFullName = fullName.trim();
        const updatedPhoneNumber = phoneNumber.trim();

        const hasProfileChanges =
            updatedFullName !== savedProfile.fullName ||
            updatedPhoneNumber !== savedProfile.phoneNumber;

        if (!hasProfileChanges) {
            return;
        }

        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await fetch(`${API_URL}/auth/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    fullName: updatedFullName,
                    phoneNumber: updatedPhoneNumber,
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
                throw new Error(data.message || "Profile update failed.");
            }

            setFullName(updatedFullName);
            setPhoneNumber(updatedPhoneNumber);

            setSavedProfile({
                fullName: updatedFullName,
                phoneNumber: updatedPhoneNumber,
            });

            setIsEditing(false);

            // Return to the pending booking only if one exists.
            const pending = getPendingBooking();

            if (pending?.pathname) {
                navigate(
                    {
                        pathname: pending.pathname,
                        search: pending.search || "",
                        hash: pending.hash || "",
                    },
                    {
                        replace: true,
                        state: { resumeBooking: true },
                    }
                );

                return;
            }

            setSuccess("Profile updated successfully.");

            setTimeout(() => {
                setSuccess("");
            }, 3000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setFullName(savedProfile.fullName);
        setPhoneNumber(savedProfile.phoneNumber);
        setError("");
        setSuccess("");
        setIsEditing(false);
    };

    // Edit profile
    const handleEdit = () => {
        setSuccess("");
        setError("");
        setIsEditing(true);
    };

    // Logout
    const handleLogout = () => {
        clearPendingBooking();
        logout();
        navigate("/login");
    };

    return {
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
    };
}
