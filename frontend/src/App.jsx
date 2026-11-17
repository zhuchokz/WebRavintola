import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './LanguageContext.jsx';
import Home from './Homepage.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Menu from './Menu.jsx';
import Cart from './Cart.jsx';
import SushiDetails from './SushiDetails.jsx';
import './css/App.css';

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
