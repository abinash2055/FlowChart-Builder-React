
import { create } from 'zustand'
import { addEdge, MarkerType } from '@xyflow/react'
import { createNode, defaultNodeStyle } from '../data/shapes'

const STORAGE_KEY = 'diagram-studio-project-v1'
const MAX_HISTORY = 50

// DEFAULT CONNECTOR SETTINGS
export const defaultConnectorSettings = {
    edgeType: 'straight',
    routingMode: 'automatic',
    points: [],
    lineStyle: 'solid',
    color: '#64748B',
    strokeWidth: 2,
    markerStartRotation: 0,
    markerEndRotation: 0,
    markerStart: 'none',
    markerEnd: 'arrow',
    animated: false,
}

// UNIQUE ID
const generateUniqueId = () => {
    if (
        typeof crypto !== 'undefined' &&
        crypto.randomUUID
    ) {
        return crypto.randomUUID()
    }

    return `element-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`
}

// CLONE
const clone = (value) => {
    if (typeof structuredClone === 'function') {
        return structuredClone(value)
    }

    return JSON.parse(JSON.stringify(value))
}

// HISTORY SNAPSHOT
const createSnapshot = (state) => ({
    nodes: clone(state.nodes),
    edges: clone(state.edges),
    documentName: state.documentName,
})

const snapshotsEqual = (a, b) => {
    return JSON.stringify(a) === JSON.stringify(b)
}

const pushHistory = (set, get) => {
    const state = get()

    if (state.historyTransaction) return

    const snapshot = createSnapshot(state)

    set({
        past: [...state.past, snapshot].slice(-MAX_HISTORY),
        future: [],
    })
}

// GET SELECTED NODES
const getSelectedNodes = (state) => {
    const selectedNodes = state.nodes.filter(
        (node) => node.selected
    )

    if (selectedNodes.length > 0) {
        return selectedNodes
    }

    const fallbackNode = state.nodes.find(
        (node) => node.id === state.selectedNodeId
    )

    return fallbackNode ? [fallbackNode] : []
}

// SAFE NODE DIMENSIONS
const getDimension = (...values) => {
    for (const value of values) {
        if (value === undefined || value === null) {
            continue
        }

        const parsed =
            typeof value === 'number'
                ? value
                : parseFloat(value)

        if (Number.isFinite(parsed)) {
            return parsed
        }
    }

    return 0
}

const getNodeSize = (node) => ({
    width: getDimension(
        node.measured?.width,
        node.width,
        node.initialWidth,
        node.style?.width
    ),

    height: getDimension(
        node.measured?.height,
        node.height,
        node.initialHeight,
        node.style?.height
    ),
})

// SAFE NODE POSITION
const getNodePosition = (node) => ({
    x: getDimension(node.position?.x),
    y: getDimension(node.position?.y),
})

// NORMALIZE ARROWHEAD ROTATION
const normalizeRotation = (rotation) => {
    const numericRotation = Number(rotation)

    if (!Number.isFinite(numericRotation)) {
        return 0
    }

    return (
        ((numericRotation % 360) + 360) % 360
    )
}

// CREATE REACT FLOW MARKER
const createEdgeMarker = (
    marker,
    color,
    rotation = 0
) => {
    if (!marker || marker === 'none') {
        return undefined
    }

    const markerTypes = {
        arrow: MarkerType.ArrowClosed,
        'arrow-open': MarkerType.Arrow,
        'arrow-closed': MarkerType.ArrowClosed,
    }

    const markerType = markerTypes[marker]

    if (!markerType) return undefined

    const normalizedRotation =
        normalizeRotation(rotation)

    return {
        type: markerType,
        color,
        width: 20,
        height: 20,
        orient: `${normalizedRotation}deg`,
    }
}

// APPLY NODE CHANGES
const applyNodeChangesLocally = (changes, nodes) => {
    let updatedNodes = [...nodes]

    changes.forEach((change) => {
        switch (change.type) {
            case 'add': {
                updatedNodes.splice(
                    change.index ?? updatedNodes.length,
                    0,
                    change.item
                )
                break
            }

            case 'remove': {
                updatedNodes = updatedNodes.filter(
                    (node) => node.id !== change.id
                )
                break
            }

            case 'replace': {
                updatedNodes = updatedNodes.map((node) =>
                    node.id === change.id
                        ? change.item
                        : node
                )
                break
            }

            case 'select': {
                updatedNodes = updatedNodes.map((node) =>
                    node.id === change.id
                        ? {
                            ...node,
                            selected: change.selected,
                        }
                        : node
                )
                break
            }

            case 'position': {
                updatedNodes = updatedNodes.map((node) =>
                    node.id === change.id
                        ? {
                            ...node,
                            position:
                                change.position ?? node.position,
                            dragging:
                                change.dragging ?? node.dragging,
                        }
                        : node
                )
                break
            }

            case 'dimensions': {
                updatedNodes = updatedNodes.map((node) => {
                    if (node.id !== change.id) return node

                    const dimensions = change.dimensions

                    if (!dimensions) {
                        return {
                            ...node,
                            resizing:
                                change.resizing ?? node.resizing,
                        }
                    }

                    const setWidth =
                        change.setAttributes === true ||
                        change.setAttributes === 'width'

                    const setHeight =
                        change.setAttributes === true ||
                        change.setAttributes === 'height'

                    return {
                        ...node,

                        measured: {
                            ...node.measured,
                            ...dimensions,
                        },

                        width:
                            dimensions.width ?? node.width,

                        height:
                            dimensions.height ?? node.height,

                        style: {
                            ...node.style,

                            ...(setWidth &&
                                dimensions.width != null
                                ? {
                                    width: dimensions.width,
                                }
                                : {}),

                            ...(setHeight &&
                                dimensions.height != null
                                ? {
                                    height: dimensions.height,
                                }
                                : {}),
                        },

                        resizing:
                            change.resizing ?? node.resizing,
                    }
                })

                break
            }

            default:
                break
        }
    })

    return updatedNodes
}

