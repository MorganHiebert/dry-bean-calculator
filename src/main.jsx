//most of this stuff is from the default react file. the rest was added to authenticate login to the app
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import Login from './verification/Login.jsx';

//selecting and making a var for the container
const container = document.getElementById('root');
const root = createRoot(container);

//the function that will determine if a user is authenticated or not
const EntryPoint = () => {
  const [authenticated, setAuthenticated] = useState(false); //set to true when debugging
  return authenticated ? (
    <App />
  ) : (
    <Login onAuthenticated={() => setAuthenticated(true)} />
  );
};

//render the app to the page so that it is actuall visable
root.render(
  <StrictMode>
    <EntryPoint />
  </StrictMode>
);