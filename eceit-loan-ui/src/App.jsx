// App.jsx
import { useEffect, useMemo, useState } from "react";
import { api, isoLocalNowPlusDays } from "./api";

function Pill({ children }) {
  return (
    <span
      style={{
        padding: "2px 8px",
        border: "1px solid #ddd",
        borderRadius: 999,
        fontSize: 12,
      }}
    >
      {children}
    </span>
  );
}

function Card({ title, children, right }) {
  return (
    <div
      style={{
        border: "1px solid #e5e5e5",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          alignItems: "baseline",
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
        {right}
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
}

function ErrorBanner({ err, onClear }) {
  if (!err) return null;
  return (
    <div
      style={{
        background: "#fff2f2",
        border: "1px solid #ffd1d1",
        padding: 12,
        borderRadius: 10,
        marginBottom: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <strong>Error:</strong> {String(err.message || err)}
        </div>
        <button onClick={onClear}>Dismiss</button>
      </div>
    </div>
  );
}

function ItemsView() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState(null);

    const [newItem, setNewItem] = useState({
    asset_tag: "",
    name: "",
    category: "misc",
    description: "",
    is_consumable: false,
    quantity_total: 1,
    quantity_available: 1,
    condition: "good",
  });


  async function refresh() {
    try {
      setErr(null);
      setItems(await api.listItems());
    } catch (e) {
      setErr(e);
    }
  }
    async function createItem() {
    try {
      setErr(null);

      const payload = {
        ...newItem,
        asset_tag: newItem.asset_tag.trim(),
        name: newItem.name.trim(),
        category: (newItem.category || "misc").trim(),
        description: newItem.description || "",
        quantity_total: Number(newItem.quantity_total || 1),
        quantity_available: Number(newItem.quantity_available || 1),
      };

      if (!payload.name) {
          throw new Error("name is required.");
        }

      if (payload.quantity_available > payload.quantity_total) {
        throw new Error("quantity_available cannot be greater than quantity_total.");
      }

      await api.createItem(payload);

      // reset form
      setNewItem({
        asset_tag: "",
        name: "",
        category: "misc",
        description: "",
        is_consumable: false,
        quantity_total: 1,
        quantity_available: 1,
        condition: "good",
      });

      await refresh();
    } catch (e) {
      setErr(e);
    }
  }

  async function removeItem(assetTag) {
    try {
      setErr(null);
      await api.deleteItem(assetTag);
      await refresh();
    } catch (e) {
      setErr(e);
    }
  }


  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((it) =>
      [it.asset_tag, it.name, it.category].some((v) =>
        String(v).toLowerCase().includes(s)
      )
    );
  }, [items, q]);

  return (
    <div>
      <ErrorBanner err={err} onClear={() => setErr(null)} />
      <div style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "center" }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by tag/name/category..."
          style={{ flex: 1, padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <button onClick={refresh}>Refresh</button>
      </div>
            <Card
        title="Add new item"
        right={<button onClick={createItem}>Add Item</button>}
      >
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              value={newItem.asset_tag}
              onChange={(e) => setNewItem((x) => ({ ...x, asset_tag: e.target.value }))}
              placeholder="Asset tag (unique) e.g., WIRE-USB-C-001"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
            <input
              value={newItem.name}
              onChange={(e) => setNewItem((x) => ({ ...x, name: e.target.value }))}
              placeholder="Name e.g., USB-C Cable"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              value={newItem.category}
              onChange={(e) => setNewItem((x) => ({ ...x, category: e.target.value }))}
              placeholder="Category e.g., cables"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
            <select
              value={newItem.condition}
              onChange={(e) => setNewItem((x) => ({ ...x, condition: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            >
              <option value="new">new</option>
              <option value="good">good</option>
              <option value="worn">worn</option>
              <option value="bad">bad</option>
            </select>
          </div>

          <textarea
            value={newItem.description}
            onChange={(e) => setNewItem((x) => ({ ...x, description: e.target.value }))}
            placeholder="Description (optional)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", minHeight: 60 }}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, alignItems: "center" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="checkbox"
                checked={newItem.is_consumable}
                onChange={(e) => setNewItem((x) => ({ ...x, is_consumable: e.target.checked }))}
              />
              Consumable
            </label>

            <input
              type="number"
              min="1"
              value={newItem.quantity_total}
              onChange={(e) => setNewItem((x) => ({ ...x, quantity_total: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              placeholder="Total qty"
            />

            <input
              type="number"
              min="0"
              value={newItem.quantity_available}
              onChange={(e) => setNewItem((x) => ({ ...x, quantity_available: e.target.value }))}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              placeholder="Available qty"
            />
          </div>
        </div>
      </Card>


      {filtered.map((it) => (
        <Card
          key={it.asset_tag}
          title={`${it.name}`}
          right={
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Pill>{it.category}</Pill>
              <Pill>{it.asset_tag}</Pill>
              <button onClick={() => removeItem(it.asset_tag)}>Delete</button>
            </div>
          }
        >
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 12, color: "#666" }}>Available</div>
              <div style={{ fontSize: 18 }}>{it.available}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#666" }}>Total</div>
              <div style={{ fontSize: 18 }}>{it.total}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#666" }}>Condition</div>
              <div style={{ fontSize: 18 }}>{it.condition}</div>
            </div>
          </div>
        </Card>
      ))}

      {!filtered.length && <div style={{ color: "#666" }}>No items found.</div>}
    </div>
  );
}


function ActiveLoansView() {
  const [sortBy, setSortBy] = useState("overdue_then_due"); 
  const [loans, setLoans] = useState([]);
  const [err, setErr] = useState(null);

  async function refresh() {
    try {
      setErr(null);
      setLoans(await api.activeLoans());
    } catch (e) {
      setErr(e);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const sortedLoans = useMemo(() => {
  const arr = [...loans];

  const toMs = (iso) => new Date(iso).getTime();

  if (sortBy === "due_asc") {
    arr.sort((a, b) => toMs(a.due_time) - toMs(b.due_time));
  } else if (sortBy === "due_desc") {
    arr.sort((a, b) => toMs(b.due_time) - toMs(a.due_time));
  } else if (sortBy === "checkout_desc") {
    arr.sort((a, b) => toMs(b.checkout_time) - toMs(a.checkout_time));
  } else {
    // default: overdue first, then due soonest
    arr.sort((a, b) => {
      const aDue = toMs(a.due_time);
      const bDue = toMs(b.due_time);
      const aOver = Date.now() > aDue ? 1 : 0;
      const bOver = Date.now() > bDue ? 1 : 0;
      if (aOver !== bOver) return bOver - aOver;
      return aDue - bDue;
    });
  }

  return arr;
}, [loans, sortBy]);


  return (
    <div>
      <ErrorBanner err={err} onClear={() => setErr(null)} />
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, gap: 12 }}>
  <div style={{ color: "#666" }}>{loans.length} active loan(s)</div>

  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value)}
      style={{ padding: 8, borderRadius: 10, border: "1px solid #ddd" }}
    >
      <option value="overdue_then_due">Overdue first → Due soon</option>
      <option value="due_asc">Due soon → Due later</option>
      <option value="due_desc">Due later → Due soon</option>
      <option value="checkout_desc">Newest checkout first</option>
    </select>

    <button onClick={refresh}>Refresh</button>
  </div>
</div>


      {sortedLoans.map((L) => {
        const due = new Date(L.due_time);
        const overdue = Date.now() > due.getTime();
        return (
          <Card
            key={L.loan_id}
            title={`Loan #${L.loan_id}`}
            right={<Pill>{overdue ? "OVERDUE" : "Active"}</Pill>}
          >
            <div style={{ display: "grid", gap: 6 }}>
              <div>
                <strong>Borrower:</strong> {L.borrower}
              </div>
              <div>
                <strong>Issued by:</strong> {L.issued_by_name ? `${L.issued_by_name} (${L.issued_by})` : L.issued_by}

              </div>
              <div>
                <strong>Checkout:</strong> {new Date(L.checkout_time).toLocaleString()}
              </div>
              <div>
                <strong>Due:</strong> {new Date(L.due_time).toLocaleString()}
              </div>
              <div>
                <strong>Items:</strong>{" "}
                {L.items.map((x) => `${x.asset_tag} (x${x.qty})`).join(", ")}
              </div>
              {L.notes ? (
                <div style={{ color: "#666" }}>
                  <strong>Notes:</strong> {L.notes}
                </div>
              ) : null}
            </div>
          </Card>
        );
      })}

      {!loans.length && <div style={{ color: "#666" }}>No active loans.</div>}
    </div>
  );
}

function CheckoutView() {
  const [borrowerEmail, setBorrowerEmail] = useState("");

  // CHANGED: now we collect issuer NAME, not issuer email
  const [issuedByName, setIssuedByName] = useState("");

  const [dueLocal, setDueLocal] = useState(isoLocalNowPlusDays(3));
  const [notes, setNotes] = useState("");

  const [rows, setRows] = useState([{ asset_tag: "", qty: 1, checkout_condition: "good" }]);

  const [result, setResult] = useState(null);
  const [err, setErr] = useState(null);

  function setRow(i, patch) {
    setRows((r) => r.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  }

  function addRow() {
    setRows((r) => [...r, { asset_tag: "", qty: 1, checkout_condition: "good" }]);
  }

  function removeRow(i) {
    setRows((r) => r.filter((_, idx) => idx !== i));
  }

  async function submit() {
    try {
      setErr(null);
      setResult(null);

      const payload = {
        borrower_email: borrowerEmail.trim(),
        issued_by_name: issuedByName.trim() || "ECE IT Help Desk",
        due_time: new Date(dueLocal).toISOString(),
        items: rows
          .map((x) => ({
            asset_tag: x.asset_tag.trim(),
            qty: Number(x.qty || 1),
            checkout_condition: x.checkout_condition || "good",
          }))
          .filter((x) => x.asset_tag),
        notes,
      };

      if (!payload.borrower_email || !payload.issued_by_name) {
        throw new Error("Missing borrower email or issuer name.");
      }
      if (!payload.items.length) throw new Error("Add at least one item with an asset_tag.");

      const res = await api.checkout(payload);
      setResult(res);
    } catch (e) {
      setErr(e);
    }
  }

  return (
    <div>
      <ErrorBanner err={err} onClear={() => setErr(null)} />
      {result ? (
       <div
          style={{
          background: "#0f3d1e",   // dark green
          border: "1px solid #4ade80",
          color: "#dcfce7",
          padding: 12,
          borderRadius: 10,
          marginBottom: 12,
        }}

        >

          Created loan: <strong>#{result.loan_id}</strong> ({result.status})
        </div>
      ) : null}

      <Card title="Checkout details">
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              value={borrowerEmail}
              onChange={(e) => setBorrowerEmail(e.target.value)}
              placeholder="Borrower email (e.g., student@vt.edu)"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
            <input
              value={issuedByName}
              onChange={(e) => setIssuedByName(e.target.value)}
              placeholder="Issued-by name (e.g., ECE IT)"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 10, alignItems: "center" }}>
            <label style={{ color: "#666" }}>Due time</label>
            <input
              type="datetime-local"
              value={dueLocal}
              onChange={(e) => setDueLocal(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", minHeight: 80 }}
          />
        </div>
      </Card>

      <Card
        title="Items"
        right={
          <button onClick={addRow} title="Add item">
            + Add
          </button>
        }
      >
        <div style={{ display: "grid", gap: 10 }}>
          {rows.map((r, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 0.4fr 0.6fr 90px",
                gap: 10,
                alignItems: "center",
              }}
            >
              <input
                value={r.asset_tag}
                onChange={(e) => setRow(i, { asset_tag: e.target.value })}
                placeholder="Asset tag (e.g., WIRE-USB-C-001)"
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              />
              <input
                type="number"
                min="1"
                value={r.qty}
                onChange={(e) => setRow(i, { qty: e.target.value })}
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              />
              <select
                value={r.checkout_condition}
                onChange={(e) => setRow(i, { checkout_condition: e.target.value })}
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              >
                <option value="new">new</option>
                <option value="good">good</option>
                <option value="worn">worn</option>
                <option value="bad">bad</option>
              </select>
              <button onClick={() => removeRow(i)} disabled={rows.length === 1}>
                Remove
              </button>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 12 }}>
          <button onClick={submit} style={{ padding: "10px 14px" }}>
            Create Loan
          </button>
        </div>
      </Card>
    </div>
  );
}

function ReturnView() {
  const [loanId, setLoanId] = useState("");
  const [receivedByEmail, setReceivedByEmail] = useState("");
  const [status, setStatus] = useState("returned");
  const [notes, setNotes] = useState("");

  const [rows, setRows] = useState([{ asset_tag: "", return_condition: "good", damage_notes: "" }]);

  const [result, setResult] = useState(null);
  const [err, setErr] = useState(null);

  function setRow(i, patch) {
    setRows((r) => r.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  }
  function addRow() {
    setRows((r) => [...r, { asset_tag: "", return_condition: "good", damage_notes: "" }]);
  }
  function removeRow(i) {
    setRows((r) => r.filter((_, idx) => idx !== i));
  }

  async function submit() {
    try {
      setErr(null);
      setResult(null);
      const id = Number(loanId);
      if (!id) throw new Error("Enter a valid loan id.");
      const payload = {
        received_by_email: receivedByEmail.trim(),
        status,
        notes,
        items: rows
          .map((x) => ({
            asset_tag: x.asset_tag.trim(),
            return_condition: x.return_condition || "good",
            damage_notes: x.damage_notes || "",
          }))
          .filter((x) => x.asset_tag),
      };
      if (!payload.received_by_email) throw new Error("Missing receiver email.");
      if (!payload.items.length) throw new Error("Add at least one returned item.");

      const res = await api.returnLoan(id, payload);
      setResult(res);
    } catch (e) {
      setErr(e);
    }
  }

  return (
    <div>
      <ErrorBanner err={err} onClear={() => setErr(null)} />
      {result ? (
        <div
          style={{
            background: "#0f3d1e",
            border: "1px solid #4ade80",
            color: "#dcfce7",
            padding: 12,
            borderRadius: 10,
            marginBottom: 12,
          }}
        >
          Returned loan: <strong>#{result.loan_id}</strong> ({result.status}) at{" "}
          {new Date(result.returned_at).toLocaleString()}
        </div>
      ) : null}

      <Card title="Return details">
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 10, alignItems: "center" }}>
            <label style={{ color: "#666" }}>Loan ID</label>
            <input
              value={loanId}
              onChange={(e) => setLoanId(e.target.value)}
              placeholder="e.g., 12"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            />
          </div>

          <input
            value={receivedByEmail}
            onChange={(e) => setReceivedByEmail(e.target.value)}
            placeholder="Received-by email (you)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
          />

          <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 10, alignItems: "center" }}>
            <label style={{ color: "#666" }}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            >
              <option value="returned">returned</option>
              <option value="damaged">damaged</option>
              <option value="lost">lost</option>
            </select>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", minHeight: 80 }}
          />
        </div>
      </Card>

      <Card
        title="Returned items"
        right={
          <button onClick={addRow} title="Add returned item">
            + Add
          </button>
        }
      >
        <div style={{ display: "grid", gap: 10 }}>
          {rows.map((r, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 0.6fr 1.2fr 90px",
                gap: 10,
                alignItems: "center",
              }}
            >
              <input
                value={r.asset_tag}
                onChange={(e) => setRow(i, { asset_tag: e.target.value })}
                placeholder="Asset tag"
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              />
              <select
                value={r.return_condition}
                onChange={(e) => setRow(i, { return_condition: e.target.value })}
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              >
                <option value="new">new</option>
                <option value="good">good</option>
                <option value="worn">worn</option>
                <option value="bad">bad</option>
              </select>
              <input
                value={r.damage_notes}
                onChange={(e) => setRow(i, { damage_notes: e.target.value })}
                placeholder="Damage notes (optional)"
                style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              />
              <button onClick={() => removeRow(i)} disabled={rows.length === 1}>
                Remove
              </button>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 12 }}>
          <button onClick={submit} style={{ padding: "10px 14px" }}>
            Return Loan
          </button>
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("items");

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 18, fontFamily: "system-ui, -apple-system" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>ECE-IT Loan Tracker</h1>
          <div style={{ color: "#666", fontSize: 13 }}>FastAPI backend + React UI</div>
        </div>

        <nav style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setTab("items")} disabled={tab === "items"}>
            Items
          </button>
          <button onClick={() => setTab("active")} disabled={tab === "active"}>
            Active Loans
          </button>
          <button onClick={() => setTab("checkout")} disabled={tab === "checkout"}>
            Checkout
          </button>
          <button onClick={() => setTab("return")} disabled={tab === "return"}>
            Return
          </button>
        </nav>
      </header>

      {tab === "items" && <ItemsView />}
      {tab === "active" && <ActiveLoansView />}
      {tab === "checkout" && <CheckoutView />}
      {tab === "return" && <ReturnView />}

      <footer style={{ marginTop: 18, color: "#888", fontSize: 12 }}>
        Tip: start by creating staff + borrower users in Swagger, then add items.
      </footer>
    </div>
  );
}
