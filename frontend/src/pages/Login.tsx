
import { useState } from "react";
import { ShieldCheck, Sprout, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
    } catch {
      setError("Invalid email or password. Please try again.");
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

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            KisanSetu
          </h1>
          <p className="text-green-600 font-medium mt-1">
            Crop Claim Guardian
          </p>
          <p className="text-sm text-slate-500 mt-3">
            Protecting farmers through timely claim assistance.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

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
                placeholder="Enter your password"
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
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="mt-5 text-center">
         <p className="text-sm text-slate-500">
           Don't have an account?
         </p>

          <button
           type="button"
           onClick={() => window.location.href = "/register"}
           className="text-green-600 font-semibold hover:underline mt-1"
          >
            Create Farmer Account
          </button>
        </div>
        <div className="mt-7 text-center text-xs text-slate-400">
          <Sprout size={15} className="inline mr-1" />
          Secure Farmer Assistance Platform
        </div>

      </div>
    </div>
  );
}

export default Login;
