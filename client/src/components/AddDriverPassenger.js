import React, { useState } from 'react';
import axios from 'axios';
const baseUrl = process.env.REACT_APP_BACKEND_URL;
const AddDriverPassenger = () => {
  const [type, setType] = useState('driver');
  const [name, setName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = `${baseUrl}/${type === 'driver' ? 'drivers' : 'passengers'}`;
      const response = await axios.post(url, { name, latitude: parseFloat(latitude), longitude: parseFloat(longitude) });
      setMessage(`${type} added: ${response.data.name}`);
      setName(''); setLatitude(''); setLongitude('');
    } catch (err) {
      console.error(err);
      setMessage('Error adding ' + type);
    }
  };

  return (
    <div style={{ width: '400px', margin: '20px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fff' }}>
      <h3 style={{ textAlign: 'center' }}>Add Driver / Passenger</h3>
      <form onSubmit={handleSubmit}>
        <label>Type:</label>
        <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '5px' }}>
          <option value="driver">Driver</option>
          <option value="passenger">Passenger</option>
        </select>
        <label>Name:</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '5px' }} required />
        <label>Latitude:</label>
        <input type="number" value={latitude} onChange={(e) => setLatitude(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '5px' }} required />
        <label>Longitude:</label>
        <input type="number" value={longitude} onChange={(e) => setLongitude(e.target.value)} style={{ width: '100%', marginBottom: '10px', padding: '5px' }} required />
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>Add {type}</button>
      </form>
      {message && <p style={{ textAlign: 'center', marginTop: '10px' }}>{message}</p>}
    </div>
  );
};

export default AddDriverPassenger;
