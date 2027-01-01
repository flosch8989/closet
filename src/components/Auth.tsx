import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
      else setMessage('Erfolgreich angemeldet!')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else setMessage('Registrierung erfolgreich! Prüfe deine E-Mails.')
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', padding: '1rem', textAlign: 'center' }}>
      <img
        src="/logo.svg"
        alt="Logo"
        style={{ height: 64, marginBottom: '0.5rem' }}
      />
      <h1 style={{ margin: '0.25rem 0', fontSize: '1.8rem', fontWeight: 999 }}>
        Garderobe
      </h1>
      <p style={{ margin: '0 0 1.5rem', color: '#888', fontSize: '0.9rem' }}>
        Deine Kleidungsstücke
      </p>

      <h2 style={{ textAlign: 'left', marginBottom: '1rem' }}>
        {isLogin ? 'Anmelden' : 'Registrieren'}
      </h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="E-Mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />
        <input
          type="password"
          placeholder="Passwort"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem' }}>
          {isLogin ? 'Anmelden' : 'Registrieren'}
        </button>
      </form>

      <button
        onClick={() => setIsLogin(!isLogin)}
        style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
      >
        {isLogin ? 'Noch kein Konto? Registrieren' : 'Schon ein Konto? Anmelden'}
      </button>

      {message && (
        <p style={{ marginTop: '1rem', color: message.includes('Erfolg') ? 'green' : 'red' }}>
          {message}
        </p>
      )}
    </div>
  )
}