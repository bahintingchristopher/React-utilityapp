// const BASE_URL = 'http://localhost:8000/api';
const BASE_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || error.detail || 'Request failed');
  }
  return res.json();
}

// Tenants
export const getTenants = (search = '') => {
  const url = search
    ? `/tenants/?search=${encodeURIComponent(search)}`
    : `/tenants/`;

  return request(url);
};

export const createTenant = (data) =>
  request('/tenants/', { method: 'POST', body: JSON.stringify(data) });
export const updateTenant = (id, data) =>
  request(`/tenants/${id}/`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTenant = (id) =>
  request(`/tenants/${id}/`, { method: 'DELETE' }).catch(() => null);
export const getTenantLatestReading = (id) =>
  request(`/tenants/${id}/latest_reading/`);


export const getTenantHistory = (id) =>
  request(`/tenants/${id}/history/`);

// Rates
export const getRates = () => request('/rates/');
export const getLatestRate = () => request('/rates/latest/');
export const createRate = (data) =>
  request('/rates/', { method: 'POST', body: JSON.stringify(data) });

// Readings
export const createReading = (data) =>
  request('/readings/', { method: 'POST', body: JSON.stringify(data) });

// Bills
export const getBills = (month = '', tenantId = '') => {
  const params = new URLSearchParams();
  if (month) params.append('month', month);
  if (tenantId) params.append('tenant', tenantId);
  return request(`/bills/?${params}`);
};
export const getBillSummary = (month) =>
  request(`/bills/summary/?month=${month}`);
export const getBillMonths = () => request('/bills/months/');
export const markBillPaid = (id) =>
  request(`/bills/${id}/mark_paid/`, { method: 'PATCH' });
export const markBillUnpaid = (id) =>
  request(`/bills/${id}/mark_unpaid/`, { method: 'PATCH' });


export const updateBillStatus = (id, data) =>
  request(`/bills/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });