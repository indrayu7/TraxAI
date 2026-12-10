import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight } from "lucide-react";
import axiosInstance from "../api/axios";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post("/auth/register", formData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] text-sm font-semibold text-white">
            T
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#09090B]">
            Create your TraxAI account
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-[#09090B] underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-6">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#DC2626]">
              <AlertCircle size={15} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-xs font-medium text-[#09090B]"
              >
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Alex Morgan"
                className="w-full rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#09090B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-medium text-[#09090B]"
              >
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#09090B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-medium text-[#09090B]"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#09090B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F172A]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "Creating account..." : "Create account"}</span>
              {!loading && <ArrowRight size={15} strokeWidth={1.75} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
