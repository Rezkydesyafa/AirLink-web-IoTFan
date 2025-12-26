import { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import {
  Power,
  Clock,
  Wifi,
  RefreshCw,
  Settings,
  Save,
  Zap,
  Fan,
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';

// UI Components
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { DashboardLayout } from './components/layout/DashboardLayout';

// API
import { getFanStatus, setPower, setSpeed, setSchedule } from './lib/api';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Realistic Fan Component
const FanVisual = ({ power, speed }) => {
  const speedDuration = {
    LOW: 2, // Seconds per rotation
    MED: 1,
    HIGH: 0.4,
    OFF: 0,
  };

  const isSpinning = power === 'ON';
  const duration = isSpinning ? speedDuration[speed] : 0;

  return (
    <div className='relative flex items-center justify-center'>
      {/* Fan Blades */}
      <motion.div
        animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isSpinning
            ? { repeat: Infinity, ease: 'linear', duration: duration }
            : { type: 'spring', stiffness: 50, damping: 10 } // Smooth stop
        }
        className='relative z-10'
      >
        <Fan
          size={120}
          strokeWidth={1.5}
          className={cn(
            'text-slate-900 transition-colors',
            isSpinning ? 'text-blue-600' : 'text-slate-300'
          )}
        />
      </motion.div>

      {/* Airflow Effect */}
      <AnimatePresence>
        {isSpinning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1.2 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className='absolute inset-0 rounded-full border-4 border-blue-100 border-dashed animate-spin-slow opacity-50'
            style={{ animationDuration: '3s' }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [ip, setIp] = useState(
    () => localStorage.getItem('fan_ip') || '192.168.1.100'
  );
  const [tempIp, setTempIp] = useState(ip);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editIp, setEditIp] = useState(false);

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
    setEditIp(false);
    toast.success('IP Address saved');
    fetchStatus(tempIp, true);
  };

  const fetchStatus = async (targetIp = ip, isManual = false) => {
    try {
      const data = await getFanStatus(targetIp);
      setStatus(data);
      if (!isConnected || isManual) setScheduleForm(data.schedule);
      setIsConnected(true);
      setLastUpdated(new Date());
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

  const speeds = ['LOW', 'MED', 'HIGH'];

  return (
    <DashboardLayout>
      <Toaster position='top-right' />

      {/* Top Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8'
      >
        <div>
          <h1 className='text-2xl font-bold text-slate-900 tracking-tight'>
            Dashboard
          </h1>
          <p className='text-slate-500 text-sm'>
            Welcome back, here's your device status.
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
            {isConnected ? 'Device Online' : 'Device Offline'}
          </motion.div>
          <div className='h-6 w-px bg-slate-100' />
          {editIp ? (
            <div className='flex gap-2 items-center'>
              <Input
                value={tempIp}
                onChange={(e) => setTempIp(e.target.value)}
                placeholder='IP Address'
                className='h-8 w-32 text-xs'
                autoFocus
              />
              <Button size='icon' className='h-8 w-8' onClick={handleSaveIp}>
                <Save className='w-3.5 h-3.5' />
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setEditIp(true)}
              className='flex items-center gap-2 px-2 text-xs text-slate-500 hover:text-slate-800 transition-colors'
            >
              <Wifi className='w-3.5 h-3.5' />
              <span className='font-mono'>{ip}</span>
            </button>
          )}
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

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Main Control Column */}
        <div className='lg:col-span-2 space-y-6'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <Card className='p-4 flex items-center justify-between bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none shadow-xl shadow-blue-200'>
              <div>
                <p className='text-blue-100 text-sm font-medium mb-1'>
                  Power Status
                </p>
                <motion.h3
                  key={status.power}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='text-3xl font-bold'
                >
                  {status.power}
                </motion.h3>
              </div>
              <motion.div
                whileTap={{ scale: 0.9 }}
                onClick={handlePowerToggle}
                className='p-4 bg-white/20 rounded-2xl backdrop-blur-md cursor-pointer hover:bg-white/30 transition-colors'
              >
                <Power className='w-8 h-8 text-white' />
              </motion.div>
            </Card>

            <Card className='p-4 flex items-center justify-around border-slate-100 relative overflow-hidden'>
              <div className='z-10 text-center'>
                <p className='text-slate-400 text-xs font-bold uppercase tracking-wider mb-1'>
                  Fan Speed
                </p>
                <h3 className='text-2xl font-bold text-slate-900'>
                  {status.speed}
                </h3>
              </div>
              <div className='w-px h-12 bg-red-100 z-10' />
              <div className='relative z-10'>
                <FanVisual power={status.power} speed={status.speed} />
              </div>
            </Card>
          </div>

          <Card className='border-slate-100'>
            <div className='flex items-center gap-2 mb-6'>
              <div className='p-2 bg-amber-50 rounded-lg'>
                <Zap className='w-5 h-5 text-amber-500' />
              </div>
              <h3 className='font-bold text-slate-900'>Speed Control</h3>
            </div>

            <div className='grid grid-cols-3 gap-4'>
              {speeds.map((s) => (
                <motion.button
                  key={s}
                  whileHover={
                    !status.power === 'OFF'
                      ? { y: -4, shadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }
                      : {}
                  }
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSpeedChange(s)}
                  disabled={status.power === 'OFF'}
                  className={cn(
                    'h-24 rounded-2xl font-bold text-sm transition-all border disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-3 relative overflow-hidden',
                    status.speed === s && status.power === 'ON'
                      ? 'bg-blue-600 text-white border-transparent shadow-lg shadow-blue-200'
                      : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'
                  )}
                >
                  {status.speed === s && status.power === 'ON' && (
                    <motion.div
                      layoutId='activeSpeed'
                      className='absolute inset-0 bg-white/10'
                    />
                  )}
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full transition-colors',
                      status.speed === s && status.power === 'ON'
                        ? 'bg-white'
                        : 'bg-slate-300'
                    )}
                  />
                  <span className='tracking-widest'>{s}</span>
                </motion.button>
              ))}
            </div>
          </Card>
        </div>

        {/* Schedule Column */}
        <div className='space-y-6'>
          <Card className='border-slate-100 h-full'>
            <div className='flex items-center gap-2 mb-6'>
              <div className='p-2 bg-indigo-50 rounded-lg'>
                <Clock className='w-5 h-5 text-indigo-500' />
              </div>
              <h3 className='font-bold text-slate-900'>Schedule</h3>
            </div>

            <div className='space-y-6'>
              <div className='p-4 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100'>
                <div className='space-y-0.5'>
                  <span className='block text-sm font-semibold text-slate-900'>
                    Daily Timer
                  </span>
                  <span className='block text-xs text-slate-500'>
                    Automate your device
                  </span>
                </div>
                <motion.div
                  className={cn(
                    'w-12 h-7 rounded-full p-1 cursor-pointer transition-colors',
                    scheduleForm.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                  )}
                  onClick={() =>
                    setScheduleForm({
                      ...scheduleForm,
                      enabled: !scheduleForm.enabled,
                    })
                  }
                  layout
                >
                  <motion.div
                    layout
                    className='w-5 h-5 bg-white rounded-full shadow-sm'
                    initial={false}
                    animate={{ x: scheduleForm.enabled ? 20 : 0 }}
                  />
                </motion.div>
              </div>

              <motion.div
                animate={{
                  opacity: scheduleForm.enabled ? 1 : 0.5,
                  pointerEvents: scheduleForm.enabled ? 'auto' : 'none',
                }}
                className='space-y-5'
              >
                <div className='grid grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <label className='text-[10px] font-bold text-slate-400 uppercase tracking-widest'>
                      Start Time
                    </label>
                    <Input
                      type='time'
                      value={scheduleForm.onTime}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          onTime: e.target.value,
                        })
                      }
                      className='font-semibold text-slate-700 h-10'
                    />
                  </div>
                  <div className='space-y-2'>
                    <label className='text-[10px] font-bold text-slate-400 uppercase tracking-widest'>
                      Stop Time
                    </label>
                    <Input
                      type='time'
                      value={scheduleForm.offTime}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          offTime: e.target.value,
                        })
                      }
                      className='font-semibold text-slate-700 h-10'
                    />
                  </div>
                </div>

                <div className='space-y-2'>
                  <label className='text-[10px] font-bold text-slate-400 uppercase tracking-widest'>
                    Target Speed
                  </label>
                  <div className='flex bg-slate-100 p-1.5 rounded-xl'>
                    {speeds.map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          setScheduleForm({ ...scheduleForm, speed: s })
                        }
                        className={cn(
                          'flex-1 py-2 text-xs font-bold rounded-lg transition-all',
                          scheduleForm.speed === s
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-400 hover:text-slate-600'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleSaveSchedule}
                  className='w-full mt-2 bg-indigo-600 hover:bg-indigo-700'
                  loading={loading}
                  disabled={loading}
                >
                  Save Changes
                </Button>
              </motion.div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
