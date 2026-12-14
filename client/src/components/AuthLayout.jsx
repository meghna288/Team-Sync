
import Logo from "./Logo";

function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">

      {/* Left branding section */}
      <aside className="relative hidden overflow-hidden bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">

        {/* Background decoration */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <Logo size={42} />
          <span className="text-2xl font-extrabold tracking-tight">
            Team<span className="text-teal-400">Sync</span>
          </span>
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-xl">

          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm font-medium text-teal-300">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Work better, together
          </span>

          <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
            Keep every project
            <span className="block text-teal-400">
              in perfect sync.
            </span>
          </h1>

          <p className="mb-10 max-w-lg text-lg leading-8 text-slate-400">
            Bring your team, tasks and projects together.
            Plan smarter, collaborate faster and achieve
            more with TeamSync.
          </p>

          <div className="space-y-5">
            {[
              "Manage all projects in one place",
              "Assign tasks and track progress",
              "Collaborate with your entire team",
              "Never miss an important deadline",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-400/15 text-sm font-bold text-teal-300">
                  ✓
                </div>
                <span className="text-slate-300">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-sm text-slate-500">
          © {new Date().getFullYear()} TeamSync. All rights reserved.
        </div>
      </aside>

      {/* Right form section */}
      <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-10">

        {/* Mobile brand */}
        <div className="mb-10 flex items-center gap-3 lg:hidden">
          <Logo size={38} />
          <span className="text-2xl font-extrabold text-slate-900">
            Team<span className="text-teal-600">Sync</span>
          </span>
        </div>

        <div className="w-full max-w-md">
          {children}
        </div>

        <p className="mt-10 text-center text-xs text-slate-400">
          Secure workspace · Built for better teamwork
        </p>
      </main>
    </div>
  );
}

export default AuthLayout;
