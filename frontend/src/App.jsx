import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext.jsx';
import Home from './pages/Homepage.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Menu from './pages/Menu.jsx';
import Cart from './pages/Cart.jsx';
import SushiDetails from './pages/SushiDetails.jsx';
import './App.css';

const App = () => (
  <LanguageProvider>
    <BrowserRouter>
      <Header />

      <main className="main-content">
        <Routes>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="cart" element={<Cart />} />
          <Route path="menu/:id" element={<SushiDetails />} />
          {/* <Route path="login" element={<Login />} />   */}
          {/* <Route path="profile" element={<Profile />} /> */}
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  </LanguageProvider >

);

export default App;
