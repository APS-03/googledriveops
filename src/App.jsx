import { useState } from "react";
import GoogleLogin from "./components/GoogleLogin";
import FileManager from "./components/FileManager";

function App() {
  const [isSignedIn, setIsSignedIn] = useState(!!localStorage.getItem("access_token"));

  return (
    <div>
      {isSignedIn ? <FileManager /> : <GoogleLogin setIsSignedIn={setIsSignedIn} />}
    </div>
  );
}

export default App;
