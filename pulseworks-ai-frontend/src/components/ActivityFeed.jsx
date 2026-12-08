import useActivityFeed from "../hooks/useActivityFeed";
import ActivityItem from "./ActivityItem";
import "./ActivityFeed.css";

const ActivityFeed = () => {
  const { activities, loading, error, socketError, isConnected } =
    useActivityFeed();

  return (
    <section className="activity-feed">
      <div className="activity-header">
        <div>
          <h2>Workspace Activity</h2>
          <p>Recent Admin User Management activities</p>
        </div>

        <div
          className={`connection-status ${
            isConnected ? "connected" : "disconnected"
          }`}
        >
          <span className="status-dot"></span>
          {isConnected ? "Live" : "Disconnected"}
        </div>
      </div>

      {loading && <p className="activity-message">Loading activities...</p>}

      {!loading && error && <p className="activity-error">{error}</p>}

      {!loading && !error && activities.length === 0 && (
        <p className="activity-message">No activities available yet.</p>
      )}

      {!loading && !error && activities.length > 0 && (
        <div className="activity-list">
          {activities.map((activity) => (
            <ActivityItem key={activity._id} activity={activity} />
          ))}
        </div>
      )}

      {socketError && (
        <p className="activity-socket-error">
          Real-time connection: {socketError}
        </p>
      )}
    </section>
  );
};

export default ActivityFeed;
