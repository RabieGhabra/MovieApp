import { useState } from "react";

const API_URL = import.meta.env.DEV
    ? "http://localhost:5155/api/bookings"
    : "https://movieapp-api.runasp.net/api/bookings";
const MAX_TICKETS = 10;

async function getResponse(res) {
    const text = await res.text();

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

export default function useBooking(showTime, token) {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [tickets, setTickets] = useState(1);
    const [additionalTickets, setAdditionalTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [existing, setExisting] = useState(null);
    const [success, setSuccess] = useState(null);

    const remainingTickets = existing
        ? Math.max(0, MAX_TICKETS - Number(existing.numberOfTickets))
        : 0;

    const total = Number(showTime?.price ?? 0) * (Number(tickets) || 1);

    const additionalTotal =
        Number(showTime?.price ?? 0) * (Number(additionalTickets) || 1);

    const isValidName = (value) =>
        /^[A-Za-z]{1,100}(?: [A-Za-z]{1,100})*$/.test(value.trim()) &&
        value.trim().length >= 2 &&
        value.trim().length <= 100;

    const isValidPhone = (value) => /^\+?[0-9]{7,15}$/.test(value);

    const handleTicketsChange = (e) => {
        const value = e.target.value;

        if (value === "") {
            setTickets("");
            return;
        }

        if (/^\d+$/.test(value) && Number(value) <= MAX_TICKETS) {
            setTickets(Math.max(1, Number(value)));
        }
    };

    const handleAdditionalTicketsChange = (e) => {
        const value = e.target.value;

        if (value === "") {
            setAdditionalTickets("");
            return;
        }

        if (/^\d+$/.test(value) && Number(value) <= remainingTickets) {
            setAdditionalTickets(Math.max(1, Number(value)));
        }
    };

    const submitBooking = async (e) => {
        e.preventDefault();

        if (!showTime?.id || !token) {
            setError("Unable to process booking. Please try again.");
            return;
        }

        if (!isValidName(name)) {
            setError(
                "Name must contain 2 to 100 English letters with single spaces only."
            );
            return;
        }

        if (!isValidPhone(phone)) {
            setError(
                "Phone number must contain 7 to 15 digits and may start with +."
            );
            return;
        }

        if (
            !Number.isInteger(Number(tickets)) ||
            Number(tickets) < 1 ||
            Number(tickets) > MAX_TICKETS
        ) {
            setError(`Please select between 1 and ${MAX_TICKETS} tickets.`);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    customerName: name.trim(),
                    phoneNumber: phone,
                    showTimeId: showTime.id,
                    numberOfTickets: Number(tickets),
                }),
            });

            const data = await getResponse(res);

            if (res.status === 409) {
                setExisting(data);

                const remaining = Math.max(
                    0,
                    MAX_TICKETS - Number(data.numberOfTickets)
                );

                setAdditionalTickets(
                    remaining > 0
                        ? Math.min(Number(tickets), remaining)
                        : 0
                );
            } else if (!res.ok) {
                throw new Error(data.message || "Booking failed.");
            } else {
                setSuccess(data);
            }
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const addTickets = async () => {
        if (!existing?.bookingId || !token) {
            setError("Unable to update booking. Please try again.");
            return;
        }

        if (
            !Number.isInteger(Number(additionalTickets)) ||
            Number(additionalTickets) < 1 ||
            Number(additionalTickets) > remainingTickets
        ) {
            setError(
                `Please select between 1 and ${remainingTickets} additional tickets.`
            );
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(
                `${API_URL}/${existing.bookingId}/add-tickets`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        numberOfTickets: Number(additionalTickets),
                    }),
                }
            );

            const data = await getResponse(res);

            if (!res.ok) {
                throw new Error(data.message || "Failed to add tickets.");
            }

            setSuccess(data);
            setExisting(null);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const closeExistingBooking = () => {
        setExisting(null);
        setError("");
        setTickets(1);
        setAdditionalTickets(1);
    };

    const resetBooking = () => {
        setSuccess(null);
        setExisting(null);
        setName("");
        setPhone("");
        setTickets(1);
        setAdditionalTickets(1);
        setError("");
    };

    return {
        name,
        setName,
        phone,
        setPhone,
        tickets,
        setTickets,
        additionalTickets,
        setAdditionalTickets,
        loading,
        error,
        setError,
        existing,
        success,
        remainingTickets,
        total,
        additionalTotal,
        handleTicketsChange,
        handleAdditionalTicketsChange,
        submitBooking,
        addTickets,
        closeExistingBooking,
        resetBooking,
        MAX_TICKETS,
    };
}
