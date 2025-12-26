import { Power, Fan, Zap, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Reusing FanVisual component logic
const FanVisual = ({ power, speed }) => {
  const speedDuration = {
    LOW: 2,
    MED: 1,
    HIGH: 0.4,
    OFF: 0,
  };

  const isSpinning = power === 'ON';
  const duration = isSpinning ? speedDuration[speed] : 0;

  return (
    <div className='relative flex items-center justify-center'>
      <motion.div
        animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isSpinning
            ? { repeat: Infinity, ease: 'linear', duration: duration }
            : { type: 'spring', stiffness: 50, damping: 10 }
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

export function DashboardView({
  status,
  onPowerToggle,
  onSpeedChange,
  schedule,
  setSchedule,
  onSaveSchedule,
  loading,
}) {
  const speeds = ['LOW', 'MED', 'HIGH'];

  return (
    <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500'>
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
              onClick={onPowerToggle}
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
                  status.power !== 'OFF'
                    ? { y: -4, shadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }
                    : {}
                }
                whileTap={{ scale: 0.98 }}
                onClick={() => onSpeedChange(s)}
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

      {/* Schedule Column (Restored) */}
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
                  schedule.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                )}
                onClick={() =>
                  setSchedule({
                    ...schedule,
                    enabled: !schedule.enabled,
                  })
                }
                layout
              >
                <motion.div
                  layout
                  className='w-5 h-5 bg-white rounded-full shadow-sm'
                  initial={false}
                  animate={{ x: schedule.enabled ? 20 : 0 }}
                />
              </motion.div>
            </div>

            <motion.div
              animate={{
                opacity: schedule.enabled ? 1 : 0.5,
                pointerEvents: schedule.enabled ? 'auto' : 'none',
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
                    value={schedule.onTime}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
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
                    value={schedule.offTime}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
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
                      onClick={() => setSchedule({ ...schedule, speed: s })}
                      className={cn(
                        'flex-1 py-2 text-xs font-bold rounded-lg transition-all',
                        schedule.speed === s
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
                onClick={onSaveSchedule}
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
  );
}
