import {useEffect, useState} from "react";
import axiosClient from "../axios-client.js";
import {Link} from "react-router-dom";
import {useStateContext} from "../context/ContextProvider.jsx";
import {BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from "recharts";

export default function DebugData() {
  const [debugData, setDebugData] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeek());
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const {setNotification} = useStateContext()

  function getCurrentWeek() {
    const today = new Date();
    const firstDayOfWeek = new Date(today);
    const day = today.getDay(); 
    
    if (day === 0) {
      firstDayOfWeek.setDate(today.getDate() - 6);
    } else {
      firstDayOfWeek.setDate(today.getDate() - (day - 1));
    }
    
    return firstDayOfWeek.toISOString().split('T')[0];
  }

  function getAvailableWeeks() {
    const weeks = [];
    const today = new Date();
    
    for (let i = -4; i <= 1; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i * 7);
      
      const firstDayOfWeek = new Date(date);
      const day = date.getDay();
      
      if (day === 0) {
        firstDayOfWeek.setDate(date.getDate() - 6);
      } else {
        firstDayOfWeek.setDate(date.getDate() - (day - 1));
      }
      
      weeks.push(firstDayOfWeek.toISOString().split('T')[0]);
    }
    
    return weeks;
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  function getEndOfWeek(startDate) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + 6);
    return date;
  }

  useEffect(() => {
    getDebugData();
    getWeeklyStats();
  }, [])

  useEffect(() => {
    getWeeklyStats();
  }, [selectedWeek])

  const getWeeklyStats = () => {
    setStatsLoading(true);
    axiosClient.get(`/debugdata/weekly-stats?week=${selectedWeek}`)
      .then(({ data }) => {
        setStatsLoading(false);
        setWeeklyStats(data.data || []);
      })
      .catch(() => {
        setStatsLoading(false);
      });
  }

  const onDeleteClick = DebugData => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return
    }
    axiosClient.delete(`/debugdata/${DebugData.id}`)
      .then(() => {
        setNotification('User was successfully deleted')
        getDebugData()
      })
  }

  const getDebugData = () => {
    setLoading(true)
    axiosClient.get('/debugdata')
      .then(({ data }) => {
        setLoading(false)
        const sortedDebugData = data.data.sort((a, b) => a.id - b.id)
        setDebugData(sortedDebugData)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const countFailureModes = () => {
    const modes = [
      "No Wetting", "MissAlignment Comp", "Short Solder", "Software Corrupt", 
      "Miss Comp", "Crack Comp", "Demage Comp", "Wrong Value Comp", 
      "Dewetting Solder", "No Solder", "Wrong Comp"
    ];

    const result = modes.map(mode => ({
      name: mode,
      qty: debugData.filter(d => d.FailureMode === mode).length
    }));

    return result.sort((a, b) => b.qty - a.qty).slice(0, 10);
  }

  return (
    <div>
      
      <div className="card animated fadeInDown" style={{marginTop: "10px"}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
          <h4>Top 10 Chart</h4>
          <select 
            value={selectedWeek} 
            onChange={(e) => setSelectedWeek(e.target.value)}
            style={{padding: '8px', borderRadius: '4px'}}
          >
            {getAvailableWeeks().map(week => {
              const startDate = new Date(week);
              const endDate = getEndOfWeek(week);
              
              return (
                <option key={week} value={week}>
                  {formatDate(startDate)} - {formatDate(endDate)}
                </option>
              );
            })}
          </select>
        </div>
        <ResponsiveContainer width="75%" height={300}>
          <BarChart
            data={countFailureModes()}
            margin={{top: 20, right: 10, left: 20, bottom: 5}}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} interval={0} />
            <YAxis label={{ value: 'Defect Qty', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="qty" fill="#8884d8" name="Defect Qty" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{display: 'flex', justifyContent: "space-between", alignItems: "center"}}>
        <h3>Debug History</h3>
      </div>
      <div className="card animated fadeInDown">
        <table>
          <thead>
          <tr>
            <th>No</th>
            <th>Date</th>
            <th>Time</th>
            <th>IDs</th>
            <th>Customer</th>
            <th>Model</th>
            <th>Serial</th>
            <th>Detection</th>
            <th>FailureMode</th>
            <th>Findings</th>
            <th>Location</th>
            <th>Remarks</th>
            <th>Photo</th>
          </tr>
          </thead>
          {loading &&
            <tbody>
            <tr>
              <td colSpan="14" class="text-center">
                Loading...
              </td>
            </tr>
            </tbody>
          }
          {!loading &&
            <tbody>
            {debugData.map(d => (
                <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.Date}</td>
                <td>{d.Time}</td>
                <td>{d.IDs}</td>
                <td>{d.Customer}</td>
                <td>{d.Model}</td>
                <td>{d.Serial}</td>
                <td>{d.Detection}</td>
                <td>{d.FailureMode}</td>
                <td>{d.Finding}</td>
                <td>{d.Location}</td>
                <td>{d.Remarks}</td>
                <td>{d.Photo}</td>
              </tr>
            ))}
            </tbody>
          }
        </table>
      </div>

    </div>
  )
}
