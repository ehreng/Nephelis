import Link from "next/link";
import SignupForm from "@/components/SignupForm";

// Every internal href below resolves to an existing route or homepage anchor.
const exploreLinks: { label: string; href: string; external?: boolean }[] = [
  { label: "Mission", href: "/#mission" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Updates", href: "/updates" },
  { label: "Status", href: "/status" },
  { label: "AETHER OS", href: "/aether-os" },
  { label: "Contribute", href: "/#contribute" },
  { label: "Sponsor", href: "/#funding" },
  { label: "GitHub", href: "https://github.com/ehreng/Nephelis", external: true },
  { label: "X", href: "https://x.com/NephelisCo", external: true },
];

const linkClass =
  "text-gray-400 hover:text-venus transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-venus";

export default function SiteFooter() {
  return (
    <footer className="bg-black border-t border-white/10 text-xs text-gray-500 font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {/* Column 1 — brand */}
        <div>
          <Link href="/" className="inline-flex items-baseline gap-2.5 logo-container" aria-label="Nephelis Industries home">
            <img src="/assets/visuals/logo.jpg" alt="Nephelis Industries" className="h-9 w-auto" />
            <span className="uppercase tracking-widest text-white/70">INDUSTRIES</span>
          </Link>
          <p className="mt-5 max-w-xs leading-relaxed text-gray-400">
            Venus cloud-layer aerostat program. Pre-hardware. Open engineering on GitHub.
          </p>
          <p className="mt-3 text-gray-600">Salt Lake City, Utah · United States</p>
        </div>

        {/* Column 2 — explore */}
        <nav aria-labelledby="footer-explore-heading">
          <h2 id="footer-explore-heading" className="uppercase tracking-[3px] text-venus/70 mb-4">
            Explore
          </h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {exploreLinks.map((l) => (
              <li key={l.label}>
                {l.external ? (
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {l.label}
                  </a>
                ) : l.href.startsWith("/#") ? (
                  <a href={l.href} className={linkClass}>
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 3 — stay updated */}
        <div>
          <h2 className="uppercase tracking-[3px] text-venus/70 mb-4">Stay Updated</h2>
          <SignupForm variant="footer" />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-y-2">
          <span>
            <span className="text-white tracking-wider">Nephelis Industries</span>
            <span className="ml-2 text-gray-600">EST. 2025 // SALT LAKE CITY</span>
          </span>
          <div className="flex items-center gap-x-5">
            <a href="mailto:ehren@nephelisindustries.com" className={linkClass}>
              Contact
            </a>
            <span>© Nephelis Industries {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
