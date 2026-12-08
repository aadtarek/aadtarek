import { Link } from 'react-router-dom';
export default function NotFound() {
  return <main className="section page-top center-col"><h1 className="display xl">Page not found</h1><Link className="pill dark big" to="/">Back home</Link></main>;
}
