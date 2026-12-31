
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Layers,
    Undo2,
    Redo2,
    Save,
    Download,
    ChevronDown,
    FilePlus2,
    Trash2,
    Grid3X3,
    Magnet,
    Pencil,
    Check,
    Loader2,
    FolderOpen,
    AlignStartVertical,
    AlignCenterVertical,
    AlignEndVertical,
    AlignStartHorizontal,
    AlignCenterHorizontal,
    AlignEndHorizontal,
    ArrowLeftRight,
    ArrowUpDown,
    Workflow,
} from 'lucide-react'

import { useDiagramStore } from '../../store/diagramStore'
import { useProjectStore } from '../../store/projectStore'
import { exportDiagram } from '../../utils/exportDiagram'

import IconButton from '../common/IconButton'

// TOP TOOLBAR
function TopToolbar() {
    const navigate = useNavigate()

    const [fileMenuOpen, setFileMenuOpen] = useState(false)
    const [exportMenuOpen, setExportMenuOpen] = useState(false)

    const [editingName, setEditingName] = useState(false)
    const [nameInput, setNameInput] = useState('')

    const [exporting, setExporting] = useState(false)

    const {
        nodes,
        edges,

        documentName,
        setDocumentName,

        showGrid,
        setShowGrid,

        snapToGrid,
        setSnapToGrid,

        deleteSelected,
        undo,
        redo,

        selectedNodeId,
        alignSelected,
        distributeSelected,

        past,
        future,
    } = useDiagramStore()

    const canUndo = past.length > 0
    const canRedo = future.length > 0

    const selectedCount =
        nodes.filter((node) => node.selected).length ||
        (selectedNodeId ? 1 : 0)

    const canAlign = selectedCount >= 2
    const canDistribute = selectedCount >= 3

    // SAVE CURRENT PROJECT
    const saveCurrentProject = () => {
        const diagram = useDiagramStore.getState()

        // Save to the legacy diagram store.
        const legacyResult = diagram.saveProject()

        // Save to the projects dashboard store.
        const projectResult = useProjectStore
            .getState()
            .saveActiveProject({
                name: diagram.documentName,
                nodes: structuredClone(diagram.nodes),
                edges: structuredClone(diagram.edges),
                settings: {
                    showGrid: diagram.showGrid,
                    snapToGrid: diagram.snapToGrid,
                },
            })

        return legacyResult !== false && projectResult !== false
    }

    // BACK TO PROJECTS DASHBOARD
    const handleBackToProjects = () => {
        saveCurrentProject()
        navigate('/projects')
    }

    // RENAME DOCUMENT
    const startEditingName = () => {
        setNameInput(documentName)
        setEditingName(true)
    }

    const saveDocumentName = () => {
        const trimmedName = nameInput.trim()

        if (trimmedName) {
            setDocumentName(trimmedName)
        }

        setEditingName(false)
    }

    // CREATE NEW DIAGRAM
    const handleNew = () => {
        const confirmed = window.confirm(
            'Create a new diagram? Your current project will be saved.'
        )

        if (!confirmed) return

        // Save the existing project first.
        saveCurrentProject()

        // Create a separate empty project.
        const newProject = useProjectStore.getState().createProject({
            name: 'Untitled Diagram',
            nodes: [],
            edges: [],
            showGrid: true,
            snapToGrid: false,
        })

        if (newProject) {
            setFileMenuOpen(false)
            setExportMenuOpen(false)
        }
    }

    // SAVE DIAGRAM
    const handleSave = () => {
        const result = saveCurrentProject()

        if (result) {
            window.alert('Diagram saved successfully!')
        } else {
            window.alert('Unable to save diagram.')
        }
    }

    // EXPORT DIAGRAM
    const handleExport = async (format) => {
        if (exporting) return

        setExporting(true)
        setExportMenuOpen(false)
        setFileMenuOpen(false)

        try {
            await exportDiagram({
                format: format.toLowerCase(),

                nodes,
                edges,

                documentName,

                showGrid,
                snapToGrid,
            })

            window.alert(
                `${format.toUpperCase()} exported successfully!`
            )
        } catch (error) {
            console.error(error)

            window.alert(
                `Failed to export ${format.toUpperCase()}: ${error.message}`
            )
        } finally {
            setExporting(false)
        }
    }

    // EXPORT OPTIONS
    const exportFormats = [
        { format: 'png', label: 'PNG Image' },
        { format: 'svg', label: 'SVG Vector' },
        { format: 'pdf', label: 'PDF Document' },
        { format: 'json', label: 'JSON Project' },
    ]

    // RENDER
    return (
        <header className="relative z-30 flex h-[58px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 shadow-sm">

            {/* LEFT SECTION */}
            <div className="flex min-w-0 items-center gap-3">

                {/* BRAND */}
                <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="flex shrink-0 items-center gap-2 border-r border-slate-200 pr-3"
                    title="Go to FlowCraft Home"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-[#08111e]">
                        <Workflow size={21} strokeWidth={2.5} />
                    </div>

                    <span className="hidden text-sm font-bold tracking-tight text-slate-800 sm:block">
                        Flow<span className="text-cyan-500">Craft</span>
                    </span>
                </button>

                {/* PROJECTS BUTTON */}
                <button
                    type="button"
                    onClick={handleBackToProjects}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                    title="Back to Projects"
                >
                    <FolderOpen size={15} />
                    <span className="hidden sm:inline">Projects</span>
                </button>

                {/* FILE MENU */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setFileMenuOpen((previous) => !previous)
                            setExportMenuOpen(false)
                        }}
                        className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                    >
                        File
                        <ChevronDown size={13} />
                    </button>

                    {fileMenuOpen && (
                        <div className="absolute left-0 top-10 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">

                            <button
                                type="button"
                                onClick={handleNew}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                            >
                                <FilePlus2 size={15} />
                                New Diagram
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    handleSave()
                                    setFileMenuOpen(false)
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                            >
                                <Save size={15} />
                                Save Diagram
                            </button>

                            <div className="my-1 border-t border-slate-100" />

                            <button
                                type="button"
                                onClick={() => {
                                    setExportMenuOpen(true)
                                    setFileMenuOpen(false)
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                            >
                                <Download size={15} />
                                Export Diagram
                            </button>
                        </div>
                    )}
                </div>

                {/* DOCUMENT NAME */}
                <div className="flex min-w-0 items-center gap-1">

                    {editingName ? (
                        <>
                            <input
                                autoFocus
                                value={nameInput}
                                onChange={(event) =>
                                    setNameInput(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                        saveDocumentName()
                                    }

                                    if (event.key === 'Escape') {
                                        setEditingName(false)
                                    }
                                }}
                                className="w-36 rounded-md border border-cyan-400 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-cyan-100 sm:w-48"
                            />

                            <IconButton
                                icon={Check}
                                label="Confirm name"
                                onClick={saveDocumentName}
                                size="sm"
                                variant="primary"
                            />
                        </>
                    ) : (
                        <>
                            <span className="max-w-32 truncate text-xs font-semibold text-slate-700 sm:max-w-52">
                                {documentName}
                            </span>

                            <IconButton
                                icon={Pencil}
                                label="Rename diagram"
                                onClick={startEditingName}
                                size="sm"
                            />
                        </>
                    )}
                </div>
            </div>

            {/* CENTER SECTION */}
            <div className="hidden items-center gap-1 xl:flex">

                {/* UNDO / REDO */}
                <IconButton
                    icon={Undo2}
                    label="Undo"
                    onClick={undo}
                    disabled={!canUndo}
                />

                <IconButton
                    icon={Redo2}
                    label="Redo"
                    onClick={redo}
                    disabled={!canRedo}
                />

                <div className="mx-2 h-6 border-l border-slate-200" />

                {/* ALIGNMENT TOOLS */}

                <IconButton
                    icon={AlignStartVertical}
                    label="Align Left"
                    onClick={() => alignSelected('left')}
                    disabled={!canAlign}
                />

                <IconButton
                    icon={AlignCenterVertical}
                    label="Align Center Horizontally"
                    onClick={() => alignSelected('center')}
                    disabled={!canAlign}
                />

                <IconButton
                    icon={AlignEndVertical}
                    label="Align Right"
                    onClick={() => alignSelected('right')}
                    disabled={!canAlign}
                />

                <div className="mx-1 h-6 border-l border-slate-200" />

                <IconButton
                    icon={AlignStartHorizontal}
                    label="Align Top"
                    onClick={() => alignSelected('top')}
                    disabled={!canAlign}
                />

                <IconButton
                    icon={AlignCenterHorizontal}
                    label="Align Middle"
                    onClick={() => alignSelected('middle')}
                    disabled={!canAlign}
                />

                <IconButton
                    icon={AlignEndHorizontal}
                    label="Align Bottom"
                    onClick={() => alignSelected('bottom')}
                    disabled={!canAlign}
                />

                <div className="mx-1 h-6 border-l border-slate-200" />

                {/* DISTRIBUTION TOOLS */}

                <IconButton
                    icon={ArrowLeftRight}
                    label="Distribute Horizontally"
                    onClick={() => distributeSelected('horizontal')}
                    disabled={!canDistribute}
                />

                <IconButton
                    icon={ArrowUpDown}
                    label="Distribute Vertically"
                    onClick={() => distributeSelected('vertical')}
                    disabled={!canDistribute}
                />

                <div className="mx-2 h-6 border-l border-slate-200" />

                {/* DELETE */}

                <IconButton
                    icon={Trash2}
                    label="Delete selected"
                    onClick={deleteSelected}
                    variant="danger"
                />
            </div>

            {/* RIGHT SECTION */}
            <div className="flex shrink-0 items-center gap-1">

                <IconButton
                    icon={Grid3X3}
                    label="Toggle grid"
                    active={showGrid}
                    onClick={() => setShowGrid(!showGrid)}
                />

                <IconButton
                    icon={Magnet}
                    label="Toggle snap to grid"
                    active={snapToGrid}
                    onClick={() => setSnapToGrid(!snapToGrid)}
                />

                <div className="mx-1 h-6 border-l border-slate-200" />

                {/* SAVE */}
                <button
                    type="button"
                    onClick={handleSave}
                    className="flex h-9 items-center gap-2 rounded-lg bg-cyan-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-cyan-700"
                >
                    <Save size={15} />
                    <span className="hidden sm:inline">Save</span>
                </button>

                {/* EXPORT */}
                <div className="relative">

                    <button
                        type="button"
                        disabled={exporting}
                        onClick={() => {
                            setExportMenuOpen((previous) => !previous)
                            setFileMenuOpen(false)
                        }}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 disabled:opacity-50"
                    >
                        {exporting ? (
                            <Loader2
                                size={15}
                                className="animate-spin"
                            />
                        ) : (
                            <Download size={15} />
                        )}

                        <span className="hidden sm:inline">
                            {exporting ? 'Exporting' : 'Export'}
                        </span>

                        <ChevronDown size={13} />
                    </button>

                    {exportMenuOpen && (
                        <div className="absolute right-0 top-11 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">

                            <div className="border-b border-slate-100 px-3 py-2">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Export Format
                                </p>
                            </div>

                            {exportFormats.map((item) => (
                                <button
                                    key={item.format}
                                    type="button"
                                    disabled={exporting}
                                    onClick={() =>
                                        handleExport(item.format)
                                    }
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-cyan-50 hover:text-cyan-700 disabled:opacity-50"
                                >
                                    <Download size={13} />
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default TopToolbar
