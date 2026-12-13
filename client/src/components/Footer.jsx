import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>The Horizon Journal</strong>
          <p>Written by the teachers, staff and students of Lycée Horizon. Built with EduCMS.</p>
        </div>
        <div className="footer-links">
          <Link to="/articles">All articles</Link>
          <Link to="/studio">Writers studio</Link>
        </div>
      </div>
    </footer>
  );
}
