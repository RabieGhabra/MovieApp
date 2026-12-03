import { useCallback, useEffect, useRef } from 'react';

import {
    savePendingBooking as savePendingBookingData,
    getPendingBooking,
    clearPendingBooking,
} from '../utils/pendingBookingStorage';

export default function usePendingBooking({
    showTimeId,
    location,
    isAuthenticated,
    token,
    checkBookingAccess,
    setName,
    setPhone,
    setFormToken,
    setShowForm,
    setShowLoginPrompt,
}) {
    const resumeAttemptedRef = useRef(false);

    const savePendingBooking = useCallback(() => {
        if (!showTimeId) return;

        savePendingBookingData({
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
            showTimeId: String(showTimeId),
        });
    }, [
        showTimeId,
        location.pathname,
        location.search,
        location.hash,
    ]);

    const useClearPendingBooking = useCallback(() => {
        clearPendingBooking();
    }, []);

    useEffect(() => {
        if (!isAuthenticated || !token || !showTimeId) return;

        if (resumeAttemptedRef.current) return;

        const pending = getPendingBooking();

        if (!pending || pending.showTimeId !== String(showTimeId)) {
            return;
        }

        resumeAttemptedRef.current = true;

        const resumeBooking = async () => {
            const profile = await checkBookingAccess();

            if (!profile) return;

            setName(profile.fullName);
            setPhone(profile.phoneNumber);

            setShowLoginPrompt(false);
            setFormToken(token);
            setShowForm(true);
        };

        resumeBooking();
    }, [
        isAuthenticated,
        token,
        showTimeId,
        checkBookingAccess,
        setName,
        setPhone,
        setFormToken,
        setShowForm,
        setShowLoginPrompt,
    ]);

    return {
        savePendingBooking,
        clearPendingBooking: useClearPendingBooking,
    };
}
