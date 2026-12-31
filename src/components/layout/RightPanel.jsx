
import { useMemo, useState } from 'react'

import {
    Settings2,
    Palette,
    Type,
    Move,
    Square,
    RotateCcw,
    PaintBucket,
    Ruler,
    Bold,
    Italic,
    Underline,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Plus,
    Minus,
} from 'lucide-react'

import { useDiagramStore } from '../../store/diagramStore'
import { defaultNodeStyle, shapeLabels } from '../../data/shapes'
import PanelHeader from '../common/PanelHeader'

// COLOR PRESETS
const colorPresets = [
    '#FFFFFF',
    '#F1F5F9',
    '#E0F2FE',
    '#DCFCE7',
    '#FEF3C7',
    '#FCE7F3',
    '#F3E8FF',
    '#FFE4E6',
]

const borderPresets = [
    '#64748B',
    '#0F172A',
    '#0891B2',
    '#2563EB',
    '#16A34A',
    '#D97706',
    '#DB2777',
    '#9333EA',
]

const fontFamilies = [
    { label: 'Arial', value: 'Arial, sans-serif' },
    { label: 'Inter', value: 'Inter, sans-serif' },
    { label: 'Roboto', value: 'Roboto, sans-serif' },
    { label: 'Georgia', value: 'Georgia, serif' },
    { label: 'Times New Roman', value: '"Times New Roman", serif' },
    { label: 'Courier New', value: '"Courier New", monospace' },
    { label: 'Verdana', value: 'Verdana, sans-serif' },
]

// SECTION HEADER
function SectionHeader({ icon: Icon, title, action }) {
    return (
        <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Icon size={14} className="text-cyan-600" />

                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {title}
                </h3>
            </div>

            {action}
        </div>
    )
}

// PROPERTY FIELD
function PropertyField({
    label,
    value,
    onChange,
    type = 'text',
    min,
    max,
    step,
    onFocus,
    onBlur,
}) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                {label}
            </span>

            <input
                type={type}
                value={value ?? ''}
                min={min}
                max={max}
                step={step}
                onFocus={onFocus}
                onBlur={onBlur}
                onChange={(event) => {
                    const nextValue =
                        type === 'number'
                            ? Number(event.target.value)
                            : event.target.value

                    onChange(nextValue)
                }}
                className="property-input h-8 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />
        </label>
    )
}

// COLOR FIELD
function ColorField({ label, value, presets, onChange }) {
    return (
        <div>
            <span className="mb-2 block text-[10px] font-medium text-slate-500">
                {label}
            </span>

            <div className="flex items-center gap-2">
                <input
                    type="color"
                    value={value || '#FFFFFF'}
                    onChange={(event) => onChange(event.target.value)}
                    title={`Choose ${label.toLowerCase()}`}
                    className="h-8 w-10 cursor-pointer rounded-md border border-slate-200 bg-white p-0.5"
                />

                <input
                    type="text"
                    value={value || ''}
                    onChange={(event) => onChange(event.target.value)}
                    className="property-input h-8 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 text-[11px] uppercase text-slate-600 outline-none focus:border-cyan-400"
                />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
                {presets.map((color) => (
                    <button
                        key={color}
                        type="button"
                        title={color}
                        onClick={() => onChange(color)}
                        className={`h-5 w-5 rounded-full border transition hover:scale-110 ${value?.toLowerCase() === color.toLowerCase()
                            ? 'border-cyan-500 ring-2 ring-cyan-200'
                            : 'border-slate-200'
                            }`}
                        style={{ backgroundColor: color }}
                    />
                ))}
            </div>
        </div>
    )
}

// FORMAT BUTTON
function FormatButton({ icon: Icon, label, active, onClick }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={onClick}
            className={`flex h-8 flex-1 items-center justify-center rounded-md border transition ${active
                ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                : 'border-slate-200 bg-white text-slate-500 hover:border-cyan-300 hover:bg-cyan-50'
                }`}
        >
            <Icon size={15} />
        </button>
    )
}

