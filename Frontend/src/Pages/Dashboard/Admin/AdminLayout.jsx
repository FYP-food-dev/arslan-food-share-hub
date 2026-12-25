import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [adminProfile, setAdminProfile] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchLoaded, setSearchLoaded] = useState(false);
    const [searchData, setSearchData] = useState({
        users: [],
        riders: [],
        listings: [],
        deliveries: [],
    });
    const searchContainerRef = useRef(null);

    const menuItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { name: 'Rider Profiles', path: '/admin/riders', icon: '🏍️' },
        { name: 'Users & Roles', path: '/admin/users', icon: '👥' },
        { name: 'Food Listings', path: '/admin/listings', icon: '🍲' },
        { name: 'Deliveries', path: '/admin/deliveries', icon: '🚚' },
        { name: 'Admin Profile', path: '/admin/profile', icon: '👤' },
    ];

    const fetchAdminProfile = async () => {
        try {
            const res = await api.get('admin/profile/');
            setAdminProfile(res.data);
        } catch (err) {
            console.error('Admin profile fetch failed:', err);
        }
    };

    useEffect(() => {
        fetchAdminProfile();
        const handler = () => fetchAdminProfile();
        window.addEventListener('admin-profile-updated', handler);
        return () => window.removeEventListener('admin-profile-updated', handler);
    }, []);

    useEffect(() => {
        setSidebarOpen(false);
        setShowSearchDropdown(false);
        setSearchQuery('');
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setShowSearchDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const fetchSearchData = async () => {
        if (searchLoaded || searchLoading) return;
        setSearchLoading(true);
        try {
            const [usersRes, ridersRes, listingsRes, deliveriesRes] = await Promise.allSettled([
                api.get('admin/users/'),
                api.get('admin/riders/'),
                api.get('admin/listings/'),
                api.get('admin/deliveries/'),
            ]);
            setSearchData({
                users: usersRes.status === 'fulfilled' && Array.isArray(usersRes.value.data) ? usersRes.value.data : [],
                riders: ridersRes.status === 'fulfilled' && Array.isArray(ridersRes.value.data) ? ridersRes.value.data : [],
                listings: listingsRes.status === 'fulfilled' && Array.isArray(listingsRes.value.data) ? listingsRes.value.data : [],
                deliveries: deliveriesRes.status === 'fulfilled' && Array.isArray(deliveriesRes.value.data) ? deliveriesRes.value.data : [],
            });
            setSearchLoaded(true);
        } catch (err) {
            console.error('Search fetch failed:', err);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSearchFocus = () => {
        setShowSearchDropdown(true);
        fetchSearchData();
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setShowSearchDropdown(true);
        if (!searchLoaded) fetchSearchData();
    };

    const clearSearch = () => {
        setSearchQuery('');
        setShowSearchDropdown(false);
    };

    const q = searchQuery.trim().toLowerCase();
    const matchedUsers = q ? searchData.users.filter((u) => (u.username || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q)).slice(0, 4) : [];
    const matchedRiders = q ? searchData.riders.filter((r) => (r.username || '').toLowerCase().includes(q) || (r.vehicle_number || '').toLowerCase().includes(q)).slice(0, 4) : [];
    const matchedListings = q ? searchData.listings.filter((l) => (l.food_name || '').toLowerCase().includes(q) || (l.food_type || '').toLowerCase().includes(q)).slice(0, 4) : [];
    const matchedDeliveries = q ? searchData.deliveries.filter((d) => (d.food_item || '').toLowerCase().includes(q) || (d.rider || '').toLowerCase().includes(q)).slice(0, 4) : [];
    const totalMatches = matchedUsers.length + matchedRiders.length + matchedListings.length + matchedDeliveries.length;

    const handleResultClick = (path) => {
        setShowSearchDropdown(false);
        setSearchQuery('');
        navigate(path);
    };

    const fullName = `${adminProfile?.first_name || ''} ${adminProfile?.last_name || ''}`.trim();
    const displayName = fullName || adminProfile?.username || 'Admin User';
    const displayEmail = adminProfile?.email || 'Super Admin';
    const initial = displayName.charAt(0).toUpperCase();
    const avatarUrl = adminProfile?.profile_picture || '';

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden relative">
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#2c4b38] text-white flex flex-col shadow-xl transition-transform duration-200 ease-in-out shrink-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <div className="h-20 flex items-center justify-between px-5 border-b border-[#3d634c]">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-wider">Food Donation</h1>
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-300 hover:text-white text-2xl leading-none">✕</button>
                </div>
                <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center px-6 py-3 transition-colors duration-200 ${location.pathname === item.path ? 'bg-[#4ade80] text-[#2c4b38] font-semibold' : 'hover:bg-[#3d634c] text-gray-200'}`}
                        >
                            <span className="mr-3 text-xl">{item.icon}</span>
                            {item.name}
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 md:h-20 bg-white shadow-sm flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-3 z-30 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-700 text-2xl leading-none p-1 rounded hover:bg-gray-100">☰</button>
                        <div className="text-gray-600 font-medium text-sm sm:text-base truncate">Admin Control Panel</div>
                    </div>

                    <div className="flex items-center space-x-3 sm:space-x-6 shrink-0">
                        <div className="relative hidden md:block" ref={searchContainerRef}>
                            <input
                                type="text"
                                placeholder="Search users, riders, food..."
                                value={searchQuery}
                                onFocus={handleSearchFocus}
                                onChange={handleSearchChange}
                                className="bg-gray-100 px-4 py-2 pr-8 rounded-full outline-none focus:ring-2 focus:ring-green-400 text-sm w-48 lg:w-64"
                            />
                            {searchQuery && (
                                <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">✕</button>
                            )}
                            {showSearchDropdown && (
                                <div className="absolute right-0 mt-2 w-96 max-h-96 overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-200 p-3 z-50 text-sm">
                                    {searchLoading ? (
                                        <p className="text-center text-gray-500 py-3">Loading search data...</p>
                                    ) : q === '' ? (
                                        <p className="text-center text-gray-400 py-3">Type to search...</p>
                                    ) : totalMatches === 0 ? (
                                        <p className="text-center text-gray-500 py-3">No results found for "<strong>{searchQuery}</strong>"</p>
                                    ) : (
                                        <div className="space-y-3">
                                            {matchedUsers.length > 0 && (
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Users</p>
                                                    {matchedUsers.map((u) => (
                                                        <button key={u.id} onClick={() => handleResultClick('/admin/users')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2">
                                                            <span className="font-semibold text-gray-800 truncate">{u.username} <span className="text-xs text-gray-500 font-normal">{u.email}</span></span>
                                                            <span className="text-xs text-blue-600 font-semibold shrink-0">{(u.roles || []).join(', ') || 'User'}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {matchedRiders.length > 0 && (
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Riders</p>
                                                    {matchedRiders.map((r) => (
                                                        <button key={r.id} onClick={() => handleResultClick('/admin/riders')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2">
                                                            <span className="font-semibold text-gray-800 truncate">{r.username} <span className="text-xs text-gray-500 font-normal">{r.vehicle_type} ({r.vehicle_number})</span></span>
                                                            <span className="text-xs font-bold text-emerald-600 shrink-0">{r.status}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {matchedListings.length > 0 && (
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Food Listings</p>
                                                    {matchedListings.map((l) => (
                                                        <button key={l.id} onClick={() => handleResultClick('/admin/listings')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2">
                                                            <span className="font-semibold text-gray-800 truncate">{l.food_name} <span className="text-xs text-gray-500 font-normal">({l.food_type}) by {l.donor}</span></span>
                                                            <span className="text-xs font-bold text-amber-600 shrink-0">{l.status}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {matchedDeliveries.length > 0 && (
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Deliveries</p>
                                                    {matchedDeliveries.map((d) => (
                                                        <button key={d.id} onClick={() => handleResultClick('/admin/deliveries')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2">
                                                            <span className="font-semibold text-gray-800 truncate">{d.food_item} <span className="text-xs text-gray-500 font-normal">Rider: {d.rider}</span></span>
                                                            <span className="text-xs font-bold text-blue-600 shrink-0">{d.status}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center space-x-3 sm:space-x-4">
                            <Link to="/admin/profile" className="flex items-center space-x-2 hover:opacity-80 transition">
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt={displayName} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-green-200" />
                                ) : (
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                                        {initial}
                                    </div>
                                )}
                                <div className="text-sm hidden sm:block">
                                    <p className="font-semibold text-gray-700 leading-tight truncate max-w-[120px]">{displayName}</p>
                                    <p className="text-gray-500 text-xs truncate max-w-[140px]">{displayEmail}</p>
                                </div>
                            </Link>
                            <button onClick={handleLogout} className="text-red-500 hover:text-red-700 text-sm font-semibold transition whitespace-nowrap">
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 w-full">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
















// // import React, { useState, useEffect, useRef, useContext } from 'react';
// import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
// import { api } from '../../../services/api';
// import { AuthContext } from '../../../context/AuthProvider';

// const AdminLayout = () => {
//     const location = useLocation();
//     const navigate = useNavigate();
//     const { user } = useContext(AuthContext) || {};

//     const [sidebarOpen, setSidebarOpen] = useState(false);
//     const [adminProfile, setAdminProfile] = useState(null);

//     // Global Search States (jo pehle add kiye thay)
//     const [searchQuery, setSearchQuery] = useState('');
//     const [showSearchDropdown, setShowSearchDropdown] = useState(false);
//     const [searchLoading, setSearchLoading] = useState(false);
//     const [searchLoaded, setSearchLoaded] = useState(false);
//     const [searchData, setSearchData] = useState({
//         users: [],
//         riders: [],
//         listings: [],
//         deliveries: [],
//     });
//     const searchContainerRef = useRef(null);

//     const menuItems = [
//         { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
//         { name: 'Rider Profiles', path: '/admin/riders', icon: '🏍️' },
//         { name: 'Users & Roles', path: '/admin/users', icon: '👥' },
//         { name: 'Food Listings', path: '/admin/listings', icon: '🍲' },
//         { name: 'Deliveries', path: '/admin/deliveries', icon: '🚚' },
//         { name: 'Admin Profile', path: '/admin/profile', icon: '👤' },
//     ];

//     // Admin profile fetch
//     const fetchAdminProfile = async () => {
//         try {
//             const res = await api.get('admin/profile/');
//             setAdminProfile(res.data);
//         } catch (err) {
//             console.error('Error fetching admin profile:', err);
//         }
//     };

//     useEffect(() => {
//         fetchAdminProfile();
//         const handler = () => fetchAdminProfile();
//         window.addEventListener('admin-profile-updated', handler);
//         return () => window.removeEventListener('admin-profile-updated', handler);
//     }, []);

//     useEffect(() => {
//         setSidebarOpen(false);
//         setShowSearchDropdown(false);
//         setSearchQuery('');
//     }, [location.pathname]);

//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
//                 setShowSearchDropdown(false);
//             }
//         };
//         document.addEventListener('mousedown', handleClickOutside);
//         return () => document.removeEventListener('mousedown', handleClickOutside);
//     }, []);

//     const handleLogout = () => {
//         localStorage.clear();
//         navigate('/login');
//     };

//     // Search fetch logic (same as before)
//     const fetchSearchData = async () => {
//         if (searchLoaded || searchLoading) return;
//         setSearchLoading(true);
//         try {
//             const [usersRes, ridersRes, listingsRes, deliveriesRes] = await Promise.allSettled([
//                 api.get('admin/users/'),
//                 api.get('admin/riders/'),
//                 api.get('admin/listings/'),
//                 api.get('admin/deliveries/'),
//             ]);
//             setSearchData({
//                 users: usersRes.status === 'fulfilled' && Array.isArray(usersRes.value.data) ? usersRes.value.data : [],
//                 riders: ridersRes.status === 'fulfilled' && Array.isArray(ridersRes.value.data) ? ridersRes.value.data : [],
//                 listings: listingsRes.status === 'fulfilled' && Array.isArray(listingsRes.value.data) ? listingsRes.value.data : [],
//                 deliveries: deliveriesRes.status === 'fulfilled' && Array.isArray(deliveriesRes.value.data) ? deliveriesRes.value.data : [],
//             });
//             setSearchLoaded(true);
//         } catch (error) {
//             console.error('Error loading search data:', error);
//         } finally {
//             setSearchLoading(false);
//         }
//     };

//     const handleSearchFocus = () => { setShowSearchDropdown(true); fetchSearchData(); };
//     const handleSearchChange = (e) => { setSearchQuery(e.target.value); setShowSearchDropdown(true); if (!searchLoaded) fetchSearchData(); };
//     const clearSearch = () => { setSearchQuery(''); setShowSearchDropdown(false); };

//     const q = searchQuery.trim().toLowerCase();
//     const matchedUsers = q ? searchData.users.filter(u => (u.username||'').toLowerCase().includes(q)||(u.email||'').toLowerCase().includes(q)||(u.phone||'').toLowerCase().includes(q)||(u.roles||[]).some(r=>r.toLowerCase().includes(q))).slice(0,4) : [];
//     const matchedRiders = q ? searchData.riders.filter(r => (r.username||'').toLowerCase().includes(q)||(r.email||'').toLowerCase().includes(q)||(r.vehicle_type||'').toLowerCase().includes(q)||(r.vehicle_number||'').toLowerCase().includes(q)||(r.status||'').toLowerCase().includes(q)).slice(0,4) : [];
//     const matchedListings = q ? searchData.listings.filter(l => (l.food_name||'').toLowerCase().includes(q)||(l.food_type||'').toLowerCase().includes(q)||(l.donor||'').toLowerCase().includes(q)||(l.address||'').toLowerCase().includes(q)||(l.status||'').toLowerCase().includes(q)).slice(0,4) : [];
//     const matchedDeliveries = q ? searchData.deliveries.filter(d => (d.food_item||'').toLowerCase().includes(q)||(d.receiver||'').toLowerCase().includes(q)||(d.rider||'').toLowerCase().includes(q)||(d.status||'').toLowerCase().includes(q)||(d.food_location||'').toLowerCase().includes(q)).slice(0,4) : [];
//     const totalMatches = matchedUsers.length + matchedRiders.length + matchedListings.length + matchedDeliveries.length;
//     const handleResultClick = (path) => { setShowSearchDropdown(false); setSearchQuery(''); navigate(path); };

//     // Dynamic Admin display info
//     const fullName = `${adminProfile?.first_name || ''} ${adminProfile?.last_name || ''}`.trim();
//     const displayName = fullName || adminProfile?.username || user?.username || 'Admin User';
//     const displayEmail = adminProfile?.email || user?.email || 'Super Admin';
//     const initial = displayName.charAt(0).toUpperCase();
//     const avatarUrl = adminProfile?.profile_picture || '';

//     return (
//         <div className="flex h-screen bg-gray-50 font-sans overflow-hidden relative">
//             {sidebarOpen && (
//                 <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
//             )}

//             <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#2c4b38] text-white flex flex-col shadow-xl transition-transform duration-200 ease-in-out shrink-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
//                 <div className="h-20 flex items-center justify-between px-5 border-b border-[#3d634c]">
//                     <h1 className="text-xl sm:text-2xl font-bold tracking-wider">Food Donation</h1>
//                     <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-300 hover:text-white text-2xl leading-none">✕</button>
//                 </div>
//                 <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
//                     {menuItems.map((item) => (
//                         <Link key={item.name} to={item.path} onClick={() => setSidebarOpen(false)}
//                             className={`flex items-center px-6 py-3 transition-colors duration-200 ${location.pathname === item.path ? 'bg-[#4ade80] text-[#2c4b38] font-semibold' : 'hover:bg-[#3d634c] text-gray-200'}`}>
//                             <span className="mr-3 text-xl">{item.icon}</span>
//                             {item.name}
//                         </Link>
//                     ))}
//                 </nav>
//             </aside>

//             <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
//                 <header className="h-16 md:h-20 bg-white shadow-sm flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-3 z-30 shrink-0">
//                     <div className="flex items-center gap-3 min-w-0">
//                         <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-700 text-2xl leading-none p-1 rounded hover:bg-gray-100">☰</button>
//                         <div className="text-gray-600 font-medium text-sm sm:text-base truncate">Admin Control Panel</div>
//                     </div>

//                     <div className="flex items-center space-x-3 sm:space-x-6 shrink-0">
//                         {/* Search Box */}
//                         <div className="relative hidden md:block" ref={searchContainerRef}>
//                             <input type="text" placeholder="Search users, riders, food..." value={searchQuery} onFocus={handleSearchFocus} onChange={handleSearchChange}
//                                 className="bg-gray-100 px-4 py-2 pr-8 rounded-full outline-none focus:ring-2 focus:ring-green-400 text-sm w-48 lg:w-64" />
//                             {searchQuery && <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">✕</button>}
//                             {showSearchDropdown && (
//                                 <div className="absolute right-0 mt-2 w-96 max-h-96 overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-200 p-3 z-50 text-sm">
//                                     {searchLoading ? <p className="text-center text-gray-500 py-3">Loading search data...</p> :
//                                      q === '' ? <p className="text-center text-gray-400 py-3">Type to search users, riders, food listings or deliveries...</p> :
//                                      totalMatches === 0 ? <p className="text-center text-gray-500 py-3">No results found for "<strong>{searchQuery}</strong>"</p> :
//                                      <div className="space-y-3">
//                                          {matchedUsers.length > 0 && <div><p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Users</p>{matchedUsers.map(u => <button key={u.id} onClick={() => handleResultClick('/admin/users')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2"><div className="truncate"><span className="font-semibold text-gray-800">{u.username}</span> <span className="text-xs text-gray-500">{u.email}</span></div><span className="text-xs text-blue-600 font-semibold shrink-0">{(u.roles || []).join(', ') || 'User'}</span></button>)}</div>}
//                                          {matchedRiders.length > 0 && <div><p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Riders</p>{matchedRiders.map(r => <button key={r.id} onClick={() => handleResultClick('/admin/riders')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2"><div className="truncate"><span className="font-semibold text-gray-800">{r.username}</span> <span className="text-xs text-gray-500">{r.vehicle_type} ({r.vehicle_number})</span></div><span className="text-xs font-bold text-emerald-600 shrink-0">{r.status}</span></button>)}</div>}
//                                          {matchedListings.length > 0 && <div><p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Food Listings</p>{matchedListings.map(l => <button key={l.id} onClick={() => handleResultClick('/admin/listings')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2"><div className="truncate"><span className="font-semibold text-gray-800">{l.food_name}</span> <span className="text-xs text-gray-500">({l.food_type}) by {l.donor}</span></div><span className="text-xs font-bold text-amber-600 shrink-0">{l.status}</span></button>)}</div>}
//                                          {matchedDeliveries.length > 0 && <div><p className="text-[11px] font-bold uppercase text-gray-400 px-2 mb-1">Deliveries</p>{matchedDeliveries.map(d => <button key={d.id} onClick={() => handleResultClick('/admin/deliveries')} className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-100 flex justify-between items-center gap-2"><div className="truncate"><span className="font-semibold text-gray-800">{d.food_item}</span> <span className="text-xs text-gray-500">Rider: {d.rider}</span></div><span className="text-xs font-bold text-blue-600 shrink-0">{d.status}</span></button>)}</div>}
//                                      </div>
//                                     }
//                                 </div>
//                             )}
//                         </div>

//                         {/* Dynamic Admin Profile Link + Logout */}
//                         <div className="flex items-center space-x-3 sm:space-x-4">
//                             <Link to="/admin/profile" className="flex items-center space-x-2 hover:opacity-80 transition" title="Edit Admin Profile">
//                                 {avatarUrl ? (
//                                     <img src={avatarUrl} alt={displayName} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-green-200" />
//                                 ) : (
//                                     <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
//                                         {initial}
//                                     </div>
//                                 )}
//                                 <div className="text-sm hidden sm:block">
//                                     <p className="font-semibold text-gray-700 leading-tight truncate max-w-[120px]">{displayName}</p>
//                                     <p className="text-gray-500 text-xs truncate max-w-[140px]">{displayEmail}</p>
//                                 </div>
//                             </Link>
//                             <button onClick={handleLogout} className="text-red-500 hover:text-red-700 text-sm font-semibold transition whitespace-nowrap">
//                                 Logout
//                             </button>
//                         </div>
//                     </div>
//                 </header>

//                 <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 w-full">
//                     <Outlet />
//                 </main>
//             </div>
//         </div>
//     );
// };

// export default AdminLayout;