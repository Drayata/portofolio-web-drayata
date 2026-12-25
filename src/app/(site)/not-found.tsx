import { ArrowRight, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="not-found container">
      <p className="error-code">404</p>
      <h1 className="page-title">This route is outside the map.</h1>
      <p>The page may have moved, or the address may be incomplete. The work is still right where you left it.</p>
      <div className="actions"><Link href="/" className="button button-primary"><Home size={17} aria-hidden="true" /> View projects</Link><Link href="/about" className="button button-secondary">About me <ArrowRight size={17} aria-hidden="true" /></Link></div>
    </main>
  );
}
