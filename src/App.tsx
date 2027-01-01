import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import AddItem from './components/AddItem'
import Wardrobe from './components/Wardrobe'
import Outfits from './components/Outfits'
import './App.css'

function App() {
  const [session, setSession] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'wardrobe' | 'favorites' | 'add' | 'outfits'>('wardrobe')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (!session) {
    return <Auth />
  }

  return (
    <div className="app">
      <header
  className="header"
  style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '1.25rem 1rem 0.75rem',
  }}
>
  <img src="/logo.svg" alt="Logo" style={{ height: 64, flexShrink: 0 }} />
  <div style={{ textAlign: 'left' }}>
    <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800, letterSpacing: 'normal' }}>
      Garderobe
    </h1>
    <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: '#888' }}>
      Deine Kleidungsstücke
    </p>
  </div>
</header>

      <main className="main">
        {activeTab === 'wardrobe' && <Wardrobe favoritesOnly={false} />}
        {activeTab === 'favorites' && <Wardrobe favoritesOnly={true} />}
        {activeTab === 'add' && <AddItem />}
        {activeTab === 'outfits' && <Outfits />}
      </main>

<div
  style={{
    position: 'fixed',
    bottom: 70,
    left: 0,
    right: 0,
    textAlign: 'center',
    zIndex: 99,
    pointerEvents: 'none',
  }}
>
  <button
    onClick={() => supabase.auth.signOut()}
    style={{
      background: 'none',
      border: 'none',
      color: '#aaa',
      cursor: 'pointer',
      fontSize: '0.75rem',
      pointerEvents: 'auto',
    }}
  >
    Abmelden
  </button>
</div>

<nav className="bottom-nav">
  {/* ... deine Navigation ... */}
</nav>

      <nav className="bottom-nav">
  <button
    className={activeTab === 'wardrobe' ? 'active' : ''}
    onClick={() => setActiveTab('wardrobe')}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>
    </svg>
    <span>Garderobe</span>
  </button>

  <button
    className={activeTab === 'favorites' ? 'active' : ''}
    onClick={() => setActiveTab('favorites')}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>
    <span>Favoriten</span>
  </button>

  <button
    className={activeTab === 'add' ? 'active' : ''}
    onClick={() => setActiveTab('add')}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 12h14"/><path d="M12 5v14"/>
    </svg>
    <span>Hinzufügen</span>
  </button>

  <button
    className={activeTab === 'outfits' ? 'active' : ''}
    onClick={() => setActiveTab('outfits')}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    </svg>
    <span>Outfits</span>
  </button>
</nav>
    </div>
  )
}

export default App