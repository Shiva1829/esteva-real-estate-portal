import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cmsAPI } from '../../api/endpoints';
import Spinner from '../../components/ui/Spinner';

const DEFAULT_CONTENT = {
  'about-us': {
    title: 'About Esteva',
    content: `<p>Esteva is an online real estate directory portal connecting property owners, agents, builders and buyers on one trusted platform.</p><p>Our mission is to make property search transparent, direct and free of unnecessary middlemen — while giving listers the tools they need to reach genuine buyers and tenants.</p>`,
  },
  'contact-us': {
    title: 'Contact Us',
    content: `<p>We'd love to hear from you.</p><p>Email: support@esteva.example<br/>Phone: +91 98765 43210<br/>Address: Esteva HQ, Bengaluru, India</p>`,
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    content: `<p>We respect your privacy. This placeholder policy should be replaced with your organization's actual privacy policy before going live, covering what data is collected, how it's used, and user rights.</p>`,
  },
  'terms-conditions': {
    title: 'Terms & Conditions',
    content: `<p>By using Esteva, you agree to list accurate property information and conduct all transactions lawfully. This is placeholder content — replace with your organization's actual terms before going live.</p>`,
  },
};

const StaticPage = () => {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    cmsAPI.getPage(slug)
      .then(({ data }) => setPage(data.page))
      .catch(() => setPage(DEFAULT_CONTENT[slug] || { title: 'Page Not Found', content: '<p>This page has not been created yet.</p>' }))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl">{page.title}</h1>
      <div className="prose prose-headings:font-display mt-6 max-w-none text-charcoal/80" dangerouslySetInnerHTML={{ __html: page.content }} />
    </div>
  );
};

export default StaticPage;
