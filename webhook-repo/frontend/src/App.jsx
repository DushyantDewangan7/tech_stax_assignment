import React from 'react';
import EventFeed from './components/EventFeed';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">GitHub Event Stream</h1>
          <p className="mt-2 text-gray-600">Live webhook events from MongoDB</p>
        </header>
        <main>
          <EventFeed />
        </main>
      </div>
    </div>
  );
}

export default App;
