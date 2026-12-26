import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import Cart from "../pages/cart/Cart";
import Home from "../pages/home/Home";
import Login from "../pages/login/Login";
import Orders from "../pages/orders/Orders";
import OrderSuccess from "../pages/orderSuccess/OrderSuccess";
import ProductDetails from "../pages/productDetails/ProductDetails";
import Products from "../pages/products/Products";
import Register from "../pages/register/Register";
import PublicRouter from "./PublicRouter";
import Checkout from "../pages/checkout/Checkout";
import NotFound from "../pages/notFound/NotFound";
import Categories from "../pages/categories/Categories";
import About from "../pages/about/About";
import Contact from "../pages/contact/Contact";
import Profile from "../pages/profile/Profile";
import RouteError from "../pages/notFound/RouteError";
import AdminRoute from "../components/admin/AdminRoute";
import AdminLayout from "../pages/admin/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminOrders from "../pages/admin/AdminOrders";
import AdminMessages from "../pages/admin/AdminMessages";



// exported separately so the routes can also be tested without a browser
export const routes = [
  {
    path: "/",
    element: <App />,
    errorElement: <RouteError />,

    children: [
      {
        index: true,
        element: <Home />,
      },

      {
        path: "products",
        element: <Products />,
      },

      {
        path: "products/:id",
        element: <ProductDetails />,
      },
         {
        path: "cart",
        element: <Cart />,
      },

      {
  path: "checkout",
  element: <Checkout />,
},
       {
        path: "order-success/:id",
        element: <OrderSuccess />,
      },

        {
          path: "orders",
          element: <Orders />,
        },

        {
          path: "categories",
          element: <Categories />,
        },

        {
          path: "about",
          element: <About />,
        },

        {
          path: "contact",
          element: <Contact />,
        },

        {
          path: "profile",
          element: <Profile />,
        },

        {
          path: "*",
          element: <NotFound />,
        },


    ],
  },

  // Login and Register: stand-alone pages, no navbar and no footer
  {
    path: "/login",
    element: (
      <PublicRouter>
        <Login />
      </PublicRouter>
    ),
    errorElement: <RouteError />,
  },

  {
    path: "/register",
    element: (
      <PublicRouter>
        <Register />
      </PublicRouter>
    ),
    errorElement: <RouteError />,
  },

  // Admin panel: its own layout (sidebar), no storefront navbar / footer
  {
    path: "/admin",
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "products", element: <AdminProducts /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "messages", element: <AdminMessages /> },
    ],
  },
];

const router = createBrowserRouter(routes);

export default router;