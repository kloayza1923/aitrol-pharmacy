import http from './http';

const pharmacy = '/api/v1/pharmacy';
const dispatch = (id) => `${pharmacy}/dispatches/${id}`;

export const pharmacyDispatchApi = {
  list: (params, signal) => http.get(`${pharmacy}/dispatches`, { params, signal }).then(({ data }) => data),
  pdf: (id) => http.get(`${dispatch(id)}/pdf`, { responseType: 'blob' }).then(({ data }) => data),
  dispense: (id, payload) => http.post(`${dispatch(id)}/dispense`, payload).then(({ data }) => data),
  stock: (params, signal) => http.get(`${pharmacy}/stock`, { params, signal }).then(({ data }) => data),
  addStock: (payload) => http.post(`${pharmacy}/stock`, payload).then(({ data }) => data),
  movements: ({ medicineId, offset }, signal) => http.get(`${pharmacy}/stock/${medicineId}/movements`, {
    params: { offset }, signal,
  }).then(({ data }) => data),
};

export const pharmacyError = (error, fallback) => {
  const detail = error?.response?.data?.detail;
  return typeof detail === 'string' ? detail : fallback;
};
