// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./ProfilePage.css";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) throw new Error("No logged in user");

        const { data: student, error: studentError } = await supabase
          .from("students")
          .select("*")
          .eq("email", user.email)
          .single();

        if (studentError && studentError.code !== "PGRST116")
          throw studentError;
        setStudentData(student || null);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch student profile");
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading profile...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;

  return (
    <div className="profile-container">
      {/* Sidebar */}
      <div className="profile-sidebar">
        <h3>Student Dashboard</h3>
        <ul>
          <li>Basic Info</li>
          <li>Fees</li>
          <li>Attendance</li>
          <li>Results</li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="profile-main">
        <h2>My Profile</h2>

        {studentData ? (
          <>
            {/* Basic Info Card */}
            <div className="profile-cards">
              <div className="profile-card">
                <div className="profile-header">
                  <h3>Basic Info</h3>
                </div>
                <div className="profile-info">
                  <p><strong>Name:</strong> {studentData.name}</p>
                  <p><strong>Roll No:</strong> {studentData.roll_no}</p>
                  <p><strong>Branch:</strong> {studentData.branch}</p>
                  <p><strong>DOB:</strong> {studentData.dob}</p>
                  <p><strong>Hostel:</strong> {studentData.hostel}</p>
                  <p><strong>Year:</strong> {studentData.year}</p>
                  <p><strong>Email:</strong> {studentData.email}</p>
                </div>
              </div>

              {/* Fees Card */}
              {(studentData.fee_type ||
                studentData.fee_amount ||
                studentData.fee_status) && (
                <div className="profile-card">
                  <div className="profile-header">
                    <h3>Fees</h3>
                  </div>
                  <div className="profile-info">
                    <p><strong>Type:</strong> {studentData.fee_type}</p>
                    <p><strong>Amount:</strong> {studentData.fee_amount}</p>
                    <p><strong>Status:</strong> {studentData.fee_status}</p>
                    <p><strong>Due Date:</strong> {studentData.fee_due_date}</p>
                    <p><strong>Paid Date:</strong> {studentData.fee_paid_date}</p>
                  </div>
                </div>
              )}

              {/* Attendance Card */}
              {(studentData.attendance_percentage ||
                studentData.total_classes) && (
                <div className="profile-card">
                  <div className="profile-header">
                    <h3>Attendance</h3>
                  </div>
                  <div className="profile-info">
                    <p><strong>Attendance %:</strong> {studentData.attendance_percentage}</p>
                    <p><strong>Total Classes:</strong> {studentData.total_classes}</p>
                  </div>
                </div>
              )}

              {/* Results Card */}
              {(studentData.exam_result || studentData.gpa) && (
                <div className="profile-card">
                  <div className="profile-header">
                    <h3>Results</h3>
                  </div>
                  <div className="profile-info">
                    <p><strong>Exam Result:</strong> {studentData.exam_result}</p>
                    <p><strong>GPA:</strong> {studentData.gpa}</p>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <p>No student data found</p>
        )}
      </div>
    </div>
  );
}
