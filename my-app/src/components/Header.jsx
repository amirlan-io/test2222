import { useEffect, useState } from 'react'

export default function Header() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timerId)
  }, [])

  return (
    <header className="header">
      <h2 className="brand-title">Result University</h2>
      <span className="time-badge">Время: {now.toLocaleTimeString()}</span>
    </header>
  )
}
