import { useState, useEffect } from "react";
import { getTenants, getLatestRate, createReading, getTenantLatestReading  } from "../services/api";

export default function MeterReading() {
  const [rate, setRate] = useState(0);
  const [tenants, setTenants] = useState([]);

 const [form, setForm] = useState({
  tenant: "",
  previous: "",
  current: ""
});

  useEffect(() => {
    getLatestRate()
      .then((res) => {
        setRate(parseFloat(res.rate_per_kwh || 0));
      })
      .catch(() => setRate(0));
  }, []);

  useEffect(() => {
  getTenants()
    .then((res) => setTenants(res.results || res))
    .catch((err) => console.error(err));
}, []);

  const usage =
    form.current && form.previous
      ? Number(form.current) - Number(form.previous)
      : 0;

  const estimatedBill = usage * rate;

  const handleSave = async () => {
  if (!form.tenant) {
    alert("Please select a tenant");
    return;
  }

  try {
    await createReading({
      tenant: Number(form.tenant),
      previous_reading: Number(form.previous),
      current_reading: Number(form.current),
      month: "2026-04"
    });

   

    alert("Saved successfully!");

    setForm({
      tenant: "",
      previous: "",
      current: ""
    });
  } catch (error) {
      console.log("FULL ERROR RESPONSE:", error);
      alert(error.message);
    }
};

const handleTenantChange = async (tenantId) => {
  setForm((prev) => ({ ...prev, tenant: tenantId }));

  if (!tenantId) return;

  try {
    const res = await getTenantLatestReading(tenantId);

    const latest = res.results ? res.results[0] : res;

    setForm((prev) => ({
      ...prev,
      previous: latest?.current_reading || 0
    }));
  } catch (err) {
    console.error("No previous reading found", err);
    setForm((prev) => ({
      ...prev,
      previous: 0
    }));
  }
};

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Meter Reading</div>
          <div className="page-subtitle">
            Record electricity usage
          </div>
        </div>
      </div>

      <div className="card">
        {/* RATE */}
        <p style={{ marginBottom: 10 }}>
          Current Rate: <b>₱{rate} / kWh</b>
        </p>

        {/* INPUTS */}
     <div className="form-group">
  <label>Tenant</label>

 <select
  value={form.tenant}
  onChange={(e) => handleTenantChange(e.target.value)}
>
  <option value="">Select Tenant</option>
  {tenants.map((t) => (
    <option key={t.id} value={t.id}>
      {t.name}
    </option>
  ))}
</select>
</div>

        <div className="form-group">
          <label>Previous Reading</label>
          <input
            type="number"
            value={form.previous}
            onChange={(e) =>
              setForm({ ...form, previous: e.target.value })
            }
          />
        </div>

        <div className="form-group">
          <label>Current Reading</label>
          <input
            type="number"
            value={form.current}
            onChange={(e) =>
              setForm({ ...form, current: e.target.value })
            }
          />
        </div>

        {/* OUTPUT */}
        <p>
          Usage: <b>{usage} kWh</b>
        </p>

        <p>
          Estimated Bill: <b>₱{estimatedBill}</b>
        </p>

        {/* BUTTON */}
        <button className="btn btn-primary" onClick={handleSave}>
          Save Reading
        </button>
      </div>
    </div>
  );
}