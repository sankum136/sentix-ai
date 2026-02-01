import { useEffect, useState } from "react";
import axios from "axios";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title
} from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import { LayoutDashboard, MessageSquare, TrendingUp, BarChart3, Clock, ShieldCheck, Users, Trash2, KeyRound } from 'lucide-react';
import { useNavigate } from "react-router-dom";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title
);

function Dashboard() {
    const [history, setHistory] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState("dashboard"); // "dashboard" or "users"
    const navigate = useNavigate();

    const userEmail = localStorage.getItem("userEmail");
    const isAdmin = userEmail === "admin@example.com";

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const histRes = await axios.get("http://127.0.0.1:5000/api/sentiment", {
                headers: { Authorization: token }
            });
            setHistory(histRes.data);

            if (isAdmin) {
                const usersRes = await axios.get("http://127.0.0.1:5000/api/auth/users");
                setUsers(usersRes.data);
            }
        } catch (err) {
            console.error("Failed to fetch dashboard data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [isAdmin]);

    const handleDeleteUser = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/auth/users/${userId}`);
            alert("User deleted successfully");
            fetchData();
        } catch (err) {
            alert("Failed to delete user");
        }
    };

    const handleChangePassword = async (userId) => {
        const newPassword = window.prompt("Enter new password for this user:");
        if (!newPassword) return;
        try {
            await axios.post(`http://127.0.0.1:5000/api/auth/users/${userId}/change-password`, { newPassword });
            alert("Password updated successfully");
        } catch (err) {
            alert("Failed to update password");
        }
    };

    const stats = {
        total: history.length,
        positive: history.filter(h => h.sentiment === "POSITIVE").length,
        negative: history.filter(h => h.sentiment === "NEGATIVE").length,
        neutral: history.filter(h => h.sentiment === "NEUTRAL").length,
    };

    const pieData = {
        labels: ['Positive', 'Negative', 'Neutral'],
        datasets: [
            {
                data: [stats.positive, stats.negative, stats.neutral],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.6)',
                    'rgba(239, 68, 68, 0.6)',
                    'rgba(148, 163, 184, 0.6)',
                ],
                borderColor: [
                    '#22c55e',
                    '#ef4444',
                    '#94a3b8',
                ],
                borderWidth: 1,
            },
        ],
    };

    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
    }).reverse();

    const lineData = {
        labels: last7Days,
        datasets: [
            {
                label: 'Analyses per Day',
                data: last7Days.map(date =>
                    history.filter(h => h.createdAt.startsWith(date)).length
                ),
                fill: true,
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderColor: '#3b82f6',
                tension: 0.4,
            },
        ],
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid">
            <div className="row">
                {/* Sidebar */}
                <div className="col-md-3 col-lg-2 d-md-block bg-dark sidebar collapse min-vh-100 p-3 border-end border-secondary border-opacity-25" style={{ background: 'rgba(15, 23, 42, 0.9) !important' }}>
                    <div className="d-flex align-items-center mb-5 mt-2 px-2">
                        <img
                            src="/logo.png"
                            alt="Logo"
                            style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover' }}
                            className="me-2"
                        />
                        <span className="fs-4 fw-bold gradient-text">Sentix AI</span>
                    </div>


                    <ul className="nav flex-column gap-2">
                        <li className="nav-item">
                            <button
                                className={`nav-link w-100 text-start d-flex align-items-center gap-3 py-3 px-3 rounded-3 border-0 bg-transparent ${view === "dashboard" ? "bg-primary bg-opacity-10 text-primary" : "text-secondary"}`}
                                onClick={() => setView("dashboard")}
                            >
                                <LayoutDashboard size={20} />
                                <span>Dashboard</span>
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className="nav-link w-100 text-start d-flex align-items-center gap-3 py-3 px-3 rounded-3 text-secondary border-0 bg-transparent" onClick={() => navigate("/app")}>
                                <MessageSquare size={20} />
                                <span>Analyzer</span>
                            </button>
                        </li>
                        {isAdmin && (
                            <li className="nav-item">
                                <button
                                    className={`nav-link w-100 text-start d-flex align-items-center gap-3 py-3 px-3 rounded-3 border-0 bg-transparent ${view === "users" ? "bg-primary bg-opacity-10 text-primary" : "text-secondary"}`}
                                    onClick={() => setView("users")}
                                >
                                    <Users size={20} />
                                    <span>Manage Users</span>
                                </button>
                            </li>
                        )}
                    </ul>

                    <div className="mt-auto px-2 pb-4 pt-5">
                        <div className="d-flex align-items-center gap-2 mb-3 px-2 text-muted small">
                            <ShieldCheck size={14} />
                            <span>{isAdmin ? "Admin Mode" : "User Mode"}</span>
                        </div>
                        <button
                            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
                            onClick={() => navigate("/login")}
                            style={{ borderRadius: '12px' }}
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <main className="col-md-9 ms-sm-auto col-lg-10 px-md-5 py-5">
                    {view === "dashboard" ? (
                        <>
                            <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-4">
                                <h1 className="h2 fw-bold text-white">Project Dashboard</h1>
                                <div className="btn-toolbar mb-2 mb-md-0">
                                    <button type="button" className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2 px-3 py-2 bg-dark border-secondary border-opacity-50 text-light" style={{ borderRadius: '10px' }}>
                                        <Clock size={16} />
                                        Last 7 Days
                                    </button>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="row g-4 mb-5">
                                <div className="col-md-3">
                                    <div className="card glass-card h-100 border-0 shadow-sm p-4 text-center" style={{ animation: 'none' }}>
                                        <div className="text-secondary small mb-2 text-uppercase fw-bold letter-spacing-1">Total Analysis</div>
                                        <div className="h2 mb-0 fw-bold">{stats.total}</div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card glass-card h-100 border-0 shadow-sm p-4 text-center" style={{ animation: 'none' }}>
                                        <div className="text-success small mb-2 text-uppercase fw-bold letter-spacing-1">Positive</div>
                                        <div className="h2 mb-0 fw-bold text-success">{stats.total ? Math.round((stats.positive / stats.total) * 100) : 0}%</div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card glass-card h-100 border-0 shadow-sm p-4 text-center" style={{ animation: 'none' }}>
                                        <div className="text-danger small mb-2 text-uppercase fw-bold letter-spacing-1">Negative</div>
                                        <div className="h2 mb-0 fw-bold text-danger">{stats.total ? Math.round((stats.negative / stats.total) * 100) : 0}%</div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card glass-card h-100 border-0 shadow-sm p-4 text-center" style={{ animation: 'none' }}>
                                        <div className="text-secondary small mb-2 text-uppercase fw-bold letter-spacing-1">Neutral</div>
                                        <div className="h2 mb-0 fw-bold text-secondary">{stats.total ? Math.round((stats.neutral / stats.total) * 100) : 0}%</div>
                                    </div>
                                </div>
                            </div>

                            {/* Charts Row */}
                            <div className="row g-4 mb-5">
                                <div className="col-lg-8">
                                    <div className="card glass-card border-0 shadow-sm p-4 h-100" style={{ animation: 'none' }}>
                                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                                            <TrendingUp size={18} className="text-primary" />
                                            Analysis Sentiment Trend
                                        </h5>
                                        <div style={{ height: '300px' }}>
                                            <Line
                                                data={lineData}
                                                options={{
                                                    responsive: true,
                                                    maintainAspectRatio: false,
                                                    plugins: { legend: { display: false } },
                                                    scales: {
                                                        y: { grid: { color: 'rgba(255,255,255,0.05)' }, border: { display: false } },
                                                        x: { grid: { display: false }, border: { display: false } }
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-lg-4">
                                    <div className="card glass-card border-0 shadow-sm p-4 h-100" style={{ animation: 'none' }}>
                                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                                            <BarChart3 size={18} className="text-info" />
                                            Sentiment Ratio
                                        </h5>
                                        <div className="d-flex align-items-center justify-content-center" style={{ height: '250px' }}>
                                            <Pie
                                                data={pieData}
                                                options={{
                                                    responsive: true,
                                                    maintainAspectRatio: false,
                                                    plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20 } } }
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Analyses Table */}
                            <div className="card glass-card border-0 shadow-sm overflow-hidden" style={{ animation: 'none' }}>
                                <div className="card-header bg-transparent border-secondary border-opacity-10 p-4">
                                    <h5 className="fw-bold mb-0">Recent Analyses</h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-dark table-hover mb-0 align-middle">
                                            <thead className="bg-dark bg-opacity-50">
                                                <tr className="text-secondary">
                                                    <th className="px-4 py-3 border-secondary border-opacity-10">TEXT</th>
                                                    <th className="px-4 py-3 border-secondary border-opacity-10">SENTIMENT</th>
                                                    <th className="px-4 py-3 border-secondary border-opacity-10">DATE</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {history.slice(0, 5).map((item) => (
                                                    <tr key={item._id}>
                                                        <td className="px-4 py-3 text-light border-secondary border-opacity-10">
                                                            <div className="text-truncate" style={{ maxWidth: '300px' }}>{item.text}</div>
                                                        </td>
                                                        <td className="px-4 py-3 border-secondary border-opacity-10">
                                                            <span className={`badge rounded-pill px-3 py-2 ${item.sentiment === 'POSITIVE' ? 'bg-success bg-opacity-25 text-success' :
                                                                item.sentiment === 'NEGATIVE' ? 'bg-danger bg-opacity-25 text-danger' :
                                                                    'bg-secondary bg-opacity-25 text-secondary'
                                                                }`} style={{ border: '1px solid currentColor' }}>
                                                                {item.sentiment}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-secondary small border-secondary border-opacity-10">
                                                            {new Date(item.createdAt).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        /* Admin Manage Users View */
                        <>
                            <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-4">
                                <h1 className="h2 fw-bold text-white">Manage Users</h1>
                                <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 border border-primary border-opacity-25">Admin Resource</span>
                            </div>

                            <div className="card glass-card border-0 shadow-sm overflow-hidden" style={{ animation: 'none' }}>
                                <div className="card-header bg-transparent border-secondary border-opacity-10 p-4">
                                    <h5 className="fw-bold mb-0">Registered Users</h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-dark table-hover mb-0 align-middle">
                                            <thead className="bg-dark bg-opacity-50">
                                                <tr className="text-secondary">
                                                    <th className="px-4 py-3 border-secondary border-opacity-10">EMAIL</th>
                                                    <th className="px-4 py-3 border-secondary border-opacity-10">JOINED DATE</th>
                                                    <th className="px-4 py-3 border-secondary border-opacity-10 text-end">ACTIONS</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {users.map((u) => (
                                                    <tr key={u._id}>
                                                        <td className="px-4 py-3 text-light border-secondary border-opacity-10 fw-bold">
                                                            {u.email}
                                                        </td>
                                                        <td className="px-4 py-3 text-secondary border-secondary border-opacity-10">
                                                            {new Date(u.createdAt).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-4 py-3 border-secondary border-opacity-10 text-end">
                                                            <div className="d-flex justify-content-end gap-2">
                                                                <button
                                                                    className="btn btn-sm btn-outline-info d-flex align-items-center gap-2 px-3"
                                                                    onClick={() => handleChangePassword(u._id)}
                                                                >
                                                                    <KeyRound size={14} />
                                                                    Password
                                                                </button>
                                                                <button
                                                                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-2 px-3"
                                                                    onClick={() => handleDeleteUser(u._id)}
                                                                >
                                                                    <Trash2 size={14} />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {users.length === 0 && (
                                                    <tr>
                                                        <td colSpan="3" className="text-center py-5 text-secondary opacity-50">
                                                            No users registered yet.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Dashboard;
