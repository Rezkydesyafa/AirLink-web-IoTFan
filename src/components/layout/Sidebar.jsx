import { LayoutDashboard, Clock, Settings, LogOut, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export function Sidebar({ isOpen, onClose, activePage, onNavigate }) {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: Clock, label: 'Schedule', id: 'schedule' },
    { icon: Settings, label: 'Settings', id: 'settings' },
  ];

  const handleNavigation = (id) => {
    onNavigate(id);
    if (window.innerWidth < 1024) onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden transition-opacity',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 transform transition-transform duration-200 lg:transform-none flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className='p-6 flex items-center justify-between border-b border-slate-50'>
          <div className='flex items-center gap-3'>
            <img
              src='/logo-airlink.png'
              alt='AirLink Logo'
              className='w-8 h-8 object-contain'
            />
            <span className='font-bold text-slate-800 text-lg'>AirLink</span>
          </div>
          <button
            onClick={onClose}
            className='lg:hidden text-slate-400 hover:text-slate-600'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <nav className='flex-1 p-4 space-y-1'>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                activePage === item.id
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <item.icon
                className={cn(
                  'w-5 h-5',
                  activePage === item.id ? 'text-blue-600' : 'text-slate-400'
                )}
              />
              {item.label}
            </button>
          ))}
        </nav>

        <div className='p-4 border-t border-slate-50'>
          <div className='bg-slate-50 rounded-xl p-4'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' />
              <span className='text-xs font-semibold text-slate-900'>
                System Normal
              </span>
            </div>
            <p className='text-[10px] text-slate-400 leading-relaxed'>
              Device running optimally. <br /> Last check: Just now
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
