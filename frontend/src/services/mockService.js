const genId = () => Math.random().toString(36).substring(2, 10) + Date.now().toString(36);

const SEED_USERS = [
  { _id: "u1", name: "Zainab Naeem", email: "zainab@demo.com", password: "demo123", role: "PATIENT" },
  { _id: "u2", name: "Ahmed Khan", email: "ahmed@demo.com", password: "demo123", role: "DOCTOR" },
  { _id: "u3", name: "Sara Ali", email: "sara@demo.com", password: "demo123", role: "DOCTOR" },
  { _id: "u4", name: "Admin User", email: "admin@demo.com", password: "demo123", role: "ADMIN" },
  { _id: "u5", name: "Ali Raza", email: "ali@demo.com", password: "demo123", role: "PATIENT" },
];

const SEED_DOCTORS = [
  { _id: "d1", userId: "u2", specialization: "Cardiologist", approved: true },
  { _id: "d2", userId: "u3", specialization: "Dermatologist", approved: true },
  { _id: "d3", userId: genId(), specialization: "Neurologist", approved: false, pendingUser: { _id: "pending1", name: "Dr. Usman Raza" } },
];

const SEED_APPOINTMENTS = [
  { _id: "a1", patientId: "u1", doctorId: "d1", date: "2026-12-20", startTime: "09:00", endTime: "09:30", status: "CONFIRMED" },
  { _id: "a2", patientId: "u5", doctorId: "d1", date: "2026-12-21", startTime: "10:00", endTime: "10:30", status: "CONFIRMED" },
  { _id: "a3", patientId: "u1", doctorId: "d2", date: "2026-12-22", startTime: "14:00", endTime: "14:30", status: "CONFIRMED" },
  { _id: "a4", patientId: "u5", doctorId: "d2", date: "2026-12-19", startTime: "11:00", endTime: "11:30", status: "COMPLETED" },
];

const SEED_PRESCRIPTIONS = [
  {
    _id: "pr1", appointmentId: "a4", patientId: "u5", doctorId: "d2",
    medicines: [{ name: "Amoxicillin", dosage: "500mg", duration: "7 days" }],
    notes: "Take after meals. Follow up in 1 week.", downloaded: false,
  },
];

function getStore(key, seed) {
  const raw = localStorage.getItem("hc_" + key);
  if (raw) return JSON.parse(raw);
  localStorage.setItem("hc_" + key, JSON.stringify(seed));
  return [...seed];
}

function saveStore(key, data) {
  localStorage.setItem("hc_" + key, JSON.stringify(data));
}

function populateDoctor(doc, users) {
  const user = users.find((u) => u._id === doc.userId);
  return { ...doc, userId: user ? { _id: user._id, name: user.name, email: user.email } : doc.pendingUser || { _id: doc.userId, name: "Unknown" } };
}

function populateAppointment(apt, users, doctors) {
  const patient = users.find((u) => u._id === apt.patientId);
  const doctor = doctors.find((d) => d._id === apt.doctorId);
  const doctorUser = doctor ? users.find((u) => u._id === doctor.userId) : null;
  return {
    ...apt,
    patientId: patient ? { _id: patient._id, name: patient.name, email: patient.email } : { _id: apt.patientId, name: "Unknown" },
    doctorId: doctor ? { ...doctor, userId: doctorUser ? { _id: doctorUser._id, name: doctorUser.name } : { _id: doctor.userId, name: "Unknown" } } : { _id: apt.doctorId },
  };
}

