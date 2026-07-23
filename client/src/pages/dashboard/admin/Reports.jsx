import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiDownload } from 'react-icons/fi';
import { dashboardAPI } from '../../../api/endpoints';

const REPORTS = [
  { type: 'users', label: 'Users Report', desc: 'All registered users with role, verification and status.' },
  { type: 'properties', label: 'Properties Report', desc: 'All listings with pricing, status and view counts.' },
  { type: 'leads', label: 'Leads Report', desc: 'All enquiries submitted across the platform.' },
];

const Reports = () => {
  const [downloading, setDownloading] = useState(null);

  const download = async (type) => {
    setDownloading(type);
    try {
      const { data } = await dashboardAPI.exportReport(type);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error('Could not generate report.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div>
      <h1 className="text-3xl">Reports</h1>
      <p className="mt-1 text-sm text-charcoal/60">Export platform data as CSV for offline analysis.</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.type} className="card p-6">
            <h3 className="font-semibold text-ink">{r.label}</h3>
            <p className="mt-1 text-sm text-charcoal/60">{r.desc}</p>
            <button onClick={() => download(r.type)} disabled={downloading === r.type} className="btn-outline mt-5">
              <FiDownload size={15} /> {downloading === r.type ? 'Generating...' : 'Download CSV'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;
