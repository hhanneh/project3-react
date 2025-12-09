// src/App.jsx
import { useState } from "react";
import axios from "axios";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApi } from "./hooks/useApi";
import "bootstrap/dist/css/bootstrap.min.css";

// ==========================================
// COMPONENT 1: LOGIN FORM
// ==========================================
function Login({ handleLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  const API = import.meta.env.VITE_API_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint = isRegister ? "/api/register" : "/api/login";
    
    try {
      const res = await axios.post(`${API}${endpoint}`, { email, password });
      
      if (!isRegister) {
        // Kutsutaan App-komponentin funktiota, joka tallentaa tiedot
        handleLogin(res.data.token, res.data.user?.email);
      } else {
        setIsRegister(false);
        alert("Registration successful! Please login.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "400px" }}>
      <div className="card shadow">
        <div className="card-body">
          <h2 className="text-center mb-4">{isRegister ? "Register" : "Login"}</h2>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <input className="form-control" type="email" placeholder="Email"
                value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="mb-3">
              <input className="form-control" type="password" placeholder="Password"
                value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button className="btn btn-primary w-100">
              {isRegister ? "Sign Up" : "Sign In"}
            </button>
          </form>
          <button className="btn btn-link w-100 mt-2" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "Already have account? Login" : "Need account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENT 2: DASHBOARD (MAIN APP)
// ==========================================
function Dashboard({ token, userEmail, handleLogout }) {
  const { data: items, loading, error, create, remove } = useApi("/api/items", token);
  
  // Statet lomakkeelle ja haulle
  const [newTitle, setNewTitle] = useState("");
  const [newCode, setNewCode] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    create({ title: newTitle, code: newCode }); 
    setNewTitle(""); 
    setNewCode("");
  };

  // --- KORJATTU SUODATUSLOGIIKKA ---
  // Käyttää (item.title || "") varmistaakseen ettei sovellus kaadu tyhjiin arvoihin
  const filteredItems = items.filter(item => {
    const term = searchTerm.toLowerCase();
    const title = (item.title || "").toLowerCase();
    const code = (item.code || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    
    return title.includes(term) || code.includes(term) || desc.includes(term);
  });

  return (
    <div>
      {/* NAVBAR */}
      <nav className="navbar navbar-dark bg-dark px-3 mb-4">
        <span className="navbar-brand">Code Snippet Library</span>
        <div className="d-flex align-items-center">
           <span className="text-light me-3 small d-none d-md-inline">
             Logged in as: <strong>{userEmail || "User"}</strong>
           </span>
           <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
      
      <div className="container">
        <div className="row">
          
          {/* VASEN: LISÄYS-LOMAKE */}
          <div className="col-md-4 mb-4">
            <div className="card p-3 shadow-sm sticky-top" style={{ top: "20px", zIndex: 1 }}>
              <h4>Add New Item</h4>
              <form onSubmit={handleAdd}>
                <div className="mb-2">
                  <label className="form-label text-muted small">Title</label>
                  <input 
                    className="form-control" 
                    placeholder="Enter title..."
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)} 
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small">Description / Note</label>
                  <textarea 
                    className="form-control" 
                    placeholder="Write details here..."
                    rows="3"
                    value={newCode} 
                    onChange={e => setNewCode(e.target.value)} 
                  />
                </div>
                <button className="btn btn-success w-100" disabled={loading}>
                  {loading ? (
                     <span><span className="spinner-border spinner-border-sm me-2"></span>Saving...</span>
                  ) : "Add Item"}
                </button>
              </form>
            </div>
          </div>

          {/* OIKEA: LISTA */}
          <div className="col-md-8">
            <div className="d-flex justify-content-between align-items-center mb-3">
               <h4>Your Items</h4>
               <span className="badge bg-secondary">{filteredItems.length} items</span>
            </div>

            {/* HAKUKENTTÄ */}
            <div className="mb-4">
               <input 
                 type="text" 
                 className="form-control" 
                 placeholder="🔍 Search by title or description..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
            </div>

            {/* VIRHEILMOITUS */}
            {error && (
               <div className="alert alert-danger d-flex align-items-center" role="alert">
                 ⚠️ <strong>Error:</strong> &nbsp; {error}
               </div>
            )}
            
            {/* LATAUS-SPINNERI */}
            {loading && items.length === 0 && (
               <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2 text-muted">Fetching data...</p>
               </div>
            )}

            {/* LISTA (Käytetään filteredItems!) */}
            <div className="list-group shadow-sm">
              {filteredItems.map(item => (
                <div key={item._id} className="list-group-item d-flex justify-content-between align-items-start p-3">
                  <div className="me-auto" style={{ overflow: "hidden" }}>
                    <div className="fw-bold fs-5">
                      {item.title || "Untitled"}
                    </div>
                    <div className="text-muted small mt-1" style={{ whiteSpace: 'pre-wrap' }}>
                      {item.code || item.description || "No details."}
                    </div>
                    <small style={{ fontSize: '0.75rem', color: '#ccc' }}>
                      ID: {item._id}
                    </small>
                  </div>
                  <button className="btn btn-outline-danger btn-sm ms-3" onClick={() => remove(item._id)}>
                    Delete
                  </button>
                </div>
              ))}
              
              {/* Jos haku ei tuota tuloksia */}
              {!loading && filteredItems.length === 0 && (
                <div className="list-group-item text-center text-muted py-4">
                  {searchTerm ? "No matches found." : "No items found. Create one!"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENT 3: MAIN LAYOUT
// ==========================================
function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [userEmail, setUserEmail] = useState(localStorage.getItem("email") || "");

  const handleLogin = (newToken, email) => {
    setToken(newToken);
    setUserEmail(email);
    localStorage.setItem("token", newToken);
    localStorage.setItem("email", email);
  };

  const handleLogout = () => {
    setToken("");
    setUserEmail("");
    localStorage.removeItem("token");
    localStorage.removeItem("email");
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          !token ? 
            <Navigate to="/login" /> : 
            <Dashboard token={token} userEmail={userEmail} handleLogout={handleLogout} />
        } />
        <Route path="/login" element={
          token ? 
            <Navigate to="/" /> : 
            <Login handleLogin={handleLogin} />
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;