
import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import ComingSoon from "./pages/ComingSoon";

// import Orders from './pages/Orders'; 
import AdminOrders from './pages/AdminOrders'; 
import AdminCarts from './pages/AdminCarts';


export default function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Layout />}>
          <Route index element={<Dashboard />} />

          {/* Products Management */}
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<AddProduct />} />
          <Route path="products/:id/edit" element={<EditProduct />} />

          {/* Other Dashboard Pages */}
          <Route path="settings" element={<ComingSoon title="Settings" />} />
          
          {/* 👈 Replaced ComingSoon with your Orders component */}
          {/* <Route path="orders" element={<Orders />} />  */}
          <Route path="orders" element={<AdminOrders />} /> 
          
          <Route path="users" element={<ComingSoon title="Users" />} />
          <Route path="carts" element={<AdminCarts />} />
        </Route>
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
