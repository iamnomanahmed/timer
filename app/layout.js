import "./globals.css";

export const metadata = {
  title: "Pomodoro Timer",
  description: "A simple Pomodoro timer with voice announcements",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
