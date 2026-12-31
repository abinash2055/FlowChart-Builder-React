
import {
    Square,
    SquareRoundCorner,
    Circle,
    Diamond,
    Hexagon,
    Type,
    Workflow,
    Database,
    FileText,
    Cylinder,
    Cloud,
    Server,
    Globe,
    Monitor,
    Laptop,
    Code,
    Network,
    MessageSquare,
    Cpu,
    GitBranch,
    Activity,
    Terminal,
    Smartphone,
    Shield,
    Layers,
    HardDrive,
    Box,
    ArrowRightLeft,
} from 'lucide-react'

// DEFAULT NODE STYLE
export const defaultNodeStyle = {
    fill: '#ffffff',
    background: '#ffffff',

    stroke: '#64748b',
    borderColor: '#64748b',

    strokeWidth: 2,
    borderWidth: 2,

    color: '#1e293b',

    fontSize: 13,
    fontWeight: 500,

    borderRadius: 8,

    width: 160,
    height: 80,
}

// SHAPE LIBRARY
export const shapeLibrary = [
    // GENERAL SHAPES
    {
        name: 'General',
        shapes: [
            {
                type: 'rectangle',
                label: 'Rectangle',
                icon: Square,
            },
            {
                type: 'rounded',
                label: 'Rounded',
                icon: SquareRoundCorner,
            },
            {
                type: 'circle',
                label: 'Circle',
                icon: Circle,
            },
            {
                type: 'diamond',
                label: 'Diamond',
                icon: Diamond,
            },
            {
                type: 'hexagon',
                label: 'Hexagon',
                icon: Hexagon,
            },
            {
                type: 'text',
                label: 'Text',
                icon: Type,
            },
        ],
    },

    // FLOWCHART SHAPES
    {
        name: 'Flowchart',
        shapes: [
            {
                type: 'process',
                label: 'Process',
                icon: Square,
            },
            {
                type: 'decision',
                label: 'Decision',
                icon: Diamond,
            },
            {
                type: 'terminator',
                label: 'Start / End',
                icon: Circle,
            },
            {
                type: 'document',
                label: 'Document',
                icon: FileText,
            },
            {
                type: 'database',
                label: 'Database',
                icon: Cylinder,
            },
            {
                type: 'data',
                label: 'Input / Output',
                icon: ArrowRightLeft,
            },
            {
                type: 'predefined-process',
                label: 'Predefined Process',
                icon: Workflow,
            },
            {
                type: 'manual-input',
                label: 'Manual Input',
                icon: Terminal,
            },
            {
                type: 'preparation',
                label: 'Preparation',
                icon: Hexagon,
            },
            {
                type: 'delay',
                label: 'Delay',
                icon: Activity,
            },
        ],
    },

    // TECHNOLOGY SHAPES
    {
        name: 'Technology',
        shapes: [
            {
                type: 'server',
                label: 'Server',
                icon: Server,
            },
            {
                type: 'cloud',
                label: 'Cloud',
                icon: Cloud,
            },
            {
                type: 'browser',
                label: 'Browser',
                icon: Globe,
            },
            {
                type: 'computer',
                label: 'Computer',
                icon: Monitor,
            },
            {
                type: 'laptop',
                label: 'Laptop',
                icon: Laptop,
            },
            {
                type: 'api',
                label: 'API',
                icon: Code,
            },
            {
                type: 'service',
                label: 'Service',
                icon: Network,
            },
            {
                type: 'message',
                label: 'Message',
                icon: MessageSquare,
            },
            {
                type: 'processor',
                label: 'Processor',
                icon: Cpu,
            },
            {
                type: 'network',
                label: 'Network',
                icon: GitBranch,
            },
            {
                type: 'mobile',
                label: 'Mobile',
                icon: Smartphone,
            },
            {
                type: 'security',
                label: 'Security',
                icon: Shield,
            },
            {
                type: 'storage',
                label: 'Storage',
                icon: HardDrive,
            },
            {
                type: 'container',
                label: 'Container',
                icon: Box,
            },
            {
                type: 'system',
                label: 'System',
                icon: Layers,
            },
        ],
    },
]

// SHAPE DEFAULT DIMENSIONS
export const shapeDimensions = {
    rectangle: { width: 160, height: 80 },
    rounded: { width: 160, height: 80 },
    circle: { width: 100, height: 100 },
    diamond: { width: 140, height: 100 },
    hexagon: { width: 150, height: 90 },
    text: { width: 160, height: 50 },

    process: { width: 160, height: 80 },
    decision: { width: 140, height: 110 },
    terminator: { width: 150, height: 65 },
    document: { width: 150, height: 90 },
    database: { width: 120, height: 100 },
    data: { width: 150, height: 80 },
    'predefined-process': { width: 160, height: 80 },
    'manual-input': { width: 160, height: 80 },
    preparation: { width: 150, height: 90 },
    delay: { width: 130, height: 80 },

    server: { width: 150, height: 90 },
    cloud: { width: 150, height: 100 },
    browser: { width: 170, height: 110 },
    computer: { width: 150, height: 100 },
    laptop: { width: 150, height: 100 },
    api: { width: 140, height: 80 },
    service: { width: 150, height: 80 },
    message: { width: 150, height: 80 },
    processor: { width: 150, height: 90 },
    network: { width: 150, height: 90 },
    mobile: { width: 90, height: 140 },
    security: { width: 120, height: 110 },
    storage: { width: 140, height: 90 },
    container: { width: 140, height: 90 },
    system: { width: 150, height: 90 },
}

// SHAPE DEFAULT LABELS
export const shapeLabels = {
    rectangle: 'Rectangle',
    rounded: 'Rounded Rectangle',
    circle: 'Circle',
    diamond: 'Diamond',
    hexagon: 'Hexagon',
    text: 'Text',

    process: 'Process',
    decision: 'Decision?',
    terminator: 'Start / End',
    document: 'Document',
    database: 'Database',
    data: 'Input / Output',
    'predefined-process': 'Subprocess',
    'manual-input': 'Manual Input',
    preparation: 'Preparation',
    delay: 'Delay',

    server: 'Server',
    cloud: 'Cloud',
    browser: 'Browser',
    computer: 'Computer',
    laptop: 'Laptop',
    api: 'API',
    service: 'Service',
    message: 'Message',
    processor: 'Processor',
    network: 'Network',
    mobile: 'Mobile',
    security: 'Security',
    storage: 'Storage',
    container: 'Container',
    system: 'System',
}

// CREATE NODE
export function createNode(type = 'rectangle', position = { x: 100, y: 100 }) {
    const dimensions = shapeDimensions[type] || {
        width: 160,
        height: 80,
    }

    const label = shapeLabels[type] || type

    const style = {
        ...defaultNodeStyle,
        width: dimensions.width,
        height: dimensions.height,
    }

    return {
        id: crypto.randomUUID(),

        type: 'custom',

        position: {
            x: Number(position.x) || 0,
            y: Number(position.y) || 0,
        },

        width: dimensions.width,
        height: dimensions.height,

        style: {
            width: dimensions.width,
            height: dimensions.height,
        },

        data: {
            label,
            shapeType: type,
            style,
        },

        selected: false,
    }
}
