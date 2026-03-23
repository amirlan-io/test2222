const AUTH_API_URL = 'http://localhost:3000/api/auth'

async function authRequest(path, payload) {
  const response = await fetch(`${AUTH_API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data?.message || 'Ошибка запроса')
    error.status = response.status
    throw error
  }

  return data
}

export const authApi = {
  register(login, password) {
    return authRequest('/register', { login, password })
  },
  login(login, password) {
    return authRequest('/login', { login, password })
  },
}
