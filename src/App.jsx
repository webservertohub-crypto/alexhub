import React, { useEffect, useState, useRef } from "react";
import CustomerForm from "./components/CustomerForm";
import CustomerList from "./components/CustomerList";
import Statement from "./components/Statement";
import EditCustomer from "./components/EditCustomer";

const STORAGE_KEY = "finance_customers_v1";

export default function App() {
  const [customers, setCustomers] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });
  const [notification, setNotification] = useState(null);
  const lastNotifiedRef = useRef(0);
  const [showForm, setShowForm] = useState(false);
  const [showStatement, setShowStatement] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const PRODUCTS_KEY = "finance_products_v1";
  const [products, setProducts] = useState(() => {
    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }, [products]);

  function addProduct({ name, price }) {
    const p = { id: Date.now().toString(36), name, price: Number(price) };
    setProducts((s) => [p, ...s]);
    return p;
  }

  function updateProductPrice(id, price) {
    setProducts((s) => s.map((p) => (p.id === id ? { ...p, price: Number(price) } : p)));
  }

  function deleteProduct(id) {
    const ok = window.confirm('Delete this product?');
    if (!ok) return;
    setProducts((s) => s.filter((p) => p.id !== id));
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  function addCustomer(customer) {
    setCustomers((s) => [customer, ...s]);
  }

  function deleteCustomer(id) {
    if (!confirm || typeof confirm !== 'function') {
      // fallback: simple filter
      setCustomers((s) => s.filter((c) => c.id !== id));
      return;
    }
    const ok = confirm('Delete this customer?');
    if (ok) setCustomers((s) => s.filter((c) => c.id !== id));
  }

  function updateCustomer(id, updated) {
    setCustomers((s) => s.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    setEditingCustomer(null);
  }

  function updateStatus(id, newStatus) {
    setCustomers((s) => s.map((c) => (c.id === id ? { ...c, status: newStatus } : c)));
  }

  const completedCount = customers.filter((c) => c.status === "completed").length;
  const rejectedCount = customers.filter((c) => c.status === "rejected").length;
  const pendingCount = customers.filter((c) => c.status === "pending").length;

  return (
    <div className="app">
      <header>
        <h1>Finance Management</h1>
        <div className="header-actions">
          <button onClick={() => setShowForm((v) => !v)}>{showForm ? "Hide Add" : "Add Customer"}</button>
          <button onClick={() => setShowStatement(v => !v)}>{showStatement ? "Hide Statement" : "Show Statement"}</button>
        </div>
      </header>
      <main>
        {notification && <div className="notification">{notification}</div>}
        <section className="left">
          {showForm && <CustomerForm onAdd={addCustomer} products={products} onAddProduct={addProduct} onUpdateProductPrice={updateProductPrice} onDeleteProduct={deleteProduct} />}
          <div className="stats">
            <button className="stat-btn completed">
              <div className="stat-count">{completedCount}</div>
              <div className="stat-label">Completed</div>
            </button>
            <button className="stat-btn rejected">
              <div className="stat-count">{rejectedCount}</div>
              <div className="stat-label">Rejected</div>
            </button>
            <button className="stat-btn pending">
              <div className="stat-count">{pendingCount}</div>
              <div className="stat-label">Pending</div>
            </button>
          </div>
        </section>
        <section className="center">
          <CustomerList customers={customers} onStatusChange={updateStatus} onDelete={deleteCustomer} onEdit={(c) => setEditingCustomer(c)} />
          {editingCustomer && <EditCustomer customer={editingCustomer} products={products} onUpdate={updateCustomer} onCancel={() => setEditingCustomer(null)} />}
        </section>
        {showStatement && (
          <section className="right">
            <Statement customers={customers} />
          </section>
        )}
      </main>
    </div>
  );
}
