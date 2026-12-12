import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

interface FarmerProfileData {
  full_name: string;
  phone: string;
  state: string;
  district: string;
  village: string;
  crop: string;
  land_area: string;
  consent_given: boolean;
  notification_consent: boolean;
}

const emptyProfile: FarmerProfileData = {
  full_name: "",
  phone: "",
  state: "",
  district: "",
  village: "",
  crop: "",
  land_area: "",
  consent_given: false,
  notification_consent: false,
};

export default function FarmerProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState<FarmerProfileData>(emptyProfile);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      const response = await api.get("/farmers/me");

      setForm({
        full_name: response.data.full_name ?? "",
        phone: response.data.phone ?? "",
        state: response.data.state ?? "",
        district: response.data.district ?? "",
        village: response.data.village ?? "",
        crop: response.data.crop ?? "",
        land_area: response.data.land_area ?? "",
        consent_given: response.data.consent_given ?? false,
        notification_consent:
          response.data.notification_consent ?? false,
      });

      setExists(true);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setExists(false);
      } else {
        setError(
          err.response?.data?.detail ||
            "Unable to load farmer profile. Please login again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.consent_given) {
      setError("Please provide consent to create your farmer profile.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        notification_consent: form.consent_given
          ? form.notification_consent
          : false,
      };

      if (exists) {
        await api.patch("/farmers/me", payload);
        setSuccess("Farmer profile updated successfully!");
      } else {
        await api.post("/farmers/", payload);
        setExists(true);
        setSuccess("Farmer profile created successfully!");
      }

    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow">
        <h1 className="mb-2 text-2xl font-bold text-green-800">
          {exists ? "Edit Farmer Profile" : "Complete Farmer Profile"}
        </h1>

        <p className="mb-6 text-sm text-gray-600">
          {exists
            ? "Update your registered information."
            : "Please complete your information to continue."}
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            ["full_name", "Full Name"],
            ["phone", "Phone Number"],
            ["state", "State"],
            ["district", "District"],
            ["village", "Village"],
            ["crop", "Crop"],
            ["land_area", "Land Area"],
          ].map(([name, label]) => (
            <div key={name}>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                {label}
                {["full_name", "state", "district", "village"].includes(name)
                  ? " *"
                  : ""}
              </label>

              <input
                name={name}
                value={form[name as keyof FarmerProfileData] as string}
                onChange={handleChange}
                required={["full_name", "state", "district", "village"].includes(name)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
              />
            </div>
          ))}

          <div className="space-y-3 rounded-lg bg-gray-50 p-4">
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

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : exists
                ? "Update Profile"
                : "Save Profile"}
          </button>

          {exists && (
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
            >
              Back to Dashboard
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
