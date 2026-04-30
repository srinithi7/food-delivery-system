import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ApiStatus from './components/ApiStatus';
import Home from './pages/Home';
import Orders from './pages/Orders';
import SoapDemo from './pages/SoapDemo';

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/soap" element={<SoapDemo />} />
        </Routes>
      </main>
      <ApiStatus />
    </div>
  );
}

export default App;
