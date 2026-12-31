
import { memo } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

function PanelHeader({
    title,
    icon: Icon,
    subtitle,
    collapsible = false,
    collapsed = false,
    onToggle,
    action,
    className = '',
}) {
    return (
        <div
            className={`
                flex min-h-[52px] items-center justify-between
                border-b border-slate-200 bg-white px-4 py-3
                ${className}
            `}
        >
            <div className="flex min-w-0 items-center gap-2.5">

                {collapsible && (
                    <button
                        type="button"
                        onClick={onToggle}
                        aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
                        aria-expanded={!collapsed}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        {collapsed ? (
                            <ChevronRight size={16} />
                        ) : (
                            <ChevronDown size={16} />
                        )}
                    </button>
                )}

                {Icon && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
                        <Icon size={17} strokeWidth={2} />
                    </div>
                )}

                <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-slate-800">
                        {title}
                    </h2>

                    {subtitle && (
                        <p className="mt-0.5 truncate text-[10px] text-slate-400">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {action && (
                <div className="ml-3 flex shrink-0 items-center gap-1">
                    {action}
                </div>
            )}
        </div>
    )
}

export default memo(PanelHeader)
