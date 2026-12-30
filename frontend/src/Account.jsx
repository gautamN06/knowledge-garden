import { useEffect, useState } from "react";
import { supabase } from "./supabase";

function Account() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(event) {
    event.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setMessage(error ? error.message : "Check your email for the sign-in link.");
  }

  return (
    <div className="account">
      <button
        className={user ? "avatar" : "primary-button"}
        aria-label="Account"
        onClick={() => setOpen(!open)}
      >
        {user ? user.email[0].toUpperCase() : "Log in"}
      </button>

      {open && (
        <div className="account-panel">
          {user ? (
            <>
              <p>{user.email}</p>
              <button className="secondary-button" onClick={() => supabase.auth.signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <form onSubmit={signIn}>
              <p>We'll email you a link. No password needed.</p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                required
              />
              <button className="primary-button">Send link</button>
              {message && <p>{message}</p>}
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default Account;