// CONNECTOR PROPERTIES
function ConnectorProperties({ edge, updateEdgeData, resetEdgeStyle }) {
    const data = edge.data || {}

    const {
        nodes,
        setEdgeRoutingMode,
        addEdgePoint,
        removeEdgePoint,
        resetEdgeRoute,
        setEdgeMarkerEndRotation,
    } = useDiagramStore()

    const points = data.points || []
    const routingMode = data.routingMode || 'automatic'

    const update = (key, value) => {
        updateEdgeData(edge.id, { [key]: value })
    }

    const selectClass =
        'h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-cyan-400'

    const arrowOptions = [
        { label: 'No Arrow', value: 'none' },
        { label: 'Open Arrow', value: 'arrow-open' },
        { label: 'Closed Arrow', value: 'arrow' },
    ]

    // ADD BEND POINT
    const handleAddPoint = () => {
        const sourceNode = nodes.find(
            (node) => node.id === edge.source
        )

        const targetNode = nodes.find(
            (node) => node.id === edge.target
        )

        if (!sourceNode || !targetNode) return

        const sourceWidth =
            sourceNode.measured?.width ||
            sourceNode.width ||
            150

        const sourceHeight =
            sourceNode.measured?.height ||
            sourceNode.height ||
            60

        const targetWidth =
            targetNode.measured?.width ||
            targetNode.width ||
            150

        const targetHeight =
            targetNode.measured?.height ||
            targetNode.height ||
            60

        const sourceX =
            sourceNode.position.x + sourceWidth / 2

        const sourceY =
            sourceNode.position.y + sourceHeight / 2

        const targetX =
            targetNode.position.x + targetWidth / 2

        const targetY =
            targetNode.position.y + targetHeight / 2

        const point = {
            x: (sourceX + targetX) / 2,
            y: (sourceY + targetY) / 2,
        }

        if (routingMode !== 'manual') {
            setEdgeRoutingMode(edge.id, 'manual')
        }

        addEdgePoint(edge.id, point)
    }

    // REMOVE LAST BEND POINT
    const handleRemovePoint = () => {
        if (points.length === 0) return

        removeEdgePoint(edge.id, points.length - 1)
    }

    // RESET ROUTE
    const handleResetRoute = () => {
        resetEdgeRoute(edge.id)
    }

    const endArrowEnabled =
        !!data.markerEnd && data.markerEnd !== 'none'

    return (
        <aside className="flex h-full w-[270px] shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white">

            <PanelHeader
                title="Properties"
                subtitle="Customize connector"
                icon={Settings2}
                action={
                    <button
                        type="button"
                        onClick={() => resetEdgeStyle(edge.id)}
                        title="Reset connector style"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-cyan-600"
                    >
                        <RotateCcw size={14} />
                    </button>
                }
            />

            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                    Selected element
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-700">
                    Connector / Arrow
                </p>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">

                {/* LINE TYPE */}
                <section>
                    <SectionHeader icon={Settings2} title="Line Type" />

                    <label className="block">
                        <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                            Connector Shape
                        </span>

                        <select
                            value={data.edgeType || 'straight'}
                            onChange={(event) =>
                                update('edgeType', event.target.value)
                            }
                            className={selectClass}
                        >
                            <option value="straight">Straight Line</option>
                            <option value="bezier">Curved Line</option>
                            <option value="step">Right Angle</option>
                            <option value="smoothstep">Smooth Right Angle</option>
                        </select>
                    </label>
                </section>

                <div className="border-t border-slate-100" />

                {/* ROUTING AND BEND POINTS */}
                <section>
                    <SectionHeader
                        icon={Move}
                        title="Routing & Bend Points"
                    />

                    <div className="space-y-3">

                        <div>
                            <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                Routing Mode
                            </span>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setEdgeRoutingMode(
                                            edge.id,
                                            'automatic'
                                        )
                                    }
                                    className={`h-9 rounded-md border text-[11px] font-semibold transition ${routingMode === 'automatic'
                                        ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                                        : 'border-slate-200 bg-white text-slate-500 hover:border-cyan-300'
                                        }`}
                                >
                                    Automatic
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setEdgeRoutingMode(
                                            edge.id,
                                            'manual'
                                        )
                                    }
                                    className={`h-9 rounded-md border text-[11px] font-semibold transition ${routingMode === 'manual'
                                        ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                                        : 'border-slate-200 bg-white text-slate-500 hover:border-cyan-300'
                                        }`}
                                >
                                    Manual
                                </button>
                            </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-medium text-slate-500">
                                    Bend Points
                                </span>

                                <span className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-cyan-700">
                                    {points.length}
                                </span>
                            </div>

                            <p className="mt-1 text-[9px] leading-4 text-slate-400">
                                Select Manual mode to edit the connector route using draggable points.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddPoint}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-cyan-200 bg-cyan-50 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
                        >
                            <Plus size={14} />
                            Add Bend Point
                        </button>

                        <button
                            type="button"
                            onClick={handleRemovePoint}
                            disabled={points.length === 0}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Minus size={14} />
                            Remove Last Point
                        </button>

                        <button
                            type="button"
                            onClick={handleResetRoute}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                        >
                            <RotateCcw size={13} />
                            Reset Route
                        </button>

                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* LINE PATTERN */}
                <section>
                    <SectionHeader icon={Palette} title="Line Pattern" />

                    <label className="block">
                        <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                            Line Style
                        </span>

                        <select
                            value={data.lineStyle || 'solid'}
                            onChange={(event) =>
                                update('lineStyle', event.target.value)
                            }
                            className={selectClass}
                        >
                            <option value="solid">Solid Line</option>
                            <option value="dashed">Dashed Line</option>
                            <option value="dotted">Dotted Line</option>
                        </select>
                    </label>
                </section>

                <div className="border-t border-slate-100" />

                {/* ARROWHEADS */}
                <section>
                    <SectionHeader icon={Move} title="Arrowheads" />

                    <div className="space-y-3">

                        {/* START AND END ARROW SELECTORS */}
                        {[
                            {
                                label: 'Start Arrow',
                                key: 'markerStart',
                            },
                            {
                                label: 'End Arrow',
                                key: 'markerEnd',
                            },
                        ].map((item) => (
                            <label key={item.key} className="block">
                                <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                    {item.label}
                                </span>

                                <select
                                    value={data[item.key] || 'none'}
                                    onChange={(event) =>
                                        update(item.key, event.target.value)
                                    }
                                    className={selectClass}
                                >
                                    {arrowOptions.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        ))}

                        {/* ARROW PREVIEW */}
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="text-[10px] font-semibold text-slate-600">
                                Arrow Preview
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                                {data.markerStart && data.markerStart !== 'none'
                                    ? 'Start arrow enabled'
                                    : 'No start arrow'}
                                {' · '}
                                {endArrowEnabled
                                    ? 'End arrow enabled'
                                    : 'No end arrow'}
                            </p>
                        </div>

                        {/* END ARROWHEAD ROTATION */}
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">

                            <div className="mb-2 flex items-center justify-between">
                                <p className="text-[10px] font-semibold text-slate-600">
                                    End Arrowhead Rotation
                                </p>

                                <span className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-cyan-700">
                                    {data.markerEndRotation ?? 0}°
                                </span>
                            </div>

                            <div className="grid grid-cols-4 gap-1.5">
                                {[0, 90, 180, 270].map((angle) => (
                                    <button
                                        key={angle}
                                        type="button"
                                        disabled={!endArrowEnabled}
                                        onClick={() =>
                                            setEdgeMarkerEndRotation(
                                                edge.id,
                                                angle
                                            )
                                        }
                                        className={`h-8 rounded-md border text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${(data.markerEndRotation ?? 0) === angle
                                            ? 'border-cyan-400 bg-cyan-50 text-cyan-700'
                                            : 'border-slate-200 bg-white text-slate-500 hover:border-cyan-300'
                                            }`}
                                    >
                                        {angle}°
                                    </button>
                                ))}
                            </div>

                            <p className="mt-2 text-[9px] leading-4 text-slate-400">
                                Rotate the end arrowhead at Box B independently without changing the connector direction or route.
                            </p>

                        </div>

                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* COLOR */}
                <section>
                    <SectionHeader icon={Palette} title="Color" />

                    <ColorField
                        label="Line Color"
                        value={data.color || '#64748B'}
                        presets={borderPresets}
                        onChange={(value) => update('color', value)}
                    />
                </section>

                <div className="border-t border-slate-100" />

                {/* THICKNESS */}
                <section>
                    <SectionHeader icon={Ruler} title="Thickness" />

                    <div className="flex items-center gap-3">
                        <input
                            type="range"
                            min="1"
                            max="10"
                            step="1"
                            value={Number(data.strokeWidth || 2)}
                            onChange={(event) =>
                                update(
                                    'strokeWidth',
                                    Number(event.target.value)
                                )
                            }
                            className="min-w-0 flex-1 accent-cyan-600"
                        />

                        <span className="w-10 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-center text-xs font-semibold text-slate-600">
                            {data.strokeWidth || 2}px
                        </span>
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* ANIMATION */}
                <section>
                    <SectionHeader icon={Move} title="Animation" />

                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
                        <div>
                            <span className="block text-[11px] font-semibold text-slate-700">
                                Animated Connector
                            </span>

                            <span className="mt-0.5 block text-[9px] text-slate-400">
                                Show moving dashed flow
                            </span>
                        </div>

                        <input
                            type="checkbox"
                            checked={!!data.animated}
                            onChange={(event) =>
                                update('animated', event.target.checked)
                            }
                            className="h-4 w-4 accent-cyan-600"
                        />
                    </label>
                </section>

                <div className="border-t border-slate-100" />

                {/* RESET STYLE */}
                <section>
                    <button
                        type="button"
                        onClick={() => resetEdgeStyle(edge.id)}
                        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                    >
                        <RotateCcw size={13} />
                        Reset Connector Style
                    </button>
                </section>

            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                <p className="text-center text-[9px] text-slate-400">
                    Connector ID: {edge.id.slice(0, 12)}
                </p>
            </div>
        </aside>
    )
}

