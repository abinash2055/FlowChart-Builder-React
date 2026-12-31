
import { create } from 'zustand'

const STORAGE_KEY = 'flowcraft-projects-v1'

const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID()
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// STORAGE HELPERS
const readProjects = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)

        if (!saved) {
            return []
        }

        const parsed = JSON.parse(saved)

        return Array.isArray(parsed.projects)
            ? parsed.projects
            : []
    } catch (error) {
        console.error('Unable to read projects:', error)
        return []
    }
}

const persistProjects = (projects, activeProjectId) => {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                projects,
                activeProjectId,
            })
        )

        return true
    } catch (error) {
        console.error('Unable to save projects:', error)
        return false
    }
}

// PROJECT FACTORY
export const createProjectObject = ({
    name = 'Untitled Diagram',
    nodes = [],
    edges = [],
    showGrid = true,
    snapToGrid = false,
} = {}) => {
    const now = new Date().toISOString()

    return {
        id: generateId(),

        name,

        nodes,
        edges,

        settings: {
            showGrid,
            snapToGrid,
        },

        createdAt: now,
        updatedAt: now,
    }
}

// INITIAL DATA
const initialProjects = readProjects()

const initialActiveProjectId = (() => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)

        if (!saved) return null

        const parsed = JSON.parse(saved)

        const exists = initialProjects.some(
            (project) => project.id === parsed.activeProjectId
        )

        return exists ? parsed.activeProjectId : null
    } catch {
        return null
    }
})()

// PROJECT STORE
export const useProjectStore = create((set, get) => ({

    projects: initialProjects,

    activeProjectId: initialActiveProjectId,

    // GET ACTIVE PROJECT
    getActiveProject: () => {
        const { projects, activeProjectId } = get()

        return projects.find(
            (project) => project.id === activeProjectId
        ) || null
    },

    // CREATE PROJECT
    createProject: (projectData = {}) => {
        const project = createProjectObject(projectData)

        const projects = [
            project,
            ...get().projects,
        ]

        set({
            projects,
            activeProjectId: project.id,
        })

        persistProjects(projects, project.id)

        return project
    },

    // UPDATE PROJECT
    updateProject: (projectId, updates = {}) => {
        const projects = get().projects.map((project) => {
            if (project.id !== projectId) {
                return project
            }

            return {
                ...project,
                ...updates,
                updatedAt: new Date().toISOString(),
            }
        })

        set({ projects })

        return persistProjects(
            projects,
            get().activeProjectId
        )
    },

    // SAVE ACTIVE PROJECT
    saveActiveProject: (diagramData = {}) => {
        const { activeProjectId, projects } = get()

        if (!activeProjectId) {
            return false
        }

        const updatedProjects = projects.map((project) => {
            if (project.id !== activeProjectId) {
                return project
            }

            return {
                ...project,

                ...diagramData,

                settings: {
                    ...project.settings,
                    ...(diagramData.settings || {}),
                },

                updatedAt: new Date().toISOString(),
            }
        })

        set({ projects: updatedProjects })

        return persistProjects(
            updatedProjects,
            activeProjectId
        )
    },

    // OPEN PROJECT
    openProject: (projectId) => {
        const project = get().projects.find(
            (item) => item.id === projectId
        )

        if (!project) {
            return null
        }

        set({ activeProjectId: projectId })

        persistProjects(
            get().projects,
            projectId
        )

        return project
    },

    // RENAME PROJECT
    renameProject: (projectId, newName) => {
        const trimmedName = newName.trim()

        if (!trimmedName) {
            return false
        }

        return get().updateProject(projectId, {
            name: trimmedName,
        })
    },

    // DUPLICATE PROJECT
    duplicateProject: (projectId) => {
        const original = get().projects.find(
            (project) => project.id === projectId
        )

        if (!original) {
            return null
        }

        const duplicate = createProjectObject({
            name: `${original.name} (Copy)`,

            nodes: structuredClone(original.nodes || []),

            edges: structuredClone(original.edges || []),

            showGrid: original.settings?.showGrid ?? true,

            snapToGrid: original.settings?.snapToGrid ?? false,
        })

        const projects = [
            duplicate,
            ...get().projects,
        ]

        set({
            projects,
            activeProjectId: duplicate.id,
        })

        persistProjects(projects, duplicate.id)

        return duplicate
    },

    // DELETE PROJECT
    deleteProject: (projectId) => {
        const projects = get().projects.filter(
            (project) => project.id !== projectId
        )

        const currentActiveId = get().activeProjectId

        const nextActiveId =
            currentActiveId === projectId
                ? projects[0]?.id || null
                : currentActiveId

        set({
            projects,
            activeProjectId: nextActiveId,
        })

        return persistProjects(projects, nextActiveId)
    },

    // SET ACTIVE PROJECT
    setActiveProjectId: (projectId) => {
        const exists = get().projects.some(
            (project) => project.id === projectId
        )

        if (!exists) return false

        set({ activeProjectId: projectId })

        return persistProjects(
            get().projects,
            projectId
        )
    },

    // REFRESH PROJECTS FROM STORAGE
    refreshProjects: () => {
        const projects = readProjects()

        set({ projects })

        return projects
    },

}))
