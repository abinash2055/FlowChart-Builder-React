
import { memo } from 'react'
import {
    MousePointer2,
    Workflow,
    GitBranch,
    Grid3X3,
    Magnet,
    ZoomIn,
    ZoomOut,
    Activity,
} from 'lucide-react'

import { useDiagramStore } from '../../store/diagramStore'

function StatusItem({ icon: Icon, label, value, active }) {
    return (
        <div
            className={`flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 ${active
                    ? 'text-cyan-700'
                    : 'text-slate-500'
                }`}
            title={label}
        >
            {Icon && <Icon size={12} />}

            <span className="text-[10px] font-medium">
                {value}
            </span>
        </div>
    )
}

function StatusBar() {
    const {
        nodes,
        edges,
        selectedNodeId,
        showGrid,
        snapToGrid,
        zoom,
    } = useDiagramStore()

    const selectedNode = nodes.find(
        (node) => node.id === selectedNodeId
    )

    const zoomPercentage = Math.round((zoom || 1) * 100)

    return (
        <footer className="flex h-8 shrink-0 items-center justify-between border-t border-slate-200 bg-white px-3">

            {/* LEFT SIDE */}
            <div className="flex min-w-0 items-center gap-1 sm:gap-2">

                <StatusItem
                    icon={Workflow}
                    label="Total nodes"
                    value={`${nodes.length} Nodes`}
                />

                <div className="h-3 border-l border-slate-200" />

                <StatusItem
                    icon={GitBranch}
                    label="Total connections"
                    value={`${edges.length} Connections`}
                />

                {selectedNode && (
                    <>
                        <div className="hidden h-3 border-l border-slate-200 sm:block" />

                        <div
                            className="hidden min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-cyan-700 sm:flex"
                            title={`Selected: ${selectedNode.data?.label || selectedNode.id}`}
                        >
                            <MousePointer2 size={12} />

                            <span className="max-w-32 truncate text-[10px] font-medium">
                                {selectedNode.data?.label || 'Selected element'}
                            </span>
                        </div>
                    </>
                )}
            </div>

            {/* RIGHT SIDE */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">

                <div className="hidden items-center gap-1 sm:flex">
                    <StatusItem
                        icon={Grid3X3}
                        label="Grid visibility"
                        value={showGrid ? 'Grid On' : 'Grid Off'}
                        active={showGrid}
                    />

                    <StatusItem
                        icon={Magnet}
                        label="Snap to grid"
                        value={snapToGrid ? 'Snap On' : 'Snap Off'}
                        active={snapToGrid}
                    />
                </div>

                <div className="hidden h-3 border-l border-slate-200 sm:block" />

                <StatusItem
                    icon={Activity}
                    label="Editor status"
                    value="Ready"
                    active
                />

                <div className="h-3 border-l border-slate-200" />

                <div
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-slate-600"
                    title="Current zoom level"
                >
                    {zoomPercentage < 100 ? (
                        <ZoomOut size={12} />
                    ) : (
                        <ZoomIn size={12} />
                    )}

                    <span className="text-[10px] font-semibold tabular-nums">
                        {zoomPercentage}%
                    </span>
                </div>
            </div>
        </footer>
    )
}

export default memo(StatusBar)
