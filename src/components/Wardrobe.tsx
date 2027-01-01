import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ItemDetail from './ItemDetail'

type ClothingItem = {
  id: string
  name: string
  category: string | null
  subcategory: string | null
  color: string | null
  season: string[] | null
  brand: string | null
  material: string | null
  notes: string | null
  photo_path: string | null
  is_favorite: boolean
  photoUrl?: string
}

const categoryMap: Record<string, string[]> = {
  Oberteile: ['T-Shirt', 'Bluse', 'Hemd', 'Pullover', 'Sweatshirt', 'Top', 'Sonstiges'],
  Hosen: ['Jeans', 'Chino', 'Stoffhose', 'Jogginghose', 'Shorts', 'Sonstiges'],
  Jeans: ['Skinny', 'Straight', 'Loose', 'Bootcut', 'Sonstiges'],
  Kleider: ['Sommerkleid', 'Abendkleid', 'Casual', 'Sonstiges'],
  Röcke: ['Mini', 'Midi', 'Maxi', 'Bleistift', 'Sonstiges'],
  Jacken: ['Jeansjacke', 'Blazer', 'Lederjacke', 'Übergangsjacke', 'Sonstiges'],
  Mäntel: ['Wollmantel', 'Trenchcoat', 'Daunenmantel', 'Sonstiges'],
  Schuhe: ['Sneaker', 'Stiefel', 'Pumps', 'Sandalen', 'Sonstiges'],
  Taschen: ['Handtasche', 'Rucksack', 'Umhängetasche', 'Sonstiges'],
  Accessoires: ['Schal', 'Gürtel', 'Hut', 'Schmuck', 'Sonstiges'],
  Sonstiges: ['Sonstiges'],
}

const mainCategories = [
  { label: 'Alle', value: '' },
  { label: 'Oberteile', value: 'Oberteile' },
  { label: 'Unterteile', value: 'Unterteile' },
  { label: 'Schuhe', value: 'Schuhe' },
  { label: 'Accessoires', value: 'Accessoires' },
]

const categoryGroups: Record<string, string[]> = {
  Oberteile: ['Oberteile'],
  Unterteile: ['Hosen', 'Jeans', 'Röcke', 'Kleider'],
  Schuhe: ['Schuhe'],
  Accessoires: ['Taschen', 'Accessoires', 'Jacken', 'Mäntel', 'Sonstiges'],
}

