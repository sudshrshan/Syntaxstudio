import './globals.css';
export const metadata = { title: 'SYNTAX STUDIO — Web Developer & Digital Agency', description: 'Full-stack freelance studio: websites, dashboards, web apps, brand identity and resumes.' };
export default function RootLayout({ children }) {
  return (<html lang="en"><head>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600;1,700&family=Inter:wght@300;400;500;600&family=Dancing+Script:wght@600&display=swap" rel="stylesheet" />
  </head><body>{children}</body></html>);
}
