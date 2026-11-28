"use client"

import * as React from "react"
import { AlertTriangle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTranslation } from "@/lib/i18n/client"

interface ErrorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  message: string | null
  icon?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
  closeLabel?: string
}

export default function ErrorModal({
  open,
  onOpenChange,
  title,
  message,
  icon,
  actionLabel,
  onAction,
  closeLabel,
}: ErrorModalProps) {
  const { dict, dir } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6" dir={dir} showCloseButton={true}>
        <DialogHeader className="items-center text-center sm:items-start sm:text-start">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            {icon || <AlertTriangle className="h-6 w-6" />}
          </div>
          <DialogTitle className="text-lg font-bold text-gray-900">
            {title || dict.common.error}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600 leading-relaxed pt-1">
            {message}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4 bg-transparent border-0 p-0 m-0 flex-col sm:flex-row gap-2">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="w-full sm:w-auto rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition"
            >
              {actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={`w-full sm:w-auto rounded-xl px-6 py-2.5 text-sm font-bold transition ${
              actionLabel
                ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                : "bg-red-600 text-white shadow-sm hover:bg-red-700"
            }`}
          >
            {closeLabel || dict.common.close}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
