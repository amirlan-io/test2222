import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/authApi'

const MESSAGES_BY_STATUS = {
  400: 'Логин и пароль должны быть не короче минимальных требований.',
  401: 'Неверный логин или пароль.',
  409: 'Этот логин уже занят.',
}

export default function AuthPage({ mode = 'login' }) {
  const isLoginMode = mode === 'login'
  const navigate = useNavigate()

  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const data = isLoginMode
        ? await authApi.login(login.trim(), password)
        : await authApi.register(login.trim(), password)

      setSuccess(data?.message || (isLoginMode ? 'Вход выполнен' : 'Регистрация выполнена'))

      if (!isLoginMode) {
        setTimeout(() => navigate('/login'), 900)
      }
    } catch (requestError) {
      const mappedMessage =
        MESSAGES_BY_STATUS[requestError.status] ||
        requestError.message ||
        'Не удалось выполнить запрос.'
      setError(mappedMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="page-shell">
      <main className="main-container auth-page-enter">
        <section className="auth-layout">
          <article className="auth-hero panel">
            <p className="auth-chip">Welcome</p>
            <h1 className="auth-title">Удобная авторизация</h1>
            <p className="auth-subtitle">
              Создайте аккаунт или войдите за пару секунд. Интерфейс адаптирован под телефон,
              планшет и десктоп.
            </p>
            <div className="auth-switch">
              <Link to="/login" className={`auth-tab ${isLoginMode ? 'active' : ''}`}>
                Логин
              </Link>
              <Link to="/register" className={`auth-tab ${!isLoginMode ? 'active' : ''}`}>
                Регистрация
              </Link>
            </div>
          </article>

          <article className="panel auth-card">
            <h2 className="section-title">
              {isLoginMode ? 'Вход в аккаунт' : 'Создать новый аккаунт'}
            </h2>
            <form className="admin-form" onSubmit={handleSubmit}>
              <label className="field-group">
                <span>Логин</span>
                <input
                  className="input"
                  value={login}
                  onChange={(event) => setLogin(event.target.value)}
                  placeholder="Введите логин"
                  minLength={3}
                  required
                />
              </label>

              <label className="field-group">
                <span>Пароль</span>
                <input
                  className="input"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Введите пароль"
                  type="password"
                  minLength={6}
                  required
                />
              </label>

              <button type="submit" className="btn-primary auth-submit" disabled={isLoading}>
                {isLoading ? 'Отправка...' : isLoginMode ? 'Войти' : 'Зарегистрироваться'}
              </button>
            </form>

            {error && <p className="status-text status-error">{error}</p>}
            {success && <p className="status-text auth-success">{success}</p>}

            <div className="form-actions auth-footer-actions">
              <Link className="link-button secondary" to="/">
                На главную
              </Link>
              {isLoginMode ? (
                <Link className="link-button secondary" to="/register">
                  Нет аккаунта?
                </Link>
              ) : (
                <Link className="link-button secondary" to="/login">
                  Уже есть аккаунт?
                </Link>
              )}
            </div>
          </article>
        </section>
      </main>
    </div>
  )
}
