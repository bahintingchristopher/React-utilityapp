import { useEffect, useState } from "react";
// import { getBills, updateBillStatus } from "../services/api";
import { getBills, markBillPaid } from "../services/api";




export default function Billing() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBills = async () => {
    setLoading(true);
    try {
      const res = await getBills();
      setBills(res.results || res);
    } catch (err) {
      console.error("Error loading bills:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const markAsPaid = async (id) => {
    // await updateBillStatus(id, { status: "PAID" });
    await markBillPaid(id);
    loadBills();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Billing & Payments</div>
          <div className="page-subtitle">
            Electricity Submeter Billing System
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p>Loading bills...</p>
        ) : bills.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💰</div>
            <p>No billing records found.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Month</th>
                  <th>Consumption</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td>{b.tenant_name}</td>
                    <td>{b.month}</td>
                    <td>{b.consumption} kWh</td>
                    <td>₱{b.amount}</td>
                    <td>
                      <span
                        style={{
                          color:
                            b.status === "PAID" ? "green" : "red",
                          fontWeight: "bold",
                        }}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td>
                      {b.status === "UNPAID" && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => markAsPaid(b.id)}
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}