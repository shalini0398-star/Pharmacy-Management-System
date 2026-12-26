import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import "boxicons/css/boxicons.min.css";

import { RouterProvider } from 'react-router-dom';
import AuthProvider from './context/AuthContext';
import CartProvider from './context/CartContext';
import router from './routes/router';
import './service/setupAxios';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </StrictMode>
)
