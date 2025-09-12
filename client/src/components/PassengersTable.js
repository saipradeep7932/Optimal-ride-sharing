// src/components/PassengersTable.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';


const baseUrl = process.env.REACT_APP_BACKEND_URL;


const PassengersTable = () => {
  const [passengers, setPassengers] = useState([]);

  useEffect(() => {
    fetchPassengers();
  }, []);

  const fetchPassengers = async () => {
    try {
      const res = await axios.get(`${baseUrl}/passengers`);
      setPassengers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Update name instantly in UI
  const handleNameChange = async (passenger, newName) => {
    try {
      const res = await axios.patch(`${baseUrl}/passengers/${passenger.id}`, { name: newName });
      setPassengers(passengers.map(p => p.id === passenger.id ? res.data : p));
    } catch (err) {
      console.error("Error updating passenger name:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${baseUrl}/passengers/${id}`);
      setPassengers(passengers.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ width: '80%', margin: '20px auto' }}>
      <h3>Passengers</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#2196F3', color: 'white' }}>
          <tr>
            <th>Name</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {passengers.map(passenger => (
            <tr key={passenger.id} style={{ backgroundColor: '#f2f2f2' }}>
              <td>
                <input
                  type="text"
                  value={passenger.name}
                  onChange={(e) => handleNameChange(passenger, e.target.value)}
                  style={{ width: '100%' }}
                />
              </td>
              <td>{passenger.latitude}</td>
              <td>{passenger.longitude}</td>
              <td>
                <button
                  onClick={() => handleDelete(passenger.id)}
                  style={{ backgroundColor: 'red', color: 'white', padding: '5px', border: 'none', cursor: 'pointer' }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PassengersTable;
