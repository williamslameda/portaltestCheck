import { useEffect, useState } from 'react';

/**
 * Hook personalizado para detectar el tamaño de pantalla
 * @param breakpoint
 * @returns 
 */
export const useScreenSize = (breakpoint: number = 1024) => {
    const [isLargeScreen, setIsLargeScreen] = useState(false);

    useEffect(() => {
        const checkScreenSize = () => {
            setIsLargeScreen(window.innerWidth >= breakpoint);
        };

        // Verificar al montar el componente
        checkScreenSize();

        // Agregar listener para cambios de tamaño
        window.addEventListener('resize', checkScreenSize);

        // Limpiar listener al desmontar
        return () => window.removeEventListener('resize', checkScreenSize);
    }, [breakpoint]);

    return isLargeScreen;
};

