
import { useState } from "react";
import { ShieldCheck, User, Mail, Lock, Sprout } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        full_name: fullName,
        email,
        password,
        role: "FARMER",
      });

      navigate("/login", {
        state: { registered: true },
      });
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">

        <div className="flex justify-center mb-5">
          <div className="bg-green-600 text-white p-4 rounded-2xl">
            <ShieldCheck size={34} />
          </div>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-3xl font-bold text-slate-900">
            Join KisanSetu
          </h1>
          <p className="text-green-600 font-medium mt-1">
            Farmer Registration
          </p>
          <p className="text-sm text-slate-500 mt-3">
            Create your account for crop claim assistance.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Full Name
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <User size={18} className="text-slate-400" />
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Email Address
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Mail size={18} className="text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Password
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Lock size={18} className="text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Confirm Password
            </label>
            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Lock size={18} className="text-slate-400" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="mt-5 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="text-green-600 font-semibold hover:underline">
            Sign In
          </Link>
        </div>

        <div className="mt-7 text-center text-xs text-slate-400">
          <Sprout size={15} className="inline mr-1" />
          Secure Farmer Assistance Platform
        </div>

      </div>
    </div>
  );
}

export default Register;
