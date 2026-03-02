import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient"; // page folder me hi hai

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 1️⃣ Fetch logged-in user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (data?.user) setUser(data.user);
        else setError("User not logged in");
      } catch (err) {
        setError(err.message);
      }
    };
    fetchUser();
  }, []);

  // 2️⃣ Fetch student + fees when user is available
  useEffect(() => {
    if (!user?.id) return;

    const fetchStudentData = async () => {
      setLoading(true);
      try {
        // Check if student exists
        let { data: studentData, error: studentError } = await supabase
          .from("students")
          .select("*")
          .eq("user_id", user.id)
          .single();

        // If not, create default student profile
        if (studentError || !studentData) {
          const { data: newStudent, error: insertError } = await supabase
            .from("students")
            .insert([{
              user_id: user.id,
              roll_no: "NA",
              branch: "General",
              year: 1,
              hostel: "NA",
              dob: null
            }])
            .select()
            .single();

          if (insertError) throw insertError;
          studentData = newStudent;

          // Create default fees
          const { error: feesError } = await supabase
            .from("fees")
            .insert([{
              student_id: newStudent.id,
              fee_type: "Hostel",
              amount: 5000,
              status: "paid",
              due_date: new Date().toISOString().split("T")[0],
              paid_date: new Date().toISOString().split("T")[0],
            }]);
          if (feesError) throw feesError;
        }

        setStudent(studentData);

        // Fetch fees
        const { data: feesData } = await supabase
          .from("fees")
          .select("*")
          .eq("student_id", studentData.id);
        setFees(feesData || []);

      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };

    fetchStudentData();
  }, [user]);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (loading) return <p>Loading...</p>;
  if (!student) return <p>No student data found.</p>;

  return (
    <div className="profile-container">
      <h1>Profile Page</h1>
      <p><strong>Name:</strong> {user?.user_metadata?.full_name || "N/A"}</p>
      <p><strong>Email:</strong> {user?.email}</p>

      <div className="student-info">
        <h2>Student Profile</h2>
        <p><strong>Roll No:</strong> {student.roll_no}</p>
        <p><strong>Branch:</strong> {student.branch}</p>
        <p><strong>Year:</strong> {student.year}</p>
        <p><strong>Hostel:</strong> {student.hostel}</p>
        <p><strong>DOB:</strong> {student.dob || "N/A"}</p>

        <h3>Fees</h3>
        <ul>
          {fees.map(fee => (
            <li key={fee.id}>
              {fee.fee_type} - ₹{fee.amount} ({fee.status})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
