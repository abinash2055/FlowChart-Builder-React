
import { memo } from 'react'

function IconButton({
    icon: Icon,
    label,
    title,
    onClick,
    active = false,
    disabled = false,
    variant = 'default',
    size = 'md',
    className = '',
    type = 'button',
}) {
    const sizeClasses = {
        sm: 'h-7 w-7',
        md: 'h-9 w-9',
        lg: 'h-10 w-10',
    }

    const variantClasses = {
        default: active
            ? 'border-cyan-200 bg-cyan-50 text-cyan-700'
            : 'border-transparent bg-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-100 hover:text-slate-800',

        primary:
            'border-cyan-600 bg-cyan-500 text-white hover:bg-cyan-600',

        danger:
            'border-transparent bg-transparent text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600',

        outline:
            'border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700',
    }

    return (
        <button
            type={type}
            onClick={onClick}
            title={title || label}
            aria-label={label || title}
            aria-pressed={active}
            disabled={disabled}
            className={`
                inline-flex shrink-0 items-center justify-center
                rounded-lg border
                transition-all duration-200
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-cyan-400
                focus-visible:ring-offset-2
                disabled:pointer-events-none
                disabled:opacity-40
                ${sizeClasses[size] || sizeClasses.md}
                ${variantClasses[variant] || variantClasses.default}
                ${className}
            `}
        >
            {Icon && (
                <Icon
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                />
            )}
        </button>
    )
}

export default memo(IconButton)
