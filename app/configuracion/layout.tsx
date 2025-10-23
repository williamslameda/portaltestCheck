"use client"
import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Sidebar } from 'primereact/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SubMenuItem {
    label: string;
    url: string;
}

interface NavigationItem {
    label: string;
    url: string;
    disabled?: boolean;
    subItems?: SubMenuItem[];
}

export default function TemplateDemo({
    children,
}: {
    children: React.ReactNode
}) {
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const pathname = usePathname();

    const navigationItems: NavigationItem[] = [
        {
            label: 'General',
            url: '/configuracion/general',
            disabled: true
        },
        {
            label: 'Proceso de Aprobación',
            url: '/configuracion/proceso_aprobacion',
            subItems: [
                { label: 'Etapas', url: '/configuracion/proceso_aprobacion/etapas' },
                { label: 'Modelos', url: '/configuracion/proceso_aprobacion/modelos' }
            ]
        },
        {
            label: 'Recepción',
            url: '/configuracion/recepcion',
            disabled: true
        },
        {
            label: 'Proyectos',
            url: '/configuracion/proyectos',
            disabled: false
        },
        {
            label: 'Campos de Usuarios',
            url: '/configuracion/campos_usuario',
            disabled: false
        }
    ];

    const isActiveRoute = (url: string) => pathname?.startsWith(url);
    const getCurrentSection = () => {
        return navigationItems.find(item =>
            pathname?.startsWith(item.url) ||
            item.subItems?.some(sub => pathname?.startsWith(sub.url))
        );
    };

    const currentSection = getCurrentSection();

    const DesktopNavigation = () => (
        <div className="hidden md:block">
            <div className="bg-white">
                <div className="flex gap-6 px-4 py-3">
                    {navigationItems.map((item) => (
                        <div key={item.label}>
                            {item.disabled ? (
                                <span className="text-gray-400 cursor-not-allowed px-3 py-2">
                                    {item.label}
                                </span>
                            ) : (
                                <Link
                                    href={item.subItems ? item.subItems[0].url : item.url}
                                    className={`nav-link px-3 py-2 border-round text-sm font-medium transition-all-200 ${
                                        isActiveRoute(item.url) ? 'nav-link-active' : 'nav-link-inactive'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {currentSection?.subItems && (
                <div className="bg-white">
                    <div className="flex gap-1 px-4 py-3">
                        {currentSection.subItems.map((subItem) => (
                            <Link
                                key={subItem.label}
                                href={subItem.url}
                                className={`sub-nav-link px-4 py-2 border-round text-sm font-semibold transition-all-200 ${
                                    pathname === subItem.url ? 'sub-nav-link-active' : 'sub-nav-link-inactive'
                                }`}
                            >
                                {subItem.label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    const MobileNavigation = () => (
        <div className="md:hidden">
            <div className="bg-white px-2 py-1 flex align-items-center justify-content-between">
                <Button
                    icon="pi pi-bars"
                    text
                    plain
                    onClick={() => setSidebarVisible(true)}
                />
            </div>

            <Sidebar
                visible={sidebarVisible}
                onHide={() => setSidebarVisible(false)}
                position="left"
                className="w-20rem"
            >
                <div className="p-4">
                    <h2 className="text-xl font-semibold mb-4">Opciones</h2>
                    <div className="flex flex-column gap-2">
                        {navigationItems.map((item) => (
                            <div key={item.label}>
                                {item.disabled ? (
                                    <div className="text-gray-400 px-3 py-2 cursor-not-allowed">
                                        {item.label}
                                    </div>
                                ) : (
                                    <>
                                        <Link
                                            href={item.subItems ? item.subItems[0].url : item.url}
                                            className={`mobile-nav-link block px-3 py-2 border-round font-medium transition-all-200 ${
                                                isActiveRoute(item.url) ? 'mobile-nav-link-active' : 'mobile-nav-link-inactive'
                                            }`}
                                            onClick={() => setSidebarVisible(false)}
                                        >
                                            {item.label}
                                        </Link>

                                        {item.subItems && isActiveRoute(item.url) && (
                                            <div className="ml-4 mt-1 flex flex-column gap-1">
                                                {item.subItems.map((subItem) => (
                                                    <Link
                                                        key={subItem.label}
                                                        href={subItem.url}
                                                        className={`mobile-sub-nav-link block px-3 py-2 text-sm border-round transition-all-200 ${
                                                            pathname === subItem.url ? 'mobile-sub-nav-link-active' : 'mobile-sub-nav-link-inactive'
                                                        }`}
                                                        onClick={() => setSidebarVisible(false)}
                                                    >
                                                        {subItem.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </Sidebar>
        </div>
    );

    return (
        <div className="min-h-screen bg-white">
            <h1 className="text-3xl font-bold px-4 py-4">Configuración</h1>
            <DesktopNavigation />
            <MobileNavigation />
            <div className="px-4 py-4">
                {children}
            </div>
        </div>
    );
}