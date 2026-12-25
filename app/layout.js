import './globals.css';

export const metadata = {
  title: 'SupplierZon — Industrial B2B & VFD Directory',
  description: 'Connect with verified industrial automation and VFD suppliers across India.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
