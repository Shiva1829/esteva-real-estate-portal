import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from './AuthLayout';

const roles = [
  { value: 'customer', label: 'I am buying/renting' },
  { value: 'owner', label: 'I am a Property Owner' },
  { value: 'agent', label: 'I am an Agent' },
  { value: 'builder', label: 'I am a Builder' },
];

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', role: 'customer', city: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join Esteva to list properties or find your next home.">
      <div className="mb-5 grid grid-cols-2 gap-2">
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => update('role', r.value)}
            className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition ${
              form.role === r.value ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Full Name</label>
          <input required className="input" value={form.name} onChange={(e) => update('name', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Email</label>
            <input required type="email" className="input" value={form.email} onChange={(e) => update('email', e.target.value)} />
          </div>
          <div>
            <label className="label">Mobile</label>
            <input required className="input" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} placeholder="9876543210" />
          </div>
        </div>
        <div>
          <label className="label">City</label>
          <input className="input" value={form.city} onChange={(e) => update('city', e.target.value)} placeholder="Bengaluru" />
        </div>
        <div>
          <label className="label">Password</label>
          <input required minLength={6} type="password" className="input" value={form.password} onChange={(e) => update('password', e.target.value)} />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Creating account...' : 'Create Account'}</button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/60">
        Already have an account? <Link to="/login" className="font-semibold text-ink">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
