import React from "react";

const UnauthorizedPage: React.FC = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        backgroundColor: "#f8d7da",
        color: "#721c24",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
      }}
    >
      <h1>Unauthorized Access</h1>
      <p>If you see this page, you are in an unauthorized area. Please go back.</p>
      <button
        onClick={() => window.history.back()}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#721c24",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        Go Back
      </button>
    </div>
  );
};

export default UnauthorizedPage;
