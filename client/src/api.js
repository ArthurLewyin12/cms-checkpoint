const TOKEN_KEY = 'educms-token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status });
  return data;
}

const toQuery = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return query ? `?${query}` : '';
};

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  me: () => request('/auth/me'),

  posts: (params) => request(`/posts${toQuery(params)}`),
  post: (slug) => request(`/posts/${slug}`),
  comments: (slug) => request(`/posts/${slug}/comments`),
  addComment: (slug, content) => request(`/posts/${slug}/comments`, { method: 'POST', body: { content } }),
  categories: () => request('/categories'),
  tags: () => request('/tags'),

  studio: {
    stats: () => request('/studio/stats'),
    posts: (params) => request(`/studio/posts${toQuery(params)}`),
    post: (id) => request(`/studio/posts/${id}`),
    createPost: (data) => request('/studio/posts', { method: 'POST', body: data }),
    updatePost: (id, data) => request(`/studio/posts/${id}`, { method: 'PUT', body: data }),
    deletePost: (id) => request(`/studio/posts/${id}`, { method: 'DELETE' }),
    createCategory: (data) => request('/studio/categories', { method: 'POST', body: data }),
    updateCategory: (id, data) => request(`/studio/categories/${id}`, { method: 'PUT', body: data }),
    deleteCategory: (id) => request(`/studio/categories/${id}`, { method: 'DELETE' }),
    comments: (params) => request(`/studio/comments${toQuery(params)}`),
    setCommentStatus: (id, status) => request(`/studio/comments/${id}`, { method: 'PATCH', body: { status } }),
    deleteComment: (id) => request(`/studio/comments/${id}`, { method: 'DELETE' }),
    users: () => request('/studio/users'),
    updateUser: (id, data) => request(`/studio/users/${id}`, { method: 'PATCH', body: data }),
  },
};
