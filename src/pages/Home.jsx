
import { useNavigate } from 'react-router-dom'
import {
    Workflow,
    ArrowRight,
    Shapes,
    MousePointer2,
    Download,
    Layers3,
    Zap,
    GitBranch,
    Sparkles,
    CheckCircle2,
} from 'lucide-react'

const features = [
    {
        icon: Shapes,
        title: 'Drag & Drop Shapes',
        description:
            'Build diagrams easily with a collection of flowchart shapes and interactive elements.',
    },
    {
        icon: GitBranch,
        title: 'Smart Connections',
        description:
            'Connect nodes with customizable edges to represent processes and relationships.',
    },
    {
        icon: MousePointer2,
        title: 'Interactive Canvas',
        description:
            'Move, resize, select, and organize diagram elements on an interactive workspace.',
    },
    {
        icon: Layers3,
        title: 'Customize Everything',
        description:
            'Adjust colors, borders, dimensions, text, and other properties of your shapes.',
    },
    {
        icon: Zap,
        title: 'Undo & Redo',
        description:
            'Experiment freely with history controls that help you reverse or restore changes.',
    },
    {
        icon: Download,
        title: 'Save Your Work',
        description:
            'Keep your diagram available between visits with automatic browser storage.',
    },
]

const steps = [
    {
        number: '01',
        title: 'Choose your shapes',
        description: 'Select the shapes you need from the shape library.',
    },
    {
        number: '02',
        title: 'Build your diagram',
        description: 'Arrange nodes and connect them to create your workflow.',
    },
    {
        number: '03',
        title: 'Customize and save',
        description: 'Personalize your diagram and save your progress.',
    },
]

function FeatureCard({ icon: Icon, title, description }) {
    return (
        <div className="group rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-white/[0.07]">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300 transition-colors group-hover:bg-cyan-400/20">
                <Icon size={23} />
            </div>

            <h3 className="mb-3 text-lg font-semibold text-white">
                {title}
            </h3>

            <p className="text-sm leading-7 text-slate-400">
                {description}
            </p>
        </div>
    )
}

