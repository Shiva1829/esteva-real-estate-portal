import { Link } from 'react-router-dom';

const AuthLayout = ({ title, subtitle, children }) => (
  <div className="flex min-h-screen">
    <div className="hidden w-1/2 bg-ink lg:block">
      <div className="flex h-full flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-paper">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-brass text-ink">E</span>
          Esteva
        </Link>
        <blockquote className="max-w-md">
          <p className="font-display text-3xl leading-snug text-paper">
            "A trusted directory that made listing our property effortless — leads within the first week."
          </p>
          <footer className="mt-4 text-sm text-paper/50">— Ramesh Kumar, Property Owner</footer>
        </blockquote>
        <p className="text-xs text-paper/40">© {new Date().getFullYear()} Esteva Real Estate Directory</p>
      </div>
    </div>

    <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-charcoal/60">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
