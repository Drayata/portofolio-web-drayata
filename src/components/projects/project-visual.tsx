import type { Project } from "@/types/portfolio";
import "./project-visual.css";

function MarketplaceVisual() {
  return (
    <div className="mock mock-window">
      <div className="mock-topbar"><i /><i /><i /><span>ruangusaha.app</span></div>
      <div className="market-body">
        <aside><b>R</b><i /><i /><i /></aside>
        <div>
          <div className="market-heading"><span>Find the right creative service</span><i>Browse all</i></div>
          <div className="market-grid">
            <div><i /><b>Social content</b><span>Campaign pack</span></div>
            <div><i /><b>Product photo</b><span>Starter set</span></div>
            <div><i /><b>Brand design</b><span>Visual identity</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DatabaseVisual() {
  return (
    <div className="mock schema-map">
      <div className="entity entity-route"><b>ROUTE</b><span>route_id</span><span>origin</span><span>destination</span></div>
      <div className="entity entity-schedule"><b>SCHEDULE</b><span>schedule_id</span><span>route_id</span><span>departs_at</span></div>
      <div className="entity entity-booking"><b>BOOKING</b><span>booking_id</span><span>schedule_id</span><span>passenger_id</span></div>
      <div className="entity entity-passenger"><b>PASSENGER</b><span>passenger_id</span><span>name</span><span>phone</span></div>
    </div>
  );
}

function FocusVisual() {
  return (
    <div className="mock phone-shell">
      <div className="phone-top"><span>9:41</span><i /></div>
      <b>Good morning.</b>
      <div className="focus-ring"><div><b>24:18</b><span>Focus</span></div></div>
      <div className="focus-task"><i /><span><b>Portfolio case study</b><small>Current session</small></span></div>
      <div className="habit-row"><i /><i className="done" /><i /></div>
    </div>
  );
}

export function ProjectVisual({ type }: { type: Project["preview"] }) {
  return (
    <div className={`project-visual project-${type}`} aria-hidden="true">
      {type === "marketplace" ? <MarketplaceVisual /> : null}
      {type === "database" ? <DatabaseVisual /> : null}
      {type === "focus" ? <FocusVisual /> : null}
    </div>
  );
}
