import HamburgerMenu from "./components/HamburgerMenu"
import Modules from "./modules/page"

export default function AppsPage() {
    return (
        <>
            <div className="flex justify-between items-center px-4 relative">
                <h1 className="mx-auto">Portal Alfa Chilena</h1>
            </div>
            <main className="p-4">
                <section className="mb-4">
                    <Modules />
                </section>
            </main>
        </>
    )
}

