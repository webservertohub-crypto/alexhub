import React, { useState, useEffect } from "react";

export default function EditCustomer({ customer, products = [], onUpdate, onCancel }) {
  const [name, setName] = useState(customer.name || "");
  const [mobile, setMobile] = useState(customer.mobile || "");
  const [email, setEmail] = useState(customer.email || "");
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  useEffect(() => {
    // Map product names back to IDs for pre-selection
    const ids = customer.products
      ?.map((pName) => products.find((p) => p.name === pName)?.id)
      .filter(Boolean) || [];
    setSelectedProductIds(ids);
  }, [customer, products]);

  function submit(e) {
    e.preventDefault();
    const selected = selectedProductIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    if (!name || selected.length === 0) return alert("Please enter name and select at least one product");
    const total = selected.reduce((s, p) => s + Number(p.price || 0), 0);
    
    onUpdate(customer.id, {
      name,
      mobile,
      email,
      products: selected.map((p) => p.name),
      price: Number(total),
    });
  }

  function toggleProductSelection(id) {
    setSelectedProductIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [id, ...s]));
  }

  const selectedTotal = selectedProductIds.reduce((s, id) => {
    const p = products.find((x) => x.id === id);
    return s + (p ? Number(p.price || 0) : 0);
  }, 0);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <form onSubmit={submit}>
          <h2>Edit Customer</h2>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Mobile
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} />
          </label>
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label>
            Products (select multiple)
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
              {products.map((p) => (
                <label key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={selectedProductIds.includes(p.id)}
                    onChange={() => toggleProductSelection(p.id)}
                  />
                  <div style={{ flex: 1 }}>{p.name}</div>
                  <div style={{ width: 100 }}>${p.price}</div>
                </label>
              ))}
            </div>
          </label>

          <div style={{ marginTop: 12 }}>
            <strong>Total: ${selectedTotal}</strong>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button type="submit">Save</button>
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
