
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    Plus,
    Search,
    Workflow,
    FolderOpen,
    MoreVertical,
    Copy,
    Pencil,
    Trash2,
    Clock3,
    ArrowRight,
    RefreshCw,
} from 'lucide-react'

import { useProjectStore } from '../store/projectStore'

// DATE FORMATTER
const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Not available'
    }

    return parsedDate.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

// DIAGRAM THUMBNAIL HELPERS
const getNodeDimensions = (node) => ({
    width:
        node.width ||
        node.measured?.width ||
        node.style?.width ||
        node.data?.width ||
        120,

    height:
        node.height ||
        node.measured?.height ||
        node.style?.height ||
        node.data?.height ||
        60,
})

const getNodeColors = (node) => {
    const style = node.data?.style || {}

    return {
        fill:
            style.backgroundColor ||
            style.background ||
            style.fill ||
            node.style?.backgroundColor ||
            node.style?.background ||
            '#ffffff',

        stroke:
            style.borderColor ||
            style.stroke ||
            node.style?.borderColor ||
            '#06b6d4',

        text:
            style.color ||
            style.textColor ||
            '#334155',
    }
}

// REAL PROJECT THUMBNAIL
function ProjectThumbnail({ project }) {
    const nodes = project.nodes || []
    const edges = project.edges || []

    const diagram = useMemo(() => {
        if (!nodes.length) {
            return null
        }

        const nodePositions = nodes.map((node) => {
            const dimensions = getNodeDimensions(node)

            return {
                ...node,
                x: Number(node.position?.x) || 0,
                y: Number(node.position?.y) || 0,
                width: Number(dimensions.width) || 120,
                height: Number(dimensions.height) || 60,
            }
        })

        const padding = 35

        const minX = Math.min(...nodePositions.map((node) => node.x))
        const minY = Math.min(...nodePositions.map((node) => node.y))

        const maxX = Math.max(
            ...nodePositions.map((node) => node.x + node.width)
        )

        const maxY = Math.max(
            ...nodePositions.map((node) => node.y + node.height)
        )

        const viewWidth = Math.max(maxX - minX + padding * 2, 200)
        const viewHeight = Math.max(maxY - minY + padding * 2, 120)

        const positions = new Map(
            nodePositions.map((node) => [
                node.id,
                {
                    x: node.x - minX + padding,
                    y: node.y - minY + padding,
                    width: node.width,
                    height: node.height,
                },
            ])
        )

        return {
            nodes: nodePositions,
            edges,
            positions,
            viewWidth,
            viewHeight,
        }
    }, [nodes, edges])

    if (!diagram) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                <Workflow size={34} strokeWidth={1.4} />
                <span className="text-[10px] font-medium">
                    Empty diagram
                </span>
            </div>
        )
    }

    return (
        <svg
            viewBox={`0 0 ${diagram.viewWidth} ${diagram.viewHeight}`}
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full"
            role="img"
            aria-label={`Preview of ${project.name || 'Untitled Diagram'}`}
        >
            <defs>
                <pattern
                    id={`grid-${project.id}`}
                    width="18"
                    height="18"
                    patternUnits="userSpaceOnUse"
                >
                    <circle
                        cx="1"
                        cy="1"
                        r="1"
                        fill="#94a3b8"
                        opacity="0.35"
                    />
                </pattern>
            </defs>

            <rect
                width={diagram.viewWidth}
                height={diagram.viewHeight}
                fill={`url(#grid-${project.id})`}
            />

            {/* CONNECTIONS */}
            {diagram.edges.map((edge) => {
                const source = diagram.positions.get(edge.source)
                const target = diagram.positions.get(edge.target)

                if (!source || !target) return null

                const startX = source.x + source.width / 2
                const startY = source.y + source.height / 2

                const endX = target.x + target.width / 2
                const endY = target.y + target.height / 2

                const controlX = (startX + endX) / 2

                return (
                    <g key={edge.id}>
                        <path
                            d={`M ${startX} ${startY} C ${controlX} ${startY}, ${controlX} ${endY}, ${endX} ${endY}`}
                            fill="none"
                            stroke="#94a3b8"
                            strokeWidth="2"
                            strokeLinecap="round"
                            opacity="0.85"
                        />

                        <circle
                            cx={endX}
                            cy={endY}
                            r="3"
                            fill="#94a3b8"
                        />
                    </g>
                )
            })}

            {/* NODES */}
            {diagram.nodes.map((node) => {
                const position = diagram.positions.get(node.id)
                const colors = getNodeColors(node)

                if (!position) return null

                const label =
                    node.data?.label ||
                    node.data?.title ||
                    node.type ||
                    'Shape'

                const isDiamond =
                    node.data?.shape === 'diamond' ||
                    node.type === 'diamond'

                const isEllipse =
                    node.data?.shape === 'ellipse' ||
                    node.type === 'ellipse'

                return (
                    <g key={node.id}>
                        {isDiamond ? (
                            <polygon
                                points={`
                                    ${position.x + position.width / 2},${position.y}
                                    ${position.x + position.width},${position.y + position.height / 2}
                                    ${position.x + position.width / 2},${position.y + position.height}
                                    ${position.x},${position.y + position.height / 2}
                                `}
                                fill={colors.fill}
                                stroke={colors.stroke}
                                strokeWidth="2"
                            />
                        ) : (
                            <rect
                                x={position.x}
                                y={position.y}
                                width={position.width}
                                height={position.height}
                                rx={isEllipse ? position.height / 2 : 7}
                                fill={colors.fill}
                                stroke={colors.stroke}
                                strokeWidth="2"
                            />
                        )}

                        <text
                            x={position.x + position.width / 2}
                            y={position.y + position.height / 2}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={colors.text}
                            fontSize="11"
                            fontWeight="600"
                        >
                            {String(label).length > 20
                                ? `${String(label).slice(0, 18)}...`
                                : String(label)}
                        </text>
                    </g>
                )
            })}
        </svg>
    )
}

