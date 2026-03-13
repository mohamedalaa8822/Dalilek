import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ClipboardList,
    Users,
    ShieldCheck,
    LogOut,
    MoreHorizontal,
    CheckCircle2,
    XCircle,
    Plus,
    Search,
    ArrowRight,
    Check,
    Ban,
    HelpCircle,
    FileText
} from 'lucide-react';

const RealEstateAdmin = ({ onLogout }) => {
    const [activeTab, setActiveTab] = useState('Dashboard');
    const navigate = useNavigate();

    // Sidebar Component
    const Sidebar = () => (
        <div className="w-64 bg-[#0B1120] border-r border-slate-800 flex flex-col h-screen p-4">
            <div className="flex items-center gap-2 px-2 mb-10">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold">RE</div>
                <span className="text-xl font-semibold text-white">Real Estate</span>
            </div>

            <nav className="flex-1 space-y-2">
                {[
                    { id: 'Dashboard', icon: <LayoutDashboard size={20} /> },
                    { id: 'Pending Listings', icon: <ClipboardList size={20} /> },
                    { id: 'User Management', icon: <Users size={20} /> },
                    { id: 'Identity Verification', icon: <ShieldCheck size={20} /> },
                ].map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                            }`}
                    >
                        {item.icon}
                        <span className="font-medium text-sm">{item.id}</span>
                    </button>
                ))}
            </nav>

            <div className="mt-auto pt-6 border-t border-slate-800 flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs">MA</div>
                    <div>
                        <p className="text-sm font-medium text-white">Mohamed</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">General Supervisor</p>
                    </div>
                </div>
                <LogOut onClick={() => { if(onLogout) onLogout(); else navigate('/login'); }} size={18} className="text-slate-500 cursor-pointer hover:text-red-400" />
            </div>
        </div>
    );

    // Stats Card Component
    const StatCard = ({ title, value, change, isBlue = false }) => (
        <div className={`p-6 rounded-2xl border ${isBlue ? 'bg-blue-600 border-blue-500' : 'bg-[#111827] border-slate-800'}`}>
            <div className="flex justify-between items-start mb-4">
                <h3 className={`text-sm font-medium ${isBlue ? 'text-blue-100' : 'text-slate-400'}`}>{title}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isBlue ? 'bg-blue-400 text-white' : 'bg-green-500/10 text-green-400'
                    }`}>
                    ↑ {change}
                </span>
            </div>
            <div className="flex items-baseline gap-2">
                <h2 className="text-2xl font-bold text-white">{value}</h2>
            </div>
            {isBlue && <p className="text-[10px] text-blue-200 mt-1">Current month</p>}
        </div>
    );

    // Views Mapping
    const renderContent = () => {
        switch (activeTab) {
            case 'Dashboard':
                return (
                    <div className="p-8 space-y-8 animate-in fade-in duration-500">
                        <div className="grid grid-cols-4 gap-6">
                            <StatCard title="Total Users" value="24,592" change="12%" />
                            <StatCard title="Total Listings" value="8,140" change="5.4%" />
                            <StatCard title="Pending Approvals" value="142" change="High" />
                            <StatCard title="Monthly Revenue" value="SAR 1.2M" change="8.2%" isBlue={true} />
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                            {/* Chart Placeholder */}
                            <div className="col-span-2 bg-[#111827] border border-slate-800 rounded-2xl p-6">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h3 className="text-white font-semibold">Listing Growth</h3>
                                        <p className="text-xs text-slate-500">Number of new property listings over time</p>
                                    </div>
                                    <select className="bg-slate-800 border-none text-xs text-white rounded-lg px-3 py-1.5 focus:ring-0">
                                        <option>Last 6 Months</option>
                                    </select>
                                </div>
                                <div className="h-48 flex items-end justify-between gap-4 px-2">
                                    {[40, 65, 50, 80, 95, 75].map((h, i) => (
                                        <div key={i} className="flex-1 bg-blue-600/20 rounded-t-lg relative group transition-all hover:bg-blue-600/40" style={{ height: `${h}%` }}>
                                            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-4 text-[10px] text-slate-500 font-medium">
                                    <span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span>
                                </div>
                            </div>

                            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6">
                                <h3 className="text-white font-semibold mb-1">Property Types</h3>
                                <p className="text-xs text-slate-500 mb-8">Distribution by category</p>
                                <div className="space-y-4">
                                    {[
                                        { label: 'Apartments', value: '45%', color: 'bg-blue-500' },
                                        { label: 'Villas', value: '30%', color: 'bg-blue-400' },
                                        { label: 'Lands', value: '15%', color: 'bg-blue-300' },
                                        { label: 'Commercial', value: '10%', color: 'bg-blue-200' },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                                <span className="text-xs text-slate-400">{item.label}</span>
                                            </div>
                                            <span className="text-xs font-bold text-white">{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-white font-semibold">Recent Activities</h3>
                                <button className="text-xs text-blue-400 font-medium">View all log</button>
                            </div>
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 bg-[#111827]/50 border border-slate-800/50 rounded-xl">
                                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400">
                                        <CheckCircle2 size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-white">Listing <span className="text-blue-400">#RE-9921</span> was approved by Admin</p>
                                        <p className="text-[10px] text-slate-500">Luxury Modern Villa • Riyadh</p>
                                    </div>
                                    <span className="text-[10px] text-slate-500">2 min ago</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'User Management':
                return (
                    <div className="p-8">
                        <div className="flex justify-between items-end mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-white">All Registered Users</h2>
                                <p className="text-slate-400 text-sm">Manage user roles, statuses and accounts</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
                                    <input className="bg-[#111827] border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500" placeholder="Filter by Name" />
                                </div>
                                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                                    <Plus size={16} /> Add User
                                </button>
                            </div>
                        </div>
                        <table className="w-full text-left border-separate border-spacing-y-3">
                            <thead>
                                <tr className="text-slate-500 text-[10px] uppercase tracking-widest px-4">
                                    <th className="pb-2 font-semibold px-4">User</th>
                                    <th className="pb-2 font-semibold">Role</th>
                                    <th className="pb-2 font-semibold">Status</th>
                                    <th className="pb-2 font-semibold">Join Date</th>
                                    <th className="pb-2 font-semibold text-right px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="space-y-4">
                                {[
                                    { name: 'Saad Abdulrahman', email: 'saad.abdul@example.com', role: 'Owner', status: 'Verified', date: 'Oct 25, 2023' },
                                    { name: 'Layla Mohammed', email: 'layla.m@example.com', role: 'Buyer', status: 'Pending', date: 'Nov 02, 2023' },
                                    { name: 'Fahad Khaled', email: 'fahad.k@daleelak.com', role: 'Admin', status: 'Verified', date: 'Sep 15, 2023' },
                                ].map((user, i) => (
                                    <tr key={i} className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
                                        <td className="py-4 px-4 rounded-l-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-slate-700" />
                                                <div>
                                                    <p className="text-sm font-bold text-white">{user.name}</p>
                                                    <p className="text-[10px] text-slate-500">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-300 font-bold uppercase">{user.role}</span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'Verified' ? 'bg-green-500' : 'bg-amber-500'}`} />
                                                <span className="text-xs text-white">{user.status}</span>
                                            </div>
                                        </td>
                                        <td className="text-xs text-slate-400 font-medium">{user.date}</td>
                                        <td className="text-right px-4 rounded-r-xl">
                                            <button className="text-slate-500 hover:text-white"><MoreHorizontal size={18} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            case 'Pending Listings':
                return (
                    <div className="p-8 max-w-6xl animate-in fade-in duration-500 space-y-10">
                        {/* Pending Property Listings Section */}
                        <section>
                            <div className="flex justify-between items-end mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-1">Pending Property Listings</h2>
                                    <p className="text-slate-400 text-sm">Review new requests added by advertisers</p>
                                </div>
                                <button className="text-blue-500 hover:text-blue-400 text-sm font-medium flex items-center gap-1 bg-[#111827] px-4 py-2 rounded-full border border-slate-800 transition-colors">
                                    View All <ArrowRight size={16} />
                                </button>
                            </div>

                            <div className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-[#111827] border-b border-slate-800">
                                        <tr className="text-slate-500 text-xs font-semibold">
                                            <th className="py-4 px-6 font-medium">Property</th>
                                            <th className="py-4 px-6 font-medium">Location</th>
                                            <th className="py-4 px-6 font-medium">Price</th>
                                            <th className="py-4 px-6 font-medium">Request Date</th>
                                            <th className="py-4 px-6 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50">
                                        {[
                                            { title: 'Luxury Modern Villa', id: '#RE-9921', loc: 'Riyadh, Al Malqa District', price: '3,500,000 SAR', time: '2 hours ago', img: 'bg-teal-900' },
                                            { title: 'Furnished Apartment', id: '#RE-8842', loc: 'Jeddah, Al Shatie District', price: '950,000 SAR', time: '5 hours ago', img: 'bg-amber-900' },
                                            { title: 'Commercial Office Building', id: '#RE-7715', loc: 'Khobar, Al Aziziyah', price: '12,000,000 SAR', time: 'Yesterday', img: 'bg-blue-900' },
                                        ].map((prop, i) => (
                                            <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                                                <td className="py-4 px-6 flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-xl ${prop.img} shrink-0`} />
                                                    <div>
                                                        <p className="text-sm font-bold text-white">{prop.title}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">ID: {prop.id}</p>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <p className="text-sm text-slate-300 w-32">{prop.loc}</p>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <p className="text-sm font-bold text-blue-500 w-24">{prop.price.split(' ')[0]}<br />SAR</p>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <p className="text-sm text-slate-400">{prop.time}</p>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex gap-2">
                                                        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold transition-colors">
                                                            Approve
                                                        </button>
                                                        <button className="bg-[#1E293B] hover:bg-slate-700 text-red-400 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors">
                                                            Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Identity Verification Requests Section */}
                        <section>
                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-white mb-1">Identity Verification Requests</h2>
                                <p className="text-slate-400 text-sm">Verify uploaded documents to activate accounts</p>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                {/* Card 1 */}
                                <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex gap-4">
                                            <div className="w-12 h-12 rounded-full bg-[#D4A373] shrink-0" />
                                            <div>
                                                <h3 className="text-white font-bold text-lg leading-tight">Saad Abdulrahman</h3>
                                                <p className="text-xs text-slate-400 mt-1">Silver Member • Since 2023</p>
                                                <span className="inline-block mt-2 text-[10px] font-bold px-2 py-1 rounded bg-blue-900/40 text-blue-400 uppercase tracking-wide">
                                                    Certified Broker
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Request Date</p>
                                            <p className="text-sm font-semibold text-white">Oct 25, 2023</p>
                                        </div>
                                    </div>

                                    <div className="bg-[#0B1120] rounded-xl p-4 mb-6 flex-1">
                                        <p className="text-sm font-semibold text-white mb-3">Uploaded Documents:</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-slate-800 rounded-lg aspect-[1.6] relative overflow-hidden flex items-end p-2 border border-slate-700">
                                                <div className="absolute inset-0 bg-gradient-to-br from-teal-900/40 to-slate-800/40" />
                                                <span className="relative text-[10px] text-white bg-black/60 px-2 py-1 rounded backdrop-blur-sm">National ID (Front)</span>
                                            </div>
                                            <div className="bg-slate-800 rounded-lg aspect-[1.6] relative overflow-hidden flex items-end p-2 border border-slate-700">
                                                <div className="absolute inset-0 bg-gradient-to-br from-teal-900/20 to-slate-800/40" />
                                                <span className="relative text-[10px] text-white bg-black/60 px-2 py-1 rounded backdrop-blur-sm">National ID (Back)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-colors">
                                            <CheckCircle2 size={18} /> Verify Account
                                        </button>
                                        <button className="w-12 h-12 rounded-xl border border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-800 transition-colors shrink-0">
                                            <Ban size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Card 2 */}
                                <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex gap-4">
                                            <div className="w-12 h-12 rounded-full bg-[#E5E7EB] flex items-center justify-center overflow-hidden shrink-0">
                                                <div className="w-full h-full bg-slate-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-white font-bold text-lg leading-tight">Layla Mohammed</h3>
                                                <p className="text-xs text-slate-400 mt-1">Bronze Member • Since 2024</p>
                                                <span className="inline-block mt-2 text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300 uppercase tracking-wide">
                                                    Property Owner
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Request Date</p>
                                            <p className="text-sm font-semibold text-white">Oct 24, 2023</p>
                                        </div>
                                    </div>

                                    <div className="bg-[#0B1120] rounded-xl p-4 mb-6 flex-1">
                                        <div className="grid grid-cols-2 gap-3 h-full">
                                            <div className="bg-red-900/20 rounded-lg h-full relative overflow-hidden flex items-end p-2 border border-slate-700 min-h-[100px]">
                                                <div className="absolute inset-0 bg-gradient-to-br from-rose-900/30 to-slate-800/40" />
                                                <span className="relative text-[10px] text-white bg-black/60 px-2 py-1 rounded backdrop-blur-sm">Passport</span>
                                            </div>
                                            <div className="border border-dashed border-slate-700 rounded-lg flex flex-col items-center justify-center text-slate-500 h-full min-h-[100px]">
                                                <FileText size={20} className="mb-2 opacity-50" />
                                                <span className="text-[10px]">No other document</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-colors">
                                            <CheckCircle2 size={18} /> Verify Account
                                        </button>
                                        <button className="w-12 h-12 rounded-xl border border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-800 transition-colors shrink-0">
                                            <Ban size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                );
            case 'Identity Verification':
                return (
                    <div className="p-8 h-[calc(100vh-4rem)] flex gap-6 animate-in fade-in duration-500">
                        {/* Left Panel: User List */}
                        <div className="w-[380px] flex flex-col gap-3 overflow-y-auto scrollbar-hide pr-2">
                            {[
                                { name: 'Ahmed Mansour', doc: 'National ID', time: '2h ago', status: 'PENDING', date: 'Oct 12, 2023', active: true, color: 'bg-[#EAB308]' },
                                { name: 'Sarah Khalil', doc: 'Passport', time: '5h ago', status: 'VERIFIED', date: 'Oct 11, 2023', active: false, color: 'bg-slate-700' },
                                { name: 'Omar Zeid', doc: 'National ID', time: '1d ago', status: 'REJECTED', date: 'Oct 10, 2023', active: false, color: 'bg-slate-700' },
                                { name: 'Laila Hassan', doc: 'National ID', time: '2d ago', status: 'PENDING', date: 'Oct 09, 2023', active: false, color: 'bg-slate-700' },
                            ].map((user, i) => (
                                <div key={i} className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${user.active ? 'bg-[#0B1528] border-blue-600 shadow-md shadow-blue-900/10' : 'bg-[#111827] border-slate-800 hover:border-slate-700'}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full ${user.color} shrink-0 overflow-hidden flex items-center justify-center`}>
                                            {user.active && <div className="w-full h-full bg-[#D4A373]" />}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-white">{user.name}</h4>
                                            <p className="text-[10px] text-slate-400 mt-0.5">{user.doc} • Submitted {user.time}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-1.5">
                                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${user.status === 'PENDING' ? 'bg-blue-900/40 text-blue-400' :
                                                user.status === 'VERIFIED' ? 'bg-emerald-900/40 text-emerald-400' :
                                                    'bg-rose-900/40 text-rose-400'
                                            }`}>
                                            {user.status}
                                        </span>
                                        <span className="text-[10px] text-slate-500">{user.date}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Right Panel: Details */}
                        <div className="flex-1 bg-[#111827] border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
                            {/* Header */}
                            <div className="p-8 border-b border-slate-800 flex justify-between items-start">
                                <div className="flex gap-5">
                                    <div className="w-20 h-20 rounded-2xl bg-[#D4A373] overflow-hidden" />
                                    <div className="flex flex-col justify-center">
                                        <h2 className="text-2xl font-bold text-white mb-1">Mohamed alaa</h2>
                                        <p className="text-sm text-slate-400 mb-2">User ID: #88291</p>
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                                            <CheckCircle2 size={14} /> Email Verified • Oct 2023
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-4xl font-black text-blue-500 tracking-tight">98%</p>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">AI Match Score</p>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-8 flex-1 overflow-y-auto">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Document Review</h3>
                                <div className="grid grid-cols-2 gap-6 mb-10">
                                    <div>
                                        <p className="text-xs text-slate-400 mb-2">Front of National ID</p>
                                        <div className="bg-[#0B1120] border border-slate-800 rounded-xl aspect-[1.6] relative overflow-hidden flex items-center justify-center p-2">
                                            {/* Abstract document representation */}
                                            <div className="w-full h-full border border-slate-700/50 rounded flex gap-2 p-3 bg-gradient-to-br from-slate-800/50 to-transparent">
                                                <div className="w-1/4 h-full flex flex-col gap-2 border-r border-slate-700/50 pr-2">
                                                    <div className="w-full aspect-square bg-slate-700 rounded-md" />
                                                    <div className="h-2 bg-slate-700 rounded w-full" />
                                                    <div className="h-2 bg-slate-700 rounded w-3/4" />
                                                </div>
                                                <div className="flex-1 flex flex-col gap-2 pt-2">
                                                    <div className="h-3 bg-slate-700 rounded w-1/2" />
                                                    <div className="h-2 bg-slate-700 rounded w-full" />
                                                    <div className="h-2 bg-slate-700 rounded w-5/6" />
                                                    <div className="h-2 bg-slate-700 rounded w-3/4" />
                                                    <div className="mt-auto self-end w-1/4 aspect-square bg-blue-900/30 rounded" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 mb-2">Back of National ID</p>
                                        <div className="bg-[#0B1120] border border-slate-800 rounded-xl aspect-[1.6] relative overflow-hidden flex items-center justify-center p-2">
                                            <div className="w-full h-full border border-slate-700/50 rounded flex flex-col gap-2 p-3 bg-gradient-to-br from-slate-800/50 to-transparent">
                                                <div className="w-1/4 h-8 bg-slate-700 rounded" />
                                                <div className="h-2 bg-slate-700 rounded w-full mt-4" />
                                                <div className="h-2 bg-slate-700 rounded w-5/6" />
                                                <div className="mt-auto self-end w-1/4 aspect-video bg-blue-900/30 rounded" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Full Name on Document</p>
                                        <p className="text-sm font-bold text-white">Mohamed alaah</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">ID Number</p>
                                        <p className="text-sm font-bold text-white">3096789533387</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Expiry Date</p>
                                        <p className="text-sm font-bold text-white">DEC 2028</p>
                                    </div>
                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="p-6 border-t border-slate-800 bg-[#0B1120]/50 flex gap-4">
                                <button className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                                    <Check size={18} strokeWidth={3} /> Approve
                                </button>
                                <button className="bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-300 px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors">
                                    <HelpCircle size={18} /> Request More Info
                                </button>
                                <button className="ml-auto w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center text-red-500 hover:bg-slate-800 transition-colors">
                                    <Ban size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            default:
                return <div className="p-8 text-slate-500">View Coming Soon...</div>;
        }
    };

    return (
        <div className="flex h-screen bg-[#020617] text-slate-200 overflow-hidden font-sans">
            <Sidebar />
            <main className="flex-1 overflow-y-auto scrollbar-hide">
                {/* Top Header */}
                <header className="h-16 border-b border-slate-800/50 flex items-center justify-between px-8 bg-[#020617]/50 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
                        <span>Real Estate</span>
                        <span className="text-slate-600">/</span>
                        <span className="text-white">{activeTab}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-lg shadow-blue-600/20">
                            Share prototype
                        </button>
                    </div>
                </header>

                {renderContent()}
            </main>
        </div>
    );
};

export default RealEstateAdmin;