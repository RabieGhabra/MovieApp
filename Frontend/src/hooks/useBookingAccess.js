import { useState } from 'react';

const API_URL = import.meta.env.DEV
  ? 'http://localhost:5155/api/auth/profile'
  : 'https://movieapp-api.runasp.net/api/auth/profile';

export default function useBookingAccess(token) {
  const [accessRequired, setAccessRequired] = useState('');
  const [accessLoading, setAccessLoading] = useState(false);
  const [accessError, setAccessError] = useState('');

  const checkBookingAccess = async () => {
    setAccessRequired('');
    setAccessError('');

    if (!token) {
      setAccessRequired('login');
      return null;
    }

    setAccessLoading(true);

    try {
      const res = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        setAccessRequired('login');
        return null;
      }

      if (!res.ok) {
        throw new Error('Unable to load your profile.');
      }

      const profile = await res.json();

      if (
        !profile.fullName?.trim() ||
        !profile.phoneNumber?.trim()
      ) {
        setAccessRequired('profile');
        return null;
      }

      return profile;
    } catch (err) {
      setAccessError(err.message);
      return null;
    } finally {
      setAccessLoading(false);
    }
  };

  const clearAccess = () => {
    setAccessRequired('');
    setAccessError('');
  };

  return {
    accessRequired,
    accessLoading,
    accessError,
    checkBookingAccess,
    clearAccess,
  };
}
