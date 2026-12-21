import { motion } from 'framer-motion'
import { Moon, Radio, Server, ShieldCheck, Sun } from 'lucide-react'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function SettingsPage() {
  const gateways = useScadaStore((s) => s.gateways)
  const toggleGateway = useScadaStore((s) => s.toggleGateway)
  const liveStreaming = useScadaStore((s) => s.liveStreaming)
  const toggleLiveStreaming = useScadaStore((s) => s.toggleLiveStreaming)
  const theme = useScadaStore((s) => s.theme)
  const setTheme = useScadaStore((s) => s.setTheme)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-5"
    >
      <div className="glass-panel rounded-[26px] p-5 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
              SCADA Gateway & Protocol Settings
            </h1>
            <p className="text-xs text-[#7E8C98]">
              Configure industrial adapters for MQTT, WebSocket, REST API, and OPC UA gateways
            </p>
          </div>

          <button
            type="button"
            onClick={toggleLiveStreaming}
            className={cn(
              'flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
              liveStreaming
                ? 'border-[#20D6C5]/40 bg-[#20D6C5]/15 text-[#20D6C5]'
                : 'border-white/15 bg-white/[0.05] text-[#89949E]'
            )}
          >
            <Radio className="h-3.5 w-3.5" />
            {liveStreaming ? 'Simulation Active' : 'Simulation Paused'}
          </button>
        </div>

        {/* Theme Appearance Selector */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#F4F7FA]">
                Interface Theme
              </h2>
              <p className="text-xs text-[#7E8C98]">
                Switch between Dark Control Center and White Frosted Glassmorphism
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                  theme === 'dark'
                    ? 'bg-[#20D6C5] text-[#0B1118]'
                    : 'text-[#89949E] hover:text-[#F4F7FA]'
                )}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark Mode
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                  theme === 'light'
                    ? 'bg-[#20D6C5] text-[#0B1118]'
                    : 'text-[#89949E] hover:text-[#F4F7FA]'
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                White Mode
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {gateways.map((gw) => (
            <div
              key={gw.id}
              className="glass-card flex items-center justify-between rounded-2xl p-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#20D6C5]">
                  <Server className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-[#F4F7FA]">
                      {gw.protocol}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                        gw.enabled
                          ? 'bg-[#36D17C]/15 text-[#36D17C]'
                          : 'bg-[#89949E]/15 text-[#89949E]'
                      )}
                    >
                      {gw.status}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#7E8C98]">{gw.endpoint}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-[#B9C4CE]">
                    <ShieldCheck className="h-3 w-3 text-[#20D6C5]" />
                    Latency: {gw.latencyMs}ms (Mock Adapter)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleGateway(gw.id)}
                className={cn(
                  'h-6 w-11 rounded-full p-0.5 transition-colors',
                  gw.enabled ? 'bg-[#20D6C5]' : 'bg-white/15'
                )}
              >
                <span
                  className={cn(
                    'block h-5 w-5 rounded-full bg-[#0B1118] transition-transform',
                    gw.enabled ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
