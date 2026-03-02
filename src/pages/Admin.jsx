import React, { useState, useEffect } from "react";
import "./Admin.css";
import { supabase } from "./supabaseClient";

const STUDENT_TABS = ["Personal Info", "Fees", "Attendance", "Results"];
const FACULTY_TABS = ["Personal Info", "Salary", "Attendance / Leave", "Experience"];

export default function Admin() {
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(""); // 'student' or 'faculty'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [activeSidebar, setActiveSidebar] = useState("students"); // default active

  useEffect(() => {
    fetchStudents();
    fetchFaculty();
  }, []);

  const fetchStudents = async () => {
    const { data, error } = await supabase.from("students").select("*");
    if (!error) setStudents(data || []);
  };

  const fetchFaculty = async () => {
    const { data, error } = await supabase.from("faculty").select("*");
    if (!error) setFaculty(data || []);
  };

  const openModal = (type, record = null) => {
    setModalType(type);
    setActiveTab(0);
    if (type === "student") setSelectedStudent(record);
    else setSelectedFaculty(record);
    setModalOpen(true);
  };
  const closeModal = () => {
    setSelectedStudent(null);
    setSelectedFaculty(null);
    setModalOpen(false);
  };

  const handleSaveFaculty = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    const now = new Date().toISOString();
    values.updated_at = now;
    if (!selectedFaculty) values.created_at = now;

    try {
      if (selectedFaculty) await supabase.from("faculty").update(values).eq("id", selectedFaculty.id);
      else await supabase.from("faculty").insert([values]);
      fetchFaculty();
      closeModal();
    } catch (err) {
      console.error("Faculty save error:", err);
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm("Are you sure to delete this record?")) return;
    try {
      if (type === "student") await supabase.from("students").delete().eq("id", id);
      else await supabase.from("faculty").delete().eq("id", id);
      fetchStudents();
      fetchFaculty();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <div
          className={`sidebar-item ${activeSidebar === "students" ? "active" : ""}`}
          onClick={() => setActiveSidebar("students")}
        >
          Students
        </div>
        <div
          className={`sidebar-item ${activeSidebar === "faculty" ? "active" : ""}`}
          onClick={() => setActiveSidebar("faculty")}
        >
          Faculty
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-main">
        <h1>Admin Dashboard</h1>

        {activeSidebar === "students" && (
          <section className="admin-section">
            <h2>Students</h2>
            <button className="add-btn" onClick={() => openModal("student")}>Add Student</button>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>Branch</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.roll_no}</td>
                    <td>{s.branch}</td>
                    <td>
                      <button onClick={() => openModal("student", s)}>Edit</button>
                      <button onClick={() => handleDelete("student", s.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activeSidebar === "faculty" && (
          <section className="admin-section">
            <h2>Faculty</h2>
            <button className="add-btn" onClick={() => openModal("faculty")}>Add Faculty</button>
            <table>
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td>{f.full_name}</td>
                    <td>{f.department}</td>
                    <td>{f.designation}</td>
                    <td>
                      <button onClick={() => openModal("faculty", f)}>Edit</button>
                      <button onClick={() => handleDelete("faculty", f.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{modalType === "student" ? "Student Details" : "Faculty Details"}</h2>

            <div className="tabs">
              {(modalType === "student" ? STUDENT_TABS : FACULTY_TABS).map((tab, idx) => (
                <button
                  key={idx}
                  className={activeTab === idx ? "active-tab" : ""}
                  onClick={() => setActiveTab(idx)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Student Form */}
            {modalType === "student" && (
              <form>
                {activeTab === 0 && (
                  <>
                    <input name="name" placeholder="Full Name" defaultValue={selectedStudent?.name || ""} required />
                    <input name="roll_no" placeholder="Roll Number" defaultValue={selectedStudent?.roll_no || ""} required />
                    <input name="branch" placeholder="Branch" defaultValue={selectedStudent?.branch || ""} />
                    <input name="email" type="email" placeholder="Email" defaultValue={selectedStudent?.email || ""} />
                  </>
                )}
                {activeTab === 1 && (
                  <>
                    <input name="fees_paid" type="number" placeholder="Fees Paid" defaultValue={selectedStudent?.fees_paid || 0} />
                  </>
                )}
                {activeTab === 2 && (
                  <>
                    <input name="attendance" type="number" placeholder="Attendance %" defaultValue={selectedStudent?.attendance || 0} />
                  </>
                )}
                {activeTab === 3 && (
                  <>
                    <input name="results" placeholder="Results" defaultValue={selectedStudent?.results || ""} />
                  </>
                )}
                <button type="submit" className="save-btn">Save / Update</button>
              </form>
            )}

            {/* Faculty Form */}
            {modalType === "faculty" && (
              <form onSubmit={handleSaveFaculty}>
                {activeTab === 0 && (
                  <>
                    <input name="full_name" placeholder="Full Name" defaultValue={selectedFaculty?.full_name || ""} required />
                    <input name="department" placeholder="Department" defaultValue={selectedFaculty?.department || ""} required />
                    <input name="designation" placeholder="Designation" defaultValue={selectedFaculty?.designation || ""} />
                    <input name="email" type="email" placeholder="Email" defaultValue={selectedFaculty?.email || ""} />
                    <input name="phone" placeholder="Phone" defaultValue={selectedFaculty?.phone || ""} />
                  </>
                )}
                {activeTab === 1 && (
                  <>
                    <input name="salary" type="number" placeholder="Salary" defaultValue={selectedFaculty?.salary || 0} />
                    <input name="workload" type="text" placeholder="Workload" defaultValue={selectedFaculty?.workload || ""} />
                  </>
                )}
                {activeTab === 2 && (
                  <>
                    <input name="attendance" type="number" placeholder="Attendance %" defaultValue={selectedFaculty?.attendance || 0} />
                    <input name="leave" type="number" placeholder="Leave Count" defaultValue={selectedFaculty?.leave || 0} />
                  </>
                )}
                {activeTab === 3 && (
                  <>
                    <input name="experience" type="number" placeholder="Years of Experience" defaultValue={selectedFaculty?.experience || 0} />
                  </>
                )}
                <button type="submit" className="save-btn">Save / Update</button>
              </form>
            )}

            <button className="close-btn" onClick={closeModal}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
