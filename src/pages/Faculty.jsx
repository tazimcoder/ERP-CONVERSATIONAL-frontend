// src/pages/Faculty.jsx
import React, { useState, useEffect } from "react";
import "./Faculty.css";
import { supabase } from "./supabaseClient";

export default function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch faculty data from Supabase
  useEffect(() => {
    const fetchFaculty = async () => {
      setLoading(true);
      const { data, error } = await supabase.from("faculty").select("*");
      if (error) console.error("Error fetching faculty:", error.message);
      else setFaculty(data);
      setLoading(false);
    };
    fetchFaculty();
  }, []);

  // Update any numeric/text field (attendance, leave, salary, experience, workload)
  const updateField = async (id, field, value) => {
    let val = value;
    if (["experience", "salary", "attendance", "leave"].includes(field)) {
      val = Number(value);
    }

    // Optimistic update
    setFaculty((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: val } : f))
    );

    // Update in Supabase
    const { error } = await supabase
      .from("faculty")
      .update({ [field]: val, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) console.error(`Update ${field} failed:`, error.message);
  };

  return (
    <div className="faculty-container">
      {/* Sidebar */}
      <div className="faculty-sidebar">
        <h3>Faculty Dashboard</h3>
        <ul>
          <li>Attendance / Leave</li>
          <li>Salary</li>
          <li>Experience</li>
          <li>Faculty List</li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="faculty-main">
        <h2>Faculty List</h2>

        {loading ? (
          <p>Loading faculty...</p>
        ) : (
          <div className="faculty-cards">
            {faculty.map((f) => (
              <div className="faculty-card" key={f.id}>
                <div className="faculty-header">
                  <h3>{f.full_name}</h3>
                  <p>{f.designation || "No Designation"}</p>
                </div>

                <div className="faculty-info">
                  <p><strong>Department:</strong> {f.department}</p>
                  <p><strong>Email:</strong> {f.email || "-"}</p>
                  <p><strong>Phone:</strong> {f.phone || "-"}</p>
                </div>

                <div className="faculty-edit">
                  <label>
                    Attendance (%):
                    <input
                      type="number"
                      value={f.attendance || 0}
                      onChange={(e) =>
                        updateField(f.id, "attendance", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Leave:
                    <input
                      type="number"
                      value={f.leave || 0}
                      onChange={(e) =>
                        updateField(f.id, "leave", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Salary:
                    <input
                      type="number"
                      value={f.salary || 0}
                      onChange={(e) =>
                        updateField(f.id, "salary", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Workload:
                    <input
                      type="text"
                      value={f.workload || ""}
                      onChange={(e) =>
                        updateField(f.id, "workload", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Experience (yrs):
                    <input
                      type="number"
                      value={f.experience || 0}
                      onChange={(e) =>
                        updateField(f.id, "experience", e.target.value)
                      }
                    />
                  </label>
                </div>

                <p className="updated-time">
                  Last Updated: {f.updated_at ? new Date(f.updated_at).toLocaleString() : "Never"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
