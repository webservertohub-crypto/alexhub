import React from "react";

const STATUSES = ["pending", "rejected", "completed"];

function nextStatus(current) {
  const i = STATUSES.indexOf(current);
  return STATUSES[(i + 1) % STATUSES.length];
}

export default function CustomerList({ customers = [], onStatusChange, onDelete, onEdit }) {
  return (
    <div className="customer-list">
      <h2>Customers</h2>
      {customers.length === 0 && <div>No customers yet</div>}
      <ul>
        {customers.map((c) => (
          <li key={c.id} className={`item ${c.status}`}>
            <div className="row">
              <div className="info">
                <div className="name">{c.name}</div>
                <div className="meta">{c.mobile} • {c.email}</div>
                <div className="products">{c.products.join(", ")}</div>
              </div>
              <div className="right">
                <div className="price">${c.price}</div>
                <div className="status">{c.status}</div>
                <div className="actions">
                  <button onClick={() => onStatusChange(c.id, nextStatus(c.status))}>Status</button>
                  <button onClick={() => onEdit && onEdit(c)}>Edit</button>
                  <button className="danger" onClick={() => onDelete && onDelete(c.id)}>Delete</button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
