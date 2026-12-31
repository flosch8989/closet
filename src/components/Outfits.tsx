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

type Outfit = {
  id: string
  name: string
  notes: string | null
  items: ClothingItem[]
}

export default function Outfits() {
  const [allItems, setAllItems] = useState<ClothingItem[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [outfitName, setOutfitName] = useState('')
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [message, setMessage] = useState('')
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null)

  useEffect(() => {
    loadItems()
  }, [])

  useEffect(() => {
    if (allItems.length > 0) loadOutfits()
  }, [allItems])

  const loadItems = async () => {
    const { data } = await supabase
      .from('clothing_items')
      .select('id, name, category, subcategory, color, season, brand, material, notes, photo_path, is_favorite')
      .order('name')

    if (!data) return

    const withUrls = await Promise.all(
      data.map(async (item) => {
        if (!item.photo_path) return { ...item, photoUrl: undefined }
        const { data: urlData } = await supabase.storage
          .from('clothing-photos')
          .createSignedUrl(item.photo_path, 3600)
        return { ...item, photoUrl: urlData?.signedUrl }
      })
    )
    setAllItems(withUrls)
  }

  const loadOutfits = async () => {
    const { data: outfitData } = await supabase
      .from('outfits')
      .select('id, name, notes')
      .order('created_at', { ascending: false })

    if (!outfitData) return

    const full = await Promise.all(
      outfitData.map(async (outfit) => {
        const { data: links } = await supabase
          .from('outfit_items')
          .select('clothing_item_id')
          .eq('outfit_id', outfit.id)

        const itemIds = links?.map((l) => l.clothing_item_id) || []
        const items = allItems.filter((i) => itemIds.includes(i.id))
        return { ...outfit, items }
      })
    )
    setOutfits(full)
  }

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const saveOutfit = async () => {
    if (!outfitName.trim() || selectedIds.length === 0) {
      setMessage('Bitte Name und mindestens ein Teil auswählen')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: outfit, error } = await supabase
      .from('outfits')
      .insert({ user_id: user.id, name: outfitName })
      .select()
      .single()

    if (error || !outfit) {
      setMessage('Fehler beim Speichern')
      return
    }

    await supabase.from('outfit_items').insert(
      selectedIds.map((id) => ({
        outfit_id: outfit.id,
        clothing_item_id: id,
      }))
    )

    setMessage('Outfit gespeichert!')
    setOutfitName('')
    setSelectedIds([])
    loadOutfits()
  }

  const deleteOutfit = async (outfitId: string) => {
    if (!confirm('Outfit wirklich löschen?')) return
    await supabase.from('outfit_items').delete().eq('outfit_id', outfitId)
    await supabase.from('outfits').delete().eq('id', outfitId)
    loadOutfits()
  }

  const toggleFavorite = async (id: string, current: boolean) => {
    await supabase.from('clothing_items').update({ is_favorite: !current }).eq('id', id)
    loadItems()
  }

  return (
    <div style={{ background: '#f8f7f2', minHeight: '100%', padding: '0.5rem' }}>
      <h3 style={{ margin: '0.5rem 0 1rem', fontWeight: 400 }}>Outfit erstellen</h3>

      <input
        placeholder="Name des Outfits"
        value={outfitName}
        onChange={(e) => setOutfitName(e.target.value)}
        style={{
          width: '100%',
          marginBottom: '1rem',
          padding: '0.7rem',
          borderRadius: 10,
          border: '1px solid #e5e5e5',
          background: 'white',
        }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        {allItems.map((item) => {
          const selected = selectedIds.includes(item.id)
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              style={{
                background: 'white',
                borderRadius: 12,
                overflow: 'hidden',
                cursor: 'pointer',
                border: selected ? '2.5px solid #1a1a1a' : '1px solid #eee',
                transition: 'border 0.15s ease',
              }}
            >
              {item.photoUrl ? (
                <img src={item.photoUrl} alt={item.name} style={{ width: '100%', height: 120, objectFit: 'cover' }} />
              ) : (
                <div style={{ height: 120, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#999' }}>
                  Kein Foto
                </div>
              )}
              <div style={{ padding: '0.4rem 0.5rem 0.6rem', fontSize: '0.8rem', textAlign: 'center' }}>
                {item.name}
              </div>
            </div>
          )
        })}
      </div>

            <button
        onClick={saveOutfit}
        style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: 10,
            border: '1.5px solid #1a1a1a',
            background: '#f8f7f2',
            color: '#1a1a1a',
            fontSize: '0.95rem',
        }}
        >
        Outfit speichern
        </button>

      {message && <p style={{ textAlign: 'center', marginTop: '0.75rem' }}>{message}</p>}

      <h3 style={{ margin: '2rem 0 1rem', fontWeight: 400 }}>Gespeicherte Outfits</h3>

      {outfits.length === 0 && <p style={{ color: '#888' }}>Noch keine Outfits.</p>}

      {outfits.map((outfit) => (
        <div
          key={outfit.id}
          style={{
            background: 'white',
            borderRadius: 12,
            padding: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ fontWeight: 500 }}>{outfit.name}</div>
            <button
              onClick={() => deleteOutfit(outfit.id)}
              style={{ background: 'none', border: 'none', color: '#e11d48', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              Löschen
            </button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {outfit.items.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                style={{ width: 72, cursor: 'pointer' }}
              >
                {item.photoUrl ? (
                  <img src={item.photoUrl} alt={item.name} style={{ width: '100%', height: 72, objectFit: 'cover', borderRadius: 8 }} />
                ) : (
                  <div style={{ height: 72, background: '#f5f5f5', borderRadius: 8, fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 4 }}>
                    {item.name}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {selectedItem && (
        <ItemDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onFavoriteToggle={() => {
            toggleFavorite(selectedItem.id, selectedItem.is_favorite)
            setSelectedItem(null)
          }}
          onEdit={() => setSelectedItem(null)}
          onDelete={() => setSelectedItem(null)}
        />
      )}
    </div>
  )
}