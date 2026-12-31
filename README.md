# FlowCraft

A browser-based diagram editor inspired by tools like draw.io, built
with React and Vite. FlowCraft lets users create, arrange, connect,
style, and export diagrams through an interactive visual workspace.

## Features

-   **Shape library** --- add diagram shapes to the canvas using the
    shape library.
-   **Drag, move, and resize** --- arrange shapes and adjust their
    dimensions on the canvas.
-   **Custom connectors** --- connect shapes with configurable lines and
    arrowheads.
-   **Connector styling** --- customize line color, width, style, and
    arrow direction.
-   **Routing options** --- use automatic or manual connector routing,
    with support for editable bend points.
-   **Properties panel** --- edit the appearance and properties of
    selected shapes and connectors.
-   **Text formatting** --- customize text alignment and formatting.
-   **Grouping** --- group related shapes and ungroup them when needed.
-   **Clipboard actions** --- copy, cut, paste, and duplicate diagram
    elements.
-   **Undo and redo** --- step backward and forward through editing
    changes.
-   **Grid and snapping** --- use the canvas grid to help align diagram
    elements.
-   **Zoom and minimap** --- navigate around larger diagrams.
-   **Project saving** --- save and load diagram projects, with autosave
    support.
-   **Export** --- export diagrams as PNG, SVG, PDF, or JSON.

## Tech Stack

-   [React](https://react.dev/)
-   [Vite](https://vite.dev/)
-   JavaScript (JSX)
-   [React Flow](https://reactflow.dev/) (`@xyflow/react`)
-   [Zustand](https://zustand.docs.pmnd.rs/)
-   [Tailwind CSS](https://tailwindcss.com/)
-   [Lucide React](https://lucide.dev/)

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (LTS recommended)
-   npm

### Installation

Clone the repository:

``` bash
git clone <your-repository-url>
cd <your-project-folder>
```

Install dependencies:

``` bash
npm install
```

Start the development server:

``` bash
npm run dev
```

Open the local URL shown in your terminal.

### Build for Production

``` bash
npm run build
```

Preview the production build locally:

``` bash
npm run preview
```

## Project Status

FlowCraft is under active development. Features and the editor
experience may continue to evolve.

## Contributing

Contributions, suggestions, and bug reports are welcome. For significant
changes, open an issue first to discuss what you would like to change.

## License

No license has been specified yet. Add a `LICENSE` file before
describing this project as open source under a particular license.
