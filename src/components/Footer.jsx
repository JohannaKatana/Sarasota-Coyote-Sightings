import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>sarasotacoyotesightings.com · A community project, not affiliated with FWC or Sarasota County.</div>
        <div className="site-footer__links">
          <Link to="/about#privacy">Privacy</Link>
          <Link to="/about#data">Data</Link>
          <Link to="/about#contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
