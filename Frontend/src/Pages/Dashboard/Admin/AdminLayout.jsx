import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const menuItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { name: 'Rider Profiles', path: '/admin/riders', icon: '🏍️' },
        { name: 'Users & Roles', path: '/admin/users', icon: '👥' },
        { name: 'Food Listings', path: '/admin/listings', icon: '🍲' },
        { name: 'Deliveries', path: '/admin/deliveries', icon: '🚚' },
    ];

    // Route change hone par mobile sidebar band kar dein
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden relative">
            
            {/* Mobile Backdrop (Sidebar khula ho to background dark) */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR (Desktop: static, Mobile: slide-over drawer) */}
            <aside
                className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#2c4b38] text-white flex flex-col shadow-xl transition-transform duration-200 ease-in-out shrink-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                }`}
            >
                <div className="h-20 flex items-center justify-between px-5 border-b border-[#3d634c]">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-wider">
                        Food Donation
                    </h1>
                    {/* Mobile Close Button */}
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="md:hidden text-gray-300 hover:text-white text-2xl leading-none"
                        aria-label="Close sidebar"
                    >
                        ✕
                    </button>
                </div>

                <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center px-6 py-3 transition-colors duration-200 ${
                                location.pathname === item.path
                                    ? 'bg-[#4ade80] text-[#2c4b38] font-semibold'
                                    : 'hover:bg-[#3d634c] text-gray-200'
                            }`}
                        >
                            <span className="mr-3 text-xl">{item.icon}</span>
                            {item.name}
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                
                {/* TOP NAVBAR */}
                <header className="h-16 md:h-20 bg-white shadow-sm flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-3 z-10 shrink-0">
                    
                    {/* Left: Hamburger (Mobile) + Title */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="md:hidden text-gray-700 text-2xl leading-none p-1 rounded hover:bg-gray-100"
                            aria-label="Open sidebar"
                        >
                            ☰
                        </button>
                        <div className="text-gray-600 font-medium text-sm sm:text-base truncate">
                            Admin Control Panel
                        </div>
                    </div>

                    {/* Right: Search + Profile + Logout */}
                    <div className="flex items-center space-x-3 sm:space-x-6 shrink-0">
                        <input
                            type="text"
                            placeholder="Search..."
                            className="hidden md:block bg-gray-100 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-green-400 text-sm w-40 lg:w-64"
                        />

                        <div className="flex items-center space-x-3 sm:space-x-4">
                            <div className="flex items-center space-x-2">
                                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                                    AD
                                </div>
                                <div className="text-sm hidden sm:block">
                                    <p className="font-semibold text-gray-700 leading-tight">Admin User</p>
                                    <p className="text-gray-500 text-xs">Super Admin</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="text-red-500 hover:text-red-700 text-sm font-semibold transition whitespace-nowrap"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                {/* PAGE CONTENT */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 w-full">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;