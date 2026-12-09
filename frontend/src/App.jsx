import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import Home from "./pages/Homepage.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Menu from "./pages/Menu.jsx";
import Cart from "./pages/Cart.jsx";
import SushiDetails from "./pages/SushiDetails.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import "./App.css";
import DrinksPage from "./pages/DrinksPage.jsx";
import ModeratorPage from "./pages/adminpages/ModeratorPage.jsx";
import AdminPage from "./pages/adminpages/AdminPage.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { SpecialDealsProvider } from "./context/SpecialDealsContext.jsx";
import Profile from "./pages/ProfilePage.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import ComingSoonPage from "./pages/ComingSoonPage.jsx";
const App = () => (
  <LanguageProvider>
    <SpecialDealsProvider>
      <CartProvider>
        <BrowserRouter>
          <AuthProvider>
            <Header />

            <main className="main-content">
              <Routes>
                <Route index element={<Home />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route
                  path="/privacy"
                  element={
                    <ComingSoonPage
                      titleFi="Tietosuojakäytäntö"
                      titleEn="Privacy Policy"
                    />
                  }
                />
                <Route
                  path="/instagram"
                  element={
                    <ComingSoonPage titleFi="Instagram" titleEn="Instagram" />
                  }
                />
                <Route
                  path="/facebook"
                  element={
                    <ComingSoonPage titleFi="Facebook" titleEn="Facebook" />
                  }
                />
                <Route path="/menu" element={<Menu />} />
                <Route path="drinks" element={<DrinksPage />} />
                <Route path="cart" element={<Cart />} />
                <Route path="menu/:id" element={<SushiDetails />} />
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route
                  path="/register"
                  element={<AuthPage mode="register" />}
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute
                      allowedRoles={["customer", "moderator", "admin"]}
                    >
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/moderator"
                  element={
                    <ProtectedRoute allowedRoles={["moderator", "admin"]}>
                      <ModeratorPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />
                {/* <Route path="login" element={<Login />} />   */}
                {/* <Route path="profile" element={<Profile />} /> */}
              </Routes>
            </main>

            <Footer />
          </AuthProvider>
        </BrowserRouter>
      </CartProvider>
    </SpecialDealsProvider>
  </LanguageProvider>
);

export default App;
