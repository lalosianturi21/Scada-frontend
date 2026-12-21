import { useState } from 'react'
import { Radio, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useScadaStore } from '@/store/useScadaStore'

export function CommandBar() {
  const [input, setInput] = useState('')
  const navigate = useNavigate()
  const setSearchQuery = useScadaStore((s) => s.setSearchQuery)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    setSearchQuery(trimmed)
    if (trimmed.toLowerCase().includes('alarm')) {
      navigate('/alarms')
    } else if (trimmed.toLowerCase().includes('sensor')) {
      navigate('/sensors')
    } else if (trimmed.toLowerCase().includes('chart') || trimmed.toLowerCase().includes('monitor')) {
      navigate('/monitoring')
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full border border-white/15 bg-[#101A23]/80 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all focus-within:border-[#20D6C5]/60 focus-within:shadow-[0_0_24px_rgba(32,214,197,0.2)]"
      >
        <Sparkles className="h-4 w-4 shrink-0 text-[#F4F7FA]" />
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setSearchQuery(e.target.value)
          }}
          placeholder="Search equipment, sensors, or SCADA command..."
          className="w-full bg-transparent text-xs text-[#F4F7FA] placeholder-[#7E8C98] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Execute command"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#20D6C5]/15 text-[#20D6C5] transition-colors hover:bg-[#20D6C5]/30"
        >
          <Radio className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  )
}
