import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCurrentUser, loginUser } from "../../service/AuthService";
import { AuthContext } from "../../context/AuthContext";
import AuthLayout from "../../components/auth/AuthLayout";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";

function Login() {
  const navigate = useNavigate();

  const { setUser } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // 1. Send username and password
      const loginResponse = await loginUser(formData);

      // 2. Get JWT
      const token = loginResponse.data;

      // 3. Save JWT in browser
      localStorage.setItem("authToken", token);

      // 4. Get current logged-in user
      const userResponse = await getCurrentUser(token);

      // 5. Store user in AuthContext
      setUser(userResponse.data);

      // 6. Redirect to home
      navigate(userResponse.data.role === "ADMIN" ? "/admin" : "/");
    } catch (error) {
      setError(
        error.response?.data?.message || "Invalid username or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="card w-full max-w-md p-6 shadow-lg sm:p-10">
        <div className="mb-6 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-lg bg-primary/10 text-4xl text-primary">
            <i className="bx bx-log-in-circle"></i>
          </span>

          <h1 className="mt-4 text-2xl font-bold">Welcome Back</h1>

          <p className="text-muted">Login to continue shopping</p>
        </div>

        {error && <Alert className="mb-4">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="label">
              Username
            </label>

            <div className="relative">
              <i className="bx bx-user pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lg text-muted"></i>

              <input
                type="text"
                id="username"
                name="username"
                className="input pl-10"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="label">
              Password
            </label>

            <div className="relative">
              <i className="bx bx-lock-alt pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lg text-muted"></i>

              <input
                type="password"
                id="password"
                name="password"
                className="input pl-10"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? (
              <>
                <Spinner className="size-4" />
                Logging in...
              </>
            ) : (
              <>
                <i className="bx bx-log-in"></i>
                Login
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Register
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Login;
