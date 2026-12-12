
import { useEffect, useState } from "react";
import api from "../api";

function BackendStatus() {
  const [status, setStatus] = useState("Checking...");
  const [alert, setAlert] = useState("");

  useEffect(() => {
    api.get("/disasters/weather-alert", {
      params: {
        district: "Pune",
        state: "Maharashtra",
      },
    })
      .then((response) => {
        setStatus("Connected");
        setAlert(response.data.alert.description);
      })
      .catch(() => {
        setStatus("Connection Failed");
      });
  }, []);

  return (
    <div className="bg-white border rounded-xl p-4">
      <h3 className="font-bold text-slate-800">
        Backend API Status
      </h3>

      <p className="mt-2 text-sm">
        Status:{" "}
        <span className={status === "Connected"
          ? "text-green-600 font-bold"
          : "text-red-600 font-bold"
        }>
          {status}
        </span>
      </p>

      {alert && (
        <p className="text-sm text-slate-600 mt-2">
          Weather API: {alert}
        </p>
      )}
    </div>
  );
}

export default BackendStatus;
