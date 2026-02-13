import React, { useEffect, useState } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

function Items() {
  const { items, total, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const limit = 5;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);

    fetchItems({ page, limit, q, signal: controller.signal })
      .catch(error => {
        if (error?.name !== 'AbortError') {
          console.error(error);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [fetchItems, page, limit, q]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const buildPageList = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [];
    const add = p => {
      if (!pages.includes(p)) pages.push(p);
    };

    add(1);
    if (page > 3) add('start-ellipsis');

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let p = start; p <= end; p += 1) add(p);

    if (page < totalPages - 2) add('end-ellipsis');
    add(totalPages);

    return pages;
  };

  const pageList = buildPageList();

  return (
    <main className="items-page" aria-label="Items list">
      <section className="items-search-wrap" aria-label="Search">
        <label htmlFor="items-search">Search items</label>
        <input
          id="items-search"
          className="items-search"
          type="search"
          placeholder="Search by name..."
          value={q}
          onChange={e => {
            setPage(1);
            setQ(e.target.value);
          }}
          aria-label="Search items by name"
          autoComplete="off"
        />
      </section>

      {loading ? (
        <div className="items-list-wrap skeleton-list" role="status" aria-live="polite" aria-label="Loading">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton skeleton-row" />
          ))}
        </div>
      ) : !items.length ? (
        <p className="empty-state">No items found.</p>
      ) : (
        <>
          <div className="items-list-wrap">
            <List
              height={300}
              itemCount={items.length}
              itemSize={40}
              width="100%"
              role="list"
              aria-label="Items"
            >
              {({ index, style }) => {
                const item = items[index];
                return (
                  <div style={style} role="listitem">
                    <Link to={'/items/' + item.id}>{item.name}</Link>
                  </div>
                );
              }}
            </List>
          </div>

          <nav className="pagination" aria-label="Pagination">
            <button
              type="button"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
            >
              Previous
            </button>
            {pageList.map((entry, i) =>
              typeof entry === 'string' ? (
                <span key={`ellipsis-${i}`} className="pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setPage(entry)}
                  disabled={entry === page}
                  aria-current={entry === page ? 'true' : undefined}
                  aria-label={entry === page ? `Page ${entry}, current` : `Page ${entry}`}
                >
                  {entry}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              aria-label="Next page"
            >
              Next
            </button>
          </nav>
        </>
      )}
    </main>
  );
}

export default Items;