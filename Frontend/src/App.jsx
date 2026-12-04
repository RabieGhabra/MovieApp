import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/useAuth';

import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import MovieCard from './components/MovieCard';
import Pagination from './components/Pagination';
import MovieDetails from './pages/MovieDetails';
import Showtimes from './pages/Showtimes';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';

import './assets/css/pages/App.css';

function App() {
  const { isAuthenticated } = useAuth();

  console.log('Is Authenticated:', isAuthenticated);

  const [movies, setMovies] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = import.meta.env.DEV
  ? 'http://localhost:5155/api/movies'
  : 'https://movieapp-api.runasp.net/api/movies';

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}?pageNumber=${pageNumber}&pageSize=5`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch movies');
        }

        const data = await response.json();

        setMovies(data.movies);
        setTotalPages(data.totalPages);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [pageNumber, API_URL]);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="app">
            <Header />

            <main className="main">
              <div className="section-heading">
                <span className="section-label">MOVIE COLLECTION</span>
                <h2>Explore All Movies</h2>
                <p>
                  Discover your favorite movies and explore what's playing in our collection.
                </p>
              </div>

              {loading && (
                <div className="status-message">
                  <div className="loader"></div>
                  <p>Loading movies...</p>
                </div>
              )}

              {error && (
                <div className="status-message error">
                  {error}
                </div>
              )}

              {!loading && !error && movies.length === 0 && (
                <div className="status-message">
                  No movies found.
                </div>
              )}

              {!loading && !error && (
                <div className="movies-list">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                    />
                  ))}
                </div>
              )}

              {!loading && !error && (
                <Pagination
                  pageNumber={pageNumber}
                  totalPages={totalPages}
                  setPageNumber={setPageNumber}
                />
              )}

            </main>
            <Footer />
          </div>
        }
      />

      <Route path="/Showtimes" element={<Showtimes />} />
      <Route path="/movies/:slug" element={<MovieDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      }
      />

    </Routes>
  );
}

export default App;