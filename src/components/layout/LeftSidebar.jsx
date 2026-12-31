
import { useMemo, useState } from 'react'
import {
    Search,
    ChevronDown,
    ChevronRight,
    Shapes,
    X,
    Grip,
} from 'lucide-react'

import { shapeLibrary } from '../../data/shapes'
import { useDiagramStore } from '../../store/diagramStore'
import PanelHeader from '../common/PanelHeader'

function LeftSidebar() {
    const [searchTerm, setSearchTerm] = useState('')
    const [expandedCategories, setExpandedCategories] = useState({
        General: true,
        Flowchart: true,
        Technology: true,
    })

    const { addNode } = useDiagramStore()

    // FILTER SHAPES
    const filteredLibrary = useMemo(() => {
        const search = searchTerm.trim().toLowerCase()

        if (!search) return shapeLibrary

        return shapeLibrary
            .map((category) => ({
                ...category,
                shapes: category.shapes.filter((shape) => {
                    return (
                        shape.label.toLowerCase().includes(search) ||
                        shape.type.toLowerCase().includes(search)
                    )
                }),
            }))
            .filter((category) => category.shapes.length > 0)
    }, [searchTerm])

    // TOGGLE CATEGORY
    const toggleCategory = (categoryName) => {
        setExpandedCategories((previous) => ({
            ...previous,
            [categoryName]: !previous[categoryName],
        }))
    }

    // ADD SHAPE TO CANVAS
    const handleAddShape = (type) => {
        const offset = Math.floor(Math.random() * 5)

        addNode(type, {
            x: 120 + offset * 25,
            y: 120 + offset * 25,
        })
    }

    // START DRAGGING
    const handleDragStart = (event, type) => {
        event.dataTransfer.setData('application/reactflow', type)
        event.dataTransfer.effectAllowed = 'move'
    }

    return (
        <aside className="flex h-full w-[250px] shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white">

            {/* HEADER */}
            <PanelHeader
                title="Shape Library"
                subtitle="Drag and drop onto canvas"
                icon={Shapes}
            />

            {/* SEARCH */}
            <div className="border-b border-slate-100 p-3">
                <div className="relative">
                    <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search shapes..."
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                    />

                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            aria-label="Clear search"
                            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                        >
                            <X size={13} />
                        </button>
                    )}
                </div>
            </div>

            {/* SHAPE CATEGORIES */}
            <div className="flex-1 overflow-y-auto p-3">

                {filteredLibrary.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Search size={25} className="mb-3 text-slate-300" />

                        <p className="text-xs font-semibold text-slate-500">
                            No shapes found
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                            Try another search term.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">

                        {filteredLibrary.map((category) => {
                            const isExpanded = searchTerm
                                ? true
                                : expandedCategories[category.name] ?? true

                            return (
                                <section key={category.name}>

                                    {/* CATEGORY HEADER */}
                                    <button
                                        type="button"
                                        onClick={() => toggleCategory(category.name)}
                                        className="mb-2 flex w-full items-center justify-between rounded-md px-1 py-1.5 text-left transition hover:bg-slate-50"
                                    >
                                        <div className="flex items-center gap-2">
                                            {isExpanded ? (
                                                <ChevronDown
                                                    size={14}
                                                    className="text-slate-400"
                                                />
                                            ) : (
                                                <ChevronRight
                                                    size={14}
                                                    className="text-slate-400"
                                                />
                                            )}

                                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                                {category.name}
                                            </span>
                                        </div>

                                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-400">
                                            {category.shapes.length}
                                        </span>
                                    </button>

                                    {/* SHAPE GRID */}
                                    {isExpanded && (
                                        <div className="grid grid-cols-3 gap-2">

                                            {category.shapes.map((shape) => {
                                                const ShapeIcon = shape.icon || Shapes

                                                return (
                                                    <button
                                                        key={shape.type}
                                                        type="button"
                                                        draggable
                                                        onClick={() => handleAddShape(shape.type)}
                                                        onDragStart={(event) =>
                                                            handleDragStart(event, shape.type)
                                                        }
                                                        title={`${shape.label} — click to add or drag to canvas`}
                                                        className="group flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-white px-1 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-50 hover:shadow-sm active:scale-95"
                                                    >
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500 transition group-hover:bg-white group-hover:text-cyan-600">
                                                            <ShapeIcon
                                                                size={20}
                                                                strokeWidth={1.7}
                                                            />
                                                        </div>

                                                        <span className="w-full truncate text-center text-[9px] font-medium text-slate-600 group-hover:text-cyan-700">
                                                            {shape.label}
                                                        </span>

                                                        <Grip
                                                            size={10}
                                                            className="absolute hidden text-cyan-400 group-hover:block"
                                                        />
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    )}
                                </section>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <div className="border-t border-slate-100 bg-slate-50 px-3 py-2.5">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">
                        Available shapes
                    </span>

                    <span className="text-[10px] font-semibold text-slate-600">
                        {shapeLibrary.reduce(
                            (total, category) => total + category.shapes.length,
                            0
                        )}
                    </span>
                </div>

                <p className="mt-1 text-[9px] text-slate-400">
                    Click to add · Drag to position
                </p>
            </div>
        </aside>
    )
}

export default LeftSidebar
