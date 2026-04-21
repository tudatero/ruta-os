import "./globals.css";

export const metadata = {
  title: "RUTA.OS — Logistics Platform",
  description: "Internal operations dashboard for truck transportation management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
