import React, { useState } from "react";

function id() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function CustomerForm({ onAdd, products = [], onAddProduct, onUpdateProductPrice, onDeleteProduct }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState(0); // used for adding product
  const [addingProduct, setAddingProduct] = useState(false);

  function submit(e) {
    e.preventDefault();
    // determine selected product names and total price
    const selected = selectedProductIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    if (!name || selected.length === 0) return alert("Please enter name and select at least one product");
    const total = selected.reduce((s, p) => s + Number(p.price || 0), 0);
    const item = {
      id: id(),
      name,
      mobile,
      email,
      products: selected.map((p) => p.name),
      price: Number(total),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    onAdd(item);
    setName("");
    setMobile("");
    setEmail("");
    setSelectedProductIds([]);
    setPrice(0);
    setProductName("");
  }

  function handleAddProduct(e) {
    e.preventDefault();
    if (!productName || !price) return alert("Enter product name and price");
    if (onAddProduct) {
      const p = onAddProduct({ name: productName, price });
      setSelectedProductIds((s) => [p.id, ...s]);
    }
    setAddingProduct(false);
    setProductName("");
    setPrice(0);
  }

  function toggleProductSelection(id) {
    setSelectedProductIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [id, ...s]));
  }

  function handlePriceChange(id, v) {
    if (id && onUpdateProductPrice) {
      onUpdateProductPrice(id, v);
    }
  }

  const selectedTotal = selectedProductIds.reduce((s, id) => {
    const p = products.find((x) => x.id === id);
    return s + (p ? Number(p.price || 0) : 0);
  }, 0);

  return (
    <form className="customer-form" onSubmit={submit}>
      <h2>Add Customer</h2>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Mobile<input value={mobile} onChange={(e) => setMobile(e.target.value)} /></label>
      <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>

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
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="number"
                  value={p.price}
                  onChange={(e) => handlePriceChange(p.id, Number(e.target.value))}
                  style={{ width: 100, padding: 6 }}
                />
                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    if (!onDeleteProduct) return alert("Remove not available");
                    const ok = window.confirm("Remove this product?");
                    if (!ok) return;
                    onDeleteProduct(p.id);
                    setSelectedProductIds((s) => s.filter((x) => x !== p.id));
                  }}
                >
                  Remove
                </button>
              </div>
            </label>
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={() => setAddingProduct((s) => !s)}>
              {addingProduct ? "Cancel" : "Add Product"}
            </button>
          </div>
        </div>
      </label>

      {addingProduct && (
        <div className="add-product">
          <label>
            Product Name
            <input value={productName} onChange={(e) => setProductName(e.target.value)} />
          </label>
          <label>
            Price
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleAddProduct}>Save Product</button>
          </div>
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <strong>Selected Total: ${selectedTotal}</strong>
      </div>

      <div className="form-actions">
        <button type="submit">Add</button>
      </div>
    </form>
  );
}
