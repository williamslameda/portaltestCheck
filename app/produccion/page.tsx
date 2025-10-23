// app/produccion/page.tsx

"use client"
import { Card } from "primereact/card";
import { useRouter } from "next/navigation";

export default function ProduccionPage() {
    const router = useRouter();

    const subModules = [
        { name: "Control Secado", icon: "pi pi-sun", link: "/produccion/secado", active: false },
        { name: "Control Polvos/Líquidos", icon: "pi pi-box", link: "/produccion/polvos-liquidos", active: false },
        { name: "Impresión Etiquetas", icon: "pi pi-tag", link: "/produccion/etiquetas", active: false },
        { name: "Impresión Tarjas", icon: "pi pi-tags", link: "/produccion/tarjas", active: false },
    ];

    return (
        <div className="p-4">
            <h1 className="text-4xl font-bold mb-4">Módulo de Producción</h1>
            <p className="text-xl text-500 mb-6">Control de procesos productivos</p>
            
            <div className="grid">
                {subModules.map((module, index) => (
                    <div key={index} className="col-12 md:col-6 lg:col-3 p-2">
                        <Card
                            className={`cursor-pointer hover:shadow-4 ${!module.active ? 'opacity-75' : ''}`}
                            onClick={() => module.active && router.push(module.link)}
                        >
                            <div className="flex flex-column align-items-center text-center p-3">
                                <i className={`${module.icon} text-4xl text-orange-500 mb-3`}></i>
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