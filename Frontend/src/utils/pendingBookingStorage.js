const PENDING_BOOKING_KEY = 'movieAppPendingBooking';
const PENDING_BOOKING_MAX_AGE = 30 * 60 * 1000;

export function savePendingBooking(data) {
    if (!data) return;

    sessionStorage.setItem(
        PENDING_BOOKING_KEY,
        JSON.stringify({
            ...data,
            createdAt: Date.now(),
        })
    );
}

export function getPendingBooking() {
    try {
        const saved = sessionStorage.getItem(PENDING_BOOKING_KEY);

        if (!saved) return null;

        const pending = JSON.parse(saved);

        if (
            !pending.createdAt ||
            Date.now() - pending.createdAt > PENDING_BOOKING_MAX_AGE
        ) {
            clearPendingBooking();
            return null;
        }

        return pending;
    } catch {
        clearPendingBooking();
        return null;
    }
}

export function clearPendingBooking() {
    sessionStorage.removeItem(PENDING_BOOKING_KEY);
}
