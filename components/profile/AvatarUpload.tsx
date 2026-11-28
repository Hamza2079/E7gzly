"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Camera, Loader2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/client"
import ErrorModal from "@/components/ui/ErrorModal"

export default function AvatarUpload({
  userId,
  currentAvatarUrl,
  onUploadComplete
}: {
  userId: string
  currentAvatarUrl: string | null
  onUploadComplete: (url: string) => Promise<{ error?: string } | void> | void
}) {
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const supabase = createClient()
  const { locale } = useTranslation()
  const isAr = locale === "ar"

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setErrorMessage(isAr ? "يرجى اختيار ملف صورة صالح" : "Please select a valid image file")
      return
    }

    setIsUploading(true)
    setErrorMessage(null)
    try {
      const fileExt = file.name.split('.').pop()
      const filePath = `${userId}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const res = await onUploadComplete(publicUrl)
      if (res && typeof res === "object" && "error" in res && res.error) {
        throw new Error(res.error)
      }
    } catch (error: any) {
      setErrorMessage(
        isAr
          ? `فشل رفع الصورة: ${error?.message || "حدث خطأ غير متوقع"}`
          : `Failed to upload image: ${error?.message || "Unexpected error"}`
      )
    } finally {
      setIsUploading(false)
      e.target.value = ""
    }
  }

  return (
    <>
      <div className="relative inline-block group">
        <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-md">
          {currentAvatarUrl ? (
            <img src={currentAvatarUrl} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-blue-50 text-blue-300">
              <Camera className="h-8 w-8" />
            </div>
          )}
        </div>

        <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          ) : (
            <Camera className="h-6 w-6 text-white" />
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
      </div>

      <ErrorModal
        open={!!errorMessage}
        onOpenChange={(open) => { if (!open) setErrorMessage(null) }}
        title={isAr ? "خطأ في رفع الصورة" : "Image Upload Error"}
        message={errorMessage}
      />
    </>
  )
}
