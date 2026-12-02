
import { Link } from "react-router";

export default function PageNotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for doesn't exist.</p>
      <Link to="/">Return to Dashboard</Link>
    </div>
  );
}
