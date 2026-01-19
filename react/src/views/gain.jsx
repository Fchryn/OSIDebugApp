import {useEffect, useState} from "react";
import axiosClient from "../axios-client.js";
import {Link} from "react-router-dom";
import {useStateContext} from "../context/ContextProvider.jsx";
import {BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from "recharts";

export default function DebugData() {
  const [debugData, setDebugData] = useState([]);
  const [loading, setLoading] = useState(false);
  const {setNotification, filters} = useStateContext()
  const [weeklyFindings, setWeeklyFindings] = useState({});
  const [selectedWeek, setSelectedWeek] = useState("");

  useEffect(() => {
    getDebugData();
  }, [])

  useEffect(() => {
    getFilteredData();
  }, [filters]);

  useEffect(() => {
        fetchData();
    }, []);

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

  const getFilteredData = () => {
    setLoading(true);
    
    const params = {
      Customer: filters.Customer,
      Detection: filters.Detection,
      Finding: filters.Finding,
      Week: filters.Week
    };

    axiosClient.get('/debugdata/filter', { params })
      .then(({ data }) => {
        setLoading(false);
        setDebugData(data.data);
      })
      .catch(() => {
        setLoading(false);
        setNotification('Failed to load filtered data');
      });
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

  const fetchData = () => {
        setLoading(true);
        axiosClient.get('/debugdata')
            .then(({ data }) => setDebugData(data.data))
            .finally(() => setLoading(false));

        axiosClient.get('/debugdata/weekly-top-findings')
            .then(({ data }) => setWeeklyFindings(data.data));
    };

    const getTop10 = (weekData) => weekData?.sort((a, b) => b.count - a.count).slice(0, 10);

  return (
    <div>
      
      <div className="card animated fadeInDown" style={{marginTop: "10px"}}>
        <h4>Top 10 Chart {selectedWeek && - ${selectedWeek}}</h4>

        <select onChange={e => setSelectedWeek(e.target.value)}>
            <option value="">Select Week</option>
            {Object.keys(weeklyFindings).map(week => (
                <option key={week} value={week}>{week}</option>
            ))}
        </select>

        <ResponsiveContainer width="75%" height={300}>
          <BarChart
            data={getTop10(weeklyFindings[selectedWeek] || [])}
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
