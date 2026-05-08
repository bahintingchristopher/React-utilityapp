import { useState } from "react";

export default function TenantHistory() {
  const [history] = useState([]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Tenant History</div>
          <div className="page-subtitle">
            View billing and payment history
          </div>
        </div>
      </div>

      <div className="card">
        {history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No history available.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Bill</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {/* future data */}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}