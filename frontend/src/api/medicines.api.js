import http from './http';

export const medicinesApi = {
  async list({ search = '', pageSize = 25 } = {}) {
    const { data } = await http.get('/api/v1/medicines', { params: { search, page_size: pageSize } });
    return {
      ...data,
      items: data.items.map((item) => ({
        ...item,
        codigo: item.codigo ?? item.code,
        nombre: item.nombre ?? item.name,
      })),
    };
  },
};
