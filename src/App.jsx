import { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { RefreshCw, Wifi } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

// Layout & Views
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardView } from './components/views/DashboardView';
import { ScheduleView } from './components/views/ScheduleView';
import { SettingsView } from './components/views/SettingsView';
import { Button } from './components/ui/Button';

// API
import { getFanStatus, setPower, setSpeed, setSchedule } from './lib/api';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function App() {
  // Navigation State
  const [currentPage, setCurrentPage] = useState('dashboard');

  // App State
  const [ip, setIp] = useState(
    () => localStorage.getItem('fan_ip') || '192.168.1.100'
  );
  const [tempIp, setTempIp] = useState(ip);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState({
    power: 'OFF',
    speed: 'LOW',
    schedule: {
      enabled: false,
      onTime: '08:00',
      offTime: '22:00',
      speed: 'MED',
    },
  });

  const [scheduleForm, setScheduleForm] = useState(status.schedule);
  const pollingRef = useRef(null);

  const handleSaveIp = () => {
    localStorage.setItem('fan_ip', tempIp);
    setIp(tempIp);
    toast.success('IP Address saved');
    fetchStatus(tempIp, true);
  };

  const fetchStatus = async (targetIp = ip, isManual = false) => {
    try {
      const data = await getFanStatus(targetIp);
      setStatus(data);
      if (!isConnected || isManual) setScheduleForm(data.schedule);
      setIsConnected(true);
    } catch (error) {
      console.error(error);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    pollingRef.current = setInterval(() => fetchStatus(), 5000);
    return () => clearInterval(pollingRef.current);
  }, [ip]);

  const handlePowerToggle = async () => {
    const newPower = status.power === 'ON' ? 'OFF' : 'ON';
    setStatus((prev) => ({ ...prev, power: newPower }));
    try {
      await setPower(ip, newPower);
      toast.success(`Power turned ${newPower}`);
      fetchStatus(ip, true);
    } catch (error) {
      toast.error('Failed to toggle power');
      setStatus((prev) => ({ ...prev, power: status.power }));
    }
  };

  const handleSpeedChange = async (newSpeed) => {
    setStatus((prev) => ({ ...prev, speed: newSpeed }));
    try {
      await setSpeed(ip, newSpeed);
      toast.success(`Speed set to ${newSpeed}`);
      fetchStatus(ip, true);
    } catch (error) {
      toast.error('Failed to change speed');
    }
  };

  const handleSaveSchedule = async () => {
    setLoading(true);
    try {
      await setSchedule(ip, scheduleForm);
      setStatus((prev) => ({ ...prev, schedule: scheduleForm }));
      toast.success('Schedule saved successfully');
    } catch (error) {
      toast.error('Failed to save schedule');
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <DashboardView
            status={status}
            onPowerToggle={handlePowerToggle}
            onSpeedChange={handleSpeedChange}
            schedule={scheduleForm}
            setSchedule={setScheduleForm}
            onSaveSchedule={handleSaveSchedule}
            loading={loading}
          />
        );
      case 'schedule':
        return (
          <ScheduleView
            schedule={scheduleForm}
            setSchedule={setScheduleForm}
            onSaveSchedule={handleSaveSchedule}
            loading={loading}
          />
        );
      case 'settings':
        return (
          <SettingsView
            ip={ip}
            onSaveIp={handleSaveIp}
            tempIp={tempIp}
            setTempIp={setTempIp}
          />
        );
      default:
        return null;
    }
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return 'Dashboard';
      case 'schedule':
        return 'Schedule';
      case 'settings':
        return 'Settings';
      default:
        return 'AirLink';
    }
  };

  return (
    <DashboardLayout activePage={currentPage} onNavigate={setCurrentPage}>
      <Toaster position='top-right' />

      {/* Top Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8'
      >
        <div>
          <h1 className='text-2xl font-bold text-slate-900 tracking-tight capitalize'>
            {getPageTitle()}
          </h1>
          <p className='text-slate-500 text-sm'>
            {currentPage === 'dashboard' &&
              "Welcome back, here's your device status."}
            {currentPage === 'schedule' && 'Manage your automated routines.'}
            {currentPage === 'settings' && 'Configure your device connection.'}
          </p>
        </div>

        <div className='flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-100 shadow-sm'>
          <motion.div
            animate={{ scale: isConnected ? [1, 1.1, 1] : 1 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2',
              isConnected
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            )}
          >
            <div
              className={cn(
                'w-2 h-2 rounded-full',
                isConnected ? 'bg-emerald-500' : 'bg-red-500'
              )}
            />
            {isConnected ? 'Online' : 'Offline'}
          </motion.div>

          <div className='hidden md:block h-6 w-px bg-slate-100' />

          <div className='hidden md:flex items-center gap-2 px-2 text-xs text-slate-500 font-mono'>
            <Wifi className='w-3.5 h-3.5' />
            {ip}
          </div>

          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8'
            onClick={() => fetchStatus(ip, true)}
          >
            <RefreshCw className='w-4 h-4 text-slate-400' />
          </Button>
        </div>
      </motion.div>

      {/* Dynamic Content */}
      <div className='min-h-[400px]'>{renderContent()}</div>
    </DashboardLayout>
  );
}
