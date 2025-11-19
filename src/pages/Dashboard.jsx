import React, {useEffect, useState} from "react";
import api from "../lib/api";
import { useAuth } from "../auth/AuthProvider";

function FilesPanel(){
  const [files, setFiles] = useState([]);
  const load = async ()=> {
    const r = await api.get("/api/files");
    setFiles(r.data.files || []);
  };
  useEffect(()=>{ load() },[]);
  async function del(id){
    if(!confirm("Delete file?")) return;
    await api.del(`/api/files/${id}`);
    load();
  }
  return (
    <div className="p-4 bg-white/6 rounded">
      <h3 className="font-semibold mb-2">Files</h3>
      {files.length===0 ? <div className="text-sm text-gray-300">No files yet.</div> : (
        <ul className="space-y-2">
          {files.map(f=>(
            <li key={f.job_id} className="flex items-center justify-between bg-white/4 p-2 rounded">
              <div>
                <div className="font-medium">{f.job_id}</div>
                <div className="text-xs text-gray-300">{f.size_bytes ?? 0} bytes — {f.status}</div>
              </div>
              <div className="flex gap-2">
                <a className="text-sm underline" href={`/storage/${f.filename}`}>Download</a>
                <button onClick={()=>del(f.job_id)} className="px-2 py-1 bg-white/8 rounded">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SessionsPanel(){
  const [sessions, setSessions] = useState([]);
  const load = async ()=> {
    try {
      const r = await api.get("/auth/sessions");
      setSessions(r.data || []);
    } catch (e) {
      console.error("Could not load sessions", e);
      setSessions([]);
    }
  };
  useEffect(()=>{ load() },[]);
  async function revoke(sessionId){
    if(!confirm("Revoke this session?")) return;
    try {
      await api.del(`/auth/sessions/${sessionId}`);
      load();
    } catch (e) {
      alert("Could not revoke session: " + (e.response?.data?.detail ?? e.message));
    }
  }
  return (
    <div className="p-4 bg-white/6 rounded">
      <h3 className="font-semibold mb-2">Sessions</h3>
      {sessions.length===0 ? <div className="text-sm text-gray-300">No sessions found.</div> : (
        <ul className="space-y-2">
          {sessions.map(s=>(
            <li key={s.id} className="flex items-center justify-between bg-white/4 p-2 rounded">
              <div>
                <div className="font-medium">{s.device_type} — {s.device_id}</div>
                <div className="text-xs text-gray-300">{s.created_at ? new Date(s.created_at).toLocaleString() : ''}</div>
              </div>
              <div>
                <button onClick={()=>revoke(s.id)} className="px-2 py-1 bg-white/8 rounded">Revoke</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard(){
  const { logout } = useAuth();
  const [storage, setStorage] = useState(null);
  const loadStorage = async ()=> {
    const r = await api.get("/api/storage");
    setStorage(r.data);
  };
  useEffect(()=>{ loadStorage() },[]);

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <FilesPanel/>
        </div>
        <div className="space-y-4">
          <div className="p-4 bg-white/6 rounded">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-300">Storage</div>
                <div className="font-semibold">{storage ? (storage.used_bytes/1024).toFixed(2)+" KB" : "—"}</div>
                <div className="text-xs text-gray-400">{storage ? (storage.plan + " — quota " + (storage.quota_bytes/1024/1024).toFixed(1)+" MB") : ""}</div>
              </div>
              <button onClick={logout} className="px-3 py-1 bg-white/8 rounded">Sign out</button>
            </div>
          </div>
          <SessionsPanel/>
        </div>
      </div>
    </div>
  );
}

