import React from 'react';
import Matches from './components/Matches';
import AddDriverPassenger from './components/AddDriverPassenger';
import DriversTable from './components/DriversTable';
import PassengersTable from './components/PassengersTable';
import './App.css';

function App() {
  return (
    <div>
      <h1>Optimal Ride-Sharing Matching</h1>
      <AddDriverPassenger />
      <Matches />
      <DriversTable />
      <PassengersTable />
    </div>
  );
}

export default App;
