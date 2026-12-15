import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { name: 'Rider Profiles', path: '/admin/riders', icon: '🏍️' },
        { name: 'Users & Roles', path: '/admin/users', icon: '👥' },
        { name: 'Food Listings', path: '/admin/listings', icon: '🍲' },
        { name: 'Deliveries', path: '/admin/deliveries', icon: '🚚' },
    ];

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            {/* SIDEBAR */}
            <aside className="w-64 bg-[#2c4b38] text-white flex flex-col shadow-xl z-10">
                <div className="h-20 flex items-center justify-center border-b border-[#3d634c]">
                    <h1 className="text-2xl font-bold tracking-wider">Food Donation</h1>
                </div>
                
                <nav className="flex-1 py-6 space-y-2">
                    {menuItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.path}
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

            {/* MAIN CONTENT */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* TOP NAVBAR */}
                <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 z-0">
                    <div className="text-gray-500 font-medium">Admin Control Panel</div>
                    
                    <div className="flex items-center space-x-6">
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="bg-gray-100 px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-green-400 text-sm w-64"
                        />
                        
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                                    AD
                                </div>
                                <div className="text-sm">
                                    <p className="font-semibold text-gray-700">Admin User</p>
                                    <p className="text-gray-500 text-xs">Super Admin</p>
                                </div>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="text-red-500 hover:text-red-700 text-sm font-semibold ml-4 transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                {/* PAGE CONTENT */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-8">
                    <Outlet /> 
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;