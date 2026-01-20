const BASE_URL = "http://localhost:5000";

export const api = {

  // ---------------- AUTH API----------------
  login: async (email, password) => {
    const res = await fetch(`${BASE_URL}/users?email=${email}&password=${password}`);
    const data = await res.json();
    if (data.length) return data[0];
    throw new Error("Invalid credentials");
  },

  // ---------------- DASHBOARD API----------------
  getStats: async () => {
    const res = await fetch(`${BASE_URL}/stats`);
    return res.json();
  },

  // ---------------- USERS API----------------
  getUsers: async () => {
    const res = await fetch(`${BASE_URL}/users`);
    return res.json();
  },

  // ---------------- LEAVES API----------------
  getLeaves: async () => {
    const res = await fetch(`${BASE_URL}/leaves`);
    return res.json();
  },

  createLeave: async (leaveData) => {
    const res = await fetch(`${BASE_URL}/leaves`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leaveData),
    });
    return res.json();
  },

  updateLeave: async (id, status) => {
    const res = await fetch(`${BASE_URL}/leaves/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  // ---------------- ATTENDANCE API----------------
  getAttendance: async () => {
    const res = await fetch(`${BASE_URL}/attendance`);
    return res.json();
  },

  punchIn: async (userId) => {
    const date = new Date().toISOString().split("T")[0];
    const inTime = new Date().toLocaleTimeString();

    return fetch(`${BASE_URL}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        date,
        inTime,
        outTime: "",
        status: "Present"
      }),
    }).then(res => res.json());
  },

  punchOut: async (attendanceId) => {
    const outTime = new Date().toLocaleTimeString();

    return fetch(`${BASE_URL}/attendance/${attendanceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outTime }),
    }).then(res => res.json());
  },

  // ---------------- HOLIDAYS API----------------
  getHolidays: async () => {
    const res = await fetch(`${BASE_URL}/holidays`);
    return res.json();
  },

  // ---------------- SALARY API----------------
  getSalary: async () => {
    const res = await fetch(`${BASE_URL}/salary`);
    return res.json();
  }
};
