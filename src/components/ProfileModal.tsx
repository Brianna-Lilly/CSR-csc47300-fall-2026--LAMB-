import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import {
  AVATARS,
  fetchMyReports,
  fetchUser,
  type MyReport,
  type Profile,
} from "../data/api";
import { useAuth } from "../data/auth";
import {
  describeKey,
  getCrowdingLabel,
  getStatus,
} from "../data/buildingData";
import { useStatuses } from "../data/useStatuses";

function ProfileModal() {
  const { username } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  let content: ReactNode;

  if (loading) {
    content = <p>Loading...</p>;
  } else if (!username) {
    if (user) return <Navigate to={`/profile/${user.username}`} replace />;
    content = <AuthForm />;
  } else {
    content = <ProfileDetails key={username} username={username.toLowerCase()} />;
  }

  return (
    <div className="report-modal profile-modal" style={{ display: "flex" }}>
      <div className="report-modal-content">
        <button type="button" className="close-button" onClick={() => navigate("/")} />
        {content}
      </div>
    </div>
  );
}


function AuthForm() {
  const { logIn, signUp } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const switchMode = (next: "login" | "signup") => {
    setMode(next);
    setEmail("");
    setPassword("");
    setUsername("");
    setError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setError("");

    try {
      const me = mode === "login"
        ? await logIn(email.trim(), password)
        : await signUp(email.trim(), password, username.trim());
      navigate(`/profile/${me.username}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong, try again.");
      setSending(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <>
      <div className="profile-header">
        <img src="/images/sheep1.png" alt="" className="profile-avatar" />
        <div>
          <h2>{isLogin ? "Profile" : "Create Account"}</h2>
          <p className="profile-meta">
            {isLogin
              ? "Log in to see your profile and saved elevators."
              : "Pick a username to get started."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} autoComplete="off">
        {!isLogin && (
          <>
            <label htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              required
              autoComplete="off"
              minLength={3}
              maxLength={20}
              pattern="[A-Za-z0-9_]+"
              title="Letters, numbers and underscores only"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </>
        )}

        <label htmlFor="auth-email">Email</label>
        <input
          id="auth-email"
          type="email"
          required
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          type="password"
          required
          minLength={6}
          // "new-password" stops the browser from filling in saved logins
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="status-error" style={{ marginTop: 10 }}>{error}</p>}

        <button type="submit" className="report-submit" disabled={sending}>
          {sending ? "One sec..." : isLogin ? "Log In" : "Create Account"}
        </button>
      </form>

      <p className="auth-switch">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button
          type="button"
          className="link-btn"
          onClick={() => switchMode(isLogin ? "signup" : "login")}
        >
          {isLogin ? "Create one" : "Log in"}
        </button>
      </p>
    </>
  );
}


function ProfileDetails({ username }: { username: string }) {
  const { user, logOut, setAvatar } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [picking, setPicking] = useState(false);

  const isMe = user?.username === username;

  useEffect(() => {
    fetchUser(username)
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, [username]);

  if (error) return <p className="status-error">{error}</p>;
  if (!profile) return <p>Loading...</p>;

  const avatar = isMe ? user.avatar : profile.avatar;
  const joined = new Date(profile.joined).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const pickAvatar = async (choice: string) => {
    setPicking(false);
    try {
      await setAvatar(choice);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't change your picture.");
    }
  };

  const handleLogOut = () => {
    logOut();
    navigate("/");
  };

  return (
    <>
      <div className="profile-header">
        <img src={`/images/${avatar}`} alt="" className="profile-avatar" />
        <div>
          <h2>{profile.username}</h2>
          <p className="profile-meta">
            Joined {joined} · {profile.report_count}{" "}
            {profile.report_count === 1 ? "report" : "reports"}
          </p>
          {isMe && (
            <button type="button" className="link-btn" onClick={() => setPicking(!picking)}>
              {picking ? "Cancel" : "Change picture"}
            </button>
          )}
        </div>
      </div>

      {picking && (
        <div className="avatar-picker">
          {AVATARS.map((choice) => (
            <button
              key={choice}
              type="button"
              className={choice === avatar ? "selected" : ""}
              onClick={() => pickAvatar(choice)}
            >
              <img src={`/images/${choice}`} alt="" />
            </button>
          ))}
        </div>
      )}

      {isMe && (
        <>
          <MyRoute />
          <MyReports />
          <button type="button" className="logout-btn" onClick={handleLogOut}>
            Log Out
          </button>
        </>
      )}
    </>
  );
}


function MyRoute() {
  const { user, toggleSaved } = useAuth();
  const { statuses, loading } = useStatuses();
  const saved = user?.saved || [];

  return (
    <div className="profile-section">
      <h3>My Route</h3>

      {saved.length === 0 ? (
        <p className="profile-empty">
          Tap the ☆ on any elevator or escalator to keep an eye on it here.
        </p>
      ) : (
        <ul className="profile-list">
          {saved.map((key) => {
            const { working, crowding } = getStatus(statuses, key);
            const down = working === "no";

            return (
              <li key={key}>
                <div>
                  <div>{describeKey(key)}</div>
                  {!loading && (
                    <span className={`status-badge ${down ? "busy" : "normal"}`}>
                      {down ? "Out of Service" : getCrowdingLabel(crowding)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="star-btn saved"
                  title="Remove from My Route"
                  onClick={() => toggleSaved(key)}
                >
                  ★
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}


function MyReports() {
  const [reports, setReports] = useState<MyReport[] | null>(null);

  useEffect(() => {
    fetchMyReports()
      .then(setReports)
      .catch(() => setReports([]));
  }, []);

  const describeReport = (report: MyReport) => {
    const parts = [];
    if (report.working === "no") parts.push("Out of service");
    if (report.working === "yes") parts.push("Working");
    if (report.crowding !== "unknown") parts.push(getCrowdingLabel(report.crowding));
    return parts.join(" · ");
  };

  return (
    <div className="profile-section">
      <h3>Recent Reports</h3>

      {reports === null ? (
        <p className="profile-empty">Loading...</p>
      ) : reports.length === 0 ? (
        <p className="profile-empty">You haven't sent any reports yet.</p>
      ) : (
        <ul className="profile-list">
          {reports.map((report) => (
            <li key={report.created_at}>
              <div>
                <div>{describeKey(report.equipment_key)}</div>
                <div className="profile-meta">
                  {describeReport(report)} ·{" "}
                  {new Date(report.created_at).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ProfileModal;
