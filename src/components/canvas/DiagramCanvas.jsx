
import { useCallback, useEffect, useRef } from 'react'

import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    Panel,
    useReactFlow,
    useOnViewportChange,
} from '@xyflow/react'

import {
    ZoomIn,
    ZoomOut,
    Maximize,
    Grid3X3,
} from 'lucide-react'

import CustomNode from './CustomNode'
import CustomEdge from './CustomEdge'

import { useDiagramStore } from '../../store/diagramStore'

// --------------------------------------------------
// REACT FLOW NODE AND EDGE TYPES
// --------------------------------------------------

const nodeTypes = {
    custom: CustomNode,
}

const edgeTypes = {
    custom: CustomEdge,
}

// --------------------------------------------------
// GET CONNECTION HANDLE POSITIONS
// --------------------------------------------------

const getConnectionHandles = (sourceNode, targetNode) => {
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

    const sourceCenterX =
        sourceNode.position.x + sourceWidth / 2

    const sourceCenterY =
        sourceNode.position.y + sourceHeight / 2

    const targetCenterX =
        targetNode.position.x + targetWidth / 2

    const targetCenterY =
        targetNode.position.y + targetHeight / 2

    const dx = targetCenterX - sourceCenterX
    const dy = targetCenterY - sourceCenterY

    if (Math.abs(dx) > Math.abs(dy)) {
        return dx > 0
            ? {
                sourceHandle: 'source-right',
                targetHandle: 'target-left',
            }
            : {
                sourceHandle: 'source-left',
                targetHandle: 'target-right',
            }
    }

    return dy > 0
        ? {
            sourceHandle: 'source-bottom',
            targetHandle: 'target-top',
        }
        : {
            sourceHandle: 'source-top',
            targetHandle: 'target-bottom',
        }
}

// --------------------------------------------------
// VIEWPORT ZOOM SYNCHRONIZATION
// --------------------------------------------------

function ViewportZoomSync() {
    const setZoom = useDiagramStore(
        (state) => state.setZoom
    )

    useOnViewportChange({
        onChange: ({ zoom }) => {
            setZoom(zoom)
        },
    })

    return null
}

// --------------------------------------------------
// CANVAS TOOLBAR
// --------------------------------------------------

