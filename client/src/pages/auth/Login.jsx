import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from './AuthLayout';

const Login = () => {
  const [mode, setMode] = useState('password'); // password | otp
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login({ identifier, password });
      login(data);
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async () => {
    setLoading(true);
    try {
      await authAPI.requestOTP(mobile);
      setOtpSent(true);
      toast.success('OTP sent to your mobile number.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.verifyOTP({ mobile, otp });
      login(data);
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your listings and saved properties.">
      <div className="mb-6 flex rounded-full bg-ink/5 p-1">
        <button onClick={() => setMode('password')} className={`flex-1 rounded-full py-2 text-sm font-medium transition ${mode === 'password' ? 'bg-white shadow-sm' : 'text-charcoal/50'}`}>Password</button>
        <button onClick={() => setMode('otp')} className={`flex-1 rounded-full py-2 text-sm font-medium transition ${mode === 'otp' ? 'bg-white shadow-sm' : 'text-charcoal/50'}`}>OTP Login</button>
      </div>

      {mode === 'password' ? (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="label">Email or Mobile</label>
            <input required className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="label !mb-0">Password</label>
              <Link to="/forgot-password" className="text-xs font-medium text-brass-dark">Forgot password?</Link>
            </div>
            <input required type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-4">
          <div>
            <label className="label">Mobile Number</label>
            <div className="flex gap-2">
              <input required className="input" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="9876543210" disabled={otpSent} />
              {!otpSent && <button type="button" onClick={requestOtp} disabled={loading || !mobile} className="btn-outline shrink-0">Send OTP</button>}
            </div>
          </div>
          {otpSent && (
            <div>
              <label className="label">Enter OTP</label>
              <input required className="input" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit code" />
              <p className="mt-1 text-xs text-charcoal/50">Didn't get it? <button type="button" onClick={requestOtp} className="font-medium text-brass-dark">Resend</button></p>
            </div>
          )}
          {otpSent && <button disabled={loading} className="btn-primary w-full">{loading ? 'Verifying...' : 'Verify & Sign In'}</button>}
        </form>
      )}

      <p className="mt-6 text-center text-sm text-charcoal/60">
        New to Esteva? <Link to="/register" className="font-semibold text-ink">Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
