import HomePage from '@/components/HomePage'

// Cópia da página inicial para navegadores antigos
export const metadata = { alternates: { canonical: '/' } }

export default function IeHomePage() {
  // Envolve a Home em um wrapper .win7-preview para simular,
  // em navegadores modernos, o visual aproximado de IE/Windows 7.
  return (
    <div className="win7-preview">
      <HomePage />
    </div>
  )
}

