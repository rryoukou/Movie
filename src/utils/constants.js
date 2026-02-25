// Gunakan environment variables, fallback ke nilai hardcoded untuk development
export const API_KEY = import.meta.env.VITE_TMDB_API_KEY || '29cac09e02ec6fff7aae5744562a4b05';
export const API_TOKEN = import.meta.env.VITE_TMDB_API_TOKEN || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyOWNhYzA5ZTAyZWM2ZmZmN2FhZTU3NDQ1NjJhNGIwNSIsIm5iZiI6MTc1OTM5MzA3Ny43NDU5OTk4LCJzdWIiOiI2OGRlMzUzNWRmMDdjYWExMDM2ZDUwM2EiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.a-EJR5udXV4v0Y0NafaCryGZOKLjDEChy539-hk1iVI';
export const BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p';

// App config dari environment
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'MovieRating';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

// Feature flags
export const ENABLE_VIDEO_TRAILERS = import.meta.env.VITE_ENABLE_VIDEO_TRAILERS === 'true';
export const ENABLE_FAVORITES = import.meta.env.VITE_ENABLE_FAVORITES === 'true';
export const ENABLE_SEARCH = import.meta.env.VITE_ENABLE_SEARCH === 'true';

export const imageSizes = {
  poster: {
    small: 'w154',
    medium: 'w342',
    large: 'w500',
    original: 'original'
  },
  backdrop: {
    small: 'w300',
    medium: 'w780',
    large: 'w1280',
    original: 'original'
  }
};