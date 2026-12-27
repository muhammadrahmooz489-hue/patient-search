import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import debounce from 'lodash/debounce';

const API_URL = 'https://jsonplaceholder.typicode.com/users';
const PAGE_SIZE = 5;

const SearchUser = () => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ typed: 0, api: 0, cached: 0 });

  // Refs keep their value between renders without causing a re-render
  const allUsers = useRef(null); // the API answer, kept after the first call
  const cache = useRef({}); // search text -> result
  const latest = useRef('');

  // Waits until typing stops for 500 ms, then searches once
  const search = useMemo(
    () =>
      debounce(async (text) => {
        const key = text.trim().toLowerCase();
        latest.current = key;

        if (cache.current[key]) {
          setStats((s) => ({ ...s, cached: s.cached + 1 }));
          setUsers(cache.current[key]);
          setPage(1);
          return;
        }
        try {
          if (!allUsers.current) {
            setLoading(true);
            setStats((s) => ({ ...s, api: s.api + 1 }));
            const res = await axios.get(API_URL);
            allUsers.current = res.data;
          }
          const result = allUsers.current.filter((u) => u.name.toLowerCase().includes(key));
          cache.current[key] = result;
          if (latest.current !== key) return; // a newer search has started
          setUsers(result);
          setPage(1);
          setError('');
        } catch (err) {
          setError('Could not load users');
        } finally {
          setLoading(false);
        }
      }, 500),
    []
  );

  useEffect(() => {
    search(query);
  }, [query, search]);

  useEffect(() => () => search.cancel(), [search]); // stop the timer when the component closes

  const handleChange = (e) => {
    setQuery(e.target.value);
    setStats((s) => ({ ...s, typed: s.typed + 1 }));
  };

  // Pagination: show only 5 users at a time
  const pages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
  const visible = users.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <h2>User Search (Optimized)</h2>
      <input placeholder="Type a name..." value={query} onChange={handleChange} />
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      <ul>
        {visible.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      Page {page} of {pages}
      <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      <p className="stats">
        Keys typed: {stats.typed} | API calls: {stats.api} | Loaded from cache: {stats.cached}
      </p>
    </div>
  );
};

export default SearchUser;
