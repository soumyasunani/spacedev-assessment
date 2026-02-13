import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const fetchItems = useCallback(async ({ page = 1, limit = 5, q = '', signal } = {}) => {
    const params = new URLSearchParams();
    if (limit) params.set('limit', limit);
    if (page) params.set('page', page);
    if (q) params.set('q', q);

    const res = await fetch(`http://localhost:4001/api/items?${params.toString()}`, { signal });
    const json = await res.json();
    if (Array.isArray(json)) {
      setItems(json);
      setTotal(json.length);
    } else {
      setItems(json.items || []);
      setTotal(json.total != null ? json.total : (json.items || []).length);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, total, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);