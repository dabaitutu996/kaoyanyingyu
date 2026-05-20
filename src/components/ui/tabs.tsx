import * as React from "react"
import { cn } from "@/lib/utils"

interface TabsContextValue {
  value: string
  onValueChange: (v: string) => void
}
const TabsContext = React.createContext<TabsContextValue>({ value: "", onValueChange: () => {} })

function Tabs({ value, onValueChange, className, children, ...props }: { value: string; onValueChange: (v: string) => void } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={cn("flex flex-col", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

function TabsList({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="tablist"
      className={cn("flex bg-surface border-b border-border", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function TabsTrigger({ value, className, children, ...props }: { value: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = React.useContext(TabsContext)
  const isActive = ctx.value === value
  return (
    <button
      role="tab"
      aria-selected={isActive}
      className={cn(
        "flex-1 px-3 py-2.5 text-xs font-sans font-medium transition-colors relative",
        isActive
          ? "text-accent"
          : "text-ink-muted hover:text-ink-light",
        className
      )}
      onClick={() => ctx.onValueChange(value)}
      {...props}
    >
      {children}
      {isActive && (
        <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-accent rounded-full" />
      )}
    </button>
  )
}

function TabsContent({ value, className, children, ...props }: { value: string } & React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(TabsContext)
  if (ctx.value !== value) return null
  return (
    <div role="tabpanel" className={cn("flex-1 overflow-y-auto", className)} {...props}>
      {children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
