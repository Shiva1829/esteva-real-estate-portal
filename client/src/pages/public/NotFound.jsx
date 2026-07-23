import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <p className="font-display text-6xl text-brass">404</p>
    <h1 className="mt-4 text-2xl">Page not found</h1>
    <p className="mt-2 text-sm text-charcoal/60">The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/" className="btn-primary mt-6">Back to Home</Link>
  </div>
);

export default NotFound;
