import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import { PASSWORD_HASHES } from './passwordHash';

const Login = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('act12@tee!12ae&vc');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const hashedInput = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
    if (PASSWORD_HASHES.includes(hashedInput)) {
      onAuthenticated();
    } else {
      setError('Incorrect key entered');
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit}>
        <label>
          key required for access:
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit">Enter</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};

export default Login;