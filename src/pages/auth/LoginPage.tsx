import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Eye,
  EyeOff,
  Play,
  Users,
  Award,
  Headphones,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useAppDispatch } from '../../store/index.js';
import { setCredentials } from '../../store/authSlice.js';
import { ProvisionInstituteModal } from '../../components/superAdmin/ProvisionInstituteModal.js';

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState('superadmin@lmsplatform.com');
  const [password, setPassword] = useState('Arun@123');
  const [subdomain] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [registerSuccessMessage, setRegisterSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email,
        password,
        subdomain: subdomain ? subdomain.trim() : undefined,
      });

      const { accessToken, user, institute } = res.data.data;
      dispatch(
        setCredentials({
          accessToken,
          user,
          tenant: institute,
        })
      );

      // Redirect according to user role
      if (user.role === 'SUPER_ADMIN') {
        navigate('/super-admin/dashboard');
      } else if (user.role === 'INSTITUTE_ADMIN') {
        navigate('/institute/dashboard');
      } else if (user.role === 'TEACHER') {
        navigate('/teacher/dashboard');
      } else if (user.role === 'STUDENT') {
        navigate('/student/dashboard');
      } else {
        navigate('/parent/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillSuperAdmin = () => {
    setEmail('superadmin@lmsplatform.com');
    setPassword('Arun@123');
    setError(null);
  };

  const handleForgotPassword = () => {
    setInfoMessage('To reset your password, please contact your Institute Administrator or Super Admin.');
  };

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-gradient-to-br from-[#FAFAFE] via-[#F4F2FF] to-[#EFEAFF] text-slate-800 flex flex-col justify-between relative font-sans selection:bg-purple-600 selection:text-white">
      
      {/* ========================================================= */}
      {/* 1. DECORATIVE BACKGROUND WAVES & VECTOR SHAPES            */}
      {/* ========================================================= */}
      
      {/* Top-Right Purple Gradient Wave */}
      <div className="absolute top-0 right-0 w-[300px] sm:w-[420px] lg:w-[500px] pointer-events-none select-none -z-0">
        <svg viewBox="0 0 600 450" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path
            d="M200 0C320 80 440 40 500 120C560 200 520 340 600 420V0H200Z"
            fill="url(#topRightGradient)"
          />
          <defs>
            <linearGradient id="topRightGradient" x1="200" y1="0" x2="600" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#9333EA" stopOpacity="0.85" />
              <stop offset="0.5" stopColor="#7C3AED" stopOpacity="0.9" />
              <stop offset="1" stopColor="#6366F1" stopOpacity="0.8" />
            </linearGradient>
          </defs>
        </svg>

        {/* 6x6 Dot Matrix in Top Right */}
        <div className="absolute top-3 right-6 grid grid-cols-6 gap-1.5 opacity-40">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-white" />
          ))}
        </div>
      </div>

      {/* Bottom-Left Soft Lavender Wave */}
      <div className="absolute bottom-0 left-0 w-[260px] sm:w-[350px] pointer-events-none select-none -z-0 opacity-70">
        <svg viewBox="0 0 500 350" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path
            d="M0 350C120 280 200 310 280 240C360 170 320 70 420 0V350H0Z"
            fill="url(#bottomLeftGradient)"
          />
          <defs>
            <linearGradient id="bottomLeftGradient" x1="0" y1="350" x2="400" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C084FC" stopOpacity="0.45" />
              <stop offset="1" stopColor="#E9D5FF" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Bottom-Right Deep Purple Wave */}
      <div className="absolute bottom-0 right-0 w-[280px] sm:w-[380px] pointer-events-none select-none -z-0 opacity-80">
        <svg viewBox="0 0 500 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path
            d="M100 300C220 230 310 270 390 200C470 130 450 60 500 0V300H100Z"
            fill="url(#bottomRightGradient)"
          />
          <defs>
            <linearGradient id="bottomRightGradient" x1="100" y1="300" x2="500" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7E22CE" stopOpacity="0.85" />
              <stop offset="0.6" stopColor="#9333EA" stopOpacity="0.8" />
              <stop offset="1" stopColor="#4F46E5" stopOpacity="0.75" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Ambient Radial Highlights */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-purple-200/20 rounded-full blur-[120px] pointer-events-none -z-0" />
      <div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] bg-indigo-100/30 rounded-full blur-[120px] pointer-events-none -z-0" />

      {/* ========================================================= */}
      {/* 2. TOP BRANDING PILL HEADER                               */}
      {/* ========================================================= */}
      <header className="relative z-10 w-full max-w-[1440px] mx-auto pt-3 sm:pt-4 px-6 sm:px-10 lg:px-14 shrink-0">
        <div className="inline-flex items-center gap-2.5 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-purple-100/80 shadow-xs shadow-purple-600/5">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-50/80 p-1 flex items-center justify-center border border-purple-100/70">
            <img src="/logo.png" alt="AS IT SOLUTIONS Logo" className="w-full h-full object-contain" />
          </div>
          <div className="w-[1.5px] h-4 bg-slate-200" />
          <span className="text-xs sm:text-sm font-extrabold tracking-wider text-slate-800 uppercase font-heading">
            AS IT SOLUTIONS
          </span>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 3. MAIN HERO & LOGIN SECTION (2-COLUMN CLEAN LAYOUT)      */}
      {/* ========================================================= */}
      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-2 sm:py-3 lg:py-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center flex-1 min-h-0">
        
        {/* --------------------------------------------------------- */}
        {/* 1. LEFT COLUMN: Welcome Hero Text & CTA Button            */}
        {/* --------------------------------------------------------- */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-4 sm:space-y-5 text-left">
          <div className="space-y-1">
            <h1 className="text-4xl sm:text-5xl lg:text-[48px] xl:text-[56px] font-black text-slate-900 font-heading tracking-tight leading-[1.08]">
              Welcome to <br />
              <span className="block mt-1">AS IT SOLUTIONS</span>
              <span className="relative inline-block mt-1">
                <span className="bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 bg-clip-text text-transparent">
                  LMS
                </span>
                {/* Subtle underline swoosh */}
                <span className="absolute -bottom-1 left-0 right-0 h-1.5 bg-gradient-to-r from-purple-500 via-indigo-500 to-transparent rounded-full opacity-60" />
              </span>
            </h1>
          </div>

          <p className="text-sm sm:text-base text-slate-500 font-normal leading-relaxed max-w-md">
            Learn, Practice and Grow with <br className="hidden sm:inline" />
            our modern Learning Management System.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setRegisterModalOpen(true)}
              className="inline-flex items-center gap-2.5 px-7 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-purple-600 via-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-600/35 hover:shadow-purple-600/50 hover:scale-[1.02] active:scale-[0.99] transition-all duration-200 cursor-pointer"
            >
              <span>Register Institute And College</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* --------------------------------------------------------- */}
        {/* 2. RIGHT COLUMN: White Floating Sign-In Card               */}
        {/* --------------------------------------------------------- */}
        <div className="lg:col-span-5 xl:col-span-5 w-full flex justify-center lg:justify-end">
          <div className="relative w-full max-w-sm sm:max-w-[390px] xl:max-w-[410px]">
            {/* Card Shell */}
            <div className="relative bg-white p-4.5 sm:p-5.5 lg:p-6 rounded-2xl sm:rounded-3xl border border-purple-50 shadow-[0_15px_40px_rgba(79,70,229,0.11)] space-y-2.5 sm:space-y-3">
              
              {/* Card Header with Logo */}
              <div className="flex flex-col items-center text-center space-y-1.5">
                <div className="w-11 h-11 rounded-2xl bg-white p-2 flex items-center justify-center border border-purple-100/80 shadow-xs">
                  <img src="/logo.png" alt="AS IT SOLUTIONS Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 font-heading tracking-tight uppercase">
                    AS IT SOLUTIONS
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    Sign in to your account
                  </p>
                </div>
              </div>

              {/* Feedback Alerts */}
              {error && (
                <div className="p-2 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {infoMessage && (
                <div className="p-2 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {registerSuccessMessage && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                  <span>{registerSuccessMessage}</span>
                </div>
              )}

              {/* Sign In Form */}
              <form onSubmit={handleSubmit} className="space-y-2">
                {/* Email Field */}
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={emailInputRef}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full pl-10 pr-3.5 py-2 sm:py-2.5 bg-[#F8FAFC] border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-600/15 transition-all duration-200"
                  />
                </div>

                {/* Password Field */}
                <div className="space-y-1">
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full pl-10 pr-10 py-2 sm:py-2.5 bg-[#F8FAFC] border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-600/15 transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600 cursor-pointer transition p-0.5"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Forgot Password Link */}
                  <div className="flex justify-end pr-0.5">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-semibold text-purple-600 hover:text-purple-700 cursor-pointer transition"
                    >
                      Forgot Password?
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2 sm:py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-purple-600 via-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-600/30 hover:shadow-purple-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? 'Signing in...' : 'Sign In to Portal'}</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </form>

              {/* OR Divider */}
              <div className="relative flex items-center justify-center py-0.5">
                <div className="border-t border-slate-200/80 w-full" />
                <span className="bg-white px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute">
                  OR
                </span>
              </div>

              {/* Register New Institute Outline Button */}
              <button
                type="button"
                onClick={() => setRegisterModalOpen(true)}
                className="w-full py-2 sm:py-2.5 px-3 rounded-xl border border-purple-200/90 hover:border-purple-300 bg-white hover:bg-purple-50/50 text-purple-700 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition duration-200 cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                <span>Register New Institute (School or College)</span>
              </button>

            
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================= */}
      {/* 4. BOTTOM 4-FEATURE HIGHLIGHTS BAR                        */}
      {/* ========================================================= */}
      <footer id="feature-highlights" className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pb-2.5 sm:pb-3.5 pt-1 shrink-0">
        <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-purple-100/80 shadow-md shadow-purple-600/5 p-2.5 sm:p-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-2 items-center">
            
            {/* Feature 1: Expert Courses */}
            <div className="flex flex-col items-center text-center space-y-0.5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shadow-2xs">
                <Play className="w-3.5 h-3.5 fill-purple-600 translate-x-0.5" />
              </div>
              <h3 className="font-bold text-slate-800 text-xs font-heading">Expert Courses</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Learn from industry experts</p>
            </div>

            {/* Feature 2: Live Classes */}
            <div className="flex flex-col items-center text-center space-y-0.5 md:border-l md:border-slate-200/80 md:pl-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shadow-2xs">
                <Users className="w-3.5 h-3.5 text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-xs font-heading">Live Classes</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Attend live sessions with instructors</p>
            </div>

            {/* Feature 3: Get Certificate */}
            <div className="flex flex-col items-center text-center space-y-0.5 md:border-l md:border-slate-200/80 md:pl-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shadow-2xs">
                <Award className="w-3.5 h-3.5 text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-xs font-heading">Get Certificate</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Boost your career</p>
            </div>

            {/* Feature 4: 24/7 Support */}
            <div className="flex flex-col items-center text-center space-y-0.5 md:border-l md:border-slate-200/80 md:pl-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shadow-2xs">
                <Headphones className="w-3.5 h-3.5 text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-xs font-heading">24/7 Support</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Always here to help</p>
            </div>

          </div>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* MODAL: Register New Institute (School / College)           */}
      {/* ========================================================= */}
      {registerModalOpen && (
        <ProvisionInstituteModal
          isOpen={registerModalOpen}
          onClose={() => setRegisterModalOpen(false)}
          onSuccess={() => {
            setRegisterSuccessMessage(
              'Institute registered successfully! You can now sign in with your admin credentials.'
            );
          }}
        />
      )}
    </div>
  );
};

export default LoginPage;