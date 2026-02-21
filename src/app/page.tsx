import Grid from "@/components/Grid";
import { GridProvider } from "@/context/GridContext";

export default function Home() {
  return (
    <main className="h-screen w-screen flex flex-col overflow-hidden font-sans text-gray-900 bg-gray-50">
      {/* Nav / Title Bar */}
      <nav className="h-12 bg-emerald-700 text-white flex items-center px-6 shadow-md z-50">
        <div className="flex items-center gap-3">
          <div className="bg-white text-emerald-700 p-1 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="3" x2="21" y1="9" y2="9" /><line x1="3" x2="21" y1="15" y2="15" /><line x1="9" x2="9" y1="3" y2="21" /><line x1="15" x2="15" y1="3" y2="21" /></svg>
          </div>
          <h1 className="text-lg font-semibold tracking-tight">ExcelClone<span className="text-emerald-300 font-light ml-1">v1.0</span></h1>
        </div>
      </nav>

      <GridProvider>
        <div className="flex-1 overflow-hidden">
          <Grid />
        </div>
      </GridProvider>
    </main>
  );
}
