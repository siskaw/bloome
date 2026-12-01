import { useState } from 'react'
import Bouquet from './Bouquet'
import { COLORS, FLOWER_BY_ID } from '../data/catalog'
import { EXAMPLES, PHOTOS, flowerPhoto, unsplash } from '../data/photos'

// Foto Unsplash. Jika gagal dimuat (mis. offline), tampil bidang polos, bukan ilustrasi.
export function Photo({ id, alt = '', width = 500, ratio = 1.15, className = '' }) {
  const [failed, setFailed] = useState(false)
  if (!id || failed) return <span role="img" aria-label={alt} className={`block bg-blush ${className}`} />
  return <img src={unsplash(id, width, ratio)} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`block object-cover ${className}`} />
}

export const FlowerPhoto = ({ typeId, colorId, width = 200, className = '' }) => (
  <Photo key={typeId + colorId} id={flowerPhoto(typeId, colorId)} width={width} ratio={1} alt={`${FLOWER_BY_ID[typeId].name} ${COLORS[colorId].name.toLowerCase()}`} className={className} />
)

// Foto rangkaian nyata yang bunga utamanya paling banyak dipilih.
export function exampleFor(flowers) {
  const top = [...flowers].sort((a, b) => b.qty - a.qty)[0]
  return top && (EXAMPLES[`${top.typeId}-${top.colorId}`] || EXAMPLES[top.typeId])
}

export default function ItemArt({ item, className = '', width, title, round = 'rounded-2xl' }) {
  if (item.id) return <Photo key={item.id} id={PHOTOS[item.id]} alt={title || item.name} width={width} className={`${className} ${round}`} />
  // Custom bouquet: gambar yang sama persis dengan rancangan pelanggan.
  return <div className={`studio overflow-hidden ${className} ${round}`}><Bouquet blooms={item.blooms} wrapId={item.wrap} fillers={item.fillers} title={item.name} className="h-full w-full" /></div>
}
