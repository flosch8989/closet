type Props = {
  item: {
    id: string
    name: string
    category: string | null
    subcategory: string | null
    color: string | null
    brand?: string | null
    material?: string | null
    notes?: string | null
    season?: string[] | null
    photoUrl?: string
    is_favorite: boolean
    photo_path?: string | null
  }
  onClose: () => void
  onFavoriteToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function ItemDetail({ item, onClose, onFavoriteToggle, onEdit, onDelete }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#eeeade',
          borderRadius: 12,
          maxWidth: 420,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {item.photoUrl ? (
          <img
            src={item.photoUrl}
            alt={item.name}
            style={{
              width: '100%',
              maxHeight: '60vh',
              objectFit: 'contain',
              background: '#eeeade',
            }}
/>
        ) : (
          <div style={{ height: 180, background: '#eeeade', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Kein Foto
          </div>
        )}

        <div style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontWeight: 600 }}>{item.name}</h2>
            <button onClick={onFavoriteToggle} style={{ background: 'none', border: 'none', fontSize: '1.6rem', cursor: 'pointer' }}>
              {item.is_favorite ? '❤️' : '🤍'}
            </button>
          </div>

          {item.category && (
            <p style={{ margin: '0.6rem 0 0.2rem', color: '#444' }}>
              {item.category}{item.subcategory && ` → ${item.subcategory}`}
            </p>
          )}
                      {item.color && (
              <p style={{ margin: '0.2rem 0', color: '#444' }}>
                <strong>Farbe:</strong> {item.color}
              </p>
            )}
            {item.season && item.season.length > 0 && (
              <p style={{ margin: '0.2rem 0', color: '#444' }}>
                <strong>Saison:</strong> {item.season.join(', ')}
              </p>
            )}
            {item.brand && (
              <p style={{ margin: '0.2rem 0', color: '#444' }}>
                <strong>Marke:</strong> {item.brand}
              </p>
            )}
            {item.material && (
              <p style={{ margin: '0.2rem 0', color: '#444' }}>
                <strong>Material:</strong> {item.material}
              </p>
            )}
            {item.notes && (
              <p style={{ margin: '0.6rem 0', color: '#444', whiteSpace: 'pre-wrap' }}>
                <strong>Notizen:</strong> {item.notes}
              </p>
            )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.2rem' }}>
            <button onClick={onEdit} style={{ flex: 1, padding: '0.6rem', background: '#eeeade', border: '1px solid #ddd' }}>
              Bearbeiten
            </button>
            <button onClick={onDelete} style={{ flex: 1, padding: '0.6rem', color: '#e11d48', borderColor: '#e11d48', background: '#eeeade' }}>
              Löschen
            </button>
          </div>

          <button onClick={onClose} style={{ marginTop: '0.5rem', padding: '0.6rem', width: '100%', background: '#eeeade', border: '1px solid #4b4b4b' }}>
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}