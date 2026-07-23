import { useEffect, useState } from 'react';
import { cmsAPI } from '../../api/endpoints';
import Spinner from '../../components/ui/Spinner';

const DEFAULT_FAQS = [
  { question: 'How do I list a property?', answer: 'Register as an Owner, Agent, or Builder, then use "Post Property" to submit your listing for review. Once approved, it goes live.' },
  { question: 'Is listing free?', answer: 'Yes, the Free plan lets you list up to 2 properties at no cost. Upgrade to Premium or Business for more listings and featured placement.' },
  { question: 'How are listings verified?', answer: 'Our admin team reviews every submission for accuracy and completeness before it is published.' },
];

const Faq = () => {
  const [faqs, setFaqs] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    cmsAPI.faqs().then(({ data }) => setFaqs(data.faqs?.length ? data.faqs : DEFAULT_FAQS)).catch(() => setFaqs(DEFAULT_FAQS));
  }, []);

  if (!faqs) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-3">
        {faqs.map((f, idx) => (
          <div key={idx} className="card overflow-hidden">
            <button onClick={() => setOpen(open === idx ? null : idx)} className="flex w-full items-center justify-between p-5 text-left font-medium text-ink">
              {f.question}
              <span className="text-brass-dark">{open === idx ? '−' : '+'}</span>
            </button>
            {open === idx && <p className="border-t border-ink/8 p-5 text-sm text-charcoal/70">{f.answer}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Faq;
