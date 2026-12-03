import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext.jsx';
import Home from './pages/Homepage.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Menu from './pages/Menu.jsx';
import Cart from './pages/Cart.jsx';
import SushiDetails from './pages/SushiDetails.jsx';
import AuthPage from './pages/AuthPage.jsx';
import './App.css';
import DrinksPage from './pages/DrinksPage.jsx';
import ModeratorPage from './pages/adminpages/ModeratorPage.jsx';
import AdminPage from './pages/adminpages/AdminPage.jsx';
import { SpecialDealsProvider } from './context/SpecialDealsContext.jsx';
const App = () => (
  <LanguageProvider>
    <SpecialDealsProvider>

      <BrowserRouter>
        <Header />

        <main className="main-content">
          <Routes>
            <Route index element={<Home />} />

            <Route path="/menu" element={<Menu />} />
            <Route path="drinks" element={<DrinksPage />} />
            <Route path="cart" element={<Cart />} />
            <Route path="menu/:id" element={<SushiDetails />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/moderator" element={<ModeratorPage />} />
            <Route path="/admin" element={<AdminPage />} />
            {/* <Route path="login" element={<Login />} />   */}
            {/* <Route path="profile" element={<Profile />} /> */}
          </Routes>
        </main>

        <Footer />
      </BrowserRouter>
    </SpecialDealsProvider>

  </LanguageProvider >

);

export default App;
