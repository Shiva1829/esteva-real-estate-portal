import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userAPI } from '../../../api/endpoints';
import Spinner from '../../../components/ui/Spinner';

const ROLE_FILTERS = ['', 'customer', 'owner', 'agent', 'builder', 'superadmin'];

const UserManagement = () => {
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    const params = {};
    if (roleFilter) params.role = roleFilter;
    if (search) params.keyword = search;
    userAPI.list(params).then(({ data }) => setUsers(data.users)).finally(() => setLoading(false));
  };

  useEffect(load, [roleFilter]);

  const toggleActivation = async (id) => {
    try {
      await userAPI.toggleActivation(id);
      load();
    } catch (err) {
      toast.error('Could not update user.');
    }
  };

  const verify = async (id) => {
    try {
      await userAPI.verify(id);
      toast.success('User verified.');
      load();
    } catch (err) {
      toast.error('Could not verify user.');
    }
  };

  if (loading && !users) return <Spinner fullScreen />;

  return (
    <div>
      <h1 className="text-3xl">User Management</h1>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          className="input !w-64"
          placeholder="Search by name/email/mobile"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <select className="input !w-auto" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          {ROLE_FILTERS.map((r) => <option key={r} value={r}>{r || 'All Roles'}</option>)}
        </select>
        <button onClick={load} className="btn-outline">Search</button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-card border border-ink/8 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wide text-charcoal/50">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u._id} className="border-b border-ink/5 last:border-0">
                <td className="px-5 py-4 font-medium text-ink">{u.name}</td>
                <td className="px-5 py-4 text-charcoal/60">{u.email}<br />{u.mobile}</td>
                <td className="px-5 py-4 capitalize">{u.role}</td>
                <td className="px-5 py-4">
                  <span className={`chip border-0 ${u.isActive ? 'status-active' : 'status-rejected'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span>
                  {!u.isVerified && u.role !== 'customer' && <span className="chip border-0 status-pending ml-1">Unverified</span>}
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    {!u.isVerified && u.role !== 'customer' && (
                      <button onClick={() => verify(u._id)} className="btn-outline !px-3 !py-1 text-xs">Verify</button>
                    )}
                    <button onClick={() => toggleActivation(u._id)} className="btn-outline !px-3 !py-1 text-xs">
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