export default function Wardrobe({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const [items, setItems] = useState<ClothingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [editSubcategory, setEditSubcategory] = useState('')
  const [editColor, setEditColor] = useState('')
  const [editSeason, setEditSeason] = useState('')
  const [editBrand, setEditBrand] = useState('')
  const [editMaterial, setEditMaterial] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null)

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('clothing_items')
      .select('id, name, category, subcategory, color, season, brand, material, notes, photo_path, is_favorite')
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      setLoading(false)
      return
    }

    const itemsWithUrls = await Promise.all(
      (data || []).map(async (item) => {
        if (!item.photo_path) return item
        const { data: urlData } = await supabase.storage
          .from('clothing-photos')
          .createSignedUrl(item.photo_path, 60 * 60)
        return { ...item, photoUrl: urlData?.signedUrl }
      })
    )

    setItems(itemsWithUrls)
    setLoading(false)
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const toggleFavorite = async (id: string, current: boolean) => {
    await supabase.from('clothing_items').update({ is_favorite: !current }).eq('id', id)
    fetchItems()
  }

  const startEdit = (item: ClothingItem) => {
    setEditingId(item.id)
    setEditName(item.name)
    setEditCategory(item.category || '')
    setEditSubcategory(item.subcategory || '')
    setEditColor(item.color || '')
    setEditSeason(item.season?.[0] || '')
    setEditBrand(item.brand || '')
    setEditMaterial(item.material || '')
    setEditNotes(item.notes || '')
  }

  const saveEdit = async () => {
    if (!editingId) return
    await supabase
      .from('clothing_items')
      .update({
        name: editName,
        category: editCategory,
        subcategory: editSubcategory,
        color: editColor,
        season: editSeason ? [editSeason] : null,
        brand: editBrand || null,
        material: editMaterial || null,
        notes: editNotes || null,
      })
      .eq('id', editingId)
    setEditingId(null)
    fetchItems()
  }

  const deleteItem = async (id: string, photoPath: string | null) => {
    if (!confirm('Wirklich löschen?')) return
    if (photoPath) {
      await supabase.storage.from('clothing-photos').remove([photoPath])
    }
    await supabase.from('clothing_items').delete().eq('id', id)
    fetchItems()
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.color || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.subcategory || '').toLowerCase().includes(search.toLowerCase())

    const matchesCategory = !filterCategory || 
  (categoryGroups[filterCategory]?.includes(item.category || '') ?? false)
    const matchesFavorite = favoritesOnly ? item.is_favorite : (!showFavoritesOnly || item.is_favorite)

    return matchesSearch && matchesCategory && matchesFavorite
  })

  if (loading) return <p>Lade Garderobe...</p>

  return (
    <div>
<div style={{ marginBottom: '1.25rem' }}>
  
  <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem', color: '#888' }}>
    {filteredItems.length} Artikel
  </p>
</div>      {!favoritesOnly && (
  <div style={{ marginBottom: '1rem' }}>
    <input
      placeholder="Suchen..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      style={{ padding: '0.5rem', width: '100%', marginBottom: '0.75rem', background: '#f8f7f2'}}
    />

    <div
  style={{
    display: 'flex',
    gap: '0.5rem',
    overflowX: 'auto',
    paddingBottom: '0.5rem',
    marginBottom: '0.75rem',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  }}
>
  {mainCategories.map((cat) => (
    <button
      key={cat.label}
      onClick={() => setFilterCategory(cat.value)}
      style={{
        flexShrink: 0,
        padding: '0.45rem 1rem',
        borderRadius: 20,
        border: filterCategory === cat.value ? '1.5px solid #1a1a1a' : '1px solid #e0ddd4',
        background: '#f8f7f2',
        color: filterCategory === cat.value ? '#1a1a1a' : '#888888',
        fontSize: '0.8rem',
        fontWeight: 500,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {cat.label}
    </button>
  ))}
</div>

    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
  <label
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.35rem',
      fontSize: '0.85rem',
      color: '#555',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
    }}
  >
    <input
      type="checkbox"
      checked={showFavoritesOnly}
      onChange={(e) => setShowFavoritesOnly(e.target.checked)}
      style={{ margin: 0 }}
    />
    Nur Favoriten
  </label>
</div>

  </div>
)}

      {filteredItems.length === 0 ? (
        <p>Keine Kleidungsstücke gefunden.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              style={{
                background: '#eeeade',
                borderRadius: 16,
                padding: '0 rem',
                cursor: 'pointer',
                overflow: 'hidden',
              }}
            >
              {item.photoUrl ? (
                <img src={item.photoUrl} alt={item.name} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
              ) : (
                <div style={{ height: 180, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                  Kein Foto
                </div>
              )}
              <div
                  style={{
                    padding: '0.65rem 0.5rem',
                    textAlign: 'center',
                    minHeight: '3.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.name}</div>
                  {item.brand && (
                    <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.15rem' }}>
                      von {item.brand}
                    </div>
                  )}
                </div>
            </div>
          ))}
        </div>
      )}

      {selectedItem && (
        <ItemDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onFavoriteToggle={() => {
            toggleFavorite(selectedItem.id, selectedItem.is_favorite)
            setSelectedItem(null)
          }}
          onEdit={() => {
            startEdit(selectedItem)
            setSelectedItem(null)
          }}
          onDelete={() => {
            deleteItem(selectedItem.id, selectedItem.photo_path)
            setSelectedItem(null)
          }}
        />
      )}

      {/* Einfaches Edit-Formular (kann später schöner werden) */}
      {editingId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: '1rem' }}>
          <div style={{ background: 'white', padding: '1rem', borderRadius: 12, width: '100%', maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <h3>Bearbeiten</h3>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Name" style={{ width: '100%', marginBottom: 8, padding: 8 }} />
            <select value={editCategory} onChange={(e) => { setEditCategory(e.target.value); setEditSubcategory('') }} style={{ width: '100%', marginBottom: 8, padding: 8 }}>
              <option value="">Kategorie</option>
              {Object.keys(categoryMap).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {editCategory && (
              <select value={editSubcategory} onChange={(e) => setEditSubcategory(e.target.value)} style={{ width: '100%', marginBottom: 8, padding: 8 }}>
                <option value="">Unterkategorie</option>
                {categoryMap[editCategory]?.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
            <input value={editColor} onChange={(e) => setEditColor(e.target.value)} placeholder="Farbe" style={{ width: '100%', marginBottom: 8, padding: 8 }} />
            <select value={editSeason} onChange={(e) => setEditSeason(e.target.value)} style={{ width: '100%', marginBottom: 8, padding: 8 }}>
              <option value="">Saison</option>
              <option value="Sommer">Sommer</option>
              <option value="Winter">Winter</option>
              <option value="Übergang">Übergang</option>
              <option value="Sport">Sport</option>
              <option value="Sonstiges">Sonstiges</option>
            </select>
            <input value={editBrand} onChange={(e) => setEditBrand(e.target.value)} placeholder="Marke" style={{ width: '100%', marginBottom: 8, padding: 8 }} />
            <input value={editMaterial} onChange={(e) => setEditMaterial(e.target.value)} placeholder="Material" style={{ width: '100%', marginBottom: 8, padding: 8 }} />
            <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Notizen" rows={3} style={{ width: '100%', marginBottom: 8, padding: 8 }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={saveEdit} style={{ flex: 1 }}>Speichern</button>
              <button onClick={() => setEditingId(null)} style={{ flex: 1 }}>Abbrechen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}