// APPLY EDGE CHANGES
const applyEdgeChangesLocally = (changes, edges) => {
    let updatedEdges = [...edges]

    changes.forEach((change) => {
        switch (change.type) {
            case 'add': {
                updatedEdges.splice(
                    change.index ?? updatedEdges.length,
                    0,
                    change.item
                )
                break
            }

            case 'remove': {
                updatedEdges = updatedEdges.filter(
                    (edge) => edge.id !== change.id
                )
                break
            }

            case 'replace': {
                updatedEdges = updatedEdges.map((edge) =>
                    edge.id === change.id
                        ? change.item
                        : edge
                )
                break
            }

            case 'select': {
                updatedEdges = updatedEdges.map((edge) =>
                    edge.id === change.id
                        ? {
                            ...edge,
                            selected: change.selected,
                        }
                        : edge
                )
                break
            }

            default:
                break
        }
    })

    return updatedEdges
}

// INITIAL STATE
const initialState = {
    nodes: [],
    edges: [],

    selectedNodeId: null,
    selectedEdgeId: null,

    // CONNECTOR TOOL
    connectionMode: false,
    pendingConnectionSource: null,

    connectorSettings: {
        ...defaultConnectorSettings,
    },

    clipboardNodes: [],
    clipboardEdges: [],

    documentName: 'Untitled Diagram',

    showGrid: true,
    snapToGrid: true,
    zoom: 1,

    past: [],
    future: [],
    historyTransaction: null,
}

