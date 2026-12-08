import { useEffect, useState } from "react";
import api from "../config/api";
import socket from "../config/socket";

const mergeActivities = (existing, incoming) => {
  const activityMap = new Map();

  [...existing, ...incoming].forEach((activity) => {
    activityMap.set(activity._id, activity);
  });

  return Array.from(activityMap.values())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 20);
};

const useActivityFeed = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [socketError, setSocketError] = useState("");
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    let isMounted = true;

    const handleNewActivity = (activity) => {
      if (!isMounted) return;

      setActivities((previous) => mergeActivities(previous, [activity]));
    };

    const handleConnect = () => {
      if (isMounted) {
        setIsConnected(true);
        setSocketError("");
      }
    };

    const handleDisconnect = () => {
      if (isMounted) {
        setIsConnected(false);
      }
    };

    const handleSocketError = (err) => {
      if (isMounted) {
        setIsConnected(false);
        setSocketError(err.message || "Socket connection failed");
      }
    };

    socket.on("activity:new", handleNewActivity);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleSocketError);

    const fetchActivities = async () => {
      try {
        const response = await api.get("/activity");

        if (isMounted) {
          setActivities((previous) =>
            mergeActivities(previous, response.data.activities || []),
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Unable to fetch activities");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchActivities();
    socket.connect();

    return () => {
      isMounted = false;

      socket.off("activity:new", handleNewActivity);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleSocketError);

      socket.disconnect();
    };
  }, []);

  return {
    activities,
    loading,
    error,
    socketError,
    isConnected,
  };
};

export default useActivityFeed;
