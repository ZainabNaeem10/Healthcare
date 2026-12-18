import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function DoctorDashboard() {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [prescription, setPrescription] = useState({
    appointmentId: "", patientId: "", medicines: [{ name: "", dosage: "", duration: "" }], notes: "",
  });

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get("/api/doctor/appointments");
      setAppointments(res.data.filter((a) => a.status === "CONFIRMED"));
    } catch (err) {
      showMsg("Failed to load appointments", "error");
    }
  };

  const createPrescription = async () => {
    if (!prescription.medicines[0].name) { showMsg("Please add medicine details", "error"); return; }
    try {
      await api.post("/api/doctor/prescriptions", prescription);
      showMsg("Prescription created successfully!");
      setAppointments((prev) => prev.filter((a) => a._id !== prescription.appointmentId));
      setPrescription({ appointmentId: "", patientId: "", medicines: [{ name: "", dosage: "", duration: "" }], notes: "" });
    } catch (err) {
      showMsg("Failed to create prescription", "error");
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Doctor Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome, {user?.name || "Doctor"}</p>
      </div>

      {message.text && (
        <div className={`rounded-xl p-4 mb-6 text-sm font-medium ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Appointments */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 text-sm">A</span>
            Active Appointments
          </h2>
          {appointments.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No active appointments</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((a) => (
                <div key={a._id} className={`p-4 rounded-xl border transition ${prescription.appointmentId === a._id ? "border-teal-400 bg-teal-50" : "border-gray-200 hover:border-teal-300"}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{a.patientId?.name || "Patient"}</p>
                      <p className="text-sm text-gray-500">{a.date?.slice(0, 10)} | {a.startTime} - {a.endTime}</p>
                    </div>
                    <button onClick={() => setPrescription({ appointmentId: a._id, patientId: a.patientId?._id || "", medicines: [{ name: "", dosage: "", duration: "" }], notes: "" })}
                      className="px-3 py-1.5 bg-teal-100 text-teal-700 rounded-lg text-sm font-medium hover:bg-teal-200 transition">
                      Prescribe
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prescription Form */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 text-sm">R</span>
            Write Prescription
          </h2>
          {!prescription.appointmentId ? (
            <p className="text-gray-400 text-center py-8">Select an appointment to prescribe</p>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Medicine Name</label>
                <input value={prescription.medicines[0].name} placeholder="e.g. Amoxicillin"
                  onChange={(e) => setPrescription({ ...prescription, medicines: [{ ...prescription.medicines[0], name: e.target.value }] })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Dosage</label>
                  <input value={prescription.medicines[0].dosage} placeholder="e.g. 500mg"
                    onChange={(e) => setPrescription({ ...prescription, medicines: [{ ...prescription.medicines[0], dosage: e.target.value }] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Duration</label>
                  <input value={prescription.medicines[0].duration} placeholder="e.g. 7 days"
                    onChange={(e) => setPrescription({ ...prescription, medicines: [{ ...prescription.medicines[0], duration: e.target.value }] })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Notes</label>
                <textarea value={prescription.notes} placeholder="Additional notes..." rows={3}
                  onChange={(e) => setPrescription({ ...prescription, notes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm resize-none" />
              </div>
              <button onClick={createPrescription}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl font-semibold hover:brightness-110 transition shadow-lg">
                Create Prescription
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
