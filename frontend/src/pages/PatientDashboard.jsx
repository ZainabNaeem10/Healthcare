import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function PatientDashboard() {
  const { user } = useContext(AuthContext);
  const [doctors, setDoctors] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [specialization, setSpecialization] = useState("");
  const [booking, setBooking] = useState({ doctorId: "", date: "", startTime: "", endTime: "" });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const fetchDoctors = async (spec) => {
    try {
      const res = await api.get(`/api/patient/doctors?specialization=${spec}`);
      setDoctors(res.data);
      if (res.data.length === 0) showMsg("No doctors found for this specialization", "info");
    } catch (err) {
      showMsg("Failed to fetch doctors", "error");
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await api.get("/api/patient/prescriptions");
      setPrescriptions(res.data.filter((p) => !p.downloaded));
    } catch (err) {
      showMsg("Failed to load prescriptions", "error");
    }
  };

  const bookAppointment = async () => {
    if (!booking.doctorId || !booking.date || !booking.startTime || !booking.endTime) {
      showMsg("Please fill all fields", "error");
      return;
    }
    try {
      await api.post("/api/patient/appointments", { ...booking, patientId: user?._id || "u1" });
      showMsg("Appointment booked successfully!");
      setBooking({ doctorId: "", date: "", startTime: "", endTime: "" });
      setSelectedDoctor(null);
    } catch (err) {
      showMsg("Booking failed", "error");
    }
  };

  const downloadPrescription = async (p) => {
    try {
      await api.put(`/api/doctor/prescriptions/${p._id}/download`);
      setPrescriptions((prev) => prev.filter((x) => x._id !== p._id));
      showMsg("Prescription downloaded successfully!");
    } catch (err) {
      showMsg("Failed to download", "error");
    }
  };

  useEffect(() => { fetchPrescriptions(); }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Patient Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name || "Patient"}</p>
      </div>

      {message.text && (
        <div className={`rounded-xl p-4 mb-6 text-sm font-medium ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : message.type === "info" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Search Doctors */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center text-teal-600 text-sm">S</span>
            Search Doctors
          </h2>
          <div className="flex gap-2 mb-4">
            <input placeholder="e.g. Cardiologist" value={specialization} onChange={(e) => setSpecialization(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
            <button onClick={() => fetchDoctors(specialization)}
              className="px-5 py-2.5 bg-teal-500 text-white rounded-xl font-medium hover:bg-teal-600 transition text-sm">
              Search
            </button>
          </div>
          {doctors.length > 0 && (
            <div className="space-y-3">
              {doctors.map((doc) => (
                <div key={doc._id} className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${selectedDoctor?._id === doc._id ? "border-teal-400 bg-teal-50" : "border-gray-200 hover:border-teal-300"}`}>
                  <div>
                    <p className="font-medium text-gray-800">Dr. {doc.userId.name}</p>
                    <p className="text-sm text-gray-500">{doc.specialization}</p>
                  </div>
                  <button onClick={() => { setSelectedDoctor(doc); setBooking({ ...booking, doctorId: doc._id }); }}
                    className="px-3 py-1.5 bg-teal-100 text-teal-700 rounded-lg text-sm font-medium hover:bg-teal-200 transition">
                    Select
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Book Appointment */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 text-sm">B</span>
            Book Appointment
          </h2>
          {selectedDoctor && (
            <div className="bg-teal-50 rounded-xl p-3 mb-4 text-sm">
              <p className="text-teal-700 font-medium">Selected: Dr. {selectedDoctor.userId.name}</p>
              <p className="text-teal-600">{selectedDoctor.specialization}</p>
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
              <input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Start</label>
                <input type="time" value={booking.startTime} onChange={(e) => setBooking({ ...booking, startTime: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">End</label>
                <input type="time" value={booking.endTime} onChange={(e) => setBooking({ ...booking, endTime: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-sm" />
              </div>
            </div>
            <button disabled={!booking.doctorId} onClick={bookAppointment}
              className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl font-semibold hover:brightness-110 transition shadow-lg disabled:opacity-40 disabled:cursor-not-allowed">
              Book Appointment
            </button>
          </div>
        </div>

        {/* Prescriptions */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 lg:col-span-2">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 text-sm">P</span>
            Your Prescriptions
          </h2>
          {prescriptions.length === 0 ? (
            <p className="text-gray-400 text-center py-6">No pending prescriptions</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {prescriptions.map((p) => (
                <div key={p._id} className="border border-gray-200 rounded-xl p-4 hover:border-teal-300 transition">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-800">Dr. {p.doctorId?.userId?.name || "Unknown"}</p>
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium">Pending</span>
                  </div>
                  {p.medicines?.map((m, i) => (
                    <p key={i} className="text-sm text-gray-500">{m.name} - {m.dosage} ({m.duration})</p>
                  ))}
                  {p.notes && <p className="text-sm text-gray-400 mt-1 italic">{p.notes}</p>}
                  <button onClick={() => downloadPrescription(p)}
                    className="mt-3 px-4 py-2 bg-teal-500 text-white rounded-lg text-sm font-medium hover:bg-teal-600 transition w-full">
                    Mark as Downloaded
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