// PROJECT CARD
function ProjectCard({
    project,
    onOpen,
    onRename,
    onDuplicate,
    onDelete,
}) {
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <article className="group relative overflow-visible rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-cyan-300 hover:shadow-lg">

            {/* REAL PROJECT PREVIEW */}
            <button
                type="button"
                onClick={onOpen}
                aria-label={`Open ${project.name || 'Untitled Diagram'}`}
                className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-slate-50 to-cyan-50"
            >
                <div className="absolute inset-0">
                    <ProjectThumbnail project={project} />
                </div>

                <span className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-slate-500 shadow-sm">
                    {project.nodes?.length || 0} shapes
                </span>
            </button>

            {/* PROJECT DETAILS */}
            <div className="p-4">

                <div className="flex items-start justify-between gap-2">

                    <button
                        type="button"
                        onClick={onOpen}
                        className="min-w-0 flex-1 text-left"
                    >
                        <h3 className="truncate text-sm font-bold text-slate-800 transition group-hover:text-cyan-700">
                            {project.name || 'Untitled Diagram'}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                            {project.edges?.length || 0} connections
                        </p>
                    </button>

                    {/* ACTION MENU */}
                    <div className="relative shrink-0">

                        <button
                            type="button"
                            aria-label="Project actions"
                            onClick={() => setMenuOpen((value) => !value)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <MoreVertical size={17} />
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 top-9 z-20 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        onRename()
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-100"
                                >
                                    <Pencil size={14} />
                                    Rename
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        onDuplicate()
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-100"
                                >
                                    <Copy size={14} />
                                    Duplicate
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        onDelete()
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                                >
                                    <Trash2 size={14} />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* UPDATED DATE */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">

                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Clock3 size={12} />
                        {formatDate(project.updatedAt)}
                    </span>

                    <button
                        type="button"
                        onClick={onOpen}
                        className="flex items-center gap-1 text-[11px] font-semibold text-cyan-600 transition hover:text-cyan-800"
                    >
                        Open
                        <ArrowRight size={13} />
                    </button>
                </div>
            </div>
        </article>
    )
}

