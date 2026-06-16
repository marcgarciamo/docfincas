'use client'

import { useCallback, useRef, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Upload, X, CheckCircle, AlertCircle, FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useComunidades } from '@/hooks/useComunidades'
import { useAuth } from '@/hooks/useAuth'
import type { UploadProgress } from '@/types/app'

interface Props {
  open: boolean
  onClose: () => void
  onUploaded: () => void
}

const ACCEPTED = '.pdf,.jpg,.jpeg,.png,.tiff'
const MAX_SIZE = 50 * 1024 * 1024

export function UploadZone({ open, onClose, onUploaded }: Props) {
  const [files, setFiles] = useState<UploadProgress[]>([])
  const [comunidadId, setComunidadId] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { comunidades } = useComunidades()
  const { perfil } = useAuth()
  const supabase = createClient()

  const addFiles = (newFiles: File[]) => {
    const valid = newFiles.filter(f => f.size <= MAX_SIZE)
    setFiles(prev => [...prev, ...valid.map(f => ({ file: f, progress: 0, estado: 'idle' as const }))])
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }, [])

  const uploadAll = async () => {
    if (!comunidadId) { alert('Selecciona una comunidad'); return }
    if (!perfil?.tenant_id) return

    for (let i = 0; i < files.length; i++) {
      const { file } = files[i]
      setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, estado: 'loading', progress: 10 } : f))
      try {
        const ext = file.name.split('.').pop()
        const path = `${perfil.tenant_id}/${comunidadId}/${Date.now()}-${crypto.randomUUID()}.${ext}`
        const { error } = await supabase.storage.from('documentos').upload(path, file, { cacheControl: '3600', upsert: false })
        if (error) throw error

        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, progress: 70 } : f))

        await fetch('/api/documentos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storage_path: path,
            nombre_original: file.name,
            nombre_display: file.name,
            comunidad_id: comunidadId,
            tamano_bytes: file.size,
          }),
        })

        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, progress: 100, estado: 'success' } : f))
      } catch (err) {
        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, estado: 'error', error: String(err) } : f))
      }
    }
    onUploaded()
  }

  const isUploading = files.some(f => f.estado === 'loading')
  const allDone = files.length > 0 && files.every(f => f.estado === 'success' || f.estado === 'error')
  const completed = files.filter(f => f.estado === 'success').length

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Subir documentos</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <select
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={comunidadId}
            onChange={e => setComunidadId(e.target.value)}
          >
            <option value="">Selecciona una comunidad *</option>
            {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>

          {/* Drop zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-400'}`}
            onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">Arrastra PDFs aquí o haz clic para seleccionar</p>
            <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG, TIFF · Máx. 50 MB por archivo</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPTED}
              className="hidden"
              onChange={e => addFiles(Array.from(e.target.files ?? []))}
            />
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{f.file.name}</p>
                    {f.estado === 'loading' && <Progress value={f.progress} className="h-1 mt-1" />}
                    {f.estado === 'error' && <p className="text-xs text-red-500 mt-0.5">Error al subir</p>}
                  </div>
                  {f.estado === 'success' && <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />}
                  {f.estado === 'error' && <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />}
                  {f.estado === 'idle' && (
                    <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="w-4 h-4 text-slate-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {allDone && (
            <p className="text-sm text-green-600 text-center">
              {completed} de {files.length} documento{files.length !== 1 ? 's' : ''} subido{completed !== 1 ? 's' : ''} correctamente
            </p>
          )}

          <div className="flex gap-2">
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={uploadAll}
              disabled={files.length === 0 || isUploading || allDone}
            >
              {isUploading ? `Subiendo... (${completed}/${files.length})` : `Subir ${files.length} archivo${files.length !== 1 ? 's' : ''}`}
            </Button>
            {allDone && (
              <Button variant="outline" onClick={() => { setFiles([]); onClose() }}>
                Cerrar
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
