import { useNavigate } from "react-router";
import Button from "../components/ui/Button";
import EditorPreview from "../components/common/EditorPreview";

const features = [
  {
    title: "Real-time collaboration",
    description:
      "Work with other developers in a shared coding workspace.",
  },
  {
    title: "Browser-based editor",
    description:
      "Write and manage your code directly from your browser.",
  },
  {
    title: "Workspace management",
    description:
      "Organize project files and share coding rooms.",
  },
];

function Home() {
  const navigate = useNavigate();

  return (
    <main className="max-w-7xl mx-auto px-6">

      {/* Hero section */}
      <section className="grid lg:grid-cols-2 gap-12
                          items-center py-20 lg:py-28">

        <div>
          <h1 className="text-5xl lg:text-7xl
                         font-bold tracking-tight">
            Code together.

            <span className="block text-primary mt-2">
              Build anything.
            </span>
          </h1>

          <p className="text-muted text-lg leading-relaxed
                        mt-6 max-w-lg">
            A collaborative coding workspace built for
            developers who create together.
          </p>

          <div className="mt-8">
            <Button
              onClick={() => navigate("/dashboard")}
              className="px-6 py-3 text-base"
            >
              Get Started →
            </Button>
          </div>
        </div>

        <EditorPreview />

      </section>

      {/* Features section */}
      <section className="border-t border-border py-16">

        <h2 className="text-3xl font-bold mb-3">
          Built for collaboration
        </h2>

        <p className="text-muted mb-8">
          Explore what we're building with CodeSync.
        </p>

        <div className="grid md:grid-cols-3 gap-5">
          {features.map(feature => (
            <article
              key={feature.title}
              className="bg-surface border border-border
                         rounded-xl p-6
                         hover:border-primary/40 transition-colors"
            >
              <h3 className="text-lg font-semibold mb-3">
                {feature.title}
              </h3>

              <p className="text-muted text-sm leading-relaxed">
                {feature.description}
              </p>
            </article>
          ))}
        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-border
                         py-6 text-sm text-muted">
        © {new Date().getFullYear()} CodeSync
      </footer>

    </main>
  );
}

export default Home;