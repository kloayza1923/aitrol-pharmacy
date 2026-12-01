import http from './http';

export const pharmacyApi = {
  getProfile: () => http.get('/api/v1/pharmacy/profile').then(({ data }) => data),
  updateProfile: (porcentajeGanancia) => http.patch('/api/v1/pharmacy/profile', {
    porcentaje_ganancia: porcentajeGanancia,
  }).then(({ data }) => data),
  getReport: (report, month, signal) => http.get(`/api/v1/pharmacy/${report}`, {
    params: { month }, signal,
  }).then(({ data }) => data),
  getServiceTrend: ({ month, service, medication, signal }) => http.get('/api/v1/pharmacy/service-trend', {
    params: { month, service: service || undefined, medication: medication || undefined }, signal,
  }).then(({ data }) => data),
  getSpecialtyProfit: ({ year, month, medication, signal }) => http.get('/api/v1/pharmacy/specialty-profit', {
    params: { year, month: month || undefined, medication: medication || undefined }, signal,
  }).then(({ data }) => data),
  getSpecialtyTrend: ({ month, specialty, medication, signal }) => http.get('/api/v1/pharmacy/specialty-trend', {
    params: { month, specialty: specialty || undefined, medication: medication || undefined }, signal,
  }).then(({ data }) => data),
};
