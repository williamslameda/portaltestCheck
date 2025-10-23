
export default function AppLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return (
    <main className="flex flex-column ">
     
       <div className="flex flex-column flex-grow-1">
         {children}

       </div>
      </main>
    )
  }
  