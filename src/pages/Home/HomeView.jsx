import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectTranslations } from '../../redux/slices/languageSlice';
import Carousel from '../../components/Carousel';
import MovieCard from '../../components/MovieCard';
import SeriesCard from '../../components/SeriesCard';
import VideoModal from '../../components/VideoModal';
import FilterSection from '../../components/FilterSection';
import Pagination from '../../components/Pagination';
import useVideoTrailer from '../../hooks/useVideoTrailer';

const HomeView = ({ 
  movies, 
  tvSeries, 
  trending, 
  nowPlaying,
  movieGenres,
  tvGenres,
  moviesPagination,
  tvPagination,
  moviesFilter,
  tvFilter,
  onMoviesFilterChange,
  onTVFilterChange
}) => {
  const navigate = useNavigate();
  const t = useSelector(selectTranslations);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [featuredPlayer, setFeaturedPlayer] = useState(null);
  const [isMuted, setIsMuted] = useState(true);

  // Custom hook untuk trailer trending item random (hanya ganti saat reload)
  const [randomIndex] = useState(() => Math.floor(Math.random() * trending.length));
  const randomTrendingItem = trending[randomIndex];
  const { videos: trendingVideos } = useVideoTrailer(
    randomTrendingItem?.id,
    randomTrendingItem?.media_type
  );

  // Load YouTube IFrame Player API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // Initialize YouTube player when videos are available
  useEffect(() => {
    if (trendingVideos.length > 0 && window.YT && window.YT.Player && !featuredPlayer) {
      const player = new window.YT.Player('featured-player', {
        videoId: trendingVideos[currentVideoIndex].key,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1
        },
        events: {
          onReady: () => {
            setFeaturedPlayer(player);
            player.playVideo();
            if (!isMuted) {
              player.unMute();
            }
          },
          onStateChange: (event) => {
            if (event.data === 0) { // Video ended
              const nextIndex = (currentVideoIndex + 1) % trendingVideos.length;
              setCurrentVideoIndex(nextIndex);
            }
          }
        }
      });
    }
  }, [trendingVideos, currentVideoIndex, featuredPlayer]);

  // Load new video when index changes
  useEffect(() => {
    if (featuredPlayer && trendingVideos.length > 0) {
      featuredPlayer.loadVideoById(trendingVideos[currentVideoIndex].key);
      setTimeout(() => {
        if (featuredPlayer && featuredPlayer.playVideo) {
          featuredPlayer.playVideo();
        }
      }, 100);
    }
  }, [currentVideoIndex, featuredPlayer, trendingVideos]);

  const handlePlayTrailer = (item) => {
    setSelectedVideo(item);
    setShowVideoModal(true);
  };

  const handleFeaturedDetails = () => {
    if (randomTrendingItem && randomTrendingItem.id) {
      const type = randomTrendingItem.media_type === 'movie' ? 'movie' : 'tv';
      navigate(`/${type}/${randomTrendingItem.id}`);
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (featuredPlayer) {
      if (newMuted) {
        featuredPlayer.mute();
      } else {
        featuredPlayer.unMute();
      }
    }
  };

  const featuredItem = randomTrendingItem;

  // Options untuk sorting
  const sortOptions = [
    { value: 'popularity.desc', label: 'Most Popular' },
    { value: 'popularity.asc', label: 'Least Popular' },
    { value: 'release_date.desc', label: 'Newest First' },
    { value: 'release_date.asc', label: 'Oldest First' },
    { value: 'vote_average.desc', label: 'Highest Rated' },
    { value: 'vote_average.asc', label: 'Lowest Rated' },
    { value: 'title.asc', label: 'Title A-Z' },
    { value: 'title.desc', label: 'Title Z-A' }
  ];

  // Handler untuk pagination movies
  const handleMoviesPageChange = (page) => {
    onMoviesFilterChange({ ...moviesFilter, page });
  };

  // Handler untuk pagination TV
  const handleTVPageChange = (page) => {
    onTVFilterChange({ ...tvFilter, page });
  };

  // Jika tidak ada data, tampilkan pesan
  const hasData = movies.length > 0 || tvSeries.length > 0 || trending.length > 0 || nowPlaying.length > 0;

  if (!hasData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Data Available</h2>
          <p className="text-gray-400 mb-6">Unable to load movies and TV series. Please check your connection.</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Featured Section dengan Trailer */}
      {featuredItem && trendingVideos.length > 0 && (
        <section className="relative bg-black">
          <div className="relative h-screen w-full overflow-hidden">
            {/* YouTube Player - Fullscreen */}
            <div
              id="featured-player"
              className="absolute top-1/2 left-1/2 w-[120vw] h-[120vh] -translate-x-1/2 -translate-y-1/2 scale-150 pointer-events-none"
              style={{
                transformOrigin: "center center",
                zIndex: 0,
              }}
            />
            {/* Overlay utama agar teks tetap terbaca */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            {/* Gradasi bawah tambahan agar menyatu dengan konten di bawah */}
            <div className="absolute bottom-0 left-0 w-full h-48 bg-gradient-to-b from-transparent to-black z-10"></div>
            {/* Konten di atas video */}
            <div className="absolute inset-0 flex flex-col justify-center items-center text-center z-20 text-white px-6">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
                {featuredItem.title || featuredItem.name}
              </h1>
              <p className="max-w-3xl mb-8 text-lg md:text-xl opacity-80 line-clamp-3">
                {featuredItem.overview}
              </p>
              <div className="flex gap-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFeaturedDetails();
                  }}
                  className="px-8 py-2 rounded-full border-2 border-blue-500 text-blue-500 font-semibold bg-transparent hover:bg-blue-500 hover:text-black transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.5)] hover:shadow-[0_0_20px_rgba(59,130,246,0.8)]"
                >
                  View Details
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMute();
                  }}
                  className="px-4 py-2 rounded-full border-2 border-white text-white font-semibold bg-transparent hover:bg-white hover:text-black transition-all duration-300"
                >
                  {isMuted ? '🔇' : '🔊'}
                </button>
              </div>

            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Trending Section */}
        {trending.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold mb-6">{t.trending}</h2>
            <Carousel items={trending.slice(0, 10)} type="mixed">
              {trending.slice(0, 10).map((item) => (
                <div key={`trending-${item.id}`} className="px-2">
                  {item.media_type === 'movie' ? (
                    <MovieCard movie={item} onPlayTrailer={handlePlayTrailer} />
                  ) : (
                    <SeriesCard series={item} onPlayTrailer={handlePlayTrailer} />
                  )}
                </div>
              ))}
            </Carousel>
          </section>
        )}

        {/* Now Playing Movies */}
        {nowPlaying.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold mb-6">{t.nowPlaying}</h2>
            <Carousel items={nowPlaying} type="movie">
              {nowPlaying.map((movie) => (
                <div key={`nowplaying-${movie.id}`} className="px-2">
                  <MovieCard movie={movie} onPlayTrailer={handlePlayTrailer} />
                </div>
              ))}
            </Carousel>
          </section>
        )}

        {/* Movies Section dengan Filter */}
        {movies.length > 0 && (
          <section className="mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
              <h2 className="text-3xl font-bold mb-4 lg:mb-0">{t.popularMovies}</h2>
              <FilterSection
                sortOptions={sortOptions}
                genres={movieGenres}
                currentSort={moviesFilter.sortBy}
                currentGenre={moviesFilter.genre}
                onSortChange={(sortBy) => onMoviesFilterChange({ ...moviesFilter, sortBy, page: 1 })}
                onGenreChange={(genre) => onMoviesFilterChange({ ...moviesFilter, genre, page: 1 })}
                type="movie"
              />
            </div>
            <Carousel items={movies} type="movie">
              {movies.map((movie) => (
                <div key={`movie-${movie.id}`} className="px-2">
                  <MovieCard movie={movie} onPlayTrailer={handlePlayTrailer} />
                </div>
              ))}
            </Carousel>
            {/* Pagination untuk Movies */}
            {moviesPagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={moviesPagination.currentPage}
                  totalPages={moviesPagination.totalPages}
                  onPageChange={handleMoviesPageChange}
                />
              </div>
            )}
          </section>
        )}

        {/* TV Series Section dengan Filter */}
        {tvSeries.length > 0 && (
          <section className="mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
              <h2 className="text-3xl font-bold mb-4 lg:mb-0">{t.tvSeries}</h2>
              <FilterSection
                sortOptions={sortOptions}
                genres={tvGenres}
                currentSort={tvFilter.sortBy}
                currentGenre={tvFilter.genre}
                onSortChange={(sortBy) => onTVFilterChange({ ...tvFilter, sortBy, page: 1 })}
                onGenreChange={(genre) => onTVFilterChange({ ...tvFilter, genre, page: 1 })}
                type="tv"
              />
            </div>
            <Carousel items={tvSeries} type="series">
              {tvSeries.map((series) => (
                <div key={`series-${series.id}`} className="px-2">
                  <SeriesCard series={series} onPlayTrailer={handlePlayTrailer} />
                </div>
              ))}
            </Carousel>
            {/* Pagination untuk TV Series */}
            {tvPagination.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={tvPagination.currentPage}
                  totalPages={tvPagination.totalPages}
                  onPageChange={handleTVPageChange}
                />
              </div>
            )}
          </section>
        )}

        {/* Video Modal */}
        <VideoModal
          video={selectedVideo}
          isOpen={showVideoModal}
          onClose={() => setShowVideoModal(false)}
        />
      </div>
    </div>
  );
};

export default HomeView;