import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { FixedSizeList as List } from 'react-window';


function Items() {
  const { items, total, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [limit] = useState(4);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    // Intentional bug: setState called after component unmount if request is slow
    fetchItems({ page, limit, q }, controller.signal)
      .catch(error => {
        if (error.name === 'AbortError') return;
        console.error(error);
      })
      .finally(() => setLoading(false));

    // Clean‑up to avoid memory leak (candidate should implement)
    return () => {
      controller.abort(); //cancel request when unmounting
    };
  }, [fetchItems, page, limit, q]);

  const totalPages = Math.ceil(total / limit);


  return (
    <div className='items'>
      <input
        className='input'
        type="text"
        placeholder="Search..."
        value={q}
        onChange={e => {
          setPage(1); // reset page when search change
          setQ(e.target.value);
        }}
      />

      {loading && <p>Loading...</p>}

      {!loading && !items.length && <p>No results could be found. Please try again with a different query.</p>}

      {!loading && items.length > 0 && (
        <List
          className='list'
          height={228}
          width={500}
          itemCount={items.length}
          itemSize={40} 
        >
          {({ index, style }) => {
            const item = items[index];
            return (
              <div className='item' key={item.id}>
                <Link to={`/items/${item.id}`}>{item.name}</Link>
              </div>
            );
          }}
        </List>
      )}

      <div className='pagination'>
        <button className='list-button' onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1}>
          <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
        </button>

        <span> Page {page} of {totalPages} </span>

        <button className='list-button' onClick={() => setPage(p => Math.min(p + 1, totalPages))} disabled={page === totalPages}>
          <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
        </button>
      </div>
    </div>
  );
}

export default Items;