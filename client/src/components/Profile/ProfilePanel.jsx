import "./Profile.css";

function ProfilePanel() {
  return (
    <div className="profile-panel">

      <div className="empty-profile">
        <p>Select a user to view profile</p>
      </div>

      <div className="section">
        <h4>Shared Media</h4>

        <div className="media-grid">
          <div className="media"></div>
          <div className="media"></div>
          <div className="media"></div>
        </div>
      </div>

      <div className="section">
        <h4>Files & Documents</h4>

        <div className="file-item">📄 Project_Specs_V2.pdf</div>
        <div className="file-item">📊 User_Analytics.csv</div>
      </div>

    </div>
  );
}

export default ProfilePanel;