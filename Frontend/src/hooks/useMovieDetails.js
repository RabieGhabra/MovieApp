import { useEffect, useState } from "react";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5155/api/movies"
  : "https://movieapp-api.runasp.net/api/movies";

const PENDING_BOOKING_KEY = "movieAppPendingBooking";
const PENDING_BOOKING_MAX_AGE = 30 * 60 * 1000;

const getLocalDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function getAvailableDates(showTimes = []) {
  const today = getLocalDate(new Date());

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);

  const tomorrow = getLocalDate(tomorrowDate);

  return [...new Set(showTimes.map((s) => s.date).filter(Boolean))]
    .sort()
    .map((date) => {
      const parsed = new Date(`${date}T12:00:00`);

      return {
        value: date,
        label:
          date === today
            ? "Today"
            : date === tomorrow
              ? "Tomorrow"
              : parsed.toLocaleDateString("en-US", {
                  weekday: "short",
                }),
        day: parsed.getDate(),
        month: parsed.toLocaleDateString("en-US", {
          month: "short",
        }),
        special: date === today || date === tomorrow,
      };
    });
}

function getPendingBooking() {
  try {
    const saved = sessionStorage.getItem(PENDING_BOOKING_KEY);

    if (!saved) return null;

    const pending = JSON.parse(saved);

    if (
      !pending.createdAt ||
      Date.now() - pending.createdAt > PENDING_BOOKING_MAX_AGE
    ) {
      sessionStorage.removeItem(PENDING_BOOKING_KEY);
      return null;
    }

    return pending;
  } catch {
    sessionStorage.removeItem(PENDING_BOOKING_KEY);
    return null;
  }
}

export function useMovieDetails(slug) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedShowTime, setSelectedShowTime] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setMovie(null);
        setSelectedDate(null);
        setSelectedShowTime(null);

        const response = await fetch(
          `${API_URL}/by-slug/${encodeURIComponent(slug)}`
        );

        if (!response.ok) {
          throw new Error("Failed to load movie details.");
        }

        const movieData = await response.json();

        setMovie(movieData);

        const pending = getPendingBooking();

        const savedShowTime = pending
          ? movieData.showTimes?.find(
              (s) => String(s.id) === pending.showTimeId
            )
          : null;

        if (savedShowTime) {
          setSelectedDate(savedShowTime.date);
          setSelectedShowTime(savedShowTime);
        } else {
          setSelectedDate(
            getAvailableDates(movieData.showTimes)[0]?.value || null
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [slug]);

  const availableDates = getAvailableDates(movie?.showTimes);

  const filteredShowTimes = (movie?.showTimes || [])
    .filter((s) => s.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  return {
    movie,
    loading,
    error,
    selectedDate,
    setSelectedDate,
    selectedShowTime,
    setSelectedShowTime,
    availableDates,
    filteredShowTimes,
  };
}
