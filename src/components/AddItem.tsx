import { useState } from 'react'
import { supabase } from '../lib/supabase'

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

const colorPalette = [
  'Schwarz', 'Weiß', 'Grau', 'Blau', 'Hellblau', 'Navy',
  'Rot', 'Pink', 'Grün', 'Oliv', 'Gelb', 'Orange',
  'Braun', 'Beige', 'Lila', 'Bunt',
]

export default function AddItem() {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [color, setColor] = useState('')
  const [color2, setColor2] = useState('')
  const [season, setSeason] = useState('')
  const [brand, setBrand] = useState('')
  const [material, setMaterial] = useState('')
  const [notes, setNotes] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [uploading, setUploading] = useState(false)

  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const img = new Image()
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!

      img.onload = () => {
        const maxSize = 1200
        let { width, height } = img
        if (width > height && width > maxSize) {
          height = (height * maxSize) / width
          width = maxSize
        } else if (height > maxSize) {
          width = (width * maxSize) / height
          height = maxSize
        }
        canvas.width = width
        canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob((blob) => resolve(blob!), 'image/webp', 0.78)
      }
      img.src = URL.createObjectURL(file)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    setUploading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMessage('Nicht angemeldet')
      setUploading(false)
      return
    }

    let photoPath = null
    if (file) {
      try {
        const compressed = await compressImage(file)
        const fileName = `${user.id}/${Date.now()}.webp`
        const { error: uploadError } = await supabase.storage
          .from('clothing-photos')
          .upload(fileName, compressed, { contentType: 'image/webp' })
        if (uploadError) throw uploadError
        photoPath = fileName
      } catch (err: any) {
        setMessage('Foto-Upload fehlgeschlagen: ' + err.message)
        setUploading(false)
        return
      }
    }

    const combinedColor = [color, color2].filter(Boolean).join(' / ')

    const { error } = await supabase.from('clothing_items').insert({
      user_id: user.id,
      name,
      category,
      subcategory,
      color: combinedColor || null,
      season: season ? [season] : null,
      brand: brand || null,
      material: material || null,
      notes: notes || null,
      photo_path: photoPath,
    })

    if (error) {
      setMessage('Fehler: ' + error.message)
    } else {
      setMessage('Kleidungsstück gespeichert!')
      setName('')
      setCategory('')
      setSubcategory('')
      setColor('')
      setColor2('')
      setSeason('')
      setBrand('')
      setMaterial('')
      setNotes('')
      setFile(null)
    }
    setUploading(false)
  }

  return (
    <div style={{ maxWidth: 420, margin: '1rem auto' }}>
      <h3 style={{ margin: 10, fontWeight: 600 }}>Kleidungsstück hinzufügen</h3>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setSubcategory('')
          }}
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        >
          <option value="">Kategorie wählen</option>
          {Object.keys(categoryMap).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {category && (
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
          >
            <option value="">Unterkategorie wählen</option>
            {categoryMap[category]?.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        )}

        <div style={{ background: '#eeeade', padding: '1rem', borderRadius: 12, marginBottom: '1rem' }}>
  <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>Farbe 1</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {colorPalette.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor(c)}
                style={{
                  padding: '4px 8px',
                  fontSize: '0.8rem',
                  borderRadius: 12,
                  border: color === c ? '2px solid #333' : '1px solid #ddd',
                  background: color === c ? '#f0f0f0' : 'white',
                  cursor: 'pointer',
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            placeholder="oder eigene Farbe"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            style={{ display: 'block', width: '100%', marginTop: 6, padding: '0.5rem' }}
          />
        </div>

        <div style={{ background: '#eeeade', padding: '1rem', borderRadius: 12, marginBottom: '1rem' }}>
  <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>Farbe 2</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {colorPalette.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor2(c)}
                style={{
                  padding: '4px 8px',
                  fontSize: '0.8rem',
                  borderRadius: 12,
                  border: color2 === c ? '2px solid #333' : '1px solid #ddd',
                  background: color2 === c ? '#f0f0f0' : 'white',
                  cursor: 'pointer',
                }}
              >
                {c}
              </button>
            ))}
          </div>
                  <input
              placeholder="oder eigene Farbe"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{ width: '100%', marginTop: '0.5rem', padding: '0.6rem', borderRadius: 8, border: '1px solid #ddd' }}
            />
          </div>

        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        >
          <option value="">Saison wählen (optional)</option>
          <option value="Sommer">Sommer</option>
          <option value="Winter">Winter</option>
          <option value="Übergang">Übergang</option>
          <option value="Sport">Sport</option>
          <option value="Sonstiges">Sonstiges</option>
        </select>

        <input
          placeholder="Marke (optional)"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />

        <input
          placeholder="Material (optional)"
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />

        <textarea
          placeholder="Notizen (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          style={{ display: 'block', width: '100%', marginBottom: '0.5rem', padding: '0.5rem' }}
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          style={{ display: 'block', marginBottom: '0.5rem' }}
        />

        <button type="submit" disabled={uploading} style={{ padding: '0.5rem 1rem' }}>
          {uploading ? 'Speichere...' : 'Speichern'}
        </button>
      </form>
      {message && <p style={{ marginTop: '1rem' }}>{message}</p>}
    </div>
  )
}