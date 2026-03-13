import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowLeft, RotateCcw } from 'lucide-react';

const AuthModals = ({ onLogin }) => {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('login'); // 'login' | 'reset'
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [loginEmail, setLoginEmail] = useState('');

    // Custom SVG Icons for social login
    const GoogleIcon = () => (
        <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
    );

    const FacebookIcon = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
    );

    return (
        <div className="min-h-screen bg-[#0F172A] flex items-center justify-center relative font-sans overflow-hidden">
            {/* Background Map Overlay Mock */}
            <div
                className="absolute inset-0 opacity-30 mix-blend-luminosity bg-cover bg-center"
                style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2000&auto=format&fit=crop')` }}
            />
            <div className="absolute inset-0 bg-[#0F172A]/70" />

            {/* Modal Container */}
            <div className="relative z-10 w-full max-w-[420px] bg-[#1A202C] rounded-[24px] p-8 shadow-2xl border border-slate-700/50 animate-in fade-in zoom-in-95 duration-300">

                {/* LOGIN VIEW */}
                {currentView === 'login' && (
                    <div>
                        <h2 className="text-2xl font-bold text-white text-center mb-2">Welcome back</h2>
                        <p className="text-slate-400 text-sm text-center mb-8">Log in to access your saved properties and maps.</p>

                        <div className="space-y-5">
                            {/* Email Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    value={loginEmail}
                                    onChange={(e) => setLoginEmail(e.target.value)}
                                    className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                />
                            </div>

                            {/* Password Input */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-medium text-slate-200">Password</label>
                                    <button onClick={() => setCurrentView('reset')} className="text-xs font-medium text-blue-500 hover:text-blue-400 transition-colors">
                                        Forgot password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Sign In Button */}
                            <button onClick={() => {
                                if (loginEmail === 'admin@example.com' || loginEmail === 'admin') {
                                    onLogin({ email: loginEmail, role: 'admin' });
                                } else {
                                    onLogin({ email: loginEmail, role: 'user' });
                                }
                            }} className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 mt-2">
                                Sign In
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-4 my-6">
                                <div className="h-[1px] flex-1 bg-slate-800" />
                                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Or continue with</span>
                                <div className="h-[1px] flex-1 bg-slate-800" />
                            </div>

                            {/* Social Logins */}
                            <div className="grid grid-cols-2 gap-4">
                                <button className="flex items-center justify-center gap-2 py-2.5 border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-colors">
                                    <GoogleIcon />
                                    <span className="text-sm font-medium text-white">Google</span>
                                </button>
                                <button className="flex items-center justify-center gap-2 py-2.5 border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-colors">
                                    <FacebookIcon />
                                    <span className="text-sm font-medium text-white">Facebook</span>
                                </button>
                            </div>

                            {/* Footer */}
                            <p className="text-center text-xs text-slate-400 mt-6">
                                Don't have an account? <button onClick={() => setCurrentView('signup')} className="text-blue-500 hover:text-blue-400 font-medium ml-1">Sign up</button>
                            </p>
                        </div>
                    </div>
                )}

                {/* SIGN UP VIEW */}
                {currentView === 'signup' && (
                    <div>
                        <h2 className="text-2xl font-bold text-white text-center mb-2">Create an account</h2>
                        <p className="text-slate-400 text-sm text-center mb-8">Sign up to save properties and access advanced features.</p>

                        <div className="space-y-4">
                            {/* Full Name Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                />
                            </div>

                            {/* Email Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                />
                            </div>

                            {/* Password Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Create a password"
                                        className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">Confirm Password</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        placeholder="Confirm your password"
                                        className="w-full bg-transparent border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Sign Up Button */}
                            <button className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 mt-2">
                                Sign Up
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-4 my-6">
                                <div className="h-[1px] flex-1 bg-slate-800" />
                                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Or sign up with</span>
                                <div className="h-[1px] flex-1 bg-slate-800" />
                            </div>

                            {/* Social Logins */}
                            <div className="grid grid-cols-2 gap-4">
                                <button className="flex items-center justify-center gap-2 py-2.5 border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-colors">
                                    <GoogleIcon />
                                    <span className="text-sm font-medium text-white">Google</span>
                                </button>
                                <button className="flex items-center justify-center gap-2 py-2.5 border border-slate-700 rounded-xl hover:bg-slate-800/50 transition-colors">
                                    <FacebookIcon />
                                    <span className="text-sm font-medium text-white">Facebook</span>
                                </button>
                            </div>

                            {/* Footer */}
                            <p className="text-center text-xs text-slate-400 mt-6">
                                Already have an account? <button onClick={() => setCurrentView('login')} className="text-blue-500 hover:text-blue-400 font-medium ml-1">Log in</button>
                            </p>
                        </div>
                    </div>
                )}

                {/* RESET PASSWORD VIEW */}
                {currentView === 'reset' && (
                    <div className="flex flex-col">
                        <div className="mx-auto w-12 h-12 bg-blue-900/30 rounded-full flex items-center justify-center mb-5 relative">
                            <RotateCcw className="text-blue-500 w-6 h-6" />
                            <Lock className="text-blue-500 w-3 h-3 absolute" />
                        </div>

                        <h2 className="text-2xl font-bold text-white text-center mb-2">Set new password</h2>
                        <p className="text-slate-400 text-sm text-center mb-8 px-4">Your new password must be different from previously used passwords.</p>

                        <div className="space-y-5">
                            {/* New Password Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-3.5 text-slate-500 w-4 h-4" />
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        className="w-full bg-transparent border border-slate-700 rounded-xl pl-10 pr-10 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>

                                {/* Strength Meter */}
                                <div className="mt-3">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[11px] text-slate-400 font-medium">Password strength</span>
                                        <span className="text-[11px] text-blue-500 font-medium">Medium</span>
                                    </div>
                                    <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#3B82F6] w-[60%] rounded-full shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-2">Must be at least 8 characters</p>
                                </div>
                            </div>

                            {/* Confirm Password Input */}
                            <div>
                                <label className="block text-xs font-medium text-slate-200 mb-2 mt-2">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-3.5 text-slate-500 w-4 h-4" />
                                    <input
                                        type="password"
                                        placeholder="Re-enter password"
                                        className="w-full bg-transparent border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                                    />
                                </div>
                            </div>

                            {/* Reset Button */}
                            <button className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 mt-4">
                                Reset password
                            </button>

                            {/* Back to Login */}
                            <button
                                onClick={() => setCurrentView('login')}
                                className="mt-6 mx-auto flex items-center justify-center w-full gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back to log in
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default AuthModals;