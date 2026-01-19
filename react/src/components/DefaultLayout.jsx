import {Link, Navigate, Outlet, useLocation} from "react-router-dom";
import {useStateContext} from "../context/ContextProvider";
import axiosClient from "../axios-client.js";
import {useState, useEffect} from "react";

export default function DefaultLayout() {
  const {user, token, setUser, setToken} = useStateContext();
  const [debugDataList, setDebugDataList] = useState([]);
  const [notification, setNotification] = useState('');
  const location = useLocation();
  const path = location.pathname;

  const isDebugPage = path === "/debugdata";
  const [uploadProgress, setUploadProgress] = useState(0);

  const [formData, setFormData] = useState({
    IDs: '', Customer: '', ProjectNumber: '', ProjectName: '', Serial: '', Detection: '',
    FailureMode: '', Finding: '', Location: '', Remarks: ''
  });

  if (!token) {
    return <Navigate to="/login"/>
  }

  const onLogout = ev => {
    ev.preventDefault()

    axiosClient.post('/logout')
      .then(() => {
        setUser({})
        setToken(null)
      })
  }

  useEffect(() => {
    axiosClient.get('/user')
      .then(({data}) => {
         setUser(data)
      })
  }, [])

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const fd = new FormData();
    Object.entries(formData).forEach(([k, v]) => fd.append(k, v || ''));
    if (photoFile) fd.append('Photo', photoFile);

    try {
      const res = await axiosClient.post('/debugdata', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: progressEvent => {
        if (progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percent);
        }
      }
    });

    setNotification('Saved successfully');
    setUploadProgress(0);

    setFormData({ 
      IDs: '', Customer: '', ProjectNumber: '', ProjectName: '', Serial: '', Detection: '',
    FailureMode: '', Finding: '', Location: '', Remarks: '' 
    });

    const saved = res.data.data;
    window.dispatchEvent(new CustomEvent('debugdata:added', { detail: saved }));

    } catch (err) {
      setNotification('Save failed');
      console.error(err);
    }
  };

  const handleReload = () => {
    axiosClient.get('/debugdata')
      .then(({ data }) => {
        setDebugDataList(data.data);
        setNotification('Data reloaded.');
      })
      .catch(() => setNotification('Failed to reload data'));
  };

  const handleClearAll = () => {
    if (!confirm('Are you sure to delete all debug data?')) return;

    axiosClient.delete('/debugdata')
      .then(() => {
        setDebugDataList([]);
        setNotification('All debug data deleted.');
      })
      .catch(() => setNotification('Failed to clear debug data'));
  };

  return (
    <div id="defaultLayout">
      <aside>
        <img src="/assets/images/OsiElectronics.png" alt="OsiElectronics" style={{width: '200px', height: 'auto'}} />
        <Link to="/dashboard" style={{ marginTop: '30px' }}>Dashboard</Link>
        <Link to="/users">Users</Link>
        {!isDebugPage && <Link to="/debugdata">Debug Form</Link>}
        {isDebugPage && (
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginTop: '40px' }}>
            <input type="text" name="IDs" value={formData.IDs} onChange={handleChange} placeholder="ID" />
          </div>
          <div className="form-group">
            <input type="text" name="Serial" value={formData.Serial} onChange={handleChange} placeholder="Serial Number" />
          </div>
          <div className="form-group">
            <input type="text" name="Customer" value={formData.Customer} onChange={handleChange} placeholder="Customer Name" />
          </div>
          <div className="form-group">
            <input type="text" name="ProjectNumber" value={formData.ProjectNumber} onChange={handleChange} placeholder="Project Number" />
          </div>
          <div className="form-group">
            <input type="text" name="ProjectName" value={formData.ProjectName} onChange={handleChange} placeholder="Project Name" />
          </div>

          <div className="form-group">
            <label><strong>Process Detection</strong></label>
            <select name="Detection" value={formData.Detection} onChange={handleChange}>
              <option value="">-- select --</option>
              <option>ICT</option>
              <option>Programming</option>
              <option>FCT</option>
              <option>Safe Launch</option>
              <option>RMA</option>
              <option>None</option>
            </select>
          </div>

          <div className="form-group">
            <label><strong>Failure Mode</strong></label>
            <select name="FailureMode" value={formData.FailureMode} onChange={handleChange}>
              <option value="">-- select --</option>
              <option>Open Fail(ICT)</option>
              <option>Short Fail(ICT)</option>
              <option>Analog Fail(ICT)</option>
              <option>Power Up Fail(ICT)</option>
              <option>Power Up NG(Prog)</option>
              <option>Programming NG(Prog)</option>
              <option>Read Firmware NG(FCT)</option>
              {Array.from({ length: 99 }, (_, i) => (
                <option key={i}>Step {i + 1} (FCT)</option>
              ))}
              <option>No Power(Safe Launch)</option>
              <option>No Output(Safe Launch)</option>
              <option>Output NG(Safe Launch)</option>
              <option>Current NG(Safe Launch)</option>
            </select>
          </div>

          <div className="form-group">
            <label><strong>Debug Findings</strong></label>
            <select name="Finding" value={formData.Finding} onChange={handleChange}>
              <option value="">-- select --</option>
              <option>No Defect Found (NDF)</option>
              <option>Software Corrupted (SoC)</option>
              <option>Short Solder (SS)</option>
              <option>No Solder (NS)</option>
              <option>Insuff Solder (SI)</option>
              <option>Crack Solder (CS)</option>
              <option>Dry Joint Solder (DJS)</option>
              <option>Excess Solder (ES)</option>
              <option>Splash Solder (SpS)</option>
              <option>No Wetting (NW)</option>
              <option>Dewetting (DW)</option>
              <option>Tompstone Comp (TSc)</option>
              <option>Wrong Orientation Comp (WO)</option>
              <option>Missalignment Comp (MaC)</option>
              <option>Up Side Down Comp (UsdC)</option>
              <option>Missing Comp (MC)</option>
              <option>Deffective Comp (DC)</option>
              <option>Wrong Comp (WC)</option>
              <option>Wrong Value Comp (WvC)</option>
              <option>Extra Comp (EC)</option>
              <option>Crack Comp (CC)</option>
              <option>Demage Comp (DC)</option>
              <option>Burn Comp (BC)</option>
              <option>Lifted Comp (LC)</option>
              <option>Lifted Lead Comp (LLC)</option>
              <option>Lead Band Comp (LbC)</option>
              <option>Lead Protusion NG (LP)</option>
              <option>Burn PCB (BPCB)</option>
              <option>Open Pad PCB</option>
              <option>Short Trace PCB</option>
              <option>Demage PCB</option>
              <option>Open Trace PCB</option>
              <option>Solder Bridge</option>
              <option>Solderball</option>
              <option>Foreign Material</option>
              <option>Open Trace</option>
              <option>Short Trace</option>
              <option>Tester Probe Dirty</option>
              <option>TH Comp Lead Dirty</option>
              <option>Wire Demage</option>
              <option>Short to Shield</option>
              <option>Open/Material Issue</option>
              <option>Delamination PCB (Del)</option>
              <option>ICT Pin Contact NG</option>
              <option>Test Point Covered by Green Mask</option>
              <option>Test Point Dirty</option>
              <option>FCT Probes Contact NG</option>
              <option>Others</option>
            </select>
          </div>

          <div className="form-group">
            <label><strong>Debug Next Process</strong></label>
            <select name="Remarks" value={formData.Remarks} onChange={handleChange}>
              <option value="">-- select --</option>
              <option>Re-Test ICT - Passed</option>
              <option>Re-Test FCT - Passed</option>
              <option>Re-Test Safe Launch - Passed</option>
              <option>Re-Test Programming - Passed</option>
              <option>Go To Rework</option>
              <option>Re-Programming After Rework - Passed</option>
              <option>Re-ICT After Rework - Passed</option>
              <option>Re-FCT After Rework - Passed</option>
              <option>Re-Test Safe Launch After Rework - Passed</option>
              <option>Scrap</option>
            </select>
          </div>

          <div className="form-group">
            <input type="text" name="Location" value={formData.Location} onChange={handleChange} placeholder="Location of Defect" />
          </div>

          <div className="form-group">
            <input type="text" name="FileName" value={formData.FileName} onChange={handleChange} placeholder="Photo File Name (e.g., /images/debug1.jpg)" />
          </div>

          <div className="form-group">
            <label>Image Preview</label><br/>
            <img src="/assets/images/PCBA-Component.jpeg" alt="Preview" style={{width: '200px', height: 'auto'}} />
          </div>

          <div className="form-group" style={{ marginTop: '20px'}}>
            <button type="button" onClick={handleReload}>Re-Load</button>
            <button type="button" onClick={handleClearAll}>Clear</button>
            <button type="button">Image</button>
            <button type="submit">Save</button>
          </div>
          {uploadProgress > 0 && <div>Uploading: {uploadProgress}%</div>}
        </form>
        )}
      </aside>
      <div className="content">
        <header>
          <div>
            <h1>DEBUG ANALYSIS REPORT</h1>
          </div>

          {isDebugPage && (
            <>
          
          <div className="form-group">
            <label><strong>Sorting Table</strong></label>
            <select>
              <option value="">-- select --</option>
              <option>Casco</option>
              <option>Tecvox</option>
              <option>Zonar</option>
              <option>BorgWarner</option>
              <option>IMI</option>
              <option>Carling</option>
              <option>Honda</option>
            </select>
          </div>

          <div className="form-group">
            <select>
              <option value="">-- select --</option>
              <option>ICT</option>
              <option>Programming</option>
              <option>Fct</option>
              <option>Safe Launch</option>
              <option>RMA</option>
              <option>None</option>
            </select>
          </div>

          <div className="form-group">
            <select>
              <option value="">-- select --</option>
              <option>Software Corrupt</option>
              <option>Short Solder</option>
              <option>No Solder</option>
              <option>Insuff Solder</option>
              <option>Crack Solder</option>
              <option>Dry Joint Solder</option>
              <option>Excess Solder</option>
              <option>Splash Solder</option>
              <option>No Wetting</option>
              <option>TompStone Comp</option>
              <option>Wrong Orientation Comp</option>
              <option>Missalignment Comp</option>
              <option>Up Side Down Comp</option>
              <option>Missing Comp</option>
              <option>Defective Comp</option>
              <option>Wrong Comp</option>
              <option>Wrong Value Comp</option>
              <option>Extra Comp</option>
              <option>Crack Comp</option>
              <option>Demage Comp</option>
              <option>Burn Comp</option>
              <option>Lifted Comp</option>
              <option>Lifted Lead Comp</option>
              <option>Lead Bend Comp</option>
              <option>Lead Protrusion NG</option>
              <option>Burn PCB</option>
              <option>Open Pad PCB</option>
              <option>Short Trace PCB</option>
              <option>Demage PCB</option>
              <option>Open Trace PCB</option>
              <option>Delamination PCB</option>
              <option>ICT Pin Contact NG</option>
              <option>Test Point Covered by Green Mask</option>
              <option>Test Point Contact NG</option>
              <option>Others</option>
              <option>None</option>
            </select>
          </div>

          <div className="form-group">
            <label><strong>Custom Data</strong></label>
            <select>
              <option value="">-- select --</option>
              {Array.from({ length: 99 }, (_, i) => (
                <option key={i}>Week {i + 1}</option>
              ))}
            </select>
          </div>
          </>
          )}
          <div>
            {user.name} &nbsp; &nbsp;
            <a onClick={onLogout} className="btn-logout" href="#">Logout</a>
          </div>
        </header>
        <main>
          <Outlet/>
        </main>
        {notification &&
          <div className="notification">
            {notification}
          </div>
        }
      </div>
    </div>
  )
}