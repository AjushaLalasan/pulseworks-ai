import {
  UserPlus,
  UserPen,
  UserX,
  UserCheck,
  UserMinus,
  Clock,
} from "lucide-react";

const activityIcons = {
  USER_CREATED: UserPlus,
  USER_UPDATED: UserPen,
  USER_DELETED: UserX,
  USER_ACTIVATED: UserCheck,
  USER_DEACTIVATED: UserMinus,
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ActivityItem = ({ activity }) => {
  const Icon = activityIcons[activity.action] || Clock;

  return (
    <div className="activity-item">
      <div className={`activity-icon ${activity.action?.toLowerCase()}`}>
        <Icon size={19} />
      </div>

      <div className="activity-content">
        <p className="activity-description">{activity.description}</p>

        <div className="activity-target">
          {activity.targetUserName && <span>{activity.targetUserName}</span>}

          {activity.targetUserEmail && <span>{activity.targetUserEmail}</span>}
        </div>

        <div className="activity-time">
          <Clock size={13} />
          <span>{formatDate(activity.createdAt)}</span>
        </div>
      </div>
    </div>
  );
};

export default ActivityItem;
