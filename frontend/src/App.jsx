import React from 'react';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Homepage.jsx';
import Header from './Header.jsx';
const App = () => (
  <BrowserRouter>
      <Header /> 
    <Routes>
      <Route index element={<Home />} />
      {/* <Route path="menu" element={<Menu />} /> */}
      {/* <Route path="cart" element={<Cart />} /> */}
      {/* <Route path="login" element={<Login />} />   */}
      {/* <Route path="profile" element={<Profile />} /> */}


    </Routes>
  </BrowserRouter>
);

export default App;
