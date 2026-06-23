import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../../config";
import "./GroupInfoModal.css";

function GroupInfoModal({
  selectedGroup,
  onClose,
}) {
  const [group, setGroup] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] =
    useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("user")
  );

  useEffect(() => {
    fetchGroup();
    fetchUsers();
  }, []);

  const fetchGroup = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/api/groups/${selectedGroup._id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      setGroup(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/api/users`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      setUsers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const addMember = async () => {
    if (!selectedUser) {
      return alert(
        "Please select a user"
      );
    }

    try {
      await axios.put(
        `${API_URL}/api/groups/add-member`,
        {
          groupId: group._id,
          userId: selectedUser,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      setSelectedUser("");
      fetchGroup();
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message
      );
    }
  };

  const removeMember = async (
    userId
  ) => {
    try {
      await axios.put(
        `${API_URL}/api/groups/remove-member`,
        {
          groupId: group._id,
          userId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      fetchGroup();
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message
      );
    }
  };

  if (!group) return null;

  const isAdmin =
    group.admin?._id ===
    currentUser?._id;

  return (
    <div className="group-modal-overlay">
      <div className="group-modal">

        <h2>
          👥 {group.name}
        </h2>

        <p>
          <strong>Admin:</strong>{" "}
          {group.admin?.name}
        </p>

        <hr />

        <h3>Members</h3>

        {isAdmin && (
          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <select
              value={selectedUser}
              onChange={(e) =>
                setSelectedUser(
                  e.target.value
                )
              }
            >
              <option value="">
                Select User
              </option>

              {users.map((user) => (
                <option
                  key={user._id}
                  value={user._id}
                >
                  {user.name}
                </option>
              ))}
            </select>

            <button
              onClick={addMember}
              style={{
                marginLeft: "10px",
              }}
            >
              Add Member
            </button>
          </div>
        )}

        {group.members.map(
          (member) => (
            <div
              key={member._id}
              className="member-row"
            >
              <div>
                {member.name}
              </div>

              <div>
                {group.admin._id ===
                  member._id && (
                  <span>
                    👑 Admin
                  </span>
                )}

                {isAdmin &&
                  group.admin._id !==
                    member._id && (
                    <button
                      style={{
                        marginLeft:
                          "10px",
                      }}
                      onClick={() =>
                        removeMember(
                          member._id
                        )
                      }
                    >
                      Remove
                    </button>
                  )}
              </div>
            </div>
          )
        )}

        <button
          onClick={onClose}
          style={{
            marginTop: "20px",
          }}
        >
          Close
        </button>

      </div>
    </div>
  );
}

export default GroupInfoModal;