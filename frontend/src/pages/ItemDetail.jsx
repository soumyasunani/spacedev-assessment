import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/items/' + id)
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(setItem)
      .catch(() => navigate('/'));
  }, [id, navigate]);

  if (!item) {
    return (
      <main className="item-detail" aria-label="Item details" aria-busy="true">
        <div className="skeleton skeleton-detail-title" aria-hidden="true" />
        <div className="skeleton skeleton-detail-line" aria-hidden="true" />
        <div className="skeleton skeleton-detail-line" aria-hidden="true" />
      </main>
    );
  }

  return (
    <main className="item-detail" aria-label="Item details">
      <h1>{item.name}</h1>
      <p className="meta"><strong>Category:</strong> {item.category}</p>
      <p className="meta"><strong>Price:</strong> ${item.price}</p>
    </main>
  );
}

export default ItemDetail;