import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminDashboard() {
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const fetchPendingDoctors = async () => {
    try {
      const res = await api.get("/api/admin/doctors/pending");
      setPendingDoctors(res.data);
    } catch (err) {
      showMsg("Failed to load pending doctors", "error");
    }
  };

  const approveDoctor = async (doctorId) => {
    try {
      await api.put(`/api/admin/doctors/approve/${doctorId}`);
      showMsg("Doctor approved successfully!");
      fetchPendingDoctors();
      fetchAnalytics();
    } catch (err) {
      showMsg("Approval failed", "error");
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await api.get("/api/admin/analytics");
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPendingDoctors();
    fetchAnalytics();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform management overview</p>
      </div>

      {message.text && (
        <div className={`rounded-xl p-4 mb-6 text-sm font-medium ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          {message.text}
        </div>
      )}

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Users", value: analytics.totalUsers, color: "bg-blue-500" },
            { label: "Doctors", value: analytics.totalDoctors, color: "bg-teal-500" },
            { label: "Appointments", value: analytics.totalAppointments, color: "bg-emerald-500" },
            { label: "Prescriptions", value: analytics.totalPrescriptions, color: "bg-purple-500" },
            { label: "Pending", value: analytics.pendingDoctors, color: "bg-amber-500" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100">
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center text-white text-lg font-bold mb-3`}>
                {stat.value}
              </div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pending Doctors */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 text-sm">P</span>
          Pending Doctor Approvals
        </h2>
        {pendingDoctors.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No pending approvals</p>
            <p className="text-sm text-gray-300 mt-1">All doctors have been reviewed</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingDoctors.map((doc) => (
              <div key={doc._id} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-amber-300 transition">
                <div>
                  <p className="font-medium text-gray-800">Dr. {doc.userId?.name || "Unknown"}</p>
                  <p className="text-sm text-gray-500">{doc.specialization}</p>
                </div>
                <button onClick={() => approveDoctor(doc._id)}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 transition">
                  Approve
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
