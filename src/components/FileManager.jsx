import { useEffect, useState } from "react";
import './FileManager.css';

export default function FileManager() {
  const [files, setFiles] = useState([]);
  const [gapiReady, setGapiReady] = useState(false);
  const accessToken = localStorage.getItem("access_token");

  useEffect(() => {
    const initGapi = async () => {
      if (!window.gapi) {
        console.error("GAPI not available");
        return;
      }

      window.gapi.load("client", async () => {
        await window.gapi.client.init({
          discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"],
        });
        window.gapi.client.setToken({ access_token: accessToken });
        setGapiReady(true);
      });
    };

    initGapi();
  }, [accessToken]);

  const loadFiles = async () => {
    if (!gapiReady) return;

    try {
      const response = await window.gapi.client.drive.files.list({
        pageSize: 10,
        fields: "files(id, name)",
      });
      setFiles(response.result.files || []);
    } catch (error) {
      console.error("Error loading files:", error);
    }
  };

  useEffect(() => {
    if (gapiReady) loadFiles();
  }, [gapiReady]);

  const uploadFile = async (event) => {
    const file = event.target.files[0];
    if (!file || !accessToken) return;

    const metadata = { name: file.name, mimeType: file.type };
    const form = new FormData();
    form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    form.append("file", file);

    try {
      const res = await fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}` },
          body: form,
        }
      );

      const result = await res.json();
      console.log("Uploaded:", result);
      loadFiles();
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  const downloadFile = async (fileId, fileName) => {
    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  const deleteFile = async (fileId) => {
    try {
      await window.gapi.client.drive.files.delete({ fileId });
      alert("Deleted");
      loadFiles();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

//   return (
//     <div className="file-manager-container" style={{ padding: "1rem" }}>
//       <h2>📂 Google Drive File Manager</h2>
//       <input type="file" onChange={uploadFile} />

//       <ul>
//         {files.map((file) => (
//           <li key={file.id}>
//             {file.name}
//             <button onClick={() => downloadFile(file.id, file.name)}>⬇️</button>
//             <button onClick={() => deleteFile(file.id)}>🗑️</button>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
    return (
    <div className="file-manager-container">
        <h2>📁 Google Drive File Manager</h2>

        <div className="upload-section">
        <label className="custom-file-upload">
            <input type="file" onChange={uploadFile} />
            📤 Upload File
        </label>
        </div>

        <ul className="file-list">
        {files.map((file) => (
            <li className="file-item" key={file.id}>
            <span className="file-name">{file.name}</span>
            <div className="file-actions">
                <button className="btn download" onClick={() => downloadFile(file.id, file.name)}>⬇</button>
                <button className="btn delete" onClick={() => deleteFile(file.id)}>🗑</button>
            </div>
            </li>
        ))}
        </ul>
    </div>
    );
}
