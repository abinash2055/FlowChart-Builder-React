
import {
    BaseEdge,
    EdgeLabelRenderer,
    getSmoothStepPath,
    Position,
} from '@xyflow/react'

import { useReactFlow } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'

// CREATE AN ORTHOGONAL PATH
const createOrthogonalPath = (
    sourceX,
    sourceY,
    targetX,
    targetY,
    points = []
) => {
    const coordinates = [
        { x: sourceX, y: sourceY },
        ...points,
        { x: targetX, y: targetY },
    ]

    let path = `M ${sourceX} ${sourceY}`

    for (let i = 1; i < coordinates.length; i++) {
        const previous = coordinates[i - 1]
        const current = coordinates[i]

        if (
            previous.x !== current.x &&
            previous.y !== current.y
        ) {
            path += ` L ${current.x} ${previous.y}`
        }

        path += ` L ${current.x} ${current.y}`
    }

    return path
}

// GET APPROXIMATE LABEL POSITION
const getLabelPosition = (
    sourceX,
    sourceY,
    targetX,
    targetY,
    points = []
) => {
    const coordinates = [
        { x: sourceX, y: sourceY },
        ...points,
        { x: targetX, y: targetY },
    ]

    let totalLength = 0
    const segments = []

    for (let i = 1; i < coordinates.length; i++) {
        const previous = coordinates[i - 1]
        const current = coordinates[i]

        const length =
            Math.abs(current.x - previous.x) +
            Math.abs(current.y - previous.y)

        segments.push({
            previous,
            current,
            length,
        })

        totalLength += length
    }

    let remaining = totalLength / 2

    for (const segment of segments) {
        if (remaining <= segment.length) {
            const ratio =
                segment.length === 0
                    ? 0
                    : remaining / segment.length

            return {
                x:
                    segment.previous.x +
                    (segment.current.x - segment.previous.x) * ratio,
                y:
                    segment.previous.y +
                    (segment.current.y - segment.previous.y) * ratio,
            }
        }

        remaining -= segment.length
    }

    return {
        x: (sourceX + targetX) / 2,
        y: (sourceY + targetY) / 2,
    }
}

// GET THE NATURAL DIRECTION OF THE END ARROW
const getEndArrowAngle = (
    targetPosition,
    sourceX,
    sourceY,
    targetX,
    targetY,
    points
) => {
    // MANUAL ROUTING: FOLLOW THE FINAL SEGMENT
    if (points.length > 0) {
        const previous = points[points.length - 1]

        const dx = targetX - previous.x
        const dy = targetY - previous.y

        if (Math.abs(dx) > Math.abs(dy)) {
            return dx >= 0 ? 0 : 180
        }

        return dy >= 0 ? 90 : 270
    }

    // AUTOMATIC ROUTING: USE THE TARGET HANDLE DIRECTION
    switch (targetPosition) {
        case Position.Left:
            return 0

        case Position.Right:
            return 180

        case Position.Top:
            return 90

        case Position.Bottom:
            return 270

        default: {
            const dx = targetX - sourceX
            const dy = targetY - sourceY

            return Math.atan2(dy, dx) * (180 / Math.PI)
        }
    }
}

