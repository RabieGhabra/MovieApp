import { useEffect, useState } from "react";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5155/api/movies/by-date"
  : "https://movieapp-api.runasp.net/api/movies/by-date";

function getLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getAvailableDates() {
  const dates = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);

    dates.push({
      value: getLocalDate(date),
      label:
        i === 0
          ? "Today"
          : i === 1
            ? "Tomorrow"
            : date.toLocaleDateString("en-US", {
                weekday: "short",
              }),
      day: date.getDate(),
      month: date.toLocaleDateString("en-US", {
        month: "short",
      }),
      special: i < 2,
    });
  }

  return dates;
}

export function useShowtimes() {
  const dates = getAvailableDates();

  const [selectedDate, setSelectedDate] = useState(dates[0].value);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");
        setMovies([]);

        const response = await fetch(`${API_URL}?date=${selectedDate}`);

        if (!response.ok) {
          throw new Error("Failed to load showtimes. Please try again.");
        }

        const data = await response.json();

        // Debug: inspect the actual time values coming from the API
        console.log("Showtimes API response:", data);

        data.forEach((movie) => {
          movie.showTimes?.forEach((showTime) => {
            console.log(
              `Movie: ${movie.title} | Time from API:`,
              showTime.time
            );
          });
        });

        setMovies(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [selectedDate]);

  return {
    dates,
    selectedDate,
    setSelectedDate,
    movies,
    loading,
    error,
  };
}
