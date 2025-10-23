// app/desarrollo/page.tsx

"use client"
import { Card } from "primereact/card";
import { useRouter } from "next/navigation";

export default function DesarrolloPage() {
    const router = useRouter();

    const subModules = [
         { name: "Crear Pre-cálculos", icon: "pi pi-calculator", link: "/desarrollo/crear_precalculo", active: true },
        { name: "Pre-cálculos", icon: "pi pi-calculator", link: "/desarrollo/listarPrecalculo", active: true },
        { name: "Fichas Técnicas", icon: "pi pi-file", link: "/desarrollo/fichas-tecnicas", active: false },
        { name: "Planes de Calidad", icon: "pi pi-list", link: "/desarrollo/planes-calidad", active: false },
        { name: "Normas de Elaboración", icon: "pi pi-book", link: "/desarrollo/normas-elaboracion", active: false },
    ];

    return (
        <div className="p-4">
            <h1 className="text-4xl font-bold mb-4">Módulo de Desarrollo</h1>
            <p className="text-xl text-500 mb-6">Gestión de documentos de desarrollo</p>
            
            <div className="grid">
                {subModules.map((module, index) => (
                    <div key={index} className="col-12 md:col-6 lg:col-3 p-2">
                        <Card
                            className={`cursor-pointer hover:shadow-4 ${!module.active ? 'opacity-75' : ''}`}
                            onClick={() => module.active && router.push(module.link)}
                        >
                            <div className="flex flex-column align-items-center text-center p-3">
                                <i className={`${module.icon} text-4xl text-primary mb-3`}></i>
                                <h3 className="mb-2">{module.name}</h3>
                                {!module.active && (
                                    <span className="bg-primary text-white px-2 py-1 border-round text-xs">
                                        Próximamente
                                    </span>
                                )}
                            </div>
                        </Card>
                    </div>
                ))}
            </div>
        </div>
    );
}