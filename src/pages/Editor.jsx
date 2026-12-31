
import { useEffect, useRef } from 'react'
import { ReactFlowProvider } from '@xyflow/react'

import TopToolbar from '../components/layout/TopToolbar'
import LeftSidebar from '../components/layout/LeftSidebar'
import RightPanel from '../components/layout/RightPanel'
import StatusBar from '../components/layout/StatusBar'
import DiagramCanvas from '../components/canvas/DiagramCanvas'

import { useDiagramStore } from '../store/diagramStore'
import { useProjectStore } from '../store/projectStore'


// EDITOR CONTENT
function EditorContent() {
    const saveTimeoutRef = useRef(null)

    const activeProjectId = useProjectStore(
        (state) => state.activeProjectId
    )

    // LOAD ACTIVE PROJECT
    useEffect(() => {
        const projectStore = useProjectStore.getState()

        // Create a project if none is active.
        if (!activeProjectId) {
            projectStore.createProject({
                name: 'Untitled Diagram',
                nodes: [],
                edges: [],
                showGrid: true,
                snapToGrid: false,
            })

            return
        }

        // Always retrieve the latest project data.
        const project = useProjectStore
            .getState()
            .projects.find(
                (item) => item.id === activeProjectId
            )

        if (!project) return

        // Load the active project into diagram store.
        useDiagramStore.setState({
            nodes: structuredClone(project.nodes ?? []),
            edges: structuredClone(project.edges ?? []),

            documentName:
                project.name ?? 'Untitled Diagram',

            showGrid:
                project.settings?.showGrid ?? true,

            snapToGrid:
                project.settings?.snapToGrid ?? false,

            selectedNodeId: null,

            clipboardNodes: [],
            clipboardEdges: [],

            // Reset history only when switching projects.
            past: [],
            future: [],
            historyTransaction: null,
        })

        // Update legacy local storage.
        useDiagramStore.getState().saveProject()

    }, [activeProjectId])

    // AUTOSAVE
    useEffect(() => {
        if (!activeProjectId) return

        const unsubscribe = useDiagramStore.subscribe(() => {

            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current)
            }

            saveTimeoutRef.current = setTimeout(() => {
                const diagram = useDiagramStore.getState()

                const projectData = {
                    name: diagram.documentName,
                    nodes: diagram.nodes,
                    edges: diagram.edges,

                    settings: {
                        showGrid: diagram.showGrid,
                        snapToGrid: diagram.snapToGrid,
                    },
                }

                // Save to project manager.
                useProjectStore
                    .getState()
                    .saveActiveProject(projectData)

                // Save to legacy local storage.
                diagram.saveProject()

            }, 700)
        })

        return () => {
            unsubscribe()

            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current)
                saveTimeoutRef.current = null
            }
        }

    }, [activeProjectId])

    // KEYBOARD SHORTCUTS  
    useEffect(() => {

        const handleKeyDown = (event) => {
            const target = event.target

            const isTyping =
                target instanceof HTMLElement &&
                (
                    target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable
                )

            if (isTyping) return

            const modifier = event.ctrlKey || event.metaKey
            const key = event.key.toLowerCase()

            const store = useDiagramStore.getState()

            // GROUP
            if (
                modifier &&
                key === 'g' &&
                !event.shiftKey
            ) {
                event.preventDefault()
                store.groupSelected()
                return
            }

            // UNGROUP
            if (
                modifier &&
                key === 'g' &&
                event.shiftKey
            ) {
                event.preventDefault()
                store.ungroupSelected()
                return
            }

            // COPY
            if (modifier && key === 'c') {
                event.preventDefault()
                store.copySelected()
                return
            }

            // CUT
            if (modifier && key === 'x') {
                event.preventDefault()
                store.cutSelected()
                return
            }

            // PASTE
            if (modifier && key === 'v') {
                event.preventDefault()
                store.pasteClipboard()
                return
            }

            // DUPLICATE
            if (modifier && key === 'd') {
                event.preventDefault()
                store.duplicateSelected()
                return
            }

            // UNDO
            if (
                modifier &&
                key === 'z' &&
                !event.shiftKey
            ) {
                event.preventDefault()
                store.undo()
                return
            }

            // REDO
            if (
                modifier &&
                key === 'z' &&
                event.shiftKey
            ) {
                event.preventDefault()
                store.redo()
                return
            }

            // REDO ALTERNATIVE
            if (modifier && key === 'y') {
                event.preventDefault()
                store.redo()
                return
            }

            // DELETE
            if (
                key === 'delete' ||
                key === 'backspace'
            ) {
                event.preventDefault()
                store.deleteSelected()
            }
        }

        window.addEventListener(
            'keydown',
            handleKeyDown
        )

        return () => {
            window.removeEventListener(
                'keydown',
                handleKeyDown
            )
        }

    }, [])

    // EDITOR LAYOUT
    return (
        <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">

            <TopToolbar />

            <div className="flex min-h-0 flex-1 overflow-hidden">

                <LeftSidebar />

                <main className="relative min-w-0 flex-1 overflow-hidden">
                    <DiagramCanvas />
                </main>

                <RightPanel />

            </div>

            <StatusBar />

        </div>
    )
}

// EDITOR PAGE
export default function Editor() {
    return (
        <ReactFlowProvider>
            <EditorContent />
        </ReactFlowProvider>
    )
}
