// app/apps/components/HamburgerMenu.tsx
"use client";
import { useState } from "react";
import { Sidebar } from "primereact/sidebar";
import { Button } from "primereact/button";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useGetMyPermissionsQuery } from "../../redux/services/endpointsApi";
import "./ButtonMenu.css";

// Tipos
interface BaseMenuItem {
  label: string;
  icon: string;
  path: string;
  active: boolean;
}

interface MenuItemWithSubItems extends Omit<BaseMenuItem, 'path' | 'active'> {
  items: BaseMenuItem[];
}

type MenuItem = BaseMenuItem | MenuItemWithSubItems;

export default function HamburgerMenu() {
  const [visible, setVisible] = useState<boolean>(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const router = useRouter();

  // Obtener permisos del usuario
  const { data: userPermissions } = useGetMyPermissionsQuery();

  const handleNavigation = (path: string, active: boolean): void => {
    if (active) {
      router.push(path);
      setVisible(false);
    }
  };

  const toggleExpanded = (itemKey: string): void => {
    setExpandedItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  // Menú de Alfa Chilena - construido dinámicamente según permisos
  const buildMenuData = (): MenuItem[] => {
    const menu: MenuItem[] = [
      { label: "Inicio", icon: "pi pi-home", path: "/", active: true }
    ];

    // Módulo Desarrollo
    if (userPermissions?.desarrollo?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull) {
      const desarrolloItems: BaseMenuItem[] = [];

      // Crear precálculo
      if (userPermissions?.precalculos?.puedeCrear || userPermissions?.permisosGenerales?.accesoFull) {
        desarrolloItems.push({
          label: "Crear cálculo",
          icon: "pi pi-plus-circle",
          path: "/desarrollo/crear_precalculo",
          active: true
        });
      }

      // Listar precálculos - Si tiene acceso al módulo desarrollo puede ver la lista
      desarrolloItems.push({
        label: "Pre-cálculos",
        icon: "pi pi-calculator",
        path: "/desarrollo/listarPrecalculo",
        active: true
      });

      // Funcionalidades futuras (inactivas por ahora)
      desarrolloItems.push(
        { label: "Listado de Recetas creadas", icon: "pi pi-list", path: "/desarrollo/fichas-tecnicas", active: false },
        { label: "Fichas Técnicas", icon: "pi pi-file-edit", path: "/desarrollo/fichas-tecnicas", active: false },
        { label: "Crear Plan de Control de Calidad", icon: "pi pi-check-square", path: "/desarrollo/planes-calidad", active: false },
        { label: "Creación Ficha Técnica", icon: "pi pi-file-plus", path: "/desarrollo/fichas-tecnicas", active: false },
        { label: "Creación Norma de Elaboración", icon: "pi pi-cog", path: "/desarrollo/normas-elaboracion", active: false },
        { label: "Listado de Planes de Calidad", icon: "pi pi-list-check", path: "/desarrollo/planes-calidad", active: false },
        { label: "Consulta de Stock", icon: "pi pi-box", path: "/desarrollo/consulta-stock", active: false }
      );

      if (desarrolloItems.length > 0) {
        menu.push({
          label: "Desarrollo",
          icon: "pi pi-file-edit",
          items: desarrolloItems,
        });
      }
    }

    // Módulo Calidad
    if (userPermissions?.calidad?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull) {
      menu.push({
        label: "Calidad",
        icon: "pi pi-check-circle",
        items: [
          { label: "Plan de Calidad", icon: "pi pi-clipboard", path: "/calidad/ordenes", active: false },
          { label: "Órdenes de Calidad", icon: "pi pi-briefcase", path: "/calidad/analisis", active: false },
          { label: "Análisis de Calidad", icon: "pi pi-chart-line", path: "/calidad/analisis", active: false },
          { label: "Actualizar Lotes", icon: "pi pi-sync", path: "/calidad/revalidaciones", active: false },
          { label: "Stock", icon: "pi pi-box", path: "/calidad/consulta-stock", active: false }
        ],
      });
    }

    // Módulo Producción
    if (userPermissions?.produccion?.tieneAcceso || userPermissions?.permisosGenerales?.accesoFull) {
      menu.push({
        label: "Producción",
        icon: "pi pi-cog",
        items: [
          { label: "Calendario OF", icon: "pi pi-calendar", path: "/produccion/secado", active: false },
          { label: "Órdenes Fabricación", icon: "pi pi-cog", path: "/produccion/polvos-liquidos", active: false },
          { label: "Control Secado", icon: "pi pi-sun", path: "/produccion/etiquetas", active: false },
          { label: "Control Polvos/Líquidos", icon: "pi pi-sliders-h", path: "/produccion/tarjas", active: false }
        ],
      });
    }

    return menu;
  };

  const menuData = buildMenuData();

  const configData: MenuItem[] = [
    { label: "Configuración", icon: "pi pi-cog", path: "/configuracion", active: true },
    { 
      label: "Cerrar Sesión", 
      icon: "pi pi-sign-out", 
      path: "#", 
      active: true 
    }
  ];

  const renderMenuItem = (item: BaseMenuItem, index: number, isSubItem: boolean = false) => (
    <div
      key={`${item.label}-${index}`}
      className={`flex items-center justify-between p-3 border-round cursor-pointer hover:bg-gray-100 ${
        !item.active ? 'opacity-75 cursor-not-allowed' : ''
      } ${isSubItem ? 'ml-4' : ''}`}
      onClick={() => {
        if (item.label === "Cerrar Sesión") {
          signOut({ callbackUrl: '/' });
        } else {
          handleNavigation(item.path, item.active);
        }
      }}
    >
      <div className="flex items-center">
        <i className={`${item.icon} ${!item.active ? 'text-400' : ''} mr-3`}></i>
        <span className={`${!item.active ? 'text-500' : ''}`}>{item.label}</span>
      </div>
      {!item.active && (
        <div className="bg-primary text-white px-2 py-1 border-round text-xs font-semibold ml-2">
          Próximamente
        </div>
      )}
    </div>
  );

  const renderMenuGroup = (item: MenuItemWithSubItems, index: number) => {
    const isExpanded = expandedItems[item.label] || false;
    
    return (
      <div key={`${item.label}-${index}`} className="mb-2">
        <div
          className="flex items-center justify-between p-3 border-round cursor-pointer hover:bg-gray-100"
          onClick={() => toggleExpanded(item.label)}
        >
          <div className="flex items-center">
            <i className={`${item.icon} mr-3`}></i>
            <span>{item.label}</span>
          </div>
          <i className={`pi ${isExpanded ? 'pi-chevron-up' : 'pi-chevron-down'}`}></i>
        </div>
        {isExpanded && (
          <div className="ml-2">
            {item.items.map((subItem, subIndex) => 
              renderMenuItem(subItem, subIndex, true)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Button
        icon="pi pi-bars"
        onClick={() => setVisible(true)}
        className="p-button-lg p-button-text text-1xl py-4 px-5 super-button"
        aria-label="Menu"
      />

      <Sidebar 
        visible={visible} 
        onHide={() => setVisible(false)}
        style={{ width: 'auto', minWidth: '320px', maxWidth: '500px' }}
        className="sidebar-wider"
      >
        <h2 className="mb-4">Portal Alfa Chilena</h2>
        <div className="menu-wrapper">
          <div className="menu-content">
            <div className="w-full">
              {menuData.map((item, index) => {
                if ('items' in item) {
                  return renderMenuGroup(item, index);
                } else {
                  return renderMenuItem(item, index);
                }
              })}
            </div>
          </div>
          <div className="menu-footer mt-4 pt-4 border-top-1 surface-border">
            <div className="w-full">
              {configData.map((item, index) => renderMenuItem(item as BaseMenuItem, index))}
            </div>
          </div>
        </div>
      </Sidebar>
    </>
  );
}