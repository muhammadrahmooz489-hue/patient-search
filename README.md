# Patient search

A user search that waits, remembers and shows a little at a time.

**Topic:** API optimization

User search with debouncing, caching and pagination (5 users at a time).

```
npm install
npm start
```

## Answers
**1. What problem does debouncing solve?** Without it, every key press sends an API request. Typing "leanne" would send 6 requests, slow the app and load the server. Debouncing waits until typing stops (500 ms here) and then searches once.

**2. Why is caching important?** The same data does not need to be downloaded again. The app answers faster, the server gets less load, and mobile data is saved. The risk is old data, so real apps also set an expiry time.

**3. Pagination:** `slice((page - 1) * 5, page * 5)` picks the 5 users for the current page. The API returns only 10 users, so they are downloaded once and paged in the browser. A big API should send one page at a time.

The handout puts `cache` in the `useCallback` dependency list, which creates a new debounce timer after every search. Here `useRef` holds the cache, so the timer stays the same.

## In simple words
Debounce = wait, then ask once. Cache = remember the answer. Pagination = show a little at a time.
