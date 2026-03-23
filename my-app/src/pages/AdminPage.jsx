import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { newsApi } from '../api/newsApi'

const ADMIN_LOGIN = 'admin'
const ADMIN_PASSWORD = '12345'
const AUTH_STORAGE_KEY = 'admin-auth'

const emptyForm = {
  title: '',
  content: '',
  author: 'Admin',
  isPublished: true,
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem(AUTH_STORAGE_KEY) === 'true',
  )
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const isEditMode = useMemo(() => Boolean(editingId), [editingId])

  async function loadItems() {
    try {
      setIsLoading(true)
      setError('')
      const data = await newsApi.list({ limit: 100, sort: '-updatedAt' })
      setItems(data.items)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) return
    loadItems()
  }, [isAuthenticated])

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  function handleLogin(event) {
    event.preventDefault()

    if (login === ADMIN_LOGIN && password === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      localStorage.setItem(AUTH_STORAGE_KEY, 'true')
      setLoginError('')
      return
    }

    setLoginError('Неверный логин или пароль')
  }

  function handleLogout() {
    setIsAuthenticated(false)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setLogin('')
    setPassword('')
    setItems([])
    resetForm()
  }

  function startEdit(item) {
    setEditingId(item._id)
    setForm({
      title: item.title || '',
      content: item.content || '',
      author: item.author || 'Admin',
      isPublished: item.isPublished ?? true,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')

    try {
      if (isEditMode) {
        await newsApi.update(editingId, form)
      } else {
        await newsApi.create({
          ...form,
          publishedAt: new Date().toISOString(),
        })
      }

      resetForm()
      await loadItems()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id) {
    const isConfirmed = window.confirm('Удалить запись?')
    if (!isConfirmed) return

    try {
      setError('')
      await newsApi.remove(id)
      await loadItems()
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  if (!isAuthenticated) {
    return (
      <main className="main-container">
        <section className="panel auth-panel">
          <h3 className="section-title">Админ панель</h3>
          <p>
            <Link className="link-button secondary" to="/">На главную</Link>
          </p>
          <form onSubmit={handleLogin} className="admin-form">
            <p className="status-text">Вход: admin / 12345</p>
            <input
              type="text"
              placeholder="Логин"
              value={login}
              onChange={(event) => setLogin(event.target.value)}
              className="input"
            />
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input"
            />
            <button type="submit" className="btn-primary">Войти</button>
            {loginError && <p className="status-text status-error">{loginError}</p>}
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="main-container">
      <section className="panel">
        <div className="admin-head">
          <h3 className="section-title">Админ панель</h3>
          <div className="admin-head-actions">
            <Link className="link-button secondary" to="/">На главную</Link>
            <button onClick={handleLogout} className="btn-muted">
              Выйти
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <h3 className="section-title">{isEditMode ? 'Редактирование записи' : 'Новая запись'}</h3>
        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            placeholder="Заголовок"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            required
            className="input"
          />
          <textarea
            placeholder="Описание"
            value={form.content}
            onChange={(event) => setForm((prev) => ({ ...prev, content: event.target.value }))}
            required
            rows={4}
            className="input input-textarea"
          />
          <input
            type="text"
            placeholder="Автор"
            value={form.author}
            onChange={(event) => setForm((prev) => ({ ...prev, author: event.target.value }))}
            className="input"
          />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(event) => setForm((prev) => ({ ...prev, isPublished: event.target.checked }))}
            />
            Опубликовано
          </label>
          <div className="form-actions">
            <button type="submit" disabled={isSaving} className="btn-primary">
              {isSaving ? 'Сохранение...' : isEditMode ? 'Обновить' : 'Создать'}
            </button>
            {isEditMode && (
              <button
                type="button"
                onClick={resetForm}
                className="btn-muted"
              >
                Отмена
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h3 className="section-title">Записи для блока "Наш подход к обучению"</h3>
        {isLoading && <p className="status-text">Загрузка...</p>}
        {error && <p className="status-text status-error">Ошибка: {error}</p>}
        {!isLoading && items.length === 0 && <p className="status-text">Пока нет записей.</p>}
        <ul className="cards-list">
          {items.map((item) => (
            <li key={item._id} className="card">
              <p className="card-text">
                <strong>{item.title}</strong> {item.content}
              </p>
              <div className="form-actions">
                <button type="button" onClick={() => startEdit(item)} className="btn-primary">
                  Редактировать
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="btn-danger"
                >
                  Удалить
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
