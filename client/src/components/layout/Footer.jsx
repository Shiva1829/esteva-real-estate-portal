import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiLinkedin } from 'react-icons/fi';

const Footer = () => (
  <footer className="mt-24 border-t border-ink/10 bg-ink text-paper/80">
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-paper">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-brass text-ink">E</span>
            Esteva
          </Link>
          <p className="mt-3 max-w-xs text-sm text-paper/60">
            A trusted directory connecting owners, agents, builders and buyers — built for how people actually search for a place to live or invest.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="#" aria-label="Twitter" className="rounded-full border border-paper/20 p-2 hover:bg-paper/10"><FiTwitter size={15} /></a>
            <a href="#" aria-label="Instagram" className="rounded-full border border-paper/20 p-2 hover:bg-paper/10"><FiInstagram size={15} /></a>
            <a href="#" aria-label="LinkedIn" className="rounded-full border border-paper/20 p-2 hover:bg-paper/10"><FiLinkedin size={15} /></a>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-brass-light">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/properties?listingType=sell" className="hover:text-paper">Buy Property</Link></li>
            <li><Link to="/properties?listingType=rent" className="hover:text-paper">Rent Property</Link></li>
            <li><Link to="/agents" className="hover:text-paper">Find Agents</Link></li>
            <li><Link to="/builders" className="hover:text-paper">Builders & Projects</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-brass-light">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/about-us" className="hover:text-paper">About Us</Link></li>
            <li><Link to="/blog" className="hover:text-paper">Insights & Blog</Link></li>
            <li><Link to="/contact-us" className="hover:text-paper">Contact Us</Link></li>
            <li><Link to="/pricing" className="hover:text-paper">Pricing Plans</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-brass-light">Legal</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/privacy-policy" className="hover:text-paper">Privacy Policy</Link></li>
            <li><Link to="/terms-conditions" className="hover:text-paper">Terms & Conditions</Link></li>
            <li><Link to="/faq" className="hover:text-paper">FAQ</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-paper/10 pt-6 text-xs text-paper/50 sm:flex-row">
        <p>© {new Date().getFullYear()} Esteva Real Estate Directory. All rights reserved.</p>
        <p>Built with the MERN stack.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
