import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const endpoint = isRegistering ? "register" : "login";
            const res = await axios.post(`http://127.0.0.1:5000/api/auth/${endpoint}`, {
                email,
                password,
            });

            if (!isRegistering) {
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("userEmail", res.data.email);
                navigate("/dashboard");
            } else {

                alert("Account created! Please sign in.");
                setIsRegistering(false);
            }
        } catch (err) {
            if (err.response) {
                setError(err.response.data?.error || `Server Error: ${err.response.status}`);
            } else if (err.request) {
                setError("Cannot connect to server. Please ensure the backend is running on port 5000.");
            } else {
                setError(`Error: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-5">
                    <div className="card border-0 shadow-lg" style={{ background: 'rgba(255, 255, 255, 0.9)', borderRadius: '24px', backdropFilter: 'blur(10px)' }}>

                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <img
                                    src="/logo.png"
                                    alt="Sentix AI Logo"
                                    style={{ width: '80px', height: '80px', borderRadius: '20px', objectFit: 'cover' }}
                                    className="shadow-sm mb-2"
                                />
                            </div>
                            <h1 className="gradient-text mb-4 text-center">
                                {isRegistering ? "Create Account" : "Welcome Back"}
                            </h1>

                            <p className="text-muted text-center mb-5">
                                {isRegistering
                                    ? "Sign up to start analyzing sentiments."
                                    : "Please sign in to continue analyzing sentiments."}
                            </p>

                            {error && <div className="alert alert-danger mb-4 py-2 small">{error}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-4">
                                    <label className="form-label fw-semibold" style={{ color: 'black' }}>Email Address</label>

                                    <input
                                        type="email"
                                        className="form-control form-control-lg border-secondary"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        style={{ borderRadius: '12px', color: 'black', backgroundColor: '#f8f9fa' }}
                                    />
                                </div>
                                <div className="mb-5">
                                    <label className="form-label fw-semibold" style={{ color: 'black' }}>Password</label>

                                    <input
                                        type="password"
                                        className="form-control form-control-lg border-secondary"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        style={{ borderRadius: '12px', color: 'black', backgroundColor: '#f8f9fa' }}
                                    />

                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-lg w-100 fw-bold text-white shadow py-3"
                                    disabled={loading}
                                    style={{
                                        background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
                                        border: 'none',
                                        borderRadius: '12px'
                                    }}
                                >
                                    {loading ? (
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                    ) : (
                                        isRegistering ? "Sign Up" : "Sign In"
                                    )}
                                </button>
                            </form>

                            <div className="mt-4 text-center">
                                <p className="text-muted small">
                                    {isRegistering ? "Already have an account?" : "Don't have an account?"}
                                    <button
                                        className="btn btn-link text-info text-decoration-none fw-semibold p-0 ms-1 border-0"
                                        onClick={() => setIsRegistering(!isRegistering)}
                                        style={{ verticalAlign: 'baseline' }}
                                    >
                                        {isRegistering ? "Sign In" : "Create one"}
                                    </button>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
