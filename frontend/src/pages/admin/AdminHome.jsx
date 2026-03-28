import React, { useEffect, useState, useMemo } from 'react';
import "./AdminHome.css";
import { 
  TrendingUp, Users, Package, AlertTriangle, 
  ArrowUpRight, ShoppingCart, CheckCircle, Clock 
} from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const AdminHome = () => {
    const [stats, setStats] = useState({ orders: [], users: [], products: [] });
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token'); 
            const headers = {
                'token': token,
                'Content-Type': 'application/json'
            };

            // Promise.all use karvathi badha fetch ek sathe thase
            const [ordersRes, usersRes, productsRes] = await Promise.all([
                fetch('http://localhost:5000/api/order/list', { headers }),
                fetch('http://localhost:5000/api/user/list', { headers }), 
                fetch('http://localhost:5000/api/product/list', { headers })
            ]);

            // Important: Ek ek response check karo
            const ordersData = ordersRes.ok ? await ordersRes.json() : { orders: [] };
            const usersData = usersRes.ok ? await usersRes.json() : { users: [] };
            const productsData = productsRes.ok ? await productsRes.json() : { products: [] };

            setStats({
                orders: ordersData.success ? ordersData.orders : [],
                users: usersData.success ? usersData.users : [],
                products: productsData.success ? productsData.products : []
            });

            if (!ordersRes.ok || !usersRes.ok || !productsRes.ok) {
                console.warn("Some API routes might be missing (404). Check backend server.js");
            }

        } catch (error) {
            console.error("Dashboard Fetch Error:", error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // 📊 Chart Data processing
    const categorySummary = useMemo(() => {
        const cats = { Vegetable: 0, Fruit: 0, Spice: 0, Tuber: 0 };
        
        if (stats.orders && stats.orders.length > 0) {
            stats.orders.forEach(order => {
                if (Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        if (cats[item.category] !== undefined) {
                            cats[item.category] += (item.quantity || 1);
                        }
                    });
                }
            });
        }
        return Object.keys(cats).map(key => ({ name: key, value: cats[key] }));
    }, [stats.orders]);

    const totalRevenue = stats.orders.reduce((sum, order) => 
        order.status !== 'Cancelled' ? sum + (Number(order.amount) || 0) : sum, 0
    );

    const pendingOrders = stats.orders.filter(o => o.status === 'Pending' || o.status === 'Order Placed').length;

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    return (
        <div className="admin-home">
            <header className="welcome-header">
                <div>
                    <h1>Hello, Admin Svensi 👋</h1>
                    <p>Here's what's happening with <b>FarmFresh</b> today.</p>
                </div>
                <div className="live-badge"><span className="pulse"></span> Live System</div>
            </header>
            
            <div className="stats-grid-main">
                <div className="stat-card-glass green">
                    <div className="card-inner">
                        <p>Total Revenue</p>
                        <h3>₹{totalRevenue.toLocaleString()}</h3>
                        <span className="trend"><ArrowUpRight size={14}/> +12%</span>
                    </div>
                    <div className="card-icon"><TrendingUp /></div>
                </div>

                <div className="stat-card-glass blue">
                    <div className="card-inner">
                        <p>Total Orders</p>
                        <h3>{stats.orders.length}</h3>
                        <span className="trend">Across all users</span>
                    </div>
                    <div className="card-icon"><ShoppingCart /></div>
                </div>

                <div className="stat-card-glass purple">
                    <div className="card-inner">
                        <p>Active Customers</p>
                        <h3>{stats.users.length}</h3>
                        <span className="trend">Registered</span>
                    </div>
                    <div className="card-icon"><Users /></div>
                </div>

                <div className="stat-card-glass orange">
                    <div className="card-inner">
                        <p>Pending Tasks</p>
                        <h3>{pendingOrders}</h3>
                        <span className="trend">Orders to ship</span>
                    </div>
                    <div className="card-icon"><AlertTriangle /></div>
                </div>
            </div>

            <div className="dashboard-lower-grid">
                <div className="data-card chart-mini">
                    <div className="card-header">
                        <h3>Demand by Category</h3>
                        <p>Popular sections based on quantity sold</p>
                    </div>
                    <div style={{ width: '100%', height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categorySummary}>
                                <Tooltip cursor={{fill: 'transparent'}} />
                                <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                                    {categorySummary.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#22c55e', '#3b82f6', '#ef4444', '#a16207'][index % 4]} />
                                    ))}
                                </Bar>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="data-card recent-orders">
                    <div className="card-header">
                        <h3>Recent Orders</h3>
                        <button className="view-all-btn">View All</button>
                    </div>
                    <div className="mini-table">
                        {stats.orders.length > 0 ? (
                            stats.orders.slice(-5).reverse().map((order, i) => (
                                <div key={i} className="mini-table-row">
                                    <div className="order-info">
                                        <span className="customer-name">{order.address?.firstName || 'Guest'}</span>
                                        <span className="order-date">{new Date(order.createdAt || order.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="order-amount">₹{order.amount}</div>
                                    <div className={`status-pill ${(order.status || '').toLowerCase().replace(/\s/g, '-')}`}>
                                        {order.status}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{textAlign: 'center', padding: '20px', color: '#999'}}>No recent orders found.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminHome;