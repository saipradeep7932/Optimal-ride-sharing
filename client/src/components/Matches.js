// src/components/Matches.js
import React, { useState } from 'react';
import axios from 'axios';

const baseUrl = process.env.REACT_APP_BACKEND_URL;
const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');

  const fetchMatches = async () => {
    try {
      // Fetch matches from backend
      const res = await axios.get(`${baseUrl}/match`);
      setMatches(res.data.matches || []);
      setError('');
    } catch (err) {
      console.error(err);
      setMatches([]);
      setError('Error fetching matches. Make sure drivers and passengers exist.');
    }
  };

  return (
    <div style={{ width: '80%', margin: '20px auto' }}>
      <h3>Optimal Matches</h3>
      <button
        onClick={fetchMatches}
        style={{
          padding: '10px 20px',
          backgroundColor: '#4caf50',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        Calculate Matches
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {matches.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#ff9800', color: 'white' }}>
            <tr>
              <th>Driver</th>
              <th>Passenger</th>
              <th>Distance (km)</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((match, idx) => (
              <tr key={idx} style={{ backgroundColor: '#f2f2f2' }}>
                <td>{match.driver.name}</td>
                <td>{match.passenger.name}</td>
                <td>{match.distance.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Matches;
