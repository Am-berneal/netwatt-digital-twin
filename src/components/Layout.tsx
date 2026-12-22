import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Icon, LivePill } from './ui'
import { useLiveClock } from '../lib/hooks'

const NAV = [
  { to: '/', label: 'Cooling-Aware Scheduling', icon: 'bolt', group: 'Home' },
  { to: '/overview', label: 'Facility Overview', icon: 'dns', group: 'Operate' },
  { to: '/carbon-forecast', label: 'Carbon Forecast', icon: 'eco', group: 'Operate' },
  { to: '/gpu-telemetry', label: 'GPU Telemetry', icon: 'memory', group: 'Operate' },
  { to: '/analytics', label: 'Honest Savings Analytics', icon: 'query_stats', group: 'Analyze' },
  { to: '/capacity-pool', label: 'Capacity Pool', icon: 'donut_large', group: 'Analyze' },
  { to: '/compliance', label: 'Policy Compliance', icon: 'fact_check', group: 'Govern' },
  { to: '/audit-trail', label: 'Optimizer Audit Trail', icon: 'history', group: 'Govern' },
  { to: '/agents', label: 'Agent Orchestration', icon: 'hub', group: 'Govern' },
  { to: '/assistant', label: 'Ask Twin', icon: 'terminal', group: 'Govern' },
]

const GROUPS = ['Home', 'Operate', 'Analyze', 'Govern']

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const clock = useLiveClock()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  return (
    <div className="min-h-screen floorplan-grid-bg flex">
      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed lg:static inset-y-0 left-0 z-40 w-[264px] shrink-0 border-r border-outline-variant bg-surface-container-low flex flex-col transition-transform duration-300 ease-surface-enter',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <motion.div
          className="flex items-center gap-gutter-sm px-gutter-lg h-[64px] border-b border-outline-variant"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
        >
          <motion.div
            className="relative w-11 h-11 shrink-0 flex items-center justify-center"
            whileHover={{ scale: 1.08, rotate: -3 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <span className="absolute inset-0 rounded-full bg-primary/25 blur-md animate-pulse-dot" />
            <img src="/logo-icon.png" alt="NetWatt" className="relative w-full h-full object-contain drop-shadow-[0_0_8px_rgba(79,209,197,0.45)]" />
          </motion.div>
          <div className="flex flex-col leading-none">
            <span className="font-title text-title-sm text-on-surface">NetWatt</span>
            <span className="font-mono text-[10px] text-on-surface-variant tracking-wider">DCIM SUSTAINABILITY TWIN</span>
          </div>
        </motion.div>

        <nav className="flex-1 overflow-y-auto py-gutter-md flex flex-col gap-section px-gutter-md">
          {GROUPS.map((group) => (
            <div key={group} className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant/70 uppercase tracking-wider px-gutter-sm mb-gutter-xs">{group}</span>
              {NAV.filter((n) => n.group === group).map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.03, duration: 0.3, ease: [0.2, 0, 0, 1] }}
                >
                  <NavLink
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'relative flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-all duration-state-change ease-state-change hover:scale-[1.02] active:scale-[0.97]',
                        isActive ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="nav-pill"
                            className="absolute inset-0 rounded bg-primary-container"
                            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                          />
                        )}
                        <Icon name={item.icon} className="relative text-headline-md transition-transform duration-state-change group-hover:scale-110" />
                        <span className="relative">{item.label}</span>
                        {isActive && (
                          <motion.span
                            className="relative ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                            animate={{ opacity: [1, 0.3, 1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-gutter-md border-t border-outline-variant">
          <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded bg-surface-container border border-outline-variant">
            <span className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-label text-label-sm text-primary">OE</span>
            <div className="flex flex-col leading-tight">
              <span className="font-label text-label-lg text-on-surface">Ops Engineer</span>
              <span className="font-body text-body-sm text-on-surface-variant">Hall B Shift Lead</span>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        <motion.header
          className="sticky top-0 z-20 border-b border-outline-variant bg-surface-container-low/90 backdrop-blur"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
        >
          <div className="h-[64px] px-gutter-lg flex items-center justify-between gap-gutter-md">
            <button
              className="lg:hidden text-on-surface transition-transform duration-state-change hover:scale-110 active:scale-90"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Icon name="menu" className="text-headline-lg" />
            </button>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-md text-on-surface-variant">US-EAST-04 · ASHBURN</span>
              <span className="text-outline">·</span>
              <motion.span
                key={clock}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="font-mono text-mono-md text-on-surface tabular-nums"
              >
                {clock}
              </motion.span>
            </div>
            <LivePill />
          </div>
        </motion.header>

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-gutter-xl py-section">
          <AnimatePresence mode="wait">
            <React.Fragment key={location.pathname}>{children}</React.Fragment>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
