import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import ReactPaginateModule from 'react-paginate';
import { Toaster, toast } from 'react-hot-toast';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import css from './App.module.css';

const ReactPaginate =
  typeof ReactPaginateModule === 'function'
    ? ReactPaginateModule
    : (ReactPaginateModule as { default: typeof ReactPaginateModule }).default;

export default function App() {
  const [query, setQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, isFetching, isPlaceholderData, isSuccess } =
    useQuery({
      queryKey: ['movies', query, page],
      queryFn: () => fetchMovies(query, page),
      enabled: query !== '',
      placeholderData: keepPreviousData,
    });

  useEffect(() => {
    if (isSuccess && !isPlaceholderData && data?.results.length === 0) {
      toast.error('No movies found for your request.', {
        id: 'no-movies-found',
      });
    }
  }, [isSuccess, isPlaceholderData, data, query]);

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  const handleSearch = (searchQuery: string): void => {
    setQuery(searchQuery);
    setPage(1);
  };

  const handleSelect = (movie: Movie): void => {
    setSelectedMovie(movie);
  };

  const handleClose = (): void => {
    setSelectedMovie(null);
  };

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />

      {(isLoading || isFetching) && <Loader />}

      {isError && <ErrorMessage />}

      {!isError && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      {!isError && !isPlaceholderData && movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={handleSelect} />
      )}

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleClose} />
      )}

      <Toaster position="top-right" />
    </div>
  );
}
