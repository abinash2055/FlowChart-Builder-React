
import { memo } from 'react'

import {
    Handle,
    Position,
    NodeResizer,
} from '@xyflow/react'

// DEFAULT NODE STYLE
const defaultStyle = {
    fill: '#ffffff',
    stroke: '#64748b',
    strokeWidth: 2,
    color: '#1e293b',
    fontSize: 13,
    fontWeight: 500,
    borderRadius: 8,
}

// SHAPE STYLES
const shapeStyles = {
    rectangle: { borderRadius: '4px' },
    rounded: { borderRadius: '14px' },
    circle: { borderRadius: '50%' },

    diamond: {
        clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    },

    hexagon: {
        clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
    },

    terminator: { borderRadius: '999px' },
    process: { borderRadius: '2px' },

    decision: {
        clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    },

    document: {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 85%, 75% 100%, 50% 85%, 25% 100%, 0% 85%)',
    },

    database: { borderRadius: '50% / 12%' },

    data: {
        clipPath: 'polygon(20% 0%, 100% 0%, 80% 100%, 0% 100%)',
    },

    server: { borderRadius: '6px' },
    cloud: { borderRadius: '45% 45% 35% 35% / 55% 55% 35% 35%' },
    browser: { borderRadius: '7px' },
    computer: { borderRadius: '6px' },
    api: { borderRadius: '8px' },
    service: { borderRadius: '12px' },
    message: { borderRadius: '12px' },

    text: {
        border: 'none',
        background: 'transparent',
        boxShadow: 'none',
    },
}

// CONNECTION HANDLES
function ConnectionHandles() {
    const positions = [
        {
            position: Position.Top,
            sourceId: 'source-top',
            targetId: 'target-top',
            sourceStyle: { top: -5 },
            targetStyle: { top: 5 },
        },
        {
            position: Position.Right,
            sourceId: 'source-right',
            targetId: 'target-right',
            sourceStyle: { right: -5 },
            targetStyle: { right: 5 },
        },
        {
            position: Position.Bottom,
            sourceId: 'source-bottom',
            targetId: 'target-bottom',
            sourceStyle: { bottom: -5 },
            targetStyle: { bottom: 5 },
        },
        {
            position: Position.Left,
            sourceId: 'source-left',
            targetId: 'target-left',
            sourceStyle: { left: -5 },
            targetStyle: { left: 5 },
        },
    ]

    return (
        <>
            {positions.map((item) => (
                <Handle
                    key={item.targetId}
                    id={item.targetId}
                    type="target"
                    position={item.position}
                    style={{
                        width: 9,
                        height: 9,
                        background: '#ffffff',
                        border: '2px solid #3b82f6',
                        zIndex: 10,
                        ...item.targetStyle,
                    }}
                />
            ))}

            {positions.map((item) => (
                <Handle
                    key={item.sourceId}
                    id={item.sourceId}
                    type="source"
                    position={item.position}
                    style={{
                        width: 9,
                        height: 9,
                        background: '#3b82f6',
                        border: '2px solid #ffffff',
                        zIndex: 10,
                        ...item.sourceStyle,
                    }}
                />
            ))}
        </>
    )
}

// CUSTOM NODE
function CustomNode({ id, data, selected }) {
    const shapeType = data?.shapeType || 'rectangle'

    const nodeStyle = {
        ...defaultStyle,
        ...(data?.style || {}),
    }

    const textStyle = data?.textStyle || {}

    const shapeStyle =
        shapeStyles[shapeType] || shapeStyles.rectangle

    const isTextNode = shapeType === 'text'
    const label = data?.label ?? 'New Node'

    const labelStyle = {
        position: 'relative',
        zIndex: 2,
        width: '100%',
        padding: '0 4px',
        pointerEvents: 'none',
        lineHeight: 1.4,
        userSelect: 'none',
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',

        color: nodeStyle.color,
        fontSize: `${nodeStyle.fontSize}px`,
        fontWeight: nodeStyle.fontWeight,

        fontFamily: textStyle.fontFamily || 'Arial, sans-serif',
        fontStyle: textStyle.italic ? 'italic' : 'normal',
        textDecoration: textStyle.underline ? 'underline' : 'none',
        textAlign: textStyle.textAlign || 'center',
    }

    return (
        <div
            className={`custom-node custom-node-${shapeType}`}
            data-node-id={id}
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                minWidth: 80,
                minHeight: 45,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible',
                boxSizing: 'border-box',
                cursor: 'grab',
                userSelect: 'none',
            }}
        >
            {/* RESIZE CONTROLS */}
            <NodeResizer
                isVisible={selected}
                minWidth={80}
                minHeight={45}
                color="#3b82f6"
                lineStyle={{
                    borderWidth: 1,
                }}
                handleStyle={{
                    width: 9,
                    height: 9,
                    borderRadius: 2,
                    background: '#ffffff',
                    border: '2px solid #3b82f6',
                }}
            />

            {/* VISUAL SHAPE */}
            <div
                className="custom-node-surface"
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',

                    background: isTextNode
                        ? 'transparent'
                        : nodeStyle.fill,

                    border: isTextNode
                        ? 'none'
                        : `${nodeStyle.strokeWidth}px solid ${nodeStyle.stroke}`,

                    borderRadius: nodeStyle.borderRadius,

                    color: nodeStyle.color,
                    fontSize: `${nodeStyle.fontSize}px`,
                    fontWeight: nodeStyle.fontWeight,

                    padding: '10px 14px',
                    overflow: 'hidden',

                    boxShadow: selected
                        ? '0 0 0 2px rgba(59, 130, 246, 0.22), 0 3px 12px rgba(37, 99, 235, 0.12)'
                        : '0 2px 5px rgba(15, 23, 42, 0.06)',

                    pointerEvents: 'none',

                    ...shapeStyle,
                }}
            />

            {/* LABEL */}
            <div
                className="custom-node-label"
                style={labelStyle}
            >
                {label}
            </div>

            {/* CONNECTION HANDLES */}
            <ConnectionHandles />
        </div>
    )
}

export default memo(CustomNode)
