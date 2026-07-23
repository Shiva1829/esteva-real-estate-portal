const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pages || Math.abs(p - page) <= 1
  );

  return (
    <div className="flex items-center justify-center gap-1.5 pt-4">
      <button className="btn-ghost !px-3 !py-1.5" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      {pageNumbers.map((p, idx) => (
        <span key={p} className="flex items-center">
          {idx > 0 && pageNumbers[idx - 1] !== p - 1 && <span className="px-1 text-charcoal/40">…</span>}
          <button
            onClick={() => onChange(p)}
            className={`h-9 w-9 rounded-full text-sm font-medium transition ${p === page ? 'bg-ink text-paper' : 'text-charcoal/70 hover:bg-ink/5'}`}
          >
            {p}
          </button>
        </span>
      ))}
      <button className="btn-ghost !px-3 !py-1.5" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
};

export default Pagination;
