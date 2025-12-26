import { Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function ScheduleView({
  schedule,
  onSaveSchedule,
  loading,
  setSchedule,
}) {
  const speeds = ['LOW', 'MED', 'HIGH'];

  return (
    <div className='max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500'>
      <Card className='border-slate-100 h-full shadow-lg'>
        <div className='flex items-center gap-2 mb-6'>
          <div className='p-2 bg-indigo-50 rounded-lg'>
            <Clock className='w-5 h-5 text-indigo-500' />
          </div>
          <h3 className='font-bold text-slate-900'>
            Daily Schedule Configuration
          </h3>
        </div>

        <div className='space-y-8'>
          <div className='p-4 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100'>
            <div className='space-y-0.5'>
              <span className='block text-sm font-semibold text-slate-900'>
                Enable Schedule
              </span>
              <span className='block text-xs text-slate-500'>
                Automatically control power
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
              filter: schedule.enabled ? 'grayscale(0%)' : 'grayscale(100%)',
            }}
            className='space-y-6'
          >
            <div className='grid grid-cols-2 gap-6'>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-500 uppercase tracking-widest'>
                  Turn On At
                </label>
                <div className='relative'>
                  <Input
                    type='time'
                    value={schedule.onTime}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
                        onTime: e.target.value,
                      })
                    }
                    className='font-mono text-lg font-semibold text-slate-700 h-12 text-center'
                  />
                </div>
              </div>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-500 uppercase tracking-widest'>
                  Turn Off At
                </label>
                <div className='relative'>
                  <Input
                    type='time'
                    value={schedule.offTime}
                    onChange={(e) =>
                      setSchedule({
                        ...schedule,
                        offTime: e.target.value,
                      })
                    }
                    className='font-mono text-lg font-semibold text-slate-700 h-12 text-center'
                  />
                </div>
              </div>
            </div>

            <div className='space-y-3'>
              <label className='text-xs font-bold text-slate-500 uppercase tracking-widest'>
                Fan Speed When ON
              </label>
              <div className='flex bg-slate-100 p-1.5 rounded-xl'>
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSchedule({ ...schedule, speed: s })}
                    className={cn(
                      'flex-1 py-3 text-xs font-bold rounded-lg transition-all',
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
              className='w-full h-12 text-lg font-semibold bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 shadow-lg'
              loading={loading}
              disabled={loading}
            >
              Save Schedule Settings
            </Button>
          </motion.div>
        </div>
      </Card>

      <p className='text-center text-xs text-slate-400 mt-6'>
        Scheduled tasks will execute automatically when the device is online and
        time is synced.
      </p>
    </div>
  );
}
