
import { Package } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-icon">
        <Package size={28} />
      </div>

      <h2>{title}</h2>
      <p>{description}</p>

      <span>Module development upcoming</span>
    </div>
  );
}
