import React, { useEffect, useState } from 'react';
import { Search, UserX, Mail, Calendar, Hash, ShieldCheck } from 'lucide-react';
import './AdminDashboard.css'; // Hum dashboard ki hi CSS use karenge

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/user/list`); // Aapka backend endpoint
                const data = await response.json();
                if (data.success) {
                    setCustomers(data.users);
                }
            } catch (error) {
                console.error("Error fetching customers", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    // Filter Logic
    const filteredCustomers = customers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleBlockUser = (id) => {
        if(window.confirm("Are you sure you want to restrict this user?")) {
            // Yahan block ki API call aayegi
            console.log("Blocking user:", id);
        }
    };

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    return (
        <div className="customers-page">
            <header className="content-header">
                <div className="header-info">
                    <h2>Customer Management</h2>
                    <p>Total Registered Users: <b>{customers.length}</b></p>
                </div>
                
                <div className="search-bar-container">
                    <Search size={18} />
                    <input 
                        type="text" 
                        placeholder="Search by name or email..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            <div className="customers-table-container">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Contact Info</th>
                            <th>Joined On</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCustomers.map((user) => (
                            <tr key={user._id}>
                                <td>
                                    <div className="user-info-cell">
                                        <div className="user-avatar">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span>{user.name}</span>
                                    </div>
                                </td>
                                <td>
                                    <div className="contact-cell">
                                        <Mail size={14} /> {user.email}
                                    </div>
                                </td>
                                <td>
                                    <div className="date-cell">
                                        <Calendar size={14} /> 
                                        {new Date(user.createdAt).toLocaleDateString('en-GB')}
                                    </div>
                                </td>
                                <td>
                                    <span className={`role-badge ${user.role}`}>
                                        {user.role === 'admin' ? <ShieldCheck size={12}/> : null} {user.role}
                                    </span>
                                </td>
                                <td>
                                    <button 
                                        className="action-btn delete" 
                                        onClick={() => handleBlockUser(user._id)}
                                        title="Restrict User"
                                    >
                                        <UserX size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredCustomers.length === 0 && (
                    <div className="no-results">No customers found matching "{searchTerm}"</div>
                )}
            </div>
        </div>
    );
};

export default AdminCustomers;