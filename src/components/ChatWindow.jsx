import { useState } from "react";
import MessageBubble from "./MessageBubble";
import InputBox from "./InputBox";

export default function ChatWindow() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I’m your ERP Assistant. Ask me anything." },
  ]);

  const handleSend = (text) => {
    if (!text.trim()) return;

    setMessages([...messages, { sender: "user", text }]);

    // Fake bot response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "This is a demo response. Backend coming soon!" },
      ]);
    }, 1000);
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <MessageBubble key={i} sender={msg.sender} text={msg.text} />
        ))}
      </div>
      <InputBox onSend={handleSend} />
    </div>
  );
}
