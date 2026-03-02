export default function MessageBubble({ sender, text }) {
  return (
    <div className={`message ${sender}`}>
      <div className="message-bubble">{text}</div>
    </div>
  );
}