export function handleMockRequest(method, rawUrl, data) {
  const users = getStore("users", SEED_USERS);
  const doctors = getStore("doctors", SEED_DOCTORS);
  const appointments = getStore("appointments", SEED_APPOINTMENTS);
  const prescriptions = getStore("prescriptions", SEED_PRESCRIPTIONS);

  const [url] = rawUrl.split("?");
  const queryParams = Object.fromEntries(new URLSearchParams(rawUrl.split("?")[1] || ""));

  // AUTH
  if (url.includes("/api/auth/login") && method === "post") {
    const user = users.find((u) => u.email === data.email && u.password === data.password);
    if (!user) return { status: 401, data: { message: "Invalid credentials. Try: zainab@demo.com / demo123" } };
    const { password: _, ...safeUser } = user;
    return { status: 200, data: { user: safeUser, token: "demo-jwt-" + user._id } };
  }

  if (url.includes("/api/auth/signup") && method === "post") {
    if (users.find((u) => u.email === data.email)) return { status: 400, data: { message: "User already exists" } };
    const newUser = { _id: genId(), name: data.name, email: data.email, password: data.password, role: data.role || "PATIENT" };
    users.push(newUser);
    saveStore("users", users);
    if (data.role === "DOCTOR") {
      const newDoc = { _id: genId(), userId: newUser._id, specialization: data.specialization || "General", approved: false, pendingUser: { _id: newUser._id, name: newUser.name } };
      doctors.push(newDoc);
      saveStore("doctors", doctors);
    }
    return { status: 201, data: { message: "Signup successful" } };
  }

  // PATIENT
  if (url.includes("/api/patient/doctors") && method === "get") {
    let filtered = doctors.filter((d) => d.approved);
    if (queryParams.specialization) {
      const s = queryParams.specialization.toLowerCase();
      filtered = filtered.filter((d) => d.specialization.toLowerCase().includes(s));
    }
    return { status: 200, data: filtered.map((d) => populateDoctor(d, users)) };
  }

  if (url.includes("/api/patient/appointments") && method === "post") {
    const newApt = { _id: genId(), patientId: data.patientId || "u1", doctorId: data.doctorId, date: data.date, startTime: data.startTime, endTime: data.endTime, status: "CONFIRMED" };
    appointments.push(newApt);
    saveStore("appointments", appointments);
    return { status: 201, data: { message: "Appointment booked successfully" } };
  }

  if (url.includes("/api/patient/prescriptions") && method === "get") {
    const pats = prescriptions.map((p) => {
      const doc = doctors.find((d) => d._id === p.doctorId);
      const docUser = doc ? users.find((u) => u._id === doc.userId) : null;
      return { ...p, doctorId: doc ? { ...doc, userId: docUser ? { _id: docUser._id, name: docUser.name } : { _id: "?", name: "Unknown" } } : { _id: p.doctorId } };
    });
    return { status: 200, data: pats };
  }

  // DOCTOR
  if (url.includes("/api/doctor/appointments") && method === "get") {
    const docApts = appointments.map((a) => populateAppointment(a, users, doctors));
    return { status: 200, data: docApts };
  }

  if (url.includes("/api/doctor/prescriptions") && method === "post") {
    const newPrx = { _id: genId(), appointmentId: data.appointmentId, patientId: data.patientId, doctorId: data.doctorId || "d1", medicines: data.medicines, notes: data.notes, downloaded: false };
    prescriptions.push(newPrx);
    saveStore("prescriptions", prescriptions);
    const apt = appointments.find((a) => a._id === data.appointmentId);
    if (apt) { apt.status = "COMPLETED"; saveStore("appointments", appointments); }
    return { status: 201, data: { message: "Prescription created successfully" } };
  }

  if (url.match(/\/api\/doctor\/prescriptions\/([^/]+)\/download/) && method === "put") {
    const id = url.match(/\/api\/doctor\/prescriptions\/([^/]+)\/download/)[1];
    const p = prescriptions.find((x) => x._id === id);
    if (p) { p.downloaded = true; saveStore("prescriptions", prescriptions); }
    return { status: 200, data: { message: "Marked as downloaded" } };
  }

  // ADMIN
  if (url.includes("/api/admin/doctors/pending") && method === "get") {
    const pending = doctors.filter((d) => !d.approved);
    return { status: 200, data: pending.map((d) => populateDoctor(d, users)) };
  }

  if (url.match(/\/api\/admin\/doctors\/approve\/([^/]+)/) && method === "put") {
    const id = url.match(/\/api\/admin\/doctors\/approve\/([^/]+)/)[1];
    const doc = doctors.find((d) => d._id === id);
    if (doc) { doc.approved = true; saveStore("doctors", doctors); }
    return { status: 200, data: { message: "Doctor approved" } };
  }

  if (url.includes("/api/admin/analytics") && method === "get") {
    return {
      status: 200,
      data: {
        totalUsers: users.length,
        totalDoctors: doctors.filter((d) => d.approved).length,
        totalAppointments: appointments.length,
        totalPrescriptions: prescriptions.length,
        pendingDoctors: doctors.filter((d) => !d.approved).length,
      },
    };
  }

  return { status: 404, data: { message: "Route not found: " + method.toUpperCase() + " " + url } };
}
