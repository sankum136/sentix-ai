import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { LayoutDashboard, MessageSquare, TrendingUp } from 'lucide-react';

function Sentiment() {
    const [text, setText] = useState("");
    const navigate = useNavigate();

    const [result, setResult] = useState("");
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    const analyze = async () => {
        if (!text) return;
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post("http://127.0.0.1:5000/api/sentiment", {
                text,
            }, {
                headers: { Authorization: token }
            });
            setResult(res.data.sentiment);

            setText("");
            loadHistory();
        } catch (err) {
            console.error("Analysis failed:", err);
        } finally {
            setLoading(false);
        }
    };

    const loadHistory = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("http://127.0.0.1:5000/api/sentiment", {
                headers: { Authorization: token }
            });
            setHistory(res.data);

        } catch (err) {
            console.error("Failed to load history:", err);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const getBadgeClass = (sentiment) => {
        switch (sentiment) {
            case "POSITIVE": return "bg-success bg-opacity-25 text-success";
            case "NEGATIVE": return "bg-danger bg-opacity-25 text-danger";
            case "NEUTRAL": return "bg-secondary bg-opacity-25 text-secondary";
            default: return "bg-primary";
        }
    };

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
                            <button className="nav-link w-100 text-start d-flex align-items-center gap-3 py-3 px-3 rounded-3 text-secondary border-0 bg-transparent" onClick={() => navigate("/dashboard")}>
                                <LayoutDashboard size={20} />
                                <span>Dashboard</span>
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className="nav-link active w-100 text-start d-flex align-items-center gap-3 py-3 px-3 rounded-3 bg-primary bg-opacity-10 text-primary border-0" onClick={() => navigate("/app")}>
                                <MessageSquare size={20} />
                                <span>Analyzer</span>
                            </button>
                        </li>
                    </ul>

                    <div className="mt-auto px-2 pb-4 pt-5">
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
                    <div className="row justify-content-center">
                        <div className="col-md-10">

                            <div className="card glass-card border-0 shadow-lg">
                                <div className="card-body p-5">
                                    <h1 className="gradient-text mb-2 text-center">Sentiment Analysis</h1>
                                    <p className="text-muted text-center mb-4">
                                        Enter text below to analyze its emotional tone using AI.
                                    </p>

                                    <div className="mb-4">
                                        <textarea
                                            className="form-control form-control-lg bg-dark text-white border-secondary"
                                            rows="4"
                                            placeholder="How are you feeling today?"
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            style={{ borderRadius: '12px' }}
                                        />
                                    </div>

                                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-5">
                                        <button
                                            className="btn btn-lg px-4 fw-bold text-white shadow"
                                            onClick={analyze}
                                            disabled={loading || !text}
                                            style={{
                                                background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
                                                border: 'none',
                                                borderRadius: '12px'
                                            }}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Analyzing...
                                                </>
                                            ) : (
                                                "Analyze Sentiment"
                                            )}
                                        </button>

                                        {result && (
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="text-secondary fw-semibold">Result:</span>
                                                <span className={`badge rounded-pill ${getBadgeClass(result)} px-3 py-2 fs-6`} style={{ border: '1px solid currentColor' }}>
                                                    {result}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-5">
                                        <h3 className="h5 fw-bold mb-4">Recent History</h3>
                                        <div className="list-group list-group-flush bg-transparent">
                                            {history.length === 0 ? (
                                                <div className="text-center py-4 border rounded secondary-text" style={{ borderStyle: 'dashed !important' }}>
                                                    <p className="mb-0 opacity-50 italic">No history yet.</p>
                                                </div>
                                            ) : (
                                                history.map((item) => (
                                                    <div key={item._id} className="list-group-item bg-transparent border-secondary border-opacity-25 px-0 py-3 d-flex justify-content-between align-items-center">
                                                        <span className={`history-text ${item.sentiment === 'POSITIVE' ? 'text-success' : item.sentiment === 'NEGATIVE' ? 'text-danger' : 'text-light'} opacity-75`}>
                                                            {item.text}
                                                        </span>
                                                        <span className={`badge rounded-pill ${getBadgeClass(item.sentiment)}`} style={{ border: '1px solid currentColor' }}>
                                                            {item.sentiment}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Sentiment;
