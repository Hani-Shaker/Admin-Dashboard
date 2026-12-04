import api from './axios';


export const toList = (d, key) =>
  Array.isArray(d) ? d : d?.[key] || d?.data?.[key] || (Array.isArray(d?.data) ? d.data : []);

const idOf = (x) => x?._id || x?.id;
const MAX_PAGES = 50;
export const fetchAll = async (url, key, params = {}) => {
  const first = (await api.get(url, { params })).data;
  const list = [...toList(first, key)];

  const pages = Math.min(Number(first?.totalPages ?? first?.data?.totalPages ?? 1) || 1, MAX_PAGES);
  if (Array.isArray(first) || pages <= 1) return list;

  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) =>
      api.get(url, { params: { ...params, page: i + 2 } }).then((r) => toList(r.data, key))
    )
  );

  const seen = new Set(list.map(idOf));
  rest.flat().forEach((item) => {
    const id = idOf(item);
    if (id && seen.has(id)) return;
    if (id) seen.add(id);
    list.push(item);
  });
  return list;
};
