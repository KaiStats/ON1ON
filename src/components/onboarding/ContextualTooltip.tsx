import { useState, useEffect } from 'react'
import { X, Lightbulb } from 'lucide-react'

interface ContextualTooltipProps {
  id: string
  title: string
  content: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  onDismiss?: () => void
}

export function ContextualTooltip({
  id,
  title,
  content,
  position = 'bottom',
  delay = 1000,
  onDismiss
}: ContextualTooltipProps) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const dismissedTooltips = JSON.parse(localStorage.getItem('dismissedTooltips') || '[]')
    if (dismissedTooltips.includes(id)) {
      setDismissed(true)
      return
    }

    const timer = setTimeout(() => {
      setVisible(true)
    }, delay)

    return () => clearTimeout(timer)
  }, [id, delay])

  const handleDismiss = () => {
    setVisible(false)
    setDismissed(true)

    const dismissedTooltips = JSON.parse(localStorage.getItem('dismissedTooltips') || '[]')
    dismissedTooltips.push(id)
    localStorage.setItem('dismissedTooltips', JSON.stringify(dismissedTooltips))

    onDismiss?.()
  }

  if (!visible || dismissed) return null

  const positionClasses = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
    right: 'left-full ml-2'
  }

  return (
    <div
      className={`absolute ${positionClasses[position]} left-1/2 transform -translate-x-1/2 z-50 w-72 max-w-[calc(100vw-2rem)] animate-fade-in`}
    >
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-lg shadow-2xl p-4 border-2 border-blue-400">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-yellow-300" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm mb-1">{title}</h4>
            <p className="text-xs text-blue-100">{content}</p>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-blue-200 hover:text-white transition-colors p-1 rounded hover:bg-blue-500/30"
            aria-label="Dismiss tooltip"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`absolute w-3 h-3 bg-blue-600 transform rotate-45 ${
            position === 'bottom' ? '-top-1.5 left-1/2 -translate-x-1/2' :
            position === 'top' ? '-bottom-1.5 left-1/2 -translate-x-1/2' :
            position === 'right' ? '-left-1.5 top-1/2 -translate-y-1/2' :
            '-right-1.5 top-1/2 -translate-y-1/2'
          }`}
        />
      </div>
    </div>
  )
}

export function resetAllTooltips() {
  localStorage.removeItem('dismissedTooltips')
}
