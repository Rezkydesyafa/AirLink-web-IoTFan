import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Button } from '../ui/Button';

export function DashboardLayout({ children, activePage, onNavigate }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className='min-h-screen bg-slate-50 flex'>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <div className='flex-1 flex flex-col min-w-0'>
        {/* Mobile Header */}
        <header className='lg:hidden bg-white border-b border-slate-100 p-4 flex items-center justify-between sticky top-0 z-30'>
          <div className='flex items-center gap-3'>
            <img
              src='/logo-airlink.png'
              alt='AirLink Logo'
              className='w-8 h-8 object-contain'
            />
            <span className='font-bold text-slate-800'>AirLink</span>
          </div>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className='w-5 h-5 text-slate-600' />
          </Button>
        </header>

        <main className='flex-1 p-4 lg:p-8 overflow-y-auto'>
          <div className='max-w-5xl mx-auto'>{children}</div>
        </main>
      </div>
    </div>
  );
}
