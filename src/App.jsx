import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './App.css';

function App() {
  // 1. STATE LƯU TRỮ THÔNG TIN TÀI KHOẢN (Lấy từ bộ nhớ trình duyệt nếu có)
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userId, setUserId] = useState(localStorage.getItem('userId') || '');
  const [fullName, setFullName] = useState(localStorage.getItem('fullName') || '');

  // 2. STATE CHO FORM ĐĂNG NHẬP / ĐĂNG KÝ
  const [isLoginView, setIsLoginView] = useState(true); // true = Đang ở form Đăng nhập, false = Form Đăng ký
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  
  // 3. STATE DỮ LIỆU Y TẾ
  const [healthData, setHealthData] = useState([]);

  // ==========================================
  // HÀM XỬ LÝ ĐĂNG KÝ
  // ==========================================
  const handleRegister = async (e) => {
    e.preventDefault(); // Ngăn load lại trang
    try {
      await axios.post('https://server-rzzz.onrender.com/api/register', {
        username: username,
        password: password,
        fullName: registerName
      });
      alert('Tạo tài khoản thành công! Vui lòng đăng nhập.');
      setIsLoginView(true); // Chuyển về màn hình đăng nhập
    } catch (error) {
      alert(error.response?.data?.error || 'Lỗi đăng ký');
    }
  };

  // ==========================================
  // HÀM XỬ LÝ ĐĂNG NHẬP
  // ==========================================
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('https://server-rzzz.onrender.com/api/login', { username, password });
      
      const userToken = response.data.token;
      const uid = response.data.userId;
      const name = response.data.fullName;

      // Lưu vào State để đổi giao diện
      setToken(userToken);
      setUserId(uid);
      setFullName(name);

      // Lưu vào LocalStorage để F5 không bị mất đăng nhập
      localStorage.setItem('token', userToken);
      localStorage.setItem('userId', uid);
      localStorage.setItem('fullName', name);
    } catch (error) {
      alert(error.response?.data?.error || 'Sai tài khoản hoặc mật khẩu!');
    }
  };

  // ==========================================
  // HÀM ĐĂNG XUẤT
  // ==========================================
  const handleLogout = () => {
    setToken('');
    setUserId('');
    setFullName('');
    localStorage.clear(); // Xóa sạch bộ nhớ
    setHealthData([]); // Xóa trắng biểu đồ
  };

  // ==========================================
  // LẤY DỮ LIỆU (CHỈ KHI ĐÃ ĐĂNG NHẬP)
  // ==========================================
  useEffect(() => {
    // Nếu chưa đăng nhập thì không làm gì cả
    if (!token || !userId) return;

    const fetchData = async () => {
      try {
        // GỌI API THEO USER ID ĐỂ LẤY ĐÚNG DỮ LIỆU CỦA NGƯỜI NÀY
        const response = await axios.get(`https://server-rzzz.onrender.com/api/data/${userId}?t=${new Date().getTime()}`);
        setHealthData(response.data);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      }
    };

    fetchData(); // Lấy lần đầu
    const interval = setInterval(fetchData, 3000); // Tự động lấy mỗi 3 giây
    
    return () => clearInterval(interval);
  }, [token, userId]);


  // ==========================================
  // GIAO DIỆN 1: KHI CHƯA ĐĂNG NHẬP (HIỆN FORM)
  // ==========================================
  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <h2>{isLoginView ? '👋 ĐĂNG NHẬP' : '📝 ĐĂNG KÝ TÀI KHOẢN'}</h2>
          
          <form onSubmit={isLoginView ? handleLogin : handleRegister}>
            {!isLoginView && (
              <input 
                type="text" 
                placeholder="Họ và tên của bạn" 
                value={registerName} 
                onChange={(e) => setRegisterName(e.target.value)} 
                required 
              />
            )}
            <input 
              type="text" 
              placeholder="Tên đăng nhập" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Mật khẩu" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
            <button type="submit" className="btn-primary">
              {isLoginView ? 'Đăng Nhập' : 'Tạo Tài Khoản'}
            </button>
          </form>

          <p className="toggle-text" onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? 'Chưa có tài khoản? Đăng ký ngay!' : 'Đã có tài khoản? Quay lại đăng nhập'}
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // GIAO DIỆN 2: KHI ĐÃ ĐĂNG NHẬP (HIỆN DASHBOARD)
  // ==========================================
  const chartData = [...healthData].reverse().map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    bpm: item.bpm,
    spo2: item.spo2
  }));

  return (
    <div className="dashboard-container">
      <header className="header">
        <h1>🏥 Hệ Thống Giám Sát Sức Khỏe IoT</h1>
        <div className="user-info">
          <p>Xin chào, <strong>{fullName}</strong></p>
          <button onClick={handleLogout} className="btn-logout">Đăng Xuất</button>
        </div>
      </header>

      {/* BIỂU ĐỒ */}
      <div className="chart-wrapper">
        <h2>📈 Đồ thị Nhịp tim & SpO2</h2>
        <div style={{ width: '100%', height: 350 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="bpm" name="Nhịp tim" stroke="#e74c3c" strokeWidth={3} />
              <Line type="monotone" dataKey="spo2" name="SpO2" stroke="#3498db" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BẢNG DỮ LIỆU */}
      <div className="table-wrapper">
        <table className="health-table">
          <thead>
            <tr>
              <th>Thời gian đo</th>
              <th>Nhịp tim (BPM)</th>
              <th>SpO2 (%)</th>
              <th>Cảnh báo</th>
            </tr>
          </thead>
          <tbody>
            {healthData.map((item, index) => (
              <tr key={index}>
                <td>{new Date(item.timestamp).toLocaleTimeString()}</td>
                <td style={{ color: (item.bpm < 60 || item.bpm > 100) ? 'red' : '#27ae60', fontWeight: 'bold' }}>{item.bpm}</td>
                <td style={{ color: item.spo2 < 95 ? 'red' : '#2980b9', fontWeight: 'bold' }}>{item.spo2}%</td>
                <td style={{ color: item.isDrowsy ? 'red' : 'green', fontWeight: 'bold' }}>
                  {item.isDrowsy ? '⚠️ NGỦ GẬT' : '✅ Tỉnh táo'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;