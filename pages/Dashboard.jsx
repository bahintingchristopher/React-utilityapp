import { useState, useEffect } from 'react';
import { getBillSummary, getBillMonths } from '../src/services/api';

function fmt(n) {
  return Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function formatMonth(str) {
  if (!str) return '';
  const [y, m] = str.split('-');
  const names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${names[parseInt(m, 10) - 1]} ${y}`;
}

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [months, setMonths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBillMonths().then((m) => {
      setMonths(m);
      if (m.length && !m.includes(currentMonth())) setMonth(m[0]);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    getBillSummary(month)
      .then(setSummary)
      .finally(() => setLoading(false));
  }, [month]);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Monthly electricity billing overview</div>
        </div>
        <select
          className="month-select"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          {months.length === 0 && <option value={currentMonth()}>{currentMonth()}</option>}
          {months.map((m) => (
            <option key={m} value={m}>{formatMonth(m)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">⏳ Loading summary…</div>
      ) : (
        <>
          <div className="summary-grid">
            <div className="summary-card">
              <div className="label">Total Collected</div>
              <div className="value green">₱{fmt(summary?.total_collected)}</div>
              <div className="sub">{summary?.paid_count || 0} tenants paid</div>
            </div>
            <div className="summary-card">
              <div className="label">Total Unpaid</div>
              <div className="value red">₱{fmt(summary?.total_unpaid)}</div>
              <div className="sub">{summary?.unpaid_count || 0} tenants pending</div>
            </div>
            <div className="summary-card">
              <div className="label">Total Usage</div>
              <div className="value blue">
                {Number(summary?.total_consumption || 0).toLocaleString('en-PH', { maximumFractionDigits: 1 })}
              </div>
              <div className="sub">kWh consumed</div>
            </div>
            <div className="summary-card">
              <div className="label">Revenue</div>
              <div className="value">
                ₱{fmt((summary?.total_collected || 0) + (summary?.total_unpaid || 0))}
              </div>
              <div className="sub">Total billed this month</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">⚠️ Unpaid Tenants</div>
            {summary?.unpaid_bills?.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🎉</div>
                <p>All tenants have paid for {formatMonth(month)}!</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Tenant</th>
                      <th>Meter #</th>
                      <th>Consumed</th>
                      <th>Bill Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary?.unpaid_bills?.map((b) => (
                      <tr key={b.id}>
                        <td>{b.tenant_name}</td>
                        <td className="td-muted">{b.meter_number}</td>
                        <td className="td-mono">{b.consumption?.toFixed(1)} kWh</td>
                        <td className="td-amount">₱{fmt(b.amount)}</td>
                        <td><span className="badge badge-unpaid">● Unpaid</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}