// CUSTOM EDGE
export default function CustomEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    markerEnd,
    markerStart,
    selected,
    style = {},
    label,
    labelStyle,
    interactionWidth,
}) {
    const { screenToFlowPosition } = useReactFlow()

    // VALIDATE COORDINATES
    const coordinates = [
        sourceX,
        sourceY,
        targetX,
        targetY,
    ]

    if (!coordinates.every(Number.isFinite)) {
        return null
    }

    // ROUTING SETTINGS
    const routingMode = data?.routingMode || 'automatic'

    const points = Array.isArray(data?.points)
        ? data.points
        : []

    // AUTOMATIC ROUTING
    const [automaticPath] = getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
        borderRadius: 0,
    })

    // MANUAL ROUTING
    const manualPath = createOrthogonalPath(
        sourceX,
        sourceY,
        targetX,
        targetY,
        points
    )

    const edgePath =
        routingMode === 'manual' && points.length > 0
            ? manualPath
            : automaticPath

    // LABEL POSITION
    const labelPosition =
        routingMode === 'manual' && points.length > 0
            ? getLabelPosition(
                sourceX,
                sourceY,
                targetX,
                targetY,
                points
            )
            : (() => {
                const result = getSmoothStepPath({
                    sourceX,
                    sourceY,
                    targetX,
                    targetY,
                    sourcePosition,
                    targetPosition,
                    borderRadius: 0,
                })

                return {
                    x: result[1],
                    y: result[2],
                }
            })()

    // CONNECTOR COLOR
    const edgeColor = selected
        ? '#2563eb'
        : data?.color || style.stroke || '#64748b'

    // CONNECTOR THICKNESS
    const baseWidth = Number(
        data?.strokeWidth || style.strokeWidth || 2
    )

    const edgeWidth = selected
        ? Math.max(baseWidth + 1, 3)
        : baseWidth

    // LINE STYLE
    const lineStyle = data?.lineStyle || 'solid'

    const strokeDasharray =
        lineStyle === 'dashed'
            ? '8 5'
            : lineStyle === 'dotted'
                ? '2 5'
                : undefined

    // CONNECTOR APPEARANCE
    const edgeStyle = {
        ...style,
        fill: 'none',
        stroke: edgeColor,
        strokeWidth: edgeWidth,
        strokeDasharray,
        strokeLinecap:
            lineStyle === 'dotted'
                ? 'round'
                : 'butt',
        strokeLinejoin: 'round',
        strokeOpacity: 1,
        opacity: 1,
        visibility: 'visible',
        pointerEvents: 'stroke',
        transition:
            'stroke 150ms ease, stroke-width 150ms ease',
    }

    // CONNECTOR LABEL
    const edgeLabel = label ?? data?.label

    // END ARROWHEAD SETTINGS
    const endArrowType = data?.markerEnd || 'none'

    const endArrowRotation =
        Number(data?.markerEndRotation ?? 0)

    const naturalArrowAngle = getEndArrowAngle(
        targetPosition,
        sourceX,
        sourceY,
        targetX,
        targetY,
        routingMode === 'manual' ? points : []
    )

    // ROTATE ONLY THE END ARROWHEAD
    const finalArrowAngle =
        naturalArrowAngle + endArrowRotation

    const showEndArrow =
        endArrowType !== 'none' &&
        (
            endArrowType === 'arrow' ||
            endArrowType === 'arrow-closed' ||
            endArrowType === 'arrow-open'
        )

    const isClosedArrow =
        endArrowType === 'arrow' ||
        endArrowType === 'arrow-closed'

    // DRAG BEND POINT
    const handlePointPointerDown = (event) => {
        event.stopPropagation()
        event.preventDefault()

        event.currentTarget.setPointerCapture(
            event.pointerId
        )

        useDiagramStore
            .getState()
            .beginHistoryTransaction()
    }

    const handlePointPointerMove = (
        event,
        pointIndex
    ) => {
        if (
            !event.currentTarget.hasPointerCapture(
                event.pointerId
            )
        ) {
            return
        }

        event.stopPropagation()

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        })

        useDiagramStore
            .getState()
            .updateEdgePoint(
                id,
                pointIndex,
                position,
                false
            )
    }

    const handlePointPointerUp = (event) => {
        event.stopPropagation()

        if (
            event.currentTarget.hasPointerCapture(
                event.pointerId
            )
        ) {
            event.currentTarget.releasePointerCapture(
                event.pointerId
            )
        }

        useDiagramStore
            .getState()
            .commitHistoryTransaction()
    }

    return (
        <>
            {/* MAIN CONNECTOR */}
            <BaseEdge
                id={id}
                path={edgePath}
                markerStart={markerStart}
                markerEnd={undefined}
                style={edgeStyle}
                interactionWidth={interactionWidth ?? 20}
            />

            {/* INDEPENDENT END ARROWHEAD */}
            {showEndArrow && (
                <g
                    transform={
                        `translate(${targetX} ${targetY}) ` +
                        `rotate(${finalArrowAngle})`
                    }
                    pointerEvents="none"
                >
                    <path
                        d={
                            isClosedArrow
                                ? 'M -11 -6 L 0 0 L -11 6 Z'
                                : 'M -11 -6 L 0 0 L -11 6'
                        }
                        fill={
                            isClosedArrow
                                ? edgeColor
                                : 'none'
                        }
                        stroke={edgeColor}
                        strokeWidth={Math.max(edgeWidth, 1.5)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="1"
                    />
                </g>
            )}

            {/* ANIMATED CONNECTOR */}
            {data?.animated && (
                <path
                    d={edgePath}
                    fill="none"
                    stroke={
                        data?.animationColor || '#2563eb'
                    }
                    strokeWidth={Math.max(edgeWidth, 2)}
                    strokeDasharray="5 8"
                    strokeLinecap="round"
                    opacity={1}
                    pointerEvents="none"
                    className="custom-edge-animation"
                />
            )}

            {/* EDITABLE BEND POINTS */}
            {selected &&
                routingMode === 'manual' &&
                points.map((point, index) => (
                    <EdgeLabelRenderer key={`${id}-point-${index}`}>
                        <div
                            className="nodrag nopan"
                            onPointerDown={handlePointPointerDown}
                            onPointerMove={(event) =>
                                handlePointPointerMove(
                                    event,
                                    index
                                )
                            }
                            onPointerUp={handlePointPointerUp}
                            onPointerCancel={handlePointPointerUp}
                            style={{
                                position: 'absolute',
                                transform:
                                    `translate(-50%, -50%) ` +
                                    `translate(${point.x}px, ${point.y}px)`,
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                background: '#ffffff',
                                border: '2px solid #2563eb',
                                boxShadow:
                                    '0 1px 5px rgba(0,0,0,0.25)',
                                cursor: 'move',
                                pointerEvents: 'all',
                                touchAction: 'none',
                                zIndex: 1000,
                            }}
                            title="Drag to move bend point"
                        />
                    </EdgeLabelRenderer>
                ))}

            {/* CONNECTOR LABEL */}
            {edgeLabel && (
                <EdgeLabelRenderer>
                    <div
                        className="nodrag nopan absolute pointer-events-all"
                        style={{
                            transform:
                                `translate(-50%, -50%) ` +
                                `translate(${labelPosition.x}px, ${labelPosition.y}px)`,
                            background:
                                data?.labelBackground || '#ffffff',
                            color:
                                data?.labelColor || '#475569',
                            border: `1px solid ${selected
                                ? '#93c5fd'
                                : '#e2e8f0'
                                }`,
                            borderRadius:
                                data?.labelRadius || '6px',
                            padding: '3px 8px',
                            fontSize:
                                data?.labelFontSize || '11px',
                            fontWeight:
                                data?.labelFontWeight || 500,
                            whiteSpace: 'nowrap',
                            boxShadow:
                                '0 1px 3px rgba(15, 23, 42, 0.08)',
                            ...labelStyle,
                        }}
                    >
                        {edgeLabel}
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    )
}