function CanvasTools() {
    const {
        zoomIn,
        zoomOut,
        fitView,
    } = useReactFlow()

    const showGrid = useDiagramStore(
        (state) => state.showGrid
    )

    return (
        <Panel position="top-right">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-lg backdrop-blur">

                <button
                    type="button"
                    onClick={() => zoomOut()}
                    title="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-cyan-600"
                >
                    <ZoomOut size={16} />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        fitView({
                            padding: 0.2,
                            duration: 300,
                        })
                    }
                    title="Fit diagram to screen"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-cyan-600"
                >
                    <Maximize size={16} />
                </button>

                <button
                    type="button"
                    onClick={() => zoomIn()}
                    title="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-cyan-600"
                >
                    <ZoomIn size={16} />
                </button>

                <div className="mx-1 h-5 border-l border-slate-200" />

                <div
                    title={
                        showGrid
                            ? 'Grid enabled'
                            : 'Grid disabled'
                    }
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${showGrid
                            ? 'text-cyan-600'
                            : 'text-slate-300'
                        }`}
                >
                    <Grid3X3 size={16} />
                </div>

            </div>
        </Panel>
    )
}

// --------------------------------------------------
// MAIN DIAGRAM CANVAS
// --------------------------------------------------

function DiagramCanvas() {
    const wrapperRef = useRef(null)

    const {
        nodes,
        edges,

        onNodesChange,
        onEdgesChange,
        onConnect,

        addNode,

        showGrid,
        snapToGrid,

        connectionMode,

        beginHistoryTransaction,
        commitHistoryTransaction,
    } = useDiagramStore()

    const { screenToFlowPosition } = useReactFlow()

    // --------------------------------------------------
    // ESCAPE TO CANCEL CONNECTOR MODE
    // --------------------------------------------------

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                useDiagramStore.setState({
                    connectionMode: false,
                    pendingConnectionSource: null,
                })
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener(
                'keydown',
                handleKeyDown
            )
        }
    }, [])

    // --------------------------------------------------
    // SELECTION CHANGE
    // --------------------------------------------------

    const handleSelectionChange = useCallback(
        ({ nodes: selectedNodes, edges: selectedEdges }) => {
            const selectedNodeId =
                selectedNodes.length > 0
                    ? selectedNodes[0].id
                    : null

            const selectedEdgeId =
                selectedEdges.length > 0
                    ? selectedEdges[0].id
                    : null

            useDiagramStore.setState({
                selectedNodeId,
                selectedEdgeId,
            })
        },
        []
    )

    // --------------------------------------------------
    // EDGE CLICK
    // SELECT CONNECTOR
    // --------------------------------------------------

    const handleEdgeClick = useCallback((event, edge) => {
        event.stopPropagation()

        useDiagramStore
            .getState()
            .setSelectedEdge(edge.id)
    }, [])

    // --------------------------------------------------
    // NODE CLICK
    // CLICK-TO-CONNECT
    // --------------------------------------------------

    const handleNodeClick = useCallback(
        (_, clickedNode) => {
            const state = useDiagramStore.getState()

            useDiagramStore.setState({
                selectedNodeId: clickedNode.id,
                selectedEdgeId: null,
            })

            if (!state.connectionMode) {
                return
            }

            // FIRST CLICK: SOURCE NODE

            if (!state.pendingConnectionSource) {
                useDiagramStore.setState({
                    pendingConnectionSource: clickedNode.id,
                })

                return
            }

            // IGNORE SAME NODE

            if (
                state.pendingConnectionSource === clickedNode.id
            ) {
                return
            }

            // FIND SOURCE AND TARGET

            const sourceNode = state.nodes.find(
                (node) =>
                    node.id === state.pendingConnectionSource
            )

            const targetNode = state.nodes.find(
                (node) => node.id === clickedNode.id
            )

            if (!sourceNode || !targetNode) {
                useDiagramStore.setState({
                    pendingConnectionSource: null,
                })

                return
            }

            // GET CONNECTION HANDLES

            const handles = getConnectionHandles(
                sourceNode,
                targetNode
            )

            // CREATE CONNECTION

            state.onConnect({
                source: sourceNode.id,
                target: targetNode.id,
                sourceHandle: handles.sourceHandle,
                targetHandle: handles.targetHandle,
            })

            // CLEAR SOURCE

            useDiagramStore.setState({
                pendingConnectionSource: null,
            })
        },
        []
    )

    // --------------------------------------------------
    // CANVAS CLICK
    // CLEAR SELECTION
    // --------------------------------------------------

    const handlePaneClick = useCallback(() => {
        const state = useDiagramStore.getState()

        useDiagramStore.setState({
            selectedNodeId: null,
            selectedEdgeId: null,
            pendingConnectionSource: null,

            nodes: state.nodes.map((node) => ({
                ...node,
                selected: false,
            })),

            edges: state.edges.map((edge) => ({
                ...edge,
                selected: false,
            })),
        })
    }, [])

    // --------------------------------------------------
    // DOUBLE CLICK TO ADD NODE
    // --------------------------------------------------

    const handleDoubleClick = useCallback(
        (event) => {
            const state = useDiagramStore.getState()

            if (state.connectionMode) {
                return
            }

            if (
                event.target.closest('.react-flow__node') ||
                event.target.closest('.react-flow__panel') ||
                event.target.closest('.react-flow__edge')
            ) {
                return
            }

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            })

            addNode('rectangle', position)
        },
        [screenToFlowPosition, addNode]
    )

    // --------------------------------------------------
    // DRAG OVER CANVAS
    // --------------------------------------------------

    const handleDragOver = useCallback((event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
    }, [])

    // --------------------------------------------------
    // DROP SHAPE ON CANVAS
    // --------------------------------------------------

    const handleDrop = useCallback(
        (event) => {
            event.preventDefault()

            if (
                useDiagramStore.getState().connectionMode
            ) {
                return
            }

            const type = event.dataTransfer.getData(
                'application/reactflow'
            )

            if (!type) return

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            })

            addNode(type, position)
        },
        [screenToFlowPosition, addNode]
    )

    // --------------------------------------------------
    // NODE COLOR FOR MINIMAP
    // --------------------------------------------------

    const getNodeColor = useCallback((node) => {
        return (
            node.data?.style?.fill ||
            node.data?.style?.background ||
            '#94A3B8'
        )
    }, [])

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    return (
        <div
            ref={wrapperRef}
            onDoubleClick={handleDoubleClick}
            className="relative h-full min-h-0 w-full overflow-hidden bg-slate-50"
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}

                // NODE INTERACTION

                nodesDraggable={!connectionMode}
                nodesConnectable={true}
                elementsSelectable={true}

                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}

                // STORE HANDLERS

                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}

                // CLICK HANDLERS

                onNodeClick={handleNodeClick}
                onEdgeClick={handleEdgeClick}
                onPaneClick={handlePaneClick}
                onSelectionChange={handleSelectionChange}

                // HISTORY

                onNodeDragStart={beginHistoryTransaction}
                onNodeDragStop={commitHistoryTransaction}

                // DRAG AND DROP

                onDragOver={handleDragOver}
                onDrop={handleDrop}

                // INITIAL VIEWPORT

                fitView
                fitViewOptions={{
                    padding: 0.2,
                    maxZoom: 1,
                }}

                // GRID AND SNAPPING

                snapToGrid={snapToGrid}
                snapGrid={[15, 15]}

                // KEYBOARD DELETION

                deleteKeyCode={['Backspace', 'Delete']}

                // MULTI-SELECTION

                selectionOnDrag
                selectionMode="partial"
                multiSelectionKeyCode="Shift"

                // CANVAS NAVIGATION

                panOnDrag={[1, 2]}

                // CONNECTIONS

                connectionRadius={25}

                isValidConnection={(connection) => {
                    return Boolean(
                        connection.source &&
                        connection.target &&
                        connection.source !== connection.target
                    )
                }}

                defaultEdgeOptions={{
                    type: 'custom',
                    animated: false,
                    data: {
                        edgeType: 'straight',
                        routingMode: 'automatic',
                        points: [],
                        color: '#64748B',
                        strokeWidth: 2,
                    },
                }}

                // CUSTOM STYLING

                className="diagram-flow"

                proOptions={{
                    hideAttribution: true,
                }}
            >
                <ViewportZoomSync />

                {/* GRID BACKGROUND */}

                {showGrid && (
                    <Background
                        variant={BackgroundVariant.Dots}
                        gap={20}
                        size={1}
                        color="#CBD5E1"
                    />
                )}

                {/* BUILT-IN CONTROLS */}

                <Controls
                    showInteractive={false}
                    position="bottom-left"
                />

                {/* MINIMAP */}

                <MiniMap
                    position="bottom-right"
                    nodeColor={getNodeColor}
                    maskColor="rgba(148, 163, 184, 0.12)"
                    className="!rounded-xl !border !border-slate-200 !bg-white !shadow-lg"
                    pannable
                    zoomable
                />

                {/* CANVAS TOOLBAR */}

                <CanvasTools />

            </ReactFlow>
        </div>
    )
}

export default DiagramCanvas