// RIGHT PANEL
function RightPanel() {
    const {
        nodes,
        edges,
        selectedNodeId,
        selectedEdgeId,
        updateNodeData,
        updateNodePosition,
        updateNodeDimensions,
        resetNodeStyle,
        updateEdgeData,
        resetEdgeStyle,
        beginHistoryTransaction,
        commitHistoryTransaction,
    } = useDiagramStore()

    const [lockAspectRatio, setLockAspectRatio] = useState(false)

    const selectedNode = useMemo(
        () => nodes.find((node) => node.id === selectedNodeId),
        [nodes, selectedNodeId]
    )

    const selectedEdge = useMemo(
        () => edges.find((edge) => edge.id === selectedEdgeId),
        [edges, selectedEdgeId]
    )

    // SHOW CONNECTOR PROPERTIES
    if (selectedEdge) {
        return (
            <ConnectorProperties
                edge={selectedEdge}
                updateEdgeData={updateEdgeData}
                resetEdgeStyle={resetEdgeStyle}
            />
        )
    }

    // EMPTY SELECTION
    if (!selectedNode) {
        return (
            <aside className="flex h-full w-[270px] shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white">
                <PanelHeader
                    title="Properties"
                    subtitle="Customize your diagram"
                    icon={Settings2}
                />

                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Settings2 size={25} strokeWidth={1.5} />
                    </div>

                    <h3 className="text-sm font-semibold text-slate-700">
                        No element selected
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-400">
                        Select a shape or connector on the canvas to view and edit its properties.
                    </p>
                </div>

                <div className="border-t border-slate-100 px-4 py-3">
                    <p className="text-center text-[10px] text-slate-400">
                        FlowCraft Properties Panel
                    </p>
                </div>
            </aside>
        )
    }

    // NODE DATA
    const nodeStyle = {
        ...defaultNodeStyle,
        ...(selectedNode.data?.style || {}),
    }

    const textStyle = selectedNode.data?.textStyle || {}

    const label = selectedNode.data?.label || ''
    const shapeType = selectedNode.data?.shapeType || 'rectangle'

    const isBold = nodeStyle.fontWeight >= 600

    // DIMENSION VALUES
    const currentWidth =
        selectedNode.style?.width ??
        selectedNode.measured?.width ??
        nodeStyle.width ??
        160

    const currentHeight =
        selectedNode.style?.height ??
        selectedNode.measured?.height ??
        nodeStyle.height ??
        80

    const aspectRatio =
        currentHeight > 0 ? currentWidth / currentHeight : 1

    // CONTENT
    const updateLabel = (value) => {
        updateNodeData(selectedNode.id, { label: value })
    }

    // APPEARANCE
    const updateStyle = (key, value) => {
        updateNodeData(selectedNode.id, {
            style: {
                ...selectedNode.data.style,
                [key]: value,
            },
        })
    }

    const updateTextStyle = (key, value) => {
        updateNodeData(selectedNode.id, {
            textStyle: {
                ...selectedNode.data.textStyle,
                [key]: value,
            },
        })
    }

    // POSITION
    const updatePosition = (axis, value) => {
        if (!Number.isFinite(Number(value))) return

        updateNodePosition(selectedNode.id, {
            ...selectedNode.position,
            [axis]: Number(value),
        })
    }

    // DIMENSIONS
    const updateDimension = (axis, value) => {
        const numericValue = Number(value)

        if (!Number.isFinite(numericValue)) return

        const minWidth = 40
        const minHeight = 30
        const maxDimension = 2000

        let nextWidth = currentWidth
        let nextHeight = currentHeight

        if (axis === 'width') {
            nextWidth = Math.min(
                maxDimension,
                Math.max(minWidth, numericValue)
            )

            if (lockAspectRatio) {
                nextHeight = Math.min(
                    maxDimension,
                    Math.max(
                        minHeight,
                        Math.round(nextWidth / aspectRatio)
                    )
                )
            }
        }

        if (axis === 'height') {
            nextHeight = Math.min(
                maxDimension,
                Math.max(minHeight, numericValue)
            )

            if (lockAspectRatio) {
                nextWidth = Math.min(
                    maxDimension,
                    Math.max(
                        minWidth,
                        Math.round(nextHeight * aspectRatio)
                    )
                )
            }
        }

        updateNodeDimensions(selectedNode.id, {
            width: nextWidth,
            height: nextHeight,
        })
    }

    // RESET
    const handleReset = () => {
        resetNodeStyle(selectedNode.id)
    }

    // RENDER NODE PROPERTIES
    return (
        <aside className="flex h-full w-[270px] shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white">

            <PanelHeader
                title="Properties"
                subtitle="Customize selected element"
                icon={Settings2}
                action={
                    <button
                        type="button"
                        onClick={handleReset}
                        title="Reset styling"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-cyan-600"
                    >
                        <RotateCcw size={14} />
                    </button>
                }
            />

            {/* SELECTED SHAPE INFORMATION */}
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                            Selected element
                        </p>

                        <p className="mt-1 text-xs font-semibold capitalize text-slate-700">
                            {shapeLabels?.[shapeType] || shapeType.replaceAll('-', ' ')}
                        </p>
                    </div>

                    <span className="rounded-md bg-cyan-50 px-2 py-1 text-[9px] font-semibold text-cyan-700">
                        {shapeType}
                    </span>
                </div>
            </div>

            {/* SCROLLABLE PROPERTIES */}
            <div className="flex-1 space-y-5 overflow-y-auto p-4">

                {/* CONTENT */}
                <section>
                    <SectionHeader icon={Type} title="Content" />

                    <PropertyField
                        label="Text / Label"
                        value={label}
                        onChange={updateLabel}
                    />
                </section>

                <div className="border-t border-slate-100" />

                {/* APPEARANCE */}
                <section>
                    <SectionHeader icon={Palette} title="Appearance" />

                    <div className="space-y-4">
                        <ColorField
                            label="Fill Color"
                            value={nodeStyle.fill || nodeStyle.background}
                            presets={colorPresets}
                            onChange={(value) => updateStyle('fill', value)}
                        />

                        <ColorField
                            label="Border Color"
                            value={nodeStyle.stroke || nodeStyle.borderColor}
                            presets={borderPresets}
                            onChange={(value) => updateStyle('stroke', value)}
                        />

                        <ColorField
                            label="Text Color"
                            value={nodeStyle.color}
                            presets={borderPresets}
                            onChange={(value) => updateStyle('color', value)}
                        />
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* BORDER */}
                <section>
                    <SectionHeader icon={Square} title="Border & Shape" />

                    <div className="grid grid-cols-2 gap-3">
                        <PropertyField
                            label="Border Width"
                            type="number"
                            min={0}
                            max={12}
                            value={nodeStyle.strokeWidth ?? nodeStyle.borderWidth ?? 2}
                            onChange={(value) => updateStyle('strokeWidth', value)}
                        />

                        <PropertyField
                            label="Corner Radius"
                            type="number"
                            min={0}
                            max={100}
                            value={nodeStyle.borderRadius ?? 8}
                            onChange={(value) => updateStyle('borderRadius', value)}
                        />
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* TYPOGRAPHY */}
                <section>
                    <SectionHeader icon={Type} title="Typography" />

                    <div className="space-y-4">

                        <div>
                            <span className="mb-2 block text-[10px] font-medium text-slate-500">
                                Text Formatting
                            </span>

                            <div className="flex gap-2">
                                <FormatButton
                                    icon={Bold}
                                    label="Bold"
                                    active={isBold}
                                    onClick={() =>
                                        updateStyle('fontWeight', isBold ? 400 : 700)
                                    }
                                />

                                <FormatButton
                                    icon={Italic}
                                    label="Italic"
                                    active={!!textStyle.italic}
                                    onClick={() =>
                                        updateTextStyle('italic', !textStyle.italic)
                                    }
                                />

                                <FormatButton
                                    icon={Underline}
                                    label="Underline"
                                    active={!!textStyle.underline}
                                    onClick={() =>
                                        updateTextStyle('underline', !textStyle.underline)
                                    }
                                />
                            </div>
                        </div>

                        <div>
                            <span className="mb-2 block text-[10px] font-medium text-slate-500">
                                Text Alignment
                            </span>

                            <div className="flex gap-2">
                                <FormatButton
                                    icon={AlignLeft}
                                    label="Align left"
                                    active={(textStyle.textAlign || 'center') === 'left'}
                                    onClick={() =>
                                        updateTextStyle('textAlign', 'left')
                                    }
                                />

                                <FormatButton
                                    icon={AlignCenter}
                                    label="Align center"
                                    active={(textStyle.textAlign || 'center') === 'center'}
                                    onClick={() =>
                                        updateTextStyle('textAlign', 'center')
                                    }
                                />

                                <FormatButton
                                    icon={AlignRight}
                                    label="Align right"
                                    active={(textStyle.textAlign || 'center') === 'right'}
                                    onClick={() =>
                                        updateTextStyle('textAlign', 'right')
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <PropertyField
                                label="Font Size"
                                type="number"
                                min={8}
                                max={48}
                                value={nodeStyle.fontSize ?? 13}
                                onChange={(value) =>
                                    updateStyle('fontSize', value)
                                }
                            />

                            <label className="block">
                                <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                    Font Weight
                                </span>

                                <select
                                    value={nodeStyle.fontWeight ?? 500}
                                    onChange={(event) =>
                                        updateStyle(
                                            'fontWeight',
                                            Number(event.target.value)
                                        )
                                    }
                                    className="h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none focus:border-cyan-400"
                                >
                                    <option value={400}>Regular</option>
                                    <option value={500}>Medium</option>
                                    <option value={600}>Semibold</option>
                                    <option value={700}>Bold</option>
                                    <option value={800}>Extra Bold</option>
                                </select>
                            </label>
                        </div>

                        <label className="block">
                            <span className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                Font Family
                            </span>

                            <select
                                value={textStyle.fontFamily || 'Arial, sans-serif'}
                                onChange={(event) =>
                                    updateTextStyle('fontFamily', event.target.value)
                                }
                                className="h-8 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-cyan-400"
                            >
                                {fontFamilies.map((font) => (
                                    <option key={font.label} value={font.value}>
                                        {font.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* DIMENSIONS */}
                <section>
                    <SectionHeader icon={Ruler} title="Dimensions" />

                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <PropertyField
                                label="Width (px)"
                                type="number"
                                min={40}
                                max={2000}
                                step={1}
                                value={Math.round(currentWidth)}
                                onChange={(value) =>
                                    updateDimension('width', value)
                                }
                                onFocus={beginHistoryTransaction}
                                onBlur={commitHistoryTransaction}
                            />

                            <PropertyField
                                label="Height (px)"
                                type="number"
                                min={30}
                                max={2000}
                                step={1}
                                value={Math.round(currentHeight)}
                                onChange={(value) =>
                                    updateDimension('height', value)
                                }
                                onFocus={beginHistoryTransaction}
                                onBlur={commitHistoryTransaction}
                            />
                        </div>

                        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 transition hover:border-cyan-300">
                            <div>
                                <span className="block text-[11px] font-semibold text-slate-700">
                                    Lock Aspect Ratio
                                </span>

                                <span className="mt-0.5 block text-[9px] text-slate-400">
                                    Maintain shape proportions
                                </span>
                            </div>

                            <input
                                type="checkbox"
                                checked={lockAspectRatio}
                                onChange={(event) =>
                                    setLockAspectRatio(event.target.checked)
                                }
                                className="h-4 w-4 cursor-pointer accent-cyan-600"
                            />
                        </label>

                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>Current Aspect Ratio</span>

                            <span className="font-semibold text-slate-600">
                                {currentWidth}:{currentHeight}
                            </span>
                        </div>
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* POSITION */}
                <section>
                    <SectionHeader icon={Move} title="Position" />

                    <div className="grid grid-cols-2 gap-3">
                        <PropertyField
                            label="X Position"
                            type="number"
                            value={Math.round(selectedNode.position.x)}
                            onChange={(value) =>
                                updatePosition('x', value)
                            }
                            onFocus={beginHistoryTransaction}
                            onBlur={commitHistoryTransaction}
                        />

                        <PropertyField
                            label="Y Position"
                            type="number"
                            value={Math.round(selectedNode.position.y)}
                            onChange={(value) =>
                                updatePosition('y', value)
                            }
                            onFocus={beginHistoryTransaction}
                            onBlur={commitHistoryTransaction}
                        />
                    </div>
                </section>

                <div className="border-t border-slate-100" />

                {/* QUICK ACTIONS */}
                <section>
                    <SectionHeader icon={PaintBucket} title="Quick Actions" />

                    <button
                        type="button"
                        onClick={handleReset}
                        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                    >
                        <RotateCcw size={13} />
                        Reset to Default Style
                    </button>
                </section>
            </div>

            {/* FOOTER */}
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                <p className="text-center text-[9px] text-slate-400">
                    Element ID: {selectedNode.id.slice(0, 12)}
                </p>
            </div>
        </aside>
    )
}

export default RightPanel
