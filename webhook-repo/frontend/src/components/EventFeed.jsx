import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

const EventFeed = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/events');
      setEvents(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const intervalId = setInterval(fetchEvents, 15000); // Poll every 15 seconds

    return () => clearInterval(intervalId);
  }, []);

  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    return date.toUTCString(); // Returns readable UTC format like "Fri, 30 Jan 2026 12:00:00 GMT"
  };

  const formatEventMessage = (event) => {
    const timestamp = formatTimestamp(event.timestamp);
    switch (event.action) {
      case 'PUSH':
        return `${event.author} pushed to ${event.to_branch} on ${timestamp} UTC`;
      case 'PULL_REQUEST':
        return `${event.author} submitted a pull request from ${event.from_branch} to ${event.to_branch} on ${timestamp} UTC`;
      case 'MERGE':
        return `${event.author} merged branch ${event.from_branch} to ${event.to_branch} on ${timestamp} UTC`;
      default:
        return `${event.author} performed ${event.action} on ${timestamp} UTC`;
    }
  };

  if (loading && events.length === 0) {
    return <div className="text-center text-gray-500">Loading events...</div>;
  }

  if (error && events.length === 0) {
    return <div className="text-center text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <div key={event._id} className="bg-white shadow-md rounded-lg p-6 border border-gray-200 transition duration-150 hover:shadow-lg">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                event.action === 'PUSH' ? 'bg-blue-100 text-blue-800' :
                event.action === 'PULL_REQUEST' ? 'bg-green-100 text-green-800' :
                event.action === 'MERGE' ? 'bg-purple-100 text-purple-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {event.action}
              </span>
              <span className="text-sm text-gray-500 font-mono">
                {event.request_id}
              </span>
            </div>
            
            <p className="text-gray-900 font-medium text-lg">
              {formatEventMessage(event)}
            </p>
          </div>
        </div>
      ))}
      
      {events.length === 0 && (
        <div className="text-center text-gray-500 py-10">
          No events found. Waiting for webhooks...
        </div>
      )}
    </div>
  );
};

export default EventFeed;
