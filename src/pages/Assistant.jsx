import { useState, useEffect, useRef } from "react";
import { supabase } from "../pages/supabaseClient";
import { useAuth } from "../context/AuthContext";
import "./Assistant.css";

export default function ERPassistant() {
  const { user } = useAuth();
  const [modules, setModules] = useState([
    { id: "erp-bot", name: "ERP Assistant" },
    { id: "finance", name: "Finance Dept" },
    { id: "hr", name: "HR Dept" },
  ]);
  const [selectedModule, setSelectedModule] = useState(modules[0]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () =>
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

  // Fetch messages for selected module
  useEffect(() => {
    if (!selectedModule) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("module", selectedModule.id)
        .order("created_at", { ascending: true });
      setMessages(data || []);
      scrollToBottom();
    };

    fetchMessages();

    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new;
          if (msg.module === selectedModule.id) {
            setMessages((prev) => [...prev, msg]);
            scrollToBottom();
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [selectedModule]);

  const handleSend = async () => {
    if (!input.trim() && !file) return;

    let fileUrl = null;
    if (file) {
      const fileName = `${Date.now()}_${file.name}`;
      const { error } = await supabase.storage
        .from("chat-files")
        .upload(fileName, file);
      if (!error) {
        const { publicURL } = supabase.storage
          .from("chat-files")
          .getPublicUrl(fileName);
        fileUrl = publicURL;
      }
      setFile(null);
    }

    await supabase.from("messages").insert([
      {
        sender: user.name,
        module: selectedModule.id,
        content: input || null,
        file_url: fileUrl,
      },
    ]);

    setInput("");
    setTyping(false);
  };

  return (
    <div className="assistant-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h3>Modules</h3>
        {modules.map((mod) => (
          <div
            key={mod.id}
            className={`contact-item ${
              selectedModule.id === mod.id ? "selected" : ""
            }`}
            onClick={() => setSelectedModule(mod)}
          >
            <div className="contact-name">{mod.name}</div>
          </div>
        ))}
      </div>

      {/* Chat Area */}
      <div className="chat-box">
        <div className="chat-header">{selectedModule.name}</div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-message ${
                msg.sender === user.name ? "user" : "assistant"
              }`}
            >
              {msg.content && <div className="message-text">{msg.content}</div>}
              {msg.file_url && (
                <a
                  href={msg.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="message-file"
                >
                  📎 Open File
                </a>
              )}
              <div className="timestamp">
                {new Date(msg.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          ))}
          {typing && <div className="typing-indicator">Typing...</div>}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-container">
          <input
            type="text"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setTyping(e.target.value.length > 0);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: "none" }}
            id="file-input"
          />
          <label htmlFor="file-input" className="file-btn">
            📎
          </label>
          <button
            onClick={handleSend}
            disabled={!input.trim() && !file}
            className={!input.trim() && !file ? "send-disabled" : ""}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
