const labels = {
  pending: 'Pending Approval',
  active: 'Active',
  rejected: 'Rejected',
  sold: 'Sold',
  rented: 'Rented',
  expired: 'Expired',
};

const StatusBadge = ({ status }) => <span className={`chip status-${status} border-0`}>{labels[status] || status}</span>;

export default StatusBadge;
