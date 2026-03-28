import React, { useEffect, useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { TrendingUp, ShoppingBag, CheckCircle } from 'lucide-react';
import './Analytics.css';

const Analytics = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🎯 Fetch all orders for Admin Analytics
    useEffect(() => {
        const fetchAllOrders = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/order/list`, {
                    headers: { 
                        'token': localStorage.getItem('token'),
                        'Content-Type': 'application/json'
                    }
                });
                const data = await response.json();
                
                if (data.success) {
                    setOrders(data.orders || []);
                } else {
                    console.error("Failed to fetch orders:", data.message);
                }
            } catch (error) {
                console.error("Error fetching admin analytics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllOrders();
    }, []);

    // 📊 1. Revenue Trend - Grouping sales by date
    const salesData = useMemo(() => {
        const grouped = orders.reduce((acc, order) => {
            // Check for createdAt or date property
            const dateStr = order.createdAt || order.date;
            if (!dateStr) return acc;

            const date = new Date(dateStr).toLocaleDateString('en-GB', { 
                day: 'numeric', 
                month: 'short' 
            });

            const existing = acc.find(item => item.date === date);
            const orderAmount = Number(order.amount) || 0;

            if (existing) {
                existing.amount += orderAmount;
            } else {
                acc.push({ date, amount: orderAmount });
            }
            return acc;
        }, []);

        // Sort by date and take last 10 entries
        return grouped.slice(-10);
    }, [orders]);

    // 🍕 2. Order Status Breakdown
    const statusData = useMemo(() => {
        const delivered = orders.filter(o => o.status === 'Delivered').length;
        const pending = orders.filter(o => o.status === 'Pending' || o.status === 'Order Placed').length;
        const cancelled = orders.filter(o => o.status === 'Cancelled').length;

        return [
            { name: 'Delivered', value: delivered, color: '#22c55e' },
            { name: 'Pending', value: pending, color: '#facc15' },
            { name: 'Cancelled', value: cancelled, color: '#ef4444' },
        ].filter(item => item.value > 0);
    }, [orders]);

    // 💰 3. Top Metrics
    const totalRevenue = useMemo(() => {
        return orders.reduce((sum, o) => 
            o.status !== 'Cancelled' ? sum + (Number(o.amount) || 0) : sum, 0
        );
    }, [orders]);

    const successRate = useMemo(() => {
        if (orders.length === 0) return 0;
        const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
        return ((deliveredCount / orders.length) * 100).toFixed(0);
    }, [orders]);

    if (loading) {
        return (
            <div className="loader-container">
                <div className="spinner"></div>
                <p>Loading Analytics...</p>
            </div>
        );
    }

    return (
        <div className="analytics-page">
            <header className="analytics-header">
                <div>
                    <h1>FarmFresh Business Analytics</h1>
                    <p>Track your platform's growth and sales performance</p>
                </div>
            </header>

            <div className="analytics-grid">
                {/* --- Key Performance Indicators --- */}
                <div className="metrics-row">
                    <div className="metric-card shadow-sm">
                        <div className="metric-icon rev"><TrendingUp size={24} /></div>
                        <div className="metric-info">
                            <p>Total Revenue</p>
                            <h3>₹{totalRevenue.toLocaleString('en-IN')}</h3>
                        </div>
                    </div>

                    <div className="metric-card shadow-sm">
                        <div className="metric-icon bag"><ShoppingBag size={24} /></div>
                        <div className="metric-info">
                            <p>Total Orders</p>
                            <h3>{orders.length}</h3>
                        </div>
                    </div>

                    <div className="metric-card shadow-sm">
                        <div className="metric-icon success"><CheckCircle size={24} /></div>
                        <div className="metric-info">
                            <p>Delivery Success</p>
                            <h3>{successRate}%</h3>
                        </div>
                    </div>
                </div>

                {/* --- Visualization Charts --- */}
                <div className="charts-container">
                    {/* Line Chart for Sales Trend */}
                    <div className="chart-box main-chart shadow-sm">
                        <div className="chart-header">
                            <h3>Revenue Growth</h3>
                            <span>Daily performance (Last 10 days)</span>
                        </div>
                        <div className="responsive-chart">
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={salesData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#64748b', fontSize: 12}} 
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#64748b', fontSize: 12}} 
                                        tickFormatter={(value) => `₹${value}`}
                                    />
                                    <Tooltip 
                                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                                        formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="amount" 
                                        stroke="#166534" 
                                        strokeWidth={3} 
                                        dot={{ r: 4, fill: '#166534', strokeWidth: 2 }} 
                                        activeDot={{ r: 6 }} 
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie Chart for Order Status */}
                    <div className="chart-box pie-chart shadow-sm">
                        <div className="chart-header">
                            <h3>Order Status Breakdown</h3>
                        </div>
                        <div className="responsive-chart">
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie 
                                        data={statusData} 
                                        innerRadius={70} 
                                        outerRadius={90} 
                                        paddingAngle={8} 
                                        dataKey="value"
                                        animationBegin={0}
                                        animationDuration={1500}
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend iconType="circle" verticalAlign="bottom" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;