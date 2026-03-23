const API_BASE_URL = 'http://localhost:3000'
const NEWS_URL = `${API_BASE_URL}/api/news`

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const hasBody = response.status !== 204
  const data = hasBody ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed')
  }

  return data
}

export const newsApi = {
  list(params = {}) {
    const qs = new URLSearchParams(params).toString()
    return request(qs ? `${NEWS_URL}?${qs}` : NEWS_URL)
  },
  create(payload) {
    return request(NEWS_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  update(id, payload) {
    return request(`${NEWS_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
  remove(id) {
    return request(`${NEWS_URL}/${id}`, { method: 'DELETE' })
  },
}
