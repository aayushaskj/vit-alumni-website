import type { Metadata } from 'next';
import Script from 'next/script';
import { ClerkProvider } from '@clerk/nextjs';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const GA_ID = 'G-Y315G8JWCH';

const SITE_TITLE = 'VIT Alumni Association (not official)';
const SITE_DESCRIPTION =
  'An independent, volunteer-run community for VIT alumni across campuses: find fellow VITians, request referrals, connect with mentors, and join city meetups. Not affiliated with or endorsed by VIT University or VITAA.';

export const metadata: Metadata = {
  metadataBase: new URL('https://vitalumni.com'),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: 'https://vitalumni.com',
    siteName: 'VIT Alumni (not official)',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          {/* Google Analytics 4 */}
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
        </head>
        <body>
          {children}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
