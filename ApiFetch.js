/*
 * Advanced service for HTTP requests with error handling, cache and timeout
 * 
 * @module APIRequestService
 * @version 1.1.0
 * @license MIT
 * 
 * @example
 * // Basic usage
 * APIRequestService.get('/api/data', 'data_cache_key')
 *   .then(response => console.log(response))
 *   .catch(error => console.error(error));
 */

const APIRequestService = {
    // Configurable constants
    DEFAULT_TIMEOUT: 10000, // 10 seconds
    DEFAULT_MAX_AGE_MINUTES: 60,
    BASE_API_URL: 'http://localhost:8080',

    /**
     * Executes a GET request with error handling and backup cache
     * 
     * @param {string} endpoint - API endpoint path (must start with '/')
     * @param {string} cacheKey - Unique key to store/retrieve cache
     * @param {number} [maxAgeMinutes=60] - Maximum validity time of cache in minutes
     * @param {number} [timeout=DEFAULT_TIMEOUT] - Maximum waiting time in ms
     * @returns {Promise<{success: boolean, data?: any, error?: string, status?: number, fromCache?: boolean}>}
     * @throws {Error} If parameters are invalid
     */
    get: async (endpoint, cacheKey, maxAgeMinutes = this.DEFAULT_MAX_AGE_MINUTES, timeout = this.DEFAULT_TIMEOUT) => {
        // Parameter validation (defensive style)
        if (typeof endpoint !== 'string' || !endpoint.startsWith('/')) {
            throw new Error('Endpoint must be a string starting with /');
        }
        if (typeof cacheKey !== 'string' || cacheKey.trim() === '') {
            throw new Error('CacheKey must be a non-empty string');
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(`${this.BASE_API_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                return {
                    success: false,
                    error: errorData?.message || `HTTP error! status: ${response.status}`,
                    status: response.status
                };
            }

            const data = await response.json();

            // Update cache (atomic operation)
            try {
                localStorage.setItem(cacheKey, JSON.stringify({
                    data,
                    timestamp: Date.now(),
                    etag: response.headers.get('ETag')
                }));
            } catch (e) {
                console.warn('⚠️ Could not save to cache:', e.message);
            }

            return {
                success: true,
                data,
                fromCache: false
            };

        } catch (error) {
            clearTimeout(timeoutId);

            // Plan B: Search in cache only for network/timeout errors
            if (error.name === 'AbortError' || error.message.includes('Failed to fetch')) {
                console.warn('⚠️ API failed, using cache:', error.message);

                try {
                    const cached = localStorage.getItem(cacheKey);
                    if (!cached) throw error;

                    const { data, timestamp } = JSON.parse(cached);
                    const isStale = (Date.now() - timestamp) > maxAgeMinutes * 60 * 1000;

                    return isStale ?
                        {
                            success: false,
                            error: 'Cache expired',
                            status: 410
                        } :
                        {
                            success: true,
                            data,
                            fromCache: true
                        };
                } catch (cacheError) {
                    console.error('Error processing cache:', cacheError);
                }
            }

            return {
                success: false,
                error: error.message,
                status: error.name === 'AbortError' ? 408 : 500
            };
        }
    }
};

export default APIRequestService;