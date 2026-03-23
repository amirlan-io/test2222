import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from './components/Header'
import WayToTeach from './components/WayToTeach'
import Button from './components/Button/Button'
import { ways, differences } from './data'
import { newsApi } from './api/newsApi'

export default function App() {
  const [contentType, setContentType] = useState(null)
  const [approaches, setApproaches] = useState(ways)
  const [isLoadingApproaches, setIsLoadingApproaches] = useState(true)
  const [approachesError, setApproachesError] = useState('')

  function handleClick(type) {
    setContentType(type)
  }

  useEffect(() => {
    async function loadApproaches() {
      try {
        setIsLoadingApproaches(true)
        setApproachesError('')

        const data = await newsApi.list({ limit: 100, sort: '-updatedAt', published: true })

        if (data.items.length > 0) {
          const mappedItems = data.items.map((item) => ({
            title: item.title,
            description: item.content,
          }))
          setApproaches(mappedItems)
          return
        }

        setApproaches(ways)
      } catch (error) {
        setApproaches(ways)
        setApproachesError(error.message)
      } finally {
        setIsLoadingApproaches(false)
      }
    }

    loadApproaches()
  }, [])

  return (
    <div className="page-shell">
      <Header />
      <main className="main-container">
        <section className="top-actions">
          <Link className="link-button secondary" to="/login">Логин</Link>
          <Link className="link-button" to="/register">Регистрация</Link>
          <Link className="link-button" to="/admin">Перейти в админ панель</Link>
        </section>

        <section className="panel">
          <h3 className="section-title">Наш подход к обучению</h3>

          {isLoadingApproaches ? (
            <p className="status-text">Загрузка данных с сервера...</p>
          ) : (
            <>
              {approachesError && (
                <p className="status-text status-error">
                  Не удалось загрузить данные с сервера. Показаны локальные данные.
                </p>
              )}
              <ul className="cards-list">
                {approaches.map((way) => (
                  <WayToTeach key={way.title} {...way} />
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="panel">
          <h3 className="section-title">Чем мы отличаемся от других</h3>
          
          <Button 
            isActive={contentType === 'way'} 
            onClick={() => handleClick('way')}
          >
            Подход
          </Button>
          <Button 
            isActive={contentType === 'easy'} 
            onClick={() => handleClick('easy')}
          >
            Доступность
          </Button>
          <Button 
            isActive={contentType === 'program'} 
            onClick={() => handleClick('program')}
          >
            Концентрация
          </Button>

          <div className="content-box">
            {!contentType ? (
              <p className="status-text">Нажми на кнопку выше, чтобы увидеть описание</p>
            ) : (
              <p className="status-text">{differences[contentType]}</p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}