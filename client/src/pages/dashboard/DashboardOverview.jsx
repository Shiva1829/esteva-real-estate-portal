import { useAuth } from '../../context/AuthContext';
import AdminOverview from './admin/AdminOverview';
import ProviderOverview from './ProviderOverview';
import CustomerOverview from './customer/CustomerOverview';

const DashboardOverview = () => {
  const { user } = useAuth();
  if (user?.role === 'superadmin') return <AdminOverview />;
  if (user?.role === 'customer') return <CustomerOverview />;
  return <ProviderOverview />;
};

export default DashboardOverview;
