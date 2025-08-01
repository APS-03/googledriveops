import { useEffect } from "react";
import './FileManager.css';

const CLIENT_ID = "506868908741-q0l8uclrja6vqjvnsm7ncng1adoemn0r.apps.googleusercontent.com";
const API_KEY = "AIzaSyDAwkG0w7nlyI07zzdLeImE3GguALPNo_s";
const SCOPES = "https://www.googleapis.com/auth/drive.file";

export default function GoogleLogin({ setIsSignedIn }) {
  useEffect(() => {
    const loadGapi = () => {
      if (window.gapi) {
        window.gapi.load("client", async () => {
          await window.gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"],
          });
        });
      }
    };
    loadGapi();
  }, []);

  const handleSignIn = () => {
    if (!window.google || !window.google.accounts) {
      alert("Google APIs not loaded");
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response) => {
        if (response.access_token) {
          localStorage.setItem("access_token", response.access_token);
          window.gapi.client.setToken({ access_token: response.access_token });
          setIsSignedIn(true);
        } else {
          alert("Failed to get token");
        }
      },
    });

    tokenClient.requestAccessToken();
  };

  return (
    <div>
      <button className='custom-file-upload' onClick={handleSignIn}>Sign in with Google</button>
    </div>
  );
}