function Home() {
    const navigate = useNavigate()

    const openEditor = () => {
        navigate('/projects')
    }

    return (
        <main className="min-h-screen overflow-hidden bg-[#080d19] text-white">

            {/* Background Effects */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[130px]" />
                <div className="absolute -right-40 top-[300px] h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[130px]" />

                <div
                    className="absolute inset-0 opacity-[0.035]"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                        backgroundSize: '45px 45px',
                    }}
                />
            </div>

            {/* Navbar */}
            <header className="relative z-10 border-b border-white/10">
                <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-[#08111e]">
                            <Workflow size={24} strokeWidth={2.5} />
                        </div>

                        <span className="text-lg font-bold tracking-tight">
                            Flow<span className="text-cyan-400">Craft</span>
                        </span>
                    </button>

                    <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
                        <a href="#features" className="transition hover:text-white">
                            Features
                        </a>

                        <a href="#how-it-works" className="transition hover:text-white">
                            How It Works
                        </a>

                        <a href="#about" className="transition hover:text-white">
                            About
                        </a>
                    </div>

                    <button
                        onClick={openEditor}
                        className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#08111e] transition hover:bg-cyan-300"
                    >
                        Open Editor
                        <ArrowRight size={16} />
                    </button>
                </nav>
            </header>

            {/* Hero Section */}
            <section className="relative z-10 px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
                <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

                    {/* Hero Content */}
                    <div>
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium text-cyan-300">
                            <Sparkles size={14} />
                            Interactive Flowchart Builder
                        </div>

                        <h1 className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
                            Turn your
                            <span className="block text-cyan-400">
                                ideas into
                            </span>
                            visual workflows.
                        </h1>

                        <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
                            Design flowcharts, visualize processes, and
                            organize complex ideas with a simple,
                            interactive diagram-building workspace.
                        </p>

                        <div className="mt-10 flex flex-wrap gap-4">
                            <button
                                onClick={openEditor}
                                className="group flex items-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-semibold text-[#08111e] transition hover:bg-cyan-300"
                            >
                                Create Your Diagram
                                <ArrowRight
                                    size={19}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </button>

                            <a
                                href="#features"
                                className="flex items-center gap-2 rounded-xl border border-white/15 px-7 py-4 font-medium text-white transition hover:border-cyan-400/50 hover:bg-white/5"
                            >
                                Explore Features
                            </a>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-cyan-400" />
                                Easy to use
                            </div>

                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-cyan-400" />
                                Interactive canvas
                            </div>

                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-cyan-400" />
                                Automatic saving
                            </div>
                        </div>
                    </div>

                    {/* Diagram Preview */}
                    <div className="relative">
                        <div className="absolute inset-0 rounded-3xl bg-cyan-400/10 blur-3xl" />

                        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#101827] shadow-2xl shadow-black/40">

                            {/* Preview Header */}
                            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                                    <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
                                </div>

                                <span className="text-xs text-slate-400">
                                    workflow-preview.flow
                                </span>

                                <Workflow size={18} className="text-cyan-400" />
                            </div>

                            {/* Preview Canvas */}
                            <div className="relative flex min-h-[390px] items-center justify-center overflow-hidden p-6 sm:p-10">

                                <div
                                    className="absolute inset-0 opacity-20"
                                    style={{
                                        backgroundImage:
                                            'radial-gradient(#94a3b8 1px, transparent 1px)',
                                        backgroundSize: '20px 20px',
                                    }}
                                />

                                <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-0">

                                    {/* Start */}
                                    <div className="rounded-full border border-emerald-400/50 bg-emerald-400/10 px-9 py-3 text-sm font-semibold text-emerald-300 shadow-lg shadow-emerald-500/5">
                                        Start
                                    </div>

                                    <div className="h-10 w-px bg-cyan-400/60" />

                                    {/* Process */}
                                    <div className="w-52 rounded-xl border border-cyan-400/50 bg-cyan-400/10 px-5 py-4 text-center text-sm font-semibold text-cyan-300 shadow-lg shadow-cyan-500/5">
                                        Initialize Process
                                    </div>

                                    <div className="h-10 w-px bg-cyan-400/60" />

                                    {/* Decision */}
                                    <div className="flex h-24 w-24 rotate-45 items-center justify-center border border-amber-400/50 bg-amber-400/10 shadow-lg shadow-amber-500/5">
                                        <span className="-rotate-45 text-xs font-semibold text-amber-300">
                                            Valid?
                                        </span>
                                    </div>

                                    {/* Branches */}
                                    <div className="relative flex w-full justify-between px-2 sm:px-8">
                                        <div className="absolute left-1/2 top-0 h-px w-[calc(50%-10px)] -translate-x-full bg-cyan-400/60" />
                                        <div className="absolute left-1/2 top-0 h-8 w-px bg-cyan-400/60" />

                                        <div className="mt-8 flex flex-col items-center">
                                            <div className="h-7 w-px bg-cyan-400/60" />
                                            <span className="mb-2 text-xs text-emerald-400">
                                                Yes
                                            </span>
                                            <div className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-5 py-3 text-xs font-medium text-emerald-300">
                                                Continue
                                            </div>
                                        </div>

                                        <div className="mt-8 flex flex-col items-center">
                                            <div className="h-7 w-px bg-cyan-400/60" />
                                            <span className="mb-2 text-xs text-red-400">
                                                No
                                            </span>
                                            <div className="rounded-lg border border-red-400/40 bg-red-400/10 px-5 py-3 text-xs font-medium text-red-300">
                                                Stop
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Preview Footer */}
                            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-slate-500">
                                <span>Diagram workspace preview</span>
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                    Ready
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section
                id="features"
                className="relative z-10 border-t border-white/10 px-6 py-24 lg:px-10"
            >
                <div className="mx-auto max-w-7xl">

                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <span className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
                            Powerful Features
                        </span>

                        <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                            Everything you need to
                            <span className="text-cyan-400"> visualize ideas</span>
                        </h2>

                        <p className="mt-5 leading-8 text-slate-400">
                            A flexible workspace with the essential tools
                            to create, edit, and organize your diagrams.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => (
                            <FeatureCard
                                key={feature.title}
                                {...feature}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section
                id="how-it-works"
                className="relative z-10 border-t border-white/10 bg-white/[0.02] px-6 py-24 lg:px-10"
            >
                <div className="mx-auto max-w-7xl">

                    <div className="mx-auto mb-16 max-w-2xl text-center">
                        <span className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
                            Simple Workflow
                        </span>

                        <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
                            From idea to diagram in three steps
                        </h2>
                    </div>

                    <div className="grid gap-8 md:grid-cols-3">
                        {steps.map((step, index) => (
                            <div
                                key={step.number}
                                className="relative rounded-2xl border border-white/10 bg-[#101827] p-8"
                            >
                                <span className="text-4xl font-bold text-cyan-400/30">
                                    {step.number}
                                </span>

                                <h3 className="mt-6 text-xl font-semibold">
                                    {step.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-400">
                                    {step.description}
                                </p>

                                {index !== steps.length - 1 && (
                                    <ArrowRight
                                        size={22}
                                        className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 text-cyan-400 md:block"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About / CTA */}
            <section
                id="about"
                className="relative z-10 px-6 py-24 lg:px-10"
            >
                <div className="mx-auto max-w-5xl rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/10 via-blue-500/5 to-transparent px-7 py-16 text-center sm:px-14">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                        <Workflow size={32} />
                    </div>

                    <h2 className="mx-auto mt-7 max-w-2xl text-3xl font-bold sm:text-4xl">
                        Ready to bring your ideas to life?
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl leading-8 text-slate-400">
                        Start creating your own flowcharts and turn
                        complicated processes into clear visual diagrams.
                    </p>

                    <button
                        onClick={openEditor}
                        className="mt-9 inline-flex items-center gap-3 rounded-xl bg-cyan-400 px-8 py-4 font-semibold text-[#08111e] transition hover:bg-cyan-300"
                    >
                        Start Building
                        <ArrowRight size={19} />
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/10 px-6 py-8 lg:px-10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">

                    <div className="flex items-center gap-3">
                        <Workflow size={21} className="text-cyan-400" />

                        <span className="font-semibold">
                            Flow<span className="text-cyan-400">Craft</span>
                        </span>
                    </div>

                    <p className="text-center text-xs text-slate-500">
                        © {new Date().getFullYear()} FlowCraft. Built for visual thinkers.
                    </p>

                    <button
                        onClick={openEditor}
                        className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
                    >
                        Open Editor
                        <ArrowRight size={15} />
                    </button>
                </div>
            </footer>
        </main>
    )
}

export default Home
