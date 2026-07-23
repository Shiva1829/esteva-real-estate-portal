import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiTrendingUp, FiUsers, FiArrowRight } from 'react-icons/fi';
import { propertyAPI } from '../../api/endpoints';
import SearchBar from '../../components/property/SearchBar';
import PropertyCard from '../../components/property/PropertyCard';
import Spinner from '../../components/ui/Spinner';

const HERO_IMG = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop';

const Home = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    propertyAPI
      .homeSections()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink">
        <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <p className="section-eyebrow text-brass-light">Trusted by owners, agents & builders nationwide</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-medium leading-tight text-paper sm:text-5xl lg:text-6xl">
            Find the address your next chapter begins at.
          </h1>
          <p className="mt-4 max-w-xl text-paper/70">
            Esteva brings verified listings, trusted agents, and transparent pricing together — so you can search, shortlist, and settle in with confidence.
          </p>
          <div className="mt-8 max-w-3xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-ink/8 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: FiShield, title: 'Verified Listings', desc: 'Every listing is reviewed by our team before it goes live.' },
            { icon: FiUsers, title: 'Direct Access', desc: 'Talk to owners, agents and builders directly — no middlemen.' },
            { icon: FiTrendingUp, title: 'Market Insights', desc: 'Track pricing trends across neighborhoods you care about.' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
                <item.icon size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-0.5 text-sm text-charcoal/60">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="py-24"><Spinner fullScreen /></div>
      ) : (
        <>
          {/* Featured */}
          <Section title="Featured Properties" subtitle="Hand-picked listings with verified documentation" link="/properties">
            <Grid properties={data?.featured} />
          </Section>

          {/* Popular cities */}
          {data?.popularCities?.length > 0 && (
            <section className="bg-white py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <p className="section-eyebrow">Explore by city</p>
                <h2 className="mt-2 text-3xl">Popular Locations</h2>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {data.popularCities.map((c) => (
                    <Link
                      key={c._id}
                      to={`/properties?city=${encodeURIComponent(c._id)}`}
                      className="card flex flex-col justify-between p-5 transition hover:shadow-cardHover"
                    >
                      <span className="font-display text-lg text-ink">{c._id}</span>
                      <span className="mt-2 text-xs text-charcoal/50">{c.count} properties</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Latest */}
          <Section title="Latest Listings" subtitle="Freshly added to the directory" link="/properties?sort=latest">
            <Grid properties={data?.latest} />
          </Section>

          {/* Top agents */}
          {data?.topAgents?.length > 0 && (
            <section className="bg-white py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <p className="section-eyebrow">Meet the network</p>
                <h2 className="mt-2 text-3xl">Top Rated Agents</h2>
                <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
                  {data.topAgents.map((a) => (
                    <div key={a._id} className="card flex flex-col items-center p-5 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brass/15 font-display text-xl text-ink">
                        {a.name?.[0]}
                      </div>
                      <p className="mt-3 text-sm font-semibold text-ink">{a.name}</p>
                      <p className="text-xs text-charcoal/50">{a.agentProfile?.agencyName}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA */}
      <section className="bg-ink py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl text-paper sm:text-4xl">List your property in minutes</h2>
          <p className="mx-auto mt-3 max-w-lg text-paper/60">
            Owners, agents and builders can post listings for free and reach thousands of active buyers and tenants.
          </p>
          <Link to="/register" className="btn-accent mt-8 inline-flex">
            Get Started <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
};

const Section = ({ title, subtitle, link, children }) => (
  <section className="py-16">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="section-eyebrow">{subtitle}</p>
          <h2 className="mt-2 text-3xl">{title}</h2>
        </div>
        <Link to={link} className="hidden items-center gap-1 text-sm font-semibold text-ink hover:text-brass-dark sm:flex">
          View all <FiArrowRight size={14} />
        </Link>
      </div>
      {children}
    </div>
  </section>
);

const Grid = ({ properties }) => {
  if (!properties?.length) return <p className="mt-8 text-sm text-charcoal/50">No properties to show yet.</p>;
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {properties.map((p) => (
        <PropertyCard key={p._id} property={p} />
      ))}
    </div>
  );
};

export default Home;
