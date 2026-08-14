import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'https://student-app-backend-yicp.onrender.com';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || null);

  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', program: '', grade: '' });
  const [editingId, setEditingId] = useState(null); 

  const [nasa, setNasa] = useState(null);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    const fetchNasa = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/nasa`);
        setNasa(response.data);
      } catch (err) {
        setApiError('Failed to load external API data.');
      }
    };
    fetchNasa();
  }, []);

  useEffect(() => {
    if (token) fetchStudents();
  }, [token]);

  const handleRegister = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/auth/register`, { email, password });
      setStatus('Registration successful! You can now log in.');
    } catch (err) {
      setStatus('Registration failed: ' + (err.response?.data?.error || 'Server error'));
    }
  };

  const handleLogin = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userRole', response.data.user.role);
      
      setToken(response.data.token); 
      setUserRole(response.data.user.role);
      
      setStatus('Login successful!');
    } catch (err) {
      setStatus('Login failed: ' + (err.response?.data?.error || 'Server error'));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole'); 
    setToken(null);
    setUserRole(null);
    setStudents([]);
    setStatus('Logged out successfully.');
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (err) {
      setStatus('Failed to fetch students.');
    }
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/api/students/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStatus('Student updated!');
      } else {
        await axios.post(`${API_BASE_URL}/api/students`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStatus('Student saved!');
      }
      setFormData({ firstName: '', lastName: '', program: '', grade: '' });
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      setStatus('Failed to save student.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus('Student deleted!');
      fetchStudents();
    } catch (err) {
      setStatus('Failed to delete student.');
    }
  };

  return (
    <div className="App" style={{ padding: '20px' }}>
      <h1>Student Management System</h1>
      {status && <p style={{ color: 'blue' }}>{status}</p>}

      <div style={{ background: '#f4f4f4', padding: '15px', marginBottom: '20px', borderRadius: '8px' }}>
        <h3>🚀 NASA Astronomy Picture of the Day</h3>
        {apiError && <p style={{ color: 'red' }}>{apiError}</p>}
        {nasa ? (
          <div>
            <p><strong>{nasa.title}</strong></p>
            <img src={nasa.url} alt="space" style={{ width: '100%', maxWidth: '300px' }} />
          </div>
        ) : <p>Loading space data...</p>}
      </div>

      {!token ? (
        <div>
          <h2>Login / Register</h2>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleRegister}>Register</button>
        </div>
      ) : (
        <div>
          <button onClick={handleLogout} style={{ marginBottom: '20px' }}>Logout</button>
          
          <h2>Manage Students</h2>
          
          {userRole === 'admin' ? (
            <form onSubmit={handleSaveStudent}>
              <input required placeholder="First Name" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
              <input required placeholder="Last Name" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
              <input required placeholder="Program" value={formData.program} onChange={(e) => setFormData({...formData, program: e.target.value})} />
              <input required placeholder="Grade" value={formData.grade} onChange={(e) => setFormData({...formData, grade: e.target.value})} />
              <button type="submit">{editingId ? 'Update' : 'Save'}</button>
            </form>
          ) : (
            <p style={{ fontStyle: 'italic', color: 'gray' }}>You are viewing in read-only mode.</p>
          )}

          <h3>Enrolled Students</h3>
          <ul>
            {students.map((student) => (
              <li key={student._id} style={{ marginBottom: '10px' }}>
                {student.firstName} {student.lastName} - {student.program}
                
                {userRole === 'admin' && (
                  <>
                    <button onClick={() => setEditingId(student._id)} style={{ marginLeft: '10px' }}>Edit</button>
                    <button onClick={() => handleDelete(student._id)} style={{ marginLeft: '5px', color: 'red' }}>Delete</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
