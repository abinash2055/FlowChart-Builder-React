
import { toPng, toSvg } from 'html-to-image'
import { jsPDF } from 'jspdf'

// HELPER: SANITIZE FILE 
function sanitizeFileName(name = 'Untitled Diagram') {
    return name
        .trim()
        .replace(/[<>:"/\\|?*]/g, '-')
        .replace(/\s+/g, '_')
        || 'Untitled_Diagram'
}

// HELPER: DOWNLOAD FILE
function downloadFile(content, fileName, mimeType) {
    const blob = content instanceof Blob
        ? content
        : new Blob([content], { type: mimeType })

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = fileName

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
}

// HELPER: DOWNLOAD DATA URL
function downloadDataUrl(dataUrl, fileName) {
    const link = document.createElement('a')

    link.href = dataUrl
    link.download = fileName

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

// HELPER: GET DIAGRAM ELEMENT
function getDiagramElement() {
    const element = document.querySelector(
        '.react-flow__viewport'
    )

    if (!element) {
        throw new Error(
            'Diagram canvas not found. Open the editor first.'
        )
    }

    return element
}

// HELPER: CONVERT IMAGE TO PDF
function imageToPdf(imageData, fileName) {
    return new Promise((resolve, reject) => {
        const image = new Image()

        image.onload = () => {
            try {
                const imageWidth = image.naturalWidth
                const imageHeight = image.naturalHeight

                const orientation = imageWidth > imageHeight
                    ? 'landscape'
                    : 'portrait'

                const pdf = new jsPDF({
                    orientation,
                    unit: 'px',
                    format: [
                        imageWidth,
                        imageHeight,
                    ],
                })

                pdf.addImage(
                    imageData,
                    'PNG',
                    0,
                    0,
                    imageWidth,
                    imageHeight
                )

                pdf.save(fileName)

                resolve(true)
            } catch (error) {
                reject(error)
            }
        }

        image.onerror = () => {
            reject(new Error('Unable to generate PDF image.'))
        }

        image.src = imageData
    })
}

// EXPORT PNG
async function exportPNG(element, fileName) {
    const imageData = await toPng(element, {
        backgroundColor: '#FFFFFF',
        pixelRatio: 2,
        cacheBust: true,
    })

    downloadDataUrl(
        imageData,
        `${fileName}.png`
    )
}
// EXPORT SVG
async function exportSVG(element, fileName) {
    const svgData = await toSvg(element, {
        backgroundColor: '#FFFFFF',
        cacheBust: true,
    })

    downloadDataUrl(
        svgData,
        `${fileName}.svg`
    )
}

// EXPORT PDF
async function exportPDF(element, fileName) {
    const imageData = await toPng(element, {
        backgroundColor: '#FFFFFF',
        pixelRatio: 2,
        cacheBust: true,
    })

    await imageToPdf(
        imageData,
        `${fileName}.pdf`
    )
}

// EXPORT JSON
function exportJSON({
    nodes,
    edges,
    documentName,
    showGrid,
    snapToGrid,
}, fileName) {
    const projectData = {
        application: 'FlowCraft',
        version: 1,

        documentName,

        nodes,
        edges,

        settings: {
            showGrid,
            snapToGrid,
        },

        exportedAt: new Date().toISOString(),
    }

    const jsonContent = JSON.stringify(
        projectData,
        null,
        2
    )

    downloadFile(
        jsonContent,
        `${fileName}.json`,
        'application/json;charset=utf-8'
    )
}

// MAIN EXPORT FUNCTION
export async function exportDiagram({
    format,
    nodes,
    edges,
    documentName,
    showGrid,
    snapToGrid,
}) {
    const fileName = sanitizeFileName(documentName)

    try {
        // JSON does not require canvas rendering.
        if (format === 'json') {
            exportJSON(
                {
                    nodes,
                    edges,
                    documentName,
                    showGrid,
                    snapToGrid,
                },
                fileName
            )

            return true
        }

        const element = getDiagramElement()

        switch (format) {
            case 'png':
                await exportPNG(element, fileName)
                break

            case 'svg':
                await exportSVG(element, fileName)
                break

            case 'pdf':
                await exportPDF(element, fileName)
                break

            default:
                throw new Error(
                    `Unsupported export format: ${format}`
                )
        }

        return true
    } catch (error) {
        console.error('Diagram export failed:', error)

        throw error
    }
}
