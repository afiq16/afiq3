import React, { useState, useRef, useEffect } from 'react'
import { sound } from '../utils/sound'
import { TERMINAL_COMMANDS } from '../data/portfolioData'
import { Terminal as TerminalIcon, X, Maximize2, Minimize2, CornerDownLeft } from 'lucide-react'

interface TerminalProps {
  isOpen: boolean
  onClose: () => void
}

interface CommandHistory {
  command: string
  output: string
  isError?: boolean
}

export const TerminalModal: React.FC<TerminalProps> = ({ isOpen, onClose }) => {
  const [inputVal, setInputVal] = useState('')
  const [history, setHistory] = useState<CommandHistory[]>([
    {
      command: 'welcome',
      output:
        'AFIQ CYBER SHELL v2.4 (x86_64-spatial-arch)\nType "help" for a list of authorized commands, or click the quick pills below.',
    },
  ])
  const [isMaximized, setIsMaximized] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 150)
    }
  }, [isOpen])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  if (!isOpen) return null

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase()
    sound.playClick()

    if (!trimmed) return

    if (trimmed === 'clear') {
      setHistory([])
      setInputVal('')
      return
    }

    if (trimmed === 'exit' || trimmed === 'quit') {
      onClose()
      return
    }

    if (trimmed === 'meet' || trimmed === 'vip' || trimmed === 'meeting') {
      onClose()
      window.location.hash = '#meet'
      return
    }

    const output =
      TERMINAL_COMMANDS[trimmed] ||
      `Command not recognized: "${trimmed}". Type "help" to view available directives.`

    setHistory((prev) => [
      ...prev,
      {
        command: cmd,
        output,
        isError: !TERMINAL_COMMANDS[trimmed],
      },
    ])
    setInputVal('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(inputVal)
    }
  }

  const quickPills = ['about', 'skills', 'projects', 'stats', 'contact', 'meet', 'clear']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div
        className={`relative w-full rounded-2xl bg-[#070919] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.2)] overflow-hidden flex flex-col transition-all duration-300 ${
          isMaximized ? 'h-[92vh] max-w-5xl' : 'h-[580px] max-w-3xl'
        }`}
      >
        {/* Terminal Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#0a0d24] border-b border-white/10 select-none">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={onClose}
                className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-400 transition-colors"
                title="Close"
              />
              <button
                onClick={() => setHistory([])}
                className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-400 transition-colors"
                title="Clear"
              />
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-400 transition-colors"
                title="Toggle Size"
              />
            </div>
            <div className="ml-3 flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <TerminalIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>afiq@quantum-terminal: ~</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5"
            >
              {isMaximized ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Action Command Chips */}
        <div className="px-4 py-2 bg-[#050716] border-b border-white/5 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider shrink-0">
            Quick Directives:
          </span>
          {quickPills.map((pill) => (
            <button
              key={pill}
              onClick={() => handleCommand(pill)}
              onMouseEnter={() => sound.playHover()}
              className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 hover:bg-cyan-500/15 text-slate-300 hover:text-cyan-300 border border-white/5 hover:border-cyan-500/30 transition duration-150 shrink-0"
            >
              ${pill}
            </button>
          ))}
        </div>

        {/* Terminal Output Area */}
        <div className="flex-1 p-4 font-mono text-xs sm:text-sm overflow-y-auto space-y-3 select-text">
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-400">
                <span className="text-violet-400 font-bold">afiq@core:~$</span>
                <span className="text-white font-medium">{item.command}</span>
              </div>
              <div
                className={`whitespace-pre-wrap pl-4 leading-relaxed ${
                  item.isError ? 'text-rose-400' : 'text-slate-300'
                }`}
              >
                {item.output}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Terminal Input Bar */}
        <div className="p-3 bg-[#0a0d24] border-t border-white/10 flex items-center gap-2">
          <span className="text-violet-400 font-mono text-xs font-bold pl-1">
            afiq@core:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type 'help', 'skills', 'about'..."
            className="flex-1 bg-transparent border-none outline-none font-mono text-xs sm:text-sm text-cyan-200 placeholder:text-slate-600"
          />
          <button
            onClick={() => handleCommand(inputVal)}
            className="p-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 transition-colors"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
