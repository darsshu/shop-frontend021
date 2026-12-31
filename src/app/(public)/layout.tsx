import { fetchPublicSiteData } from '@/lib/public-api';
import { Header } from '@/components/public/Header';
import { Footer } from '@/components/public/Footer';
import { WhatsAppFloat } from '@/components/public/WhatsAppFloat';
import { MotionProvider } from '@/components/public/MotionProvider';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { product, settings } = await fetchPublicSiteData();

  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col bg-white text-ink overflow-x-clip">
        <Header settings={settings} />
        <main id="main-content" className="flex-1 w-full">
          {children}
        </main>
        <Footer settings={settings} product={product} />
        <WhatsAppFloat
          whatsappNumber={settings.whatsappNumber}
          productName={product?.name || settings.companyName}
        />
      </div>
    </MotionProvider>
  );
}
