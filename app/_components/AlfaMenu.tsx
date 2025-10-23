// app/_components/AlfaMenu.tsx
"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from 'primereact/button';
import { signOut } from 'next-auth/react';

export default function AlfaMenu() {
  const pathname = usePathname();

  const menuItems = [
    { label: 'Desarrollo', href: '/desarrollo', icon: 'pi-flask' },
    { label: 'Calidad', href: '/calidad', icon: 'pi-check-circle' },
    { label: 'Producción', href: '/produccion', icon: 'pi-cog' },
  ];

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <nav className="bg-primary shadow-2 mb-4">
      <div className="flex justify-content-between align-items-center px-4 py-3" style={{ maxWidth: '95%', margin: '0 auto' }}>
        <div className="flex align-items-center gap-2">
          <h3 className="text-white m-0">Portal Alfa Chilena</h3>
        </div>
        
        <div className="flex gap-2">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                label={item.label}
                icon={`pi ${item.icon}`}
                className={isActive(item.href) ? 'p-button-outlined' : 'p-button-text'}
                style={{ color: 'white' }}
              />
            </Link>
          ))}
          
          <Button
            label="Salir"
            icon="pi pi-sign-out"
            className="p-button-text"
            style={{ color: 'white' }}
            onClick={() => signOut({ callbackUrl: '/' })}
          />
        </div>
      </div>
    </nav>
  );
}