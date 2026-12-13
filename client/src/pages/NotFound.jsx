import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="center-page">
      <h1>Page not found</h1>
      <p className="muted">This page does not exist, or the article is not published anymore.</p>
      <Link to="/" className="btn">Back to the front page</Link>
    </div>
  );
}
