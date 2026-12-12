
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  FileText,
  CloudRain,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  RefreshCw,
  AlertTriangle,
  Upload,
} from "lucide-react";

import { useAuth } from "./context/AuthContext";
import api from "./api";
import Register from "./pages/Register";
import Login from "./pages/Login";


interface Farmer {
  id: string;
  full_name: string;
  phone?: string | null;
  state: string;
  district: string;
  village: string;
  crop: string | null;
  land_area?: string | null;
  consent_given: boolean;
  notification_consent: boolean;
}


interface Claim {
  id: string;
  farmer_name: string;
  village: string;
  crop: string;
  loss_category: string;
  deadline: string | null;
  deadline_status: string;
  claim_status: string;
  priority_score: number;
}

function getError(error: any) {
  return (
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong."
  );
}

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/farmers", label: "Farmers", icon: Users },
  { to: "/claims", label: "Crop Claims", icon: FileText },
  { to: "/disaster-radar", label: "Disaster Radar", icon: CloudRain },
  { to: "/evidence", label: "Evidence Locker", icon: ShieldCheck },
];

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api.get("/farmers/me")
      .then((res) => setFarmer(res.data))
      .catch(() => setFarmer(null));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-slate-950 text-white flex-col p-6">

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-green-500 p-2 rounded-xl">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold">KisanSetu</h1>
            <p className="text-xs text-slate-400">Crop Claim Guardian</p>
          </div>
        </div>

        <p className="text-xs uppercase text-slate-500 mb-3">
          Main Menu
        </p>

        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl p-3 ${
                    isActive
                      ? "bg-green-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={19} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-slate-800 pt-5">
          <p className="text-sm font-semibold">
            {farmer?.full_name || user?.full_name || "Farmer"}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {user?.role || "FARMER"}
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">

        {/* HEADER */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex justify-between items-center">

          <div className="flex items-center gap-3">

            {/* MOBILE HAMBURGER BUTTON */}
            <button
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                KisanSetu
              </h2>
              <p className="text-sm text-slate-500">
                Crop Claim Guardian
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm font-semibold text-slate-700">
              {farmer?.full_name || user?.full_name || "Farmer"}
            </span>

            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-semibold"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 text-white p-4 space-y-2">

            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="text-green-400" />
              <span className="font-bold">Main Menu</span>
            </div>

            {links.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl p-3 ${
                      isActive
                        ? "bg-green-600 text-white"
                        : "text-slate-300 hover:bg-slate-800"
                    }`
                  }
                >
                  <Icon size={19} />
                  {link.label}
                </NavLink>
              );
            })}

            <div className="border-t border-slate-700 pt-3 mt-3">
              <p className="text-sm font-semibold">
                {farmer?.full_name || user?.full_name || "Farmer"}
              </p>
              <p className="text-xs text-slate-400">
                {user?.role || "FARMER"}
              </p>
            </div>
          </div>
        )}

        {/* PAGE CONTENT */}
        <div className="p-5 md:p-8">
          {children}
        </div>

      </main>
    </div>
  );
}

function Dashboard() {
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [farmerRes, claimsRes] = await Promise.all([
        api.get("/farmers/me"),
        api.get("/claims/"),
      ]);

      setFarmer(farmerRes.data);

      const data = claimsRes.data;
      setClaims(
        Array.isArray(data) ? data : data?.id ? [data] : []
      );
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const pending = claims.filter((c) =>
    ["DRAFT", "PENDING", "IN_PROGRESS"].includes(
      c.claim_status?.toUpperCase()
    )
  ).length;

  return (
    <div className="space-y-7">

      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500">Welcome to KisanSetu</p>
      </div>

      <button
        onClick={loadData}
        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
      >
        <RefreshCw size={16} /> Refresh Data
      </button>

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg">{error}</p>
      )}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <section className="bg-white border rounded-2xl p-5">
            <h3 className="font-bold text-lg mb-4">Farmer Profile</h3>

            {farmer ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  ["Farmer Name", farmer.full_name],
                  ["State", farmer.state],
                  ["District", farmer.district],
                  ["Village", farmer.village],
                  ["Crop", farmer.crop],
                  ["Consent", farmer.consent_given ? "Given" : "Not Given"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="font-semibold">{value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>Farmer profile not found.</p>
            )}
          </section>

          <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[
              { title: "Total Farmers", value: farmer ? 1 : 0, icon: Users },
              { title: "Crop Claims", value: claims.length, icon: FileText },
              { title: "Pending Claims", value: pending, icon: RefreshCw },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="bg-white border rounded-2xl p-5">
                  <Icon className="text-green-600 mb-3" size={24} />
                  <p className="text-slate-500 text-sm">{item.title}</p>
                  <p className="text-3xl font-bold">{item.value}</p>
                </div>
              );
            })}
          </section>

          <section className="bg-white border rounded-2xl p-5">
            <h3 className="font-bold mb-4">Recent Crop Claims</h3>

            {claims.length === 0 ? (
              <p className="text-slate-500">No crop claims found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="p-3">Farmer</th>
                      <th className="p-3">Crop</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Priority</th>
                    </tr>
                  </thead>

                  <tbody>
                    {claims.map((claim) => (
                      <tr key={claim.id} className="border-b">
                        <td className="p-3">{claim.farmer_name}</td>
                        <td className="p-3">{claim.crop}</td>
                        <td className="p-3">{claim.claim_status}</td>
                        <td className="p-3">{claim.priority_score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function FarmersPage() {
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    state: "",
    district: "",
    village: "",
    crop: "",
    land_area: "",
    consent_given: false,
    notification_consent: false,
  });

  async function loadFarmer() {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/farmers/me");
      setFarmer(res.data);
      setForm({
        full_name: res.data.full_name || "",
        phone: res.data.phone || "",
        state: res.data.state || "",
        district: res.data.district || "",
        village: res.data.village || "",
        crop: res.data.crop || "",
        land_area: res.data.land_area || "",
        consent_given: res.data.consent_given ?? false,
        notification_consent: res.data.notification_consent ?? false,
      });
      setEditing(false);
    } catch (err: any) {
      setFarmer(null);

      if (err.response?.status === 404) {
        setEditing(true);
        setError("");
      } else {
        setError(getError(err));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFarmer();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, checked, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    if (!form.consent_given) {
      setError("Please provide consent before creating your profile.");
      setSaving(false);
      return;
    }

    try {
      const payload = {
        ...form,
        notification_consent: form.consent_given
          ? form.notification_consent
          : false,
      };

      const res = farmer
        ? await api.patch("/farmers/me", payload)
        : await api.post("/farmers/", payload);

      setFarmer(res.data);
      setEditing(false);
      setMessage(
        farmer
          ? "Farmer profile updated successfully!"
          : "Farmer profile created successfully!"
      );
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    { label: "Full Name", name: "full_name", required: true },
    { label: "Phone Number", name: "phone" },
    { label: "State", name: "state", required: true },
    { label: "District", name: "district", required: true },
    { label: "Village", name: "village", required: true },
    { label: "Crop", name: "crop" },
    { label: "Land Area", name: "land_area" },
  ];

  if (loading) {
    return <p>Loading farmer profile...</p>;
  }

  return (
    <section className="bg-white border rounded-2xl p-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Farmer Profile
          </h1>
          <p className="text-slate-500 mt-1">
            {farmer
              ? "View and manage your registered information."
              : "Complete your farmer profile to continue."}
          </p>
        </div>

        {farmer && !editing && (
          <button
            onClick={() => {
              setEditing(true);
              setMessage("");
              setError("");
            }}
            className="bg-green-600 text-white px-5 py-2.5 rounded-lg"
          >
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {message && (
        <p className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
          {message}
        </p>
      )}

      {editing ? (
        <form onSubmit={saveProfile} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-semibold mb-2">
                  {field.label}
                  {field.required ? " *" : ""}
                </label>

                <input
                  type="text"
                  name={field.name}
                  value={form[field.name as keyof typeof form] as string}
                  onChange={handleChange}
                  required={field.required}
                  className="w-full border rounded-lg p-3"
                />
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="consent_given"
                checked={form.consent_given}
                onChange={handleChange}
                required
              />
              I consent to the use of my information for KisanSetu services.
            </label>

            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="notification_consent"
                checked={form.notification_consent}
                onChange={handleChange}
                disabled={!form.consent_given}
              />
              I separately consent to receive notifications.
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-green-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
            >
              {saving
                ? "Saving..."
                : farmer
                  ? "Update Profile"
                  : "Create Profile"}
            </button>

            {farmer && (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  loadFarmer();
                }}
                className="bg-gray-200 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : farmer ? (
        <div className="grid sm:grid-cols-2 gap-5">
          {[
            ["Full Name", farmer.full_name],
            ["Phone", farmer.phone || "Not provided"],
            ["State", farmer.state],
            ["District", farmer.district],
            ["Village", farmer.village],
            ["Crop", farmer.crop || "Not provided"],
            ["Land Area", farmer.land_area || "Not provided"],
            ["Consent", farmer.consent_given ? "Given" : "Not Given"],
            [
              "Notification Consent",
              farmer.notification_consent ? "Yes" : "No",
            ],
          ].map(([label, value]) => (
            <div key={label} className="border rounded-xl p-4">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="font-semibold mt-1">{value}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}


function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [season, setSeason] = useState("Kharif 2026");
  const [category, setCategory] = useState("localized_calamity");
  const [incidentTime, setIncidentTime] = useState("");
  const [declaration, setDeclaration] = useState("");

  async function loadClaims() {
    setLoading(true);

    try {
      const res = await api.get("/claims/");
      const data = res.data;

      setClaims(
        Array.isArray(data) ? data : data?.id ? [data] : []
      );
      setError("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClaims();
  }, []);

  async function createClaim(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/claims/", {
        season,
        loss_category: category,
        incident_time: new Date(incidentTime).toISOString(),
        farmer_declaration: declaration,
      });

      setMessage("Claim draft created successfully.");
      setDeclaration("");
      await loadClaims();
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Crop Claims</h1>
        <p className="text-slate-500">Create and view your crop claim drafts.</p>
      </div>

      <form onSubmit={createClaim} className="bg-white border rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-lg">Create New Claim</h3>

        <div>
          <label className="block text-sm mb-1">Season</label>
          <input
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Loss Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            <option value="localized_calamity">Localized Calamity</option>
            <option value="post_harvest_loss">Post Harvest Loss</option>
            <option value="prevented_sowing">Prevented Sowing</option>
            <option value="other">Other / Verify Category</option>
          </select>
        </div>

        <div>
          <label className="block text-sm mb-1">Incident Date and Time</label>
          <input
            type="datetime-local"
            value={incidentTime}
            onChange={(e) => setIncidentTime(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Farmer Declaration</label>
          <textarea
            value={declaration}
            onChange={(e) => setDeclaration(e.target.value)}
            className="w-full border rounded-lg p-3"
            rows={4}
            placeholder="Describe the crop damage..."
            required
          />
        </div>

        <button className="bg-green-600 text-white px-5 py-3 rounded-lg">
          Create Claim Draft
        </button>

        {message && <p className="text-green-700">{message}</p>}
        {error && <p className="text-red-600">{error}</p>}
      </form>

      <section className="bg-white border rounded-2xl p-6">
        <div className="flex justify-between mb-4">
          <h3 className="font-bold text-lg">My Crop Claims</h3>
          <button onClick={loadClaims} className="text-green-700">Refresh</button>
        </div>

        {loading ? (
          <p>Loading claims...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : claims.length === 0 ? (
          <p className="text-slate-500">No claims found.</p>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => (
              <div key={claim.id} className="border rounded-xl p-4">
                <p className="font-bold">{claim.crop} - {claim.village}</p>
                <p className="text-xs text-slate-500 break-all">ID: {claim.id}</p>
                <p className="text-sm mt-2">Loss: {claim.loss_category}</p>
                <p className="text-sm">Status: {claim.claim_status}</p>
                <p className="text-sm">
                  Deadline: {claim.deadline
                    ? new Date(claim.deadline).toLocaleString("en-IN")
                    : "Rule verification required"}
                </p>
                <p className="text-sm">Priority: {claim.priority_score}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-xs text-slate-500">
        A draft is not an official insurance intimation or claim submission.
        Applicable deadlines and policy rules must be verified.
      </p>
    </div>
  );
}

function DisasterRadarPage() {
  const [alert, setAlert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAlert() {
    setLoading(true);
    setError("");

    try {
      const farmerRes = await api.get("/farmers/me");

      const res = await api.get("/disasters/weather-alert", {
        params: {
          district: farmerRes.data.district,
          state: farmerRes.data.state,
        },
      });

      setAlert(res.data.alert || res.data);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlert();
  }, []);

  return (
    <section className="bg-white border rounded-2xl p-6">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h1 className="text-2xl font-bold">Disaster Impact Radar</h1>
          <p className="text-slate-500">Weather exposure information</p>
        </div>
        <CloudRain className="text-green-600" size={30} />
      </div>

      <button
        onClick={loadAlert}
        className="bg-green-600 text-white px-4 py-2 rounded-lg mb-5"
      >
        Refresh Weather Alert
      </button>

      {loading ? (
        <p>Loading weather information...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
          <AlertTriangle className="text-orange-600 mb-3" />
          <h3 className="font-bold text-orange-800">Weather Alert</h3>
          <p className="text-orange-800 mt-2">
            {alert?.description || alert?.message || "No alert description available."}
          </p>
          <p className="text-xs text-orange-700 mt-3">
            {alert?.source || "Demo / Mock weather information"}
          </p>
        </div>
      )}

      <p className="text-sm text-slate-500 mt-5">
        Weather exposure is not proof of crop loss. This alert is not a verified
        insurance assessment.
      </p>
    </section>
  );
}

function EvidencePage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [claimId, setClaimId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/claims/")
      .then((res) => {
        const data = res.data;
        setClaims(
          Array.isArray(data) ? data : data?.id ? [data] : []
        );
      })
      .catch((err) => setError(getError(err)));
  }, []);

  async function loadEvidence(id: string) {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/evidence/claim/${id}`);
      setEvidence(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setEvidence([]);
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  async function uploadEvidence(e: FormEvent) {
    e.preventDefault();

    if (!claimId || !file) {
      setError("Select a claim and file first.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      await api.post(`/evidence/upload/${claimId}`, formData);

      setMessage("Evidence uploaded successfully.");
      setFile(null);
      await loadEvidence(claimId);
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Evidence Locker</h1>
        <p className="text-slate-500">Upload and view claim documents.</p>
      </div>

      <section className="bg-white border rounded-2xl p-6">
        <h3 className="font-bold mb-4">Select Crop Claim</h3>

        <select
          value={claimId}
          onChange={(e) => {
            const id = e.target.value;
            setClaimId(id);
            setEvidence([]);
            loadEvidence(id);
          }}
          className="w-full border rounded-lg p-3"
        >
          <option value="">Select a claim</option>
          {claims.map((claim) => (
            <option key={claim.id} value={claim.id}>
              {claim.crop} - {claim.village} ({claim.id.slice(0, 8)})
            </option>
          ))}
        </select>
      </section>

      <form onSubmit={uploadEvidence} className="bg-white border rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-lg">Upload Evidence</h3>

        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full border rounded-lg p-3"
        />

        <p className="text-xs text-slate-500">
          PDF, JPG, JPEG and PNG. Maximum size 5 MB.
        </p>

        <button
          disabled={!claimId || !file}
          className="flex items-center gap-2 bg-green-600 disabled:bg-slate-300 text-white px-5 py-3 rounded-lg"
        >
          <Upload size={17} /> Upload Evidence
        </button>

        {message && <p className="text-green-700">{message}</p>}
        {error && <p className="text-red-600 break-words">{error}</p>}
      </form>

      <section className="bg-white border rounded-2xl p-6">
        <h3 className="font-bold mb-4">Uploaded Evidence</h3>

        {!claimId ? (
          <p>Select a claim to view evidence.</p>
        ) : loading ? (
          <p>Loading evidence...</p>
        ) : evidence.length === 0 ? (
          <p className="text-slate-500">No evidence found.</p>
        ) : (
          evidence.map((item, index) => (
            <div key={item.id || index} className="border rounded-lg p-3 mb-3">
              <p className="font-semibold">
                {item.filename || item.file_name || item.id || "Uploaded file"}
              </p>
              <p className="text-xs text-slate-500">
                Storage: {item.storage_status || "Status not provided"}
              </p>
            </div>
          ))
        )}
      </section>

      <p className="text-xs text-slate-500">
        Uploaded documents are temporary in this demo. Permanent storage
        requires separate explicit consent.
      </p>
    </div>
  );
}

function ProtectedRoute() {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/farmers" element={<FarmersPage />} />
        <Route path="/claims" element={<ClaimsPage />} />
        <Route path="/disaster-radar" element={<DisasterRadarPage />} />
        <Route path="/evidence" element={<EvidencePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={token ? <Navigate to="/" replace /> : <Register />}
      />

      <Route path="/*" element={<ProtectedRoute />} />
    </Routes>
  );
}

export default App;