// PROJECTS PAGE
function Projects() {
    const navigate = useNavigate()

    const [search, setSearch] = useState('')

    const projects = useProjectStore(
        (state) => state.projects
    )

    const createProject = useProjectStore(
        (state) => state.createProject
    )

    const openProject = useProjectStore(
        (state) => state.openProject
    )

    const renameProject = useProjectStore(
        (state) => state.renameProject
    )

    const duplicateProject = useProjectStore(
        (state) => state.duplicateProject
    )

    const deleteProject = useProjectStore(
        (state) => state.deleteProject
    )

    const refreshProjects = useProjectStore(
        (state) => state.refreshProjects
    )

    // SEARCH
    const filteredProjects = useMemo(() => {
        const query = search.trim().toLowerCase()

        if (!query) return projects

        return projects.filter((project) =>
            (project.name || '').toLowerCase().includes(query)
        )
    }, [projects, search])

    // CREATE PROJECT
    const handleCreateProject = () => {
        const project = createProject({
            name: 'Untitled Diagram',
            nodes: [],
            edges: [],
            showGrid: true,
            snapToGrid: false,
        })

        if (project) {
            navigate('/editor')
        }
    }

    // OPEN PROJECT
    const handleOpenProject = (projectId) => {
        const project = openProject(projectId)

        if (project) {
            navigate('/editor')
        }
    }

    // RENAME PROJECT
    const handleRenameProject = (project) => {
        const newName = window.prompt(
            'Enter a new project name:',
            project.name
        )

        if (newName === null) return

        if (!newName.trim()) {
            window.alert('Project name cannot be empty.')
            return
        }

        renameProject(project.id, newName.trim())
    }

    // DUPLICATE PROJECT
    const handleDuplicateProject = (projectId) => {
        const duplicate = duplicateProject(projectId)

        if (duplicate) {
            window.alert('Project duplicated successfully.')
        }
    }

    // DELETE PROJECT
    const handleDeleteProject = (project) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${project.name}"? This cannot be undone.`
        )

        if (!confirmed) return

        deleteProject(project.id)
    }

    // RENDER
    return (
        <main className="min-h-screen bg-slate-50">

            {/* HEADER */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">

                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2.5"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                            <Workflow size={19} />
                        </div>

                        <span className="text-base font-extrabold tracking-tight text-slate-800">
                            FlowCraft
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={handleCreateProject}
                        className="flex h-10 items-center gap-2 rounded-xl bg-cyan-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-700"
                    >
                        <Plus size={16} />
                        New Diagram
                    </button>
                </div>
            </header>

            {/* MAIN CONTENT */}
            <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

                {/* PAGE TITLE */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                    <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-600">
                            Workspace
                        </p>

                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            My Projects
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Create, organize, and manage your diagrams.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <FolderOpen size={15} />
                        {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                    </div>
                </div>

                {/* SEARCH AND REFRESH */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                    <div className="relative max-w-md flex-1">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search your projects..."
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-50"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={refreshProjects}
                        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                        <RefreshCw size={14} />
                        Refresh
                    </button>
                </div>

                {/* PROJECT GRID */}
                {filteredProjects.length > 0 ? (

                    <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {filteredProjects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onOpen={() => handleOpenProject(project.id)}
                                onRename={() => handleRenameProject(project)}
                                onDuplicate={() => handleDuplicateProject(project.id)}
                                onDelete={() => handleDeleteProject(project)}
                            />
                        ))}

                    </div>

                ) : (

                    /* EMPTY STATE */
                    <div className="mt-10 flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 text-center">

                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
                            {search ? (
                                <Search size={28} />
                            ) : (
                                <Workflow size={30} />
                            )}
                        </div>

                        <h2 className="text-lg font-bold text-slate-800">
                            {search
                                ? 'No projects found'
                                : 'Your workspace is empty'}
                        </h2>

                        <p className="mt-2 max-w-sm text-sm text-slate-400">
                            {search
                                ? 'Try another search term.'
                                : 'Create your first diagram and start building your workflow.'}
                        </p>

                        {!search && (
                            <button
                                type="button"
                                onClick={handleCreateProject}
                                className="mt-6 flex h-10 items-center gap-2 rounded-xl bg-cyan-600 px-5 text-xs font-bold text-white transition hover:bg-cyan-700"
                            >
                                <Plus size={16} />
                                Create First Diagram
                            </button>
                        )}
                    </div>
                )}

            </section>
        </main>
    )
}

export default Projects
