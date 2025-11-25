# API Request Service

An advanced JavaScript service for making HTTP requests with built-in error handling, caching, and timeout capabilities.

## Features

- **HTTP Requests**: Simplified GET requests with proper error handling
- **Caching**: Automatic localStorage caching with configurable expiration
- **Timeouts**: Built-in request timeout management
- **Fallback**: Automatic fallback to cached data when API fails
- **Error Handling**: Comprehensive error handling with descriptive messages

## Installation

Simply include the `ApiFetch.js` file in your project:

```html
<script type="module" src="ApiFetch.js"></script>
```

Or import it in your JavaScript modules:

```javascript
import APIRequestService from './ApiFetch.js';
```

## Usage

### Basic GET Request

```javascript
APIRequestService.get('/api/data', 'data_cache_key')
  .then(response => {
    if (response.success) {
      console.log('Data:', response.data);
    } else {
      console.error('Error:', response.error);
    }
  })
  .catch(error => console.error('Unexpected error:', error));
```

### Advanced GET Request with Custom Parameters

```javascript
APIRequestService.get(
  '/api/data',           // endpoint
  'data_cache_key',      // cache key
  30,                    // max age in minutes (default: 60)
  5000                   // timeout in ms (default: 10000)
)
  .then(response => {
    if (response.success) {
      if (response.fromCache) {
        console.log('Loaded from cache:', response.data);
      } else {
        console.log('Loaded from API:', response.data);
      }
    } else {
      console.error('Request failed:', response.error);
    }
  });
```

## API Reference

### `get(endpoint, cacheKey, maxAgeMinutes, timeout)`

Performs an HTTP GET request with caching and error handling.

#### Parameters

- `endpoint` (string): API endpoint path (must start with '/')
- `cacheKey` (string): Unique key to store/retrieve cached data
- `maxAgeMinutes` (number, optional): Cache validity time in minutes (default: 60)
- `timeout` (number, optional): Request timeout in milliseconds (default: 10000)

#### Returns

A Promise that resolves to an object with the following properties:

- `success` (boolean): Indicates if the request was successful
- `data` (any): Response data (only present if success is true)
- `error` (string): Error message (only present if success is false)
- `status` (number): HTTP status code or custom error code
- `fromCache` (boolean): Indicates if data was loaded from cache

#### Error Codes

- `408`: Request timeout
- `500`: Network or other internal error
- `410`: Cached data expired

## Configuration

The service has several configurable constants:

- `DEFAULT_TIMEOUT`: Default request timeout (10000ms)
- `DEFAULT_MAX_AGE_MINUTES`: Default cache validity time (60 minutes)
- `BASE_API_URL`: Base API URL (http://localhost:8080)

To modify these values, you can update them directly in the ApiFetch.js file:

```javascript
APIRequestService.DEFAULT_TIMEOUT = 15000; // 15 seconds
APIRequestService.BASE_API_URL = 'https://api.example.com';
```

## Browser Support

This service uses modern JavaScript features including:

- Fetch API
- Promises
- Async/Await
- localStorage
- AbortController

Make sure to include appropriate polyfills if you need to support older browsers.

## License

MIT