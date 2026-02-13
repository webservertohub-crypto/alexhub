import React, { useMemo, useState } from "react";
import { exportCSV } from "../utils/csv";


export default function Statement({ customers = [] }) {
  const [filterMode, setFilterMode] = useState("today"); // today, daterange, monthly
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [message, setMessage] = useState(null);

  const completed = useMemo(() => customers.filter((c) => c.status === "completed"), [customers]);

  const filtered = useMemo(() => {
    if (filterMode === "today") {
      const today = new Date();
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      return completed.filter((c) => {
        const d = new Date(c.createdAt);
        return d >= start && d < end;
      });
    }

    if (filterMode === "daterange") {
      if (!fromDate || !toDate) return [];
      const start = new Date(fromDate);
      const end = new Date(toDate);
      if (start > end) {
        setMessage({ type: "error", text: "From Date cannot be greater than To Date" });
        setTimeout(() => setMessage(null), 3000);
        return [];
      }
      end.setDate(end.getDate() + 1);
      return completed.filter((c) => {
        const d = new Date(c.createdAt);
        return d >= start && d < end;
      });
    }

    if (filterMode === "monthly") {
      if (!month) return [];
      const [year, monthNum] = month.split("-");
      const start = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
      const end = new Date(parseInt(year), parseInt(monthNum), 1);
      return completed.filter((c) => {
        const d = new Date(c.createdAt);
        return d >= start && d < end;
      });
    }

    return completed;
  }, [completed, filterMode, fromDate, toDate, month]);

  const totalValue = filtered.reduce((s, c) => s + Number(c.price || 0), 0);

  function getDateRangeLabel() {
    if (filterMode === "today") {
      return new Date().toLocaleDateString();
    }
    if (filterMode === "daterange") {
      return `${fromDate} to ${toDate}`;
    }
    if (filterMode === "monthly") {
      return new Date(month + "-01").toLocaleDateString("en-US", { year: "numeric", month: "long" });
    }
    return "";
  }

  function downloadCSV() {
    if (filtered.length === 0) {
      setMessage({ type: "error", text: "No data to download" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    const rows = filtered.map((c) => ({
      id: c.id,
      name: c.name,
      mobile: c.mobile,
      email: c.email,
      products: c.products.join("; "),
      price: c.price,
      status: c.status,
      createdAt: c.createdAt,
    }));
    exportCSV(rows, `statement-${filterMode}-${Date.now()}.csv`);
    setMessage({ type: "success", text: "CSV Downloaded successfully!" });
    setTimeout(() => setMessage(null), 3000);
  }

  function downloadPDF() {
    if (filtered.length === 0) {
      setMessage({ type: "error", text: "No data to download" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    generatePDF(filtered, `statement-${filterMode}-${Date.now()}.pdf`, getDateRangeLabel());
    setMessage({ type: "success", text: "PDF Downloaded successfully!" });
    setTimeout(() => setMessage(null), 3000);
  }

  return (
    <div className="statement">
      <h2>Download Statement</h2>

      {message && <div className={`statement-message ${message.type}`}>{message.text}</div>}

      {/* Filter Mode Selection */}
      <div className="filter-modes">
        <label className={`mode-option ${filterMode === "today" ? "active" : ""}`}>
          <input type="radio" name="filterMode" value="today" checked={filterMode === "today"} onChange={(e) => setFilterMode(e.target.value)} />
          Today
        </label>
        <label className={`mode-option ${filterMode === "daterange" ? "active" : ""}`}>
          <input type="radio" name="filterMode" value="daterange" checked={filterMode === "daterange"} onChange={(e) => setFilterMode(e.target.value)} />
          From Date – To Date
        </label>
        <label className={`mode-option ${filterMode === "monthly" ? "active" : ""}`}>
          <input type="radio" name="filterMode" value="monthly" checked={filterMode === "monthly"} onChange={(e) => setFilterMode(e.target.value)} />
          Monthly
        </label>
      </div>

      {/* Date Range Inputs */}
      {filterMode === "daterange" && (
        <div className="filter-inputs">
          <label>
            From Date
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </label>
          <label>
            To Date
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </label>
        </div>
      )}

      {/* Month/Year Selector */}
      {filterMode === "monthly" && (
        <div className="filter-inputs">
          <label>
            Month
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          </label>
        </div>
      )}

      {/* Summary */}
      <div className="summary">
        <div>Completed Count: <strong>{filtered.length}</strong></div>
        <div>Total Value: <strong>${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
      </div>

      {/* Download Buttons */}
      <div className="download-actions">
        <button onClick={downloadCSV} className="btn-csv">Download CSV</button>
        <button onClick={downloadPDF} className="btn-pdf">Download PDF</button>
      </div>

      {/* Statement List */}
      {filtered.length > 0 && (
        <ul className="statement-list">
          {filtered.map((c) => (
            <li key={c.id}>
              <div className="statement-item">
                <div>{c.name}</div>
                <div>{c.products.join(", ")} — ${c.price}</div>
                <div className="statement-date">{new Date(c.createdAt).toLocaleString()}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {filtered.length === 0 && (
        <div className="empty-statement">No completed orders for this period</div>
      )}
    </div>
  );
}

