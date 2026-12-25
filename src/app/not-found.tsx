import SiteLayout from "./(site)/layout";
import SiteNotFound from "./(site)/not-found";

// Unmatched URLs render outside the (site) group, so the site layout is added here.
export default function NotFound() {
  return (
    <SiteLayout>
      <SiteNotFound />
    </SiteLayout>
  );
}
