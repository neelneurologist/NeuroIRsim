
import React from "react";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <style>{`
        :root {
          --background: 217 33% 3%;
          --foreground: 197 100% 88%;
          --card: 222 47% 11%;
          --card-foreground: 197 100% 88%;
          --popover: 222 47% 11%;
          --popover-foreground: 197 100% 88%;
          --primary: 189 94% 43%;
          --primary-foreground: 222 47% 11%;
          --secondary: 222 47% 15%;
          --secondary-foreground: 197 100% 88%;
          --muted: 217 33% 17%;
          --muted-foreground: 186 8% 55%;
          --accent: 189 94% 43%;
          --accent-foreground: 222 47% 11%;
          --destructive: 0 63% 60%;
          --destructive-foreground: 210 40% 98%;
          --border: 217 33% 17%;
          --input: 217 33% 17%;
          --ring: 189 94% 43%;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
      {children}
    </div>
  );
}
