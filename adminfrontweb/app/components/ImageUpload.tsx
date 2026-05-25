'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  getProductImages,
  uploadProductImage,
  deleteProductImage,
  setImagePrimary,
  type ImageRecord,
} from '../actions/image'

export default function ImageUpload({ productId }: { productId: string }) {
  const [images, setImages] = useState<ImageRecord[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getProductImages(productId).then(setImages).catch(() => {})
  }, [productId])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowed.includes(file.type)) {
      setError('Apenas JPEG, PNG, WebP ou GIF')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ficheiro demasiado grande (máx 10 MB)')
      return
    }

    setError(null)
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)

    const result = await uploadProductImage(productId, fd)
    setUploading(false)

    if (result.ok && result.image) {
      setImages(prev => [...prev, result.image!])
    } else {
      setError(result.error ?? 'Erro ao carregar')
    }

    if (inputRef.current) inputRef.current.value = ''
  }

  async function handleDelete(imageId: string) {
    if (!confirm('Eliminar esta imagem?')) return
    await deleteProductImage(productId, imageId)
    setImages(prev => prev.filter(i => i.id !== imageId))
  }

  async function handleSetPrimary(imageId: string) {
    await setImagePrimary(productId, imageId)
    setImages(prev => prev.map(i => ({ ...i, isPrimary: i.id === imageId })))
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700">Imagens do Produto</h2>
        <label className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg cursor-pointer transition-colors ${
          uploading
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }`}>
          {uploading ? (
            <><span className="animate-spin">⏳</span> A carregar...</>
          ) : (
            <>+ Adicionar imagem</>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {images.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center">
          <p className="text-gray-400 text-sm">Sem imagens. Clica em "Adicionar imagem" para carregar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map(img => (
            <div key={img.id} className="relative group rounded-lg overflow-hidden border border-gray-100 bg-gray-50 aspect-square">
              <Image
                src={img.url}
                alt="Imagem do produto"
                fill
                className="object-cover"
                sizes="200px"
              />
              {img.isPrimary && (
                <span className="absolute top-1.5 left-1.5 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                  Principal
                </span>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {!img.isPrimary && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(img.id)}
                    className="px-2 py-1 bg-white text-gray-900 text-xs font-medium rounded hover:bg-gray-100"
                  >
                    Principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(img.id)}
                  className="px-2 py-1 bg-red-500 text-white text-xs font-medium rounded hover:bg-red-600"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
