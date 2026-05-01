import { useState } from "react";
import { Eye, EyeOff, User, Mail, Lock, Key, ArrowLeft } from "lucide-react";
import { forgotPassword, resetPassword } from "../services/authService";
import toast from "react-hot-toast";

const initialAuthState = {
  name: "",
  email: "",
  password: "",
  otp: "",
  newPassword: ""
};

function AuthForm({ onSubmit, loading }) {
  const [mode, setMode] = useState("login");
  const [forgotStep, setForgotStep] = useState("email");
  const [formState, setFormState] = useState(initialAuthState);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [processing, setProcessing] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (mode === "register" && !formState.name.trim()) newErrors.name = "Name is required";
    if (!formState.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formState.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formState.password) {
      newErrors.password = "Password is required";
    } else if (formState.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      if (forgotStep === "email") {
        await forgotPassword(formState.email);
        setForgotStep("otp");
        toast.success("Reset code sent to your email!");
      } else {
        await resetPassword({ 
          email: formState.email, 
          otp: formState.otp, 
          newPassword: formState.newPassword 
        });
        toast.success("Password updated! You can now login.");
        setMode("login");
        setForgotStep("email");
        setFormState(initialAuthState);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors in the form");
      return;
    }
    await onSubmit(mode, formState);
    setFormState((prev) => ({ ...prev, password: "" }));
  };

  // ... handleForgotSubmit and other logic ...

  // ... rest of the component (Forgot Password flow) ...

  if (mode === "forgot") {
    return (
      <form onSubmit={handleForgotSubmit} className="form auth-form">
        <button type="button" className="ghost sm" onClick={() => setMode("login")} style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: 0 }}>
          <ArrowLeft size={16} /> Back to Login
        </button>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Reset Password</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {forgotStep === "email" ? "Enter your email to receive a reset code" : "Enter the code and your new password"}
          </p>
        </div>

        {forgotStep === "email" ? (
          <div className="input-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
              <Mail size={16} /> Email Address
            </label>
            <input
              name="email"
              type="email"
              value={formState.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>
        ) : (
          <>
            <div className="input-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
                <Key size={16} /> Reset Code
              </label>
              <input
                name="otp"
                value={formState.otp}
                onChange={handleChange}
                placeholder="6-digit code"
                required
                style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '1.25rem' }}
                maxLength={6}
              />
            </div>
            <div className="input-group" style={{ marginTop: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
                <Lock size={16} /> New Password
              </label>
              <input
                name="newPassword"
                type="password"
                value={formState.newPassword}
                onChange={handleChange}
                placeholder="At least 6 characters"
                required
              />
            </div>
          </>
        )}

        <button type="submit" className="primary" disabled={processing} style={{ width: '100%', padding: '0.75rem', marginTop: '1.5rem' }}>
          {processing ? "Processing..." : forgotStep === "email" ? "Send Reset Code" : "Update Password"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submitForm} className="form auth-form">
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          {mode === "login" ? "Enter your credentials to access your tasks" : "Sign up to start organizing your life"}
        </p>
      </div>

      {mode === "register" && (
        <div className="input-group">
          <label htmlFor="name" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
            <User size={16} /> Name
          </label>
          <input
            id="name"
            name="name"
            value={formState.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={errors.name ? "input-error" : ""}
            style={{ marginBottom: errors.name ? '0' : '1rem' }}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>
      )}

      <div className="input-group">
        <label htmlFor="email" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
          <Mail size={16} /> Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={formState.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className={errors.email ? "input-error" : ""}
          style={{ marginBottom: errors.email ? '0' : '1rem' }}
        />
        {errors.email && <span className="error-text">{errors.email}</span>}
      </div>

      <div className="input-group">
        <label htmlFor="password" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.875rem', fontWeight: '600' }}>
          <Lock size={16} /> Password
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formState.password}
            onChange={handleChange}
            placeholder="At least 6 characters"
            className={errors.password ? "input-error" : ""}
            style={{ paddingRight: '2.5rem' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '0.5rem',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              padding: '0.25rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <span className="error-text">{errors.password}</span>}
      </div>

      {mode === "login" && (
        <button 
          type="button" 
          className="ghost" 
          onClick={() => setMode("forgot")}
          style={{ width: '100%', textAlign: 'right', fontSize: '0.875rem', padding: '0.5rem 0', marginTop: '-0.5rem' }}
        >
          Forgot Password?
        </button>
      )}

      <div className="actions" style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <button type="submit" className="primary" disabled={loading} style={{ width: '100%', padding: '0.75rem' }}>
          {loading ? "Processing..." : mode === "login" ? "Login" : "Sign Up"}
        </button>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            const nextMode = mode === "login" ? "register" : "login";
            setMode(nextMode);
            setShowPassword(false);
          }}
          style={{ width: '100%', fontSize: '0.875rem' }}
        >
          {mode === "login" ? "Don't have an account? Sign Up" : "Already have an account? Login"}
        </button>
      </div>
    </form>
  );
}

export default AuthForm;
