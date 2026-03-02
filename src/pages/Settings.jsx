
import React, { useState } from "react";
import "./Settings.css";
const Settings = () => {
  const [companyName, setCompanyName] = useState("My College ERP");
  const [email, setEmail] = useState("admin@college.com");
  const [phone, setPhone] = useState("+91 9876543210");
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("English");

  const handleSave = (e) => {
    e.preventDefault();
    alert("Settings updated successfully ✅");
  };

  return (
    <div className="settings-page">
      <h2>⚙️ ERP Settings</h2>
      <form onSubmit={handleSave} className="settings-form">
        <div className="form-group">
          <label>Company/College Name</label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Admin Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Contact Number</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Theme</label>
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="light">🌞 Light</option>
            <option value="dark">🌙 Dark</option>
          </select>
        </div>

        <div className="form-group">
          <label>Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

        <button type="submit" className="save-btn">
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default Settings;
