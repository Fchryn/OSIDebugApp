import {Link, Navigate, Outlet} from "react-router-dom";
import {useStateContext} from "../context/ContextProvider";
import axiosClient from "../axios-client.js";
import {useState, useRef, useEffect} from "react";

export default function DefaultLayout() {
  const {user, token, setUser, setToken, notification} = useStateContext();

  const [filters, setFilters] = useState({
    Customer: '',
    Detection: '',
    Finding: '',
    Week: ''
  });

  const [formData, setFormData] = useState({
      IDs: '', Serial: '', Customer: '', ProjectNumber: '', Detection: '', FailureMode: '', Finding: '', Remarks: '', Location: ''
    });

  const [scanData, setScanData] = useState({ SN: '', CUST: '', PNO: '', PNAME: '' });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFileName, setPhotoFileName] = useState('');
  const [debugDataList, setDebugDataList] = useState([]);

  const scanInputRef = useRef(null);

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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }

  useEffect(() => {
    axiosClient.get('/user')
      .then(({data}) => {
         setUser(data)
      })
  }, [])

  useEffect(() => {
    scanInputRef.current?.focus();
  }, []);

  const handleScanChange = e => {
    const value1 = e.target.value1;
    const parts = value1.split(';').reduce((acc, p) => {
      const [k, v] = p.split(':');
      if (k && v) acc[k.trim()] = v.trim();
      return acc;
    }, {});

    const ready = parts.SN && parts.CUST && parts.PNO && parts.PNAME;
    if (ready) {
      setScanData({
        SN: parts.SN,
        CUST: parts.CUST,
        PNO: parts.PNO,
        PNAME: parts.PNAME
      });

      axiosClient.post('/datadebug', {
        SN: parts.SN,
        CUST: parts.CUST,
        PNO: parts.PNO,
        PNAME: parts.PNAME
      })
      .then(() => setNotification('Scan saved!'))
      .catch(() => setNotification('Save failed'));

      e.target.value1 = '';
    }

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoto = e => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setPhotoFileName(file.name);
    }
  };

  const handlePickImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png, image/jpeg, image/jpg';
    input.onchange = handlePhoto;
    input.click();
  };

  const handleSubmit = e => {
    e.preventDefault();

    const fd = new FormData();
    Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
    if (photoFile) fd.append('Photo', photoFile);

    axiosClient.post('/debugdata', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
      .then(() => {
        setNotification('Saved!');
        setFormData({
          IDs: '', Serial: '', Customer: '', ProjectNumber: '', Detection: '', FailureMode: '', Finding: '', Remarks: '', Location: ''
        });
        setPhotoFile(null);
        setPhotoPreview(null);
        setPhotoFileName('');
        handleReload();
      })
      .catch(err => {
        setNotification('Save error');
        console.error(err);
      });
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
        <img src="/assets/images/OsiElectronics.png" alt="Preview" style={{width: '200px', height: 'auto'}} />
        <Link to="/dashboard" style={{ marginTop: '30px' }}>Dashboard</Link>
        <Link to="/users">Users</Link>
        <form onSubmit={handleSubmit}>
          <input
            ref={scanInputRef}
            type="text"
            onChange={handleScanChange}
            style={{ position: 'absolute', top: 0, left: 0, opacity: 0 }}
          />
          <div className="form-group" style={{ marginTop: '40px' }}>
            <input type="text" name="IDs" value={formData.IDs} onChange={handleChange} placeholder="ID" />
          </div>
          <div className="form-group">
            <input type="text" name="Serial" value={formData.Serial} value1={scanData.SN} onChange={handleChange} placeholder="Serial Number" />
          </div>
          <div className="form-group">
            <input type="text" name="Customer" value={formData.Customer} value1={scanData.CUST} onChange={handleChange} placeholder="Customer Name" />
          </div>
          <div className="form-group">
            <input type="text" name="ProjectNumber" value={formData.ProjectNumber} value1={scanData.PNO} onChange={handleChange} placeholder="Project Number" />
          </div>
          <div className="form-group">
            <input type="text" name="ProjectName" value1={scanData.PNAME} onChange={handleChange} placeholder="Project Name" />
          </div>

          <div className="form-group">
            <label><strong>Process Detection</strong></label>
            <select name="Detection" value={formData.Detection} onChange={handleChange}>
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
            <input type="text" placeholder="Photo File Name (e.g., /images/debug1.jpg)" value={photoFileName} readOnly />
          </div>

          {photoPreview && (
          <div className="form-group">
            <label>Image Preview</label><br/>
            <img src={photoPreview} alt="Preview" style={{width: '200px', height: 'auto'}} />
          </div>
          )}

          <div className="form-group" style={{ marginTop: '20px'}}>
            <button type="button">Re-Load</button>
            <button type="button">Clear</button>
            <button type="button" onClick={handlePickImage}>Image</button>
            <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            <button type="submit">Save</button>
          </div>
          {notification && <p>{notification}</p>}
        </form>

      </aside>
      <div className="content">
        <header>
          <div>
            <h1>DEBUG ANALYSIS REPORT</h1>
          </div>
          
          <div className="form-group">
            <label><strong>Sorting Table</strong></label>
            <select name="Customer" value={filters.Customer} onChange={handleFilterChange}>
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
            <select name="Detection" value={filters.Detection} onChange={handleFilterChange}>
              <option>ICT</option>
              <option>Programming</option>
              <option>Fct</option>
              <option>Safe Launch</option>
              <option>RMA</option>
              <option>None</option>
            </select>
          </div>

          <div className="form-group">
            <select name="Finding" value={filters.Finding} onChange={handleFilterChange}>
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
            <select name="Week" value={filters.Week} onChange={handleFilterChange}>
              {Array.from({ length: 99 }, (_, i) => (
                <option key={i}>Week {i + 1}</option>
              ))}
            </select>
          </div>

          <div>
            {user.name} &nbsp; &nbsp;
            <a onClick={onLogout} className="btn-logout" href="#">Logout</a>
          </div>
        </header>
        <main>
          <Outlet context={{ filters }}/>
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
}
