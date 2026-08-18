import Header from './Header'; // Import the Header component
import StudyBuddy from "../components/StudyBuddy";
import './Dashboard.css'; // Import the external CSS file

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      <Header />

      <main className="dashboard-main">
        <div className="dashboard-left">
          <div className="update-card">
            <div className="update-header">
              <h2>Latest Update</h2>
              <span>23 January</span>
            </div>
            <div>
              <h3>Mandatory SCT Completion For OPPE Eligibility</h3>
              <p>
                Dear Student, <br />
                This is a reminder that in order to attend the OPPE exam, you must complete the SCT.
              </p>
            </div>
          </div>
        </div>

        <StudyBuddy />
      </main>
    </div>
  );
}