// ZUSTAND STORE
export const useDiagramStore = create((set, get) => ({
    ...initialState,

    // NODE CHANGES
    onNodesChange: (changes) => {
        const changeList =
            typeof changes?.toArray === 'function'
                ? changes.toArray()
                : Array.from(changes ?? [])

        const state = get()
        const expandedChanges = [...changeList]

        changeList.forEach((change) => {
            if (change.type !== 'select') return

            const changedNode = state.nodes.find(
                (node) => node.id === change.id
            )

            const groupId = changedNode?.data?.groupId

            if (!groupId) return

            state.nodes.forEach((node) => {
                if (
                    node.data?.groupId === groupId &&
                    node.id !== change.id
                ) {
                    expandedChanges.push({
                        type: 'select',
                        id: node.id,
                        selected: change.selected,
                    })
                }
            })
        })

        const shouldSaveHistory = expandedChanges.some(
            (change) =>
                change.type === 'add' ||
                change.type === 'remove' ||
                change.type === 'replace' ||
                (
                    change.type === 'position' &&
                    !change.dragging
                ) ||
                change.type === 'dimensions'
        )

        if (shouldSaveHistory) {
            pushHistory(set, get)
        }

        set((current) => {
            const updatedNodes = applyNodeChangesLocally(
                expandedChanges,
                current.nodes
            )

            const selectionChanged = expandedChanges.some(
                (change) => change.type === 'select'
            )

            const selectedNode = updatedNodes.find(
                (node) => node.selected
            )

            const removedSelectedNode =
                current.selectedNodeId &&
                !updatedNodes.some(
                    (node) =>
                        node.id === current.selectedNodeId
                )

            return {
                nodes: updatedNodes,

                selectedNodeId: selectedNode
                    ? selectedNode.id
                    : selectionChanged || removedSelectedNode
                        ? null
                        : current.selectedNodeId,

                selectedEdgeId: selectionChanged
                    ? null
                    : current.selectedEdgeId,
            }
        })
    },

    // EDGE CHANGES
    onEdgesChange: (changes) => {
        const changeList =
            typeof changes?.toArray === 'function'
                ? changes.toArray()
                : Array.from(changes ?? [])

        const shouldSaveHistory = changeList.some(
            (change) =>
                change.type === 'add' ||
                change.type === 'remove' ||
                change.type === 'replace'
        )

        if (shouldSaveHistory) {
            pushHistory(set, get)
        }

        set((state) => {
            const updatedEdges = applyEdgeChangesLocally(
                changeList,
                state.edges
            )

            const selectionChanged = changeList.some(
                (change) => change.type === 'select'
            )

            const selectedEdge = updatedEdges.find(
                (edge) => edge.selected
            )

            const removedSelectedEdge =
                state.selectedEdgeId &&
                !updatedEdges.some(
                    (edge) => edge.id === state.selectedEdgeId
                )

            return {
                edges: updatedEdges,

                selectedEdgeId: selectedEdge
                    ? selectedEdge.id
                    : selectionChanged || removedSelectedEdge
                        ? null
                        : state.selectedEdgeId,
            }
        })
    },

    // CONNECTOR TOOL ACTIONS
    setConnectionMode: (value) => {
        set({
            connectionMode: value,
            pendingConnectionSource: null,
        })
    },

    setPendingConnectionSource: (nodeId) => {
        set({
            pendingConnectionSource: nodeId,
        })
    },

    clearPendingConnection: () => {
        set({
            pendingConnectionSource: null,
        })
    },

    // CONNECTOR SETTINGS
    setConnectorSettings: (settings) => {
        set((state) => ({
            connectorSettings: {
                ...state.connectorSettings,
                ...settings,
            },
        }))
    },

    // SELECTED EDGE
    setSelectedEdge: (edgeId) => {
        set((state) => ({
            selectedEdgeId: edgeId,
            selectedNodeId: null,

            nodes: state.nodes.map((node) => ({
                ...node,
                selected: false,
            })),

            edges: state.edges.map((edge) => ({
                ...edge,
                selected: edge.id === edgeId,
            })),
        }))
    },

    // ROTATE START ARROWHEAD
    setEdgeMarkerStartRotation: (edgeId, rotation) => {
        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge) return

        const normalizedRotation =
            normalizeRotation(rotation)

        const currentRotation =
            normalizeRotation(
                edge.data?.markerStartRotation ?? 0
            )

        if (currentRotation === normalizedRotation) {
            return
        }

        pushHistory(set, get)

        const color = edge.data?.color || '#64748B'

        set((current) => ({
            edges: current.edges.map((item) => {
                if (item.id !== edgeId) return item

                return {
                    ...item,

                    data: {
                        ...item.data,
                        markerStartRotation: normalizedRotation,
                    },

                    markerStart: createEdgeMarker(
                        item.data?.markerStart,
                        color,
                        normalizedRotation
                    ),
                }
            }),
        }))
    },

    // ROTATE END ARROWHEAD AT BOX B
    setEdgeMarkerEndRotation: (edgeId, rotation) => {
        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge) return

        const normalizedRotation =
            normalizeRotation(rotation)

        const currentRotation =
            normalizeRotation(
                edge.data?.markerEndRotation ?? 0
            )

        if (currentRotation === normalizedRotation) {
            return
        }

        pushHistory(set, get)

        set((current) => ({
            edges: current.edges.map((item) =>
                item.id === edgeId
                    ? {
                        ...item,

                        data: {
                            ...item.data,
                            markerEndRotation: normalizedRotation,
                        },
                    }
                    : item
            ),
        }))
    },

    // EDGE ROUTING ACTIONS

    // SET EDGE ROUTING MODE
    setEdgeRoutingMode: (edgeId, routingMode) => {
        if (!['automatic', 'manual'].includes(routingMode)) {
            return
        }

        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge || edge.data?.routingMode === routingMode) {
            return
        }

        pushHistory(set, get)

        set((current) => ({
            edges: current.edges.map((item) =>
                item.id === edgeId
                    ? {
                        ...item,
                        data: {
                            ...item.data,
                            routingMode,
                            points:
                                routingMode === 'automatic'
                                    ? []
                                    : item.data?.points ?? [],
                        },
                    }
                    : item
            ),
        }))
    },

    // UPDATE ALL EDGE BEND POINTS
    updateEdgePoints: (
        edgeId,
        points,
        saveHistory = true
    ) => {
        const state = get()

        if (!state.edges.some((edge) => edge.id === edgeId)) {
            return
        }

        if (saveHistory) {
            pushHistory(set, get)
        }

        set((current) => ({
            edges: current.edges.map((edge) =>
                edge.id === edgeId
                    ? {
                        ...edge,
                        data: {
                            ...edge.data,
                            routingMode: 'manual',
                            points: points.map((point) => ({
                                x: Number(point.x),
                                y: Number(point.y),
                            })),
                        },
                    }
                    : edge
            ),
        }))
    },

    // UPDATE A SINGLE BEND POINT
    updateEdgePoint: (
        edgeId,
        pointIndex,
        point,
        saveHistory = true
    ) => {
        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge) return

        const points = edge.data?.points ?? []

        if (
            pointIndex < 0 ||
            pointIndex >= points.length
        ) {
            return
        }

        if (saveHistory) {
            pushHistory(set, get)
        }

        const updatedPoints = points.map(
            (existingPoint, index) =>
                index === pointIndex
                    ? {
                        x: Number(point.x),
                        y: Number(point.y),
                    }
                    : existingPoint
        )

        set((current) => ({
            edges: current.edges.map((item) =>
                item.id === edgeId
                    ? {
                        ...item,
                        data: {
                            ...item.data,
                            routingMode: 'manual',
                            points: updatedPoints,
                        },
                    }
                    : item
            ),
        }))
    },

    // ADD BEND POINT
    addEdgePoint: (edgeId, point, pointIndex = null) => {
        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge) return

        pushHistory(set, get)

        const points = [
            ...(edge.data?.points ?? []),
        ]

        const newPoint = {
            x: Number(point.x),
            y: Number(point.y),
        }

        if (
            pointIndex !== null &&
            pointIndex >= 0 &&
            pointIndex <= points.length
        ) {
            points.splice(pointIndex, 0, newPoint)
        } else {
            points.push(newPoint)
        }

        set((current) => ({
            edges: current.edges.map((item) =>
                item.id === edgeId
                    ? {
                        ...item,
                        data: {
                            ...item.data,
                            routingMode: 'manual',
                            points,
                        },
                    }
                    : item
            ),
        }))
    },

    // REMOVE BEND POINT
    removeEdgePoint: (edgeId, pointIndex) => {
        const state = get()

        const edge = state.edges.find(
            (item) => item.id === edgeId
        )

        if (!edge) return

        const points = edge.data?.points ?? []

        if (
            pointIndex < 0 ||
            pointIndex >= points.length
        ) {
            return
        }

        pushHistory(set, get)

        const updatedPoints = points.filter(
            (_, index) => index !== pointIndex
        )

        set((current) => ({
            edges: current.edges.map((item) =>
                item.id === edgeId
                    ? {
                        ...item,
                        data: {
                            ...item.data,
                            routingMode: 'manual',
                            points: updatedPoints,
                        },
                    }
                    : item
            ),
        }))
    },

    // RESET EDGE ROUTE TO AUTOMATIC
    resetEdgeRoute: (edgeId) => {
        const state = get()

        if (!state.edges.some((edge) => edge.id === edgeId)) {
            return
        }

        pushHistory(set, get)

        set((current) => ({
            edges: current.edges.map((edge) =>
                edge.id === edgeId
                    ? {
                        ...edge,
                        data: {
                            ...edge.data,
                            routingMode: 'automatic',
                            points: [],
                        },
                    }
                    : edge
            ),
        }))
    },

    // UPDATE EDGE DATA
    updateEdgeData: (edgeId, data) => {
        const state = get()

        if (!state.edges.some((edge) => edge.id === edgeId)) {
            return
        }

        pushHistory(set, get)

        set((current) => ({
            edges: current.edges.map((edge) => {
                if (edge.id !== edgeId) return edge

                const updatedData = {
                    ...edge.data,
                    ...data,
                }

                const color = updatedData.color || '#64748B'

                const markerStartRotation =
                    normalizeRotation(
                        updatedData.markerStartRotation ?? 0
                    )

                const markerEndRotation =
                    normalizeRotation(
                        updatedData.markerEndRotation ?? 0
                    )

                return {
                    ...edge,

                    data: {
                        ...updatedData,
                        markerStartRotation,
                        markerEndRotation,
                    },

                    markerStart: createEdgeMarker(
                        updatedData.markerStart,
                        color,
                        markerStartRotation
                    ),

                    // End arrow rotation is rendered independently
                    // by CustomEdge.jsx, so no React Flow rotation
                    // is applied to markerEnd here.
                    markerEnd: createEdgeMarker(
                        updatedData.markerEnd,
                        color
                    ),
                }
            }),
        }))
    },

    // RESET EDGE STYLE
    resetEdgeStyle: (edgeId) => {
        const state = get()

        const edgeExists = state.edges.some(
            (edge) => edge.id === edgeId
        )

        if (!edgeExists) return

        pushHistory(set, get)

        const settings = {
            ...defaultConnectorSettings,
        }

        set((current) => ({
            edges: current.edges.map((edge) => {
                if (edge.id !== edgeId) return edge

                return {
                    ...edge,

                    // Preserve the existing connector route
                    data: {
                        ...settings,
                        routingMode:
                            edge.data?.routingMode ?? 'automatic',
                        points: edge.data?.points ?? [],
                        markerStartRotation: 0,
                        markerEndRotation: 0,
                    },

                    markerStart: createEdgeMarker(
                        settings.markerStart,
                        settings.color,
                        0
                    ),

                    markerEnd: createEdgeMarker(
                        settings.markerEnd,
                        settings.color
                    ),
                }
            }),
        }))
    },

    // CONNECTIONS
    onConnect: (connection) => {
        const state = get()

        if (
            !connection.source ||
            !connection.target ||
            connection.source === connection.target
        ) {
            return
        }

        const settings = {
            ...(connection.data ?? {}),
            ...state.connectorSettings,
        }

        const color = settings.color || '#64748B'

        const markerStartRotation =
            normalizeRotation(
                settings.markerStartRotation ?? 0
            )

        const markerEndRotation =
            normalizeRotation(
                settings.markerEndRotation ?? 0
            )

        const updatedEdges = addEdge(
            {
                ...connection,

                id: generateUniqueId(),
                type: 'custom',

                markerStart: createEdgeMarker(
                    settings.markerStart,
                    color,
                    markerStartRotation
                ),

                markerEnd: createEdgeMarker(
                    settings.markerEnd,
                    color
                ),

                data: {
                    ...settings,
                    markerStartRotation,
                    markerEndRotation,
                    routingMode:
                        settings.routingMode || 'automatic',
                    points: [],
                },
            },
            state.edges
        )

        if (updatedEdges.length === state.edges.length) {
            return
        }

        pushHistory(set, get)

        set({
            edges: updatedEdges,
            pendingConnectionSource: null,
        })
    },

    // ADD NODE
    addNode: (
        type,
        position = { x: 100, y: 100 }
    ) => {
        const node = createNode(type, position)

        if (!node) return null

        pushHistory(set, get)

        const newNode = {
            ...node,
            id: node.id || generateUniqueId(),
            selected: true,
        }

        set((state) => ({
            nodes: [
                ...state.nodes.map((item) => ({
                    ...item,
                    selected: false,
                })),
                newNode,
            ],

            edges: state.edges.map((edge) => ({
                ...edge,
                selected: false,
            })),

            selectedNodeId: newNode.id,
            selectedEdgeId: null,
        }))

        return newNode
    },

    // UPDATE NODE DATA
    updateNodeData: (nodeId, data) => {
        const state = get()

        if (!state.nodes.some((node) => node.id === nodeId)) {
            return
        }

        pushHistory(set, get)

        set((state) => ({
            nodes: state.nodes.map((node) =>
                node.id === nodeId
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            ...data,
                        },
                    }
                    : node
            ),
        }))
    },

    // UPDATE NODE POSITION
    updateNodePosition: (nodeId, position) => {
        const state = get()

        if (!state.nodes.some((node) => node.id === nodeId)) {
            return
        }

        pushHistory(set, get)

        set((state) => ({
            nodes: state.nodes.map((node) =>
                node.id === nodeId
                    ? {
                        ...node,
                        position,
                    }
                    : node
            ),
        }))
    },

    // UPDATE NODE DIMENSIONS
    updateNodeDimensions: (nodeId, dimensions) => {
        set((state) => ({
            nodes: state.nodes.map((node) => {
                if (node.id !== nodeId) return node

                const width =
                    dimensions.width ??
                    node.style?.width ??
                    node.width

                const height =
                    dimensions.height ??
                    node.style?.height ??
                    node.height

                return {
                    ...node,

                    width,
                    height,

                    style: {
                        ...node.style,
                        width,
                        height,
                    },
                }
            }),
        }))
    },

    // SELECTION
    setSelectedNode: (nodeId) => {
        set((state) => ({
            selectedNodeId: nodeId,
            selectedEdgeId: null,

            nodes: state.nodes.map((node) => ({
                ...node,
                selected: node.id === nodeId,
            })),

            edges: state.edges.map((edge) => ({
                ...edge,
                selected: false,
            })),
        }))
    },

    // GROUP SELECTED NODES
    groupSelected: () => {
        const state = get()
        const selectedNodes = getSelectedNodes(state)

        if (selectedNodes.length < 2) return false

        const selectedGroupIds = new Set(
            selectedNodes
                .map((node) => node.data?.groupId)
                .filter(Boolean)
        )

        if (selectedGroupIds.size === 1) {
            const existingGroupId = [
                ...selectedGroupIds,
            ][0]

            const allGroupMembers = state.nodes.filter(
                (node) =>
                    node.data?.groupId === existingGroupId
            )

            if (
                allGroupMembers.length === selectedNodes.length &&
                selectedNodes.every(
                    (node) =>
                        node.data?.groupId === existingGroupId
                )
            ) {
                return false
            }
        }

        pushHistory(set, get)

        const groupId = generateUniqueId()

        const selectedIds = new Set(
            selectedNodes.map((node) => node.id)
        )

        set((current) => ({
            nodes: current.nodes.map((node) =>
                selectedIds.has(node.id)
                    ? {
                        ...node,

                        data: {
                            ...node.data,
                            groupId,
                        },

                        selected: true,
                    }
                    : node
            ),

            selectedNodeId: selectedNodes[0]?.id ?? null,
        }))

        return true
    },

    // UNGROUP SELECTED NODES
    ungroupSelected: () => {
        const state = get()
        const selectedNodes = getSelectedNodes(state)

        const selectedGroupIds = new Set(
            selectedNodes
                .map((node) => node.data?.groupId)
                .filter(Boolean)
        )

        if (selectedGroupIds.size === 0) return false

        pushHistory(set, get)

        set((current) => ({
            nodes: current.nodes.map((node) => {
                if (
                    !selectedGroupIds.has(node.data?.groupId)
                ) {
                    return node
                }

                const updatedData = { ...node.data }

                delete updatedData.groupId

                return {
                    ...node,
                    data: updatedData,
                    selected: true,
                }
            }),
        }))

        return true
    },

    // DELETE SELECTED
    deleteSelected: () => {
        const state = get()

        const selectedNodeIds = new Set(
            getSelectedNodes(state).map((node) => node.id)
        )

        const selectedEdgeIds = new Set(
            state.edges
                .filter((edge) => edge.selected)
                .map((edge) => edge.id)
        )

        if (
            selectedNodeIds.size === 0 &&
            selectedEdgeIds.size === 0
        ) {
            return
        }

        pushHistory(set, get)

        set((current) => ({
            nodes: current.nodes.filter(
                (node) => !selectedNodeIds.has(node.id)
            ),

            edges: current.edges.filter(
                (edge) =>
                    !selectedEdgeIds.has(edge.id) &&
                    !selectedNodeIds.has(edge.source) &&
                    !selectedNodeIds.has(edge.target)
            ),

            selectedNodeId: null,
            selectedEdgeId: null,
        }))
    },

    // COPY SELECTED
    copySelected: () => {
        const state = get()

        const selectedIds = new Set(
            getSelectedNodes(state).map((node) => node.id)
        )

        if (selectedIds.size === 0) return

        const clipboardNodes = state.nodes
            .filter((node) => selectedIds.has(node.id))
            .map(clone)

        const clipboardEdges = state.edges
            .filter(
                (edge) =>
                    selectedIds.has(edge.source) &&
                    selectedIds.has(edge.target)
            )
            .map(clone)

        set({
            clipboardNodes,
            clipboardEdges,
        })
    },

    // CUT SELECTED
    cutSelected: () => {
        get().copySelected()
        get().deleteSelected()
    },

    // PASTE CLIPBOARD
    pasteClipboard: () => {
        const state = get()

        if (state.clipboardNodes.length === 0) return

        pushHistory(set, get)

        const idMap = new Map()
        const groupIdMap = new Map()

        const pastedNodes = state.clipboardNodes.map((node) => {
            const newId = generateUniqueId()

            idMap.set(node.id, newId)

            const clonedNode = clone(node)
            const newData = { ...clonedNode.data }

            const oldGroupId = clonedNode.data?.groupId

            if (oldGroupId) {
                if (!groupIdMap.has(oldGroupId)) {
                    groupIdMap.set(
                        oldGroupId,
                        generateUniqueId()
                    )
                }

                newData.groupId = groupIdMap.get(oldGroupId)
            }

            return {
                ...clonedNode,

                id: newId,
                data: newData,

                position: {
                    x: (node.position?.x ?? 0) + 40,
                    y: (node.position?.y ?? 0) + 40,
                },

                selected: true,
                dragging: false,
            }
        })

        const pastedEdges = state.clipboardEdges
            .filter(
                (edge) =>
                    idMap.has(edge.source) &&
                    idMap.has(edge.target)
            )
            .map((edge) => ({
                ...clone(edge),

                id: generateUniqueId(),
                source: idMap.get(edge.source),
                target: idMap.get(edge.target),

                selected: false,
            }))

        set((current) => ({
            nodes: [
                ...current.nodes.map((node) => ({
                    ...node,
                    selected: false,
                })),

                ...pastedNodes,
            ],

            edges: [
                ...current.edges,
                ...pastedEdges,
            ],

            selectedNodeId: pastedNodes[0]?.id ?? null,
            selectedEdgeId: null,
        }))
    },

    // DUPLICATE SELECTED
    duplicateSelected: () => {
        get().copySelected()
        get().pasteClipboard()
    },

    // ALIGN SELECTED NODES
    alignSelected: (alignment) => {
        const state = get()
        const selectedNodes = getSelectedNodes(state)

        if (selectedNodes.length < 2) return false

        const validAlignments = [
            'left',
            'center',
            'right',
            'top',
            'middle',
            'bottom',
        ]

        if (!validAlignments.includes(alignment)) {
            return false
        }

        const positions = selectedNodes.map((node) => ({
            node,
            position: getNodePosition(node),
            size: getNodeSize(node),
        }))

        const left = Math.min(
            ...positions.map(({ position }) => position.x)
        )

        const top = Math.min(
            ...positions.map(({ position }) => position.y)
        )

        const right = Math.max(
            ...positions.map(
                ({ position, size }) =>
                    position.x + size.width
            )
        )

        const bottom = Math.max(
            ...positions.map(
                ({ position, size }) =>
                    position.y + size.height
            )
        )

        const centerX = (left + right) / 2
        const centerY = (top + bottom) / 2

        const selectedIds = new Set(
            selectedNodes.map((node) => node.id)
        )

        const hasChanges = positions.some(
            ({ position, size }) => {
                let x = position.x
                let y = position.y

                switch (alignment) {
                    case 'left':
                        x = left
                        break
                    case 'center':
                        x = centerX - size.width / 2
                        break
                    case 'right':
                        x = right - size.width
                        break
                    case 'top':
                        y = top
                        break
                    case 'middle':
                        y = centerY - size.height / 2
                        break
                    case 'bottom':
                        y = bottom - size.height
                        break
                    default:
                        break
                }

                return (
                    x !== position.x ||
                    y !== position.y
                )
            }
        )

        if (!hasChanges) return false

        pushHistory(set, get)

        set((current) => ({
            nodes: current.nodes.map((node) => {
                if (!selectedIds.has(node.id)) {
                    return node
                }

                const position = getNodePosition(node)
                const size = getNodeSize(node)

                let x = position.x
                let y = position.y

                switch (alignment) {
                    case 'left':
                        x = left
                        break
                    case 'center':
                        x = centerX - size.width / 2
                        break
                    case 'right':
                        x = right - size.width
                        break
                    case 'top':
                        y = top
                        break
                    case 'middle':
                        y = centerY - size.height / 2
                        break
                    case 'bottom':
                        y = bottom - size.height
                        break
                    default:
                        break
                }

                return {
                    ...node,
                    position: { x, y },
                }
            }),
        }))

        return true
    },

    // DISTRIBUTE SELECTED NODES
    distributeSelected: (direction) => {
        const state = get()
        const selectedNodes = getSelectedNodes(state)

        if (selectedNodes.length < 3) return false

        if (
            direction !== 'horizontal' &&
            direction !== 'vertical'
        ) {
            return false
        }

        const isHorizontal = direction === 'horizontal'

        const sortedNodes = selectedNodes
            .map((node) => ({
                node,
                position: getNodePosition(node),
                size: getNodeSize(node),
            }))
            .sort((a, b) =>
                isHorizontal
                    ? a.position.x - b.position.x
                    : a.position.y - b.position.y
            )

        const getStart = (item) =>
            isHorizontal
                ? item.position.x
                : item.position.y

        const getLength = (item) =>
            isHorizontal
                ? item.size.width
                : item.size.height

        const first = sortedNodes[0]
        const last = sortedNodes[sortedNodes.length - 1]

        const firstStart = getStart(first)

        const lastEnd =
            getStart(last) + getLength(last)

        const totalLength = sortedNodes.reduce(
            (total, item) => total + getLength(item),
            0
        )

        const availableSpace = lastEnd - firstStart

        const gap =
            (availableSpace - totalLength) /
            (sortedNodes.length - 1)

        if (!Number.isFinite(gap) || gap < 0) {
            return false
        }

        const newPositions = new Map()

        let currentPosition = firstStart

        sortedNodes.forEach((item) => {
            newPositions.set(
                item.node.id,
                currentPosition
            )

            currentPosition += getLength(item) + gap
        })

        const hasChanges = sortedNodes.some((item) => {
            const newPosition = newPositions.get(item.node.id)

            const oldPosition = isHorizontal
                ? item.position.x
                : item.position.y

            return newPosition !== oldPosition
        })

        if (!hasChanges) return false

        pushHistory(set, get)

        const selectedIds = new Set(
            selectedNodes.map((node) => node.id)
        )

        set((current) => ({
            nodes: current.nodes.map((node) => {
                if (!selectedIds.has(node.id)) {
                    return node
                }

                const newPosition = newPositions.get(node.id)

                return {
                    ...node,

                    position: isHorizontal
                        ? {
                            ...getNodePosition(node),
                            x: newPosition,
                        }
                        : {
                            ...getNodePosition(node),
                            y: newPosition,
                        },
                }
            }),
        }))

        return true
    },

    // DOCUMENT NAME
    setDocumentName: (name) => {
        if (get().documentName === name) return

        pushHistory(set, get)

        set({
            documentName: name,
        })
    },

    // GRID SETTINGS
    setShowGrid: (value) => {
        set({
            showGrid: value,
        })
    },

    setSnapToGrid: (value) => {
        set({
            snapToGrid: value,
        })
    },

    setZoom: (value) => {
        set({
            zoom: value,
        })
    },

    // CLEAR DIAGRAM
    clearDiagram: () => {
        const state = get()

        if (
            state.nodes.length === 0 &&
            state.edges.length === 0
        ) {
            return
        }

        pushHistory(set, get)

        set({
            nodes: [],
            edges: [],
            selectedNodeId: null,
            selectedEdgeId: null,
            pendingConnectionSource: null,
        })
    },

    // SAVE PROJECT
    saveProject: () => {
        const state = get()

        const project = {
            nodes: state.nodes,
            edges: state.edges,
            documentName: state.documentName,
            showGrid: state.showGrid,
            snapToGrid: state.snapToGrid,
            updatedAt: new Date().toISOString(),
        }

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(project)
            )

            return true
        } catch (error) {
            console.error(
                'Unable to save diagram:',
                error
            )

            return false
        }
    },

    // LOAD SAVED PROJECT
    loadSavedProject: () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)

            if (!saved) return false

            const project = JSON.parse(saved)

            set({
                nodes: project.nodes ?? [],

                // RESTORE ROUTING AND ARROWHEAD SETTINGS
                edges: (project.edges ?? []).map((edge) => {
                    const edgeData = edge.data ?? {}

                    const color =
                        edgeData.color || '#64748B'

                    const markerStartRotation =
                        normalizeRotation(
                            edgeData.markerStartRotation ?? 0
                        )

                    const markerEndRotation =
                        normalizeRotation(
                            edgeData.markerEndRotation ?? 0
                        )

                    return {
                        ...edge,

                        data: {
                            ...edgeData,

                            routingMode:
                                edgeData.routingMode ?? 'automatic',

                            points:
                                edgeData.points ?? [],

                            markerStartRotation,
                            markerEndRotation,
                        },

                        markerStart: createEdgeMarker(
                            edgeData.markerStart,
                            color,
                            markerStartRotation
                        ),

                        // End rotation is handled by CustomEdge.jsx.
                        markerEnd: createEdgeMarker(
                            edgeData.markerEnd,
                            color
                        ),
                    }
                }),

                documentName:
                    project.documentName ??
                    'Untitled Diagram',

                showGrid: project.showGrid ?? true,
                snapToGrid: project.snapToGrid ?? true,

                selectedNodeId: null,
                selectedEdgeId: null,

                connectionMode: false,
                pendingConnectionSource: null,

                connectorSettings: {
                    ...defaultConnectorSettings,
                },

                past: [],
                future: [],
                historyTransaction: null,
            })

            return true
        } catch (error) {
            console.error(
                'Unable to load saved diagram:',
                error
            )

            return false
        }
    },

    // UNDO
    undo: () => {
        const state = get()

        if (state.historyTransaction) {
            get().commitHistoryTransaction()
        }

        const current = get()

        if (current.past.length === 0) return

        const previous =
            current.past[current.past.length - 1]

        const currentSnapshot = createSnapshot(current)

        set({
            nodes: clone(previous.nodes),
            edges: clone(previous.edges),

            documentName: previous.documentName,

            past: current.past.slice(0, -1),

            future: [
                currentSnapshot,
                ...current.future,
            ].slice(0, MAX_HISTORY),

            selectedNodeId: null,
            selectedEdgeId: null,
            pendingConnectionSource: null,
        })
    },

    // REDO
    redo: () => {
        const state = get()

        if (state.future.length === 0) return

        const next = state.future[0]
        const currentSnapshot = createSnapshot(state)

        set({
            nodes: clone(next.nodes),
            edges: clone(next.edges),

            documentName: next.documentName,

            past: [
                ...state.past,
                currentSnapshot,
            ].slice(-MAX_HISTORY),

            future: state.future.slice(1),

            selectedNodeId: null,
            selectedEdgeId: null,
            pendingConnectionSource: null,
        })
    },

    // HISTORY TRANSACTIONS
    beginHistoryTransaction: () => {
        const state = get()

        if (state.historyTransaction) return

        set({
            historyTransaction: createSnapshot(state),
        })
    },

    commitHistoryTransaction: () => {
        const state = get()
        const startingSnapshot = state.historyTransaction

        if (!startingSnapshot) return

        const currentSnapshot = createSnapshot(state)

        if (
            !snapshotsEqual(
                startingSnapshot,
                currentSnapshot
            )
        ) {
            set({
                past: [
                    ...state.past,
                    startingSnapshot,
                ].slice(-MAX_HISTORY),

                future: [],
                historyTransaction: null,
            })
        } else {
            set({
                historyTransaction: null,
            })
        }
    },

    // RESET NODE STYLE
    resetNodeStyle: (nodeId) => {
        const state = get()

        const nodeExists = state.nodes.some(
            (node) => node.id === nodeId
        )

        if (!nodeExists) return

        pushHistory(set, get)

        set((state) => ({
            nodes: state.nodes.map((node) =>
                node.id === nodeId
                    ? {
                        ...node,

                        data: {
                            ...node.data,

                            style: {
                                ...defaultNodeStyle,
                            },

                            textStyle: {
                                italic: false,
                                underline: false,
                                textAlign: 'center',
                                fontFamily: 'Arial',
                            },
                        },
                    }
                    : node
            ),
        }))
    },
}))
