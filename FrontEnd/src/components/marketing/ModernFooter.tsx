import { Link } from "react-router-dom";

export function ModernFooter() {
  return (
    <footer className="relative mt-16 border-t border-white/10 bg-white/50 dark:bg-transparent">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">BIZFLOW</p>
          <p className="mt-2 text-sm text-zinc-500">
            AI-powered business planning for founders who need fast market clarity.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Product</p>
          <div className="mt-3 space-y-2 text-sm text-zinc-500">
            <Link to="/wizard" className="block hover:text-zinc-300">Business Wizard</Link>
            <Link to="/chat" className="block hover:text-zinc-300">AI Assistant</Link>
            <Link to="/dashboard" className="block hover:text-zinc-300">Dashboard</Link>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Company</p>
          <div className="mt-3 space-y-2 text-sm text-zinc-500">
            <a href="#" className="block hover:text-zinc-300">About</a>
            <a href="#" className="block hover:text-zinc-300">Contact</a>
            <a href="#" className="block hover:text-zinc-300">Privacy</a>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Get Started</p>
          <div className="mt-3 space-y-2 text-sm text-zinc-500">
            <Link to="/register" className="block hover:text-zinc-300">Create account</Link>
            <Link to="/login" className="block hover:text-zinc-300">Sign in</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-zinc-500">
        {new Date().getFullYear()} BIZFLOW. All rights reserved.
      </div>
    </footer>
  );
}
