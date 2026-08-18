import { useState, useRef } from 'react'
import { UploadCloud, FileType, AlertCircle, Loader2 } from 'lucide-react'
import axios from 'axios'
import type { UploadResponse } from '../App'

interface Props {
  onUploadSuccess: (res: UploadResponse) => void;
}

export function UploadZone({ onUploadSuccess }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true)
    else if (e.type === 'dragleave') setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = async (file: File) => {
    setError(null)
    const validTypes = ['.csv', '.xls', '.xlsx']
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
    
    if (!validTypes.includes(fileExt)) {
      setError("Only CSV and Excel files are supported.")
      return
    }

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post<UploadResponse>('http://localhost:8000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setTimeout(() => onUploadSuccess(res.data), 800) // slight delay for smooth animation
    } catch (err: any) {
      console.error(err)
      setError(err.response?.data?.detail || "Upload failed. Check backend connection.")
      setIsUploading(false)
    }
  }

  return (
    <div 
      className={`relative w-full border-2 border-dashed rounded-xl p-10 transition-all duration-300 ${
        isDragging ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-brand-400'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleChange}
        accept=".csv,.xls,.xlsx"
      />
      
      <div className="flex flex-col items-center justify-center text-center">
        {isUploading ? (
          <div className="flex flex-col items-center animate-fade-in">
            <Loader2 className="w-16 h-16 text-brand-500 animate-spin mb-4" />
            <p className="text-lg font-medium">Processing Data...</p>
            <p className="text-sm text-slate-500">Profiling and identifying schemas.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center animate-fade-in">
            <div className="bg-brand-100 dark:bg-brand-900/40 p-4 rounded-full mb-4">
              <UploadCloud className="w-10 h-10 text-brand-600 dark:text-brand-400" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Drag & Drop your Dataset</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Support for .CSV, .XLS, .XLSX files (up to 50MB)
            </p>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary flex items-center gap-2"
            >
              <FileType className="w-5 h-5" />
              Browse Files
            </button>
            
            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2 max-w-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
