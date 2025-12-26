import { Settings, Wifi, Save, Info, Server, ShieldCheck } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function SettingsView({ ip, onSaveIp, tempIp, setTempIp }) {
  return (
    <div className='max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500'>
      {/* Connection Settings */}
      <Card className='border-slate-100 shadow-sm relative overflow-hidden'>
        <div className='absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-8 -mt-8' />

        <div className='relative z-10'>
          <div className='flex items-center gap-3 mb-6'>
            <div className='p-2.5 bg-blue-50 text-blue-600 rounded-xl'>
              <Wifi className='w-6 h-6' />
            </div>
            <div>
              <h3 className='text-lg font-bold text-slate-900'>
                Connection Settings
              </h3>
              <p className='text-sm text-slate-500'>
                Configure how the app connects to your device
              </p>
            </div>
          </div>

          <div className='bg-slate-50 rounded-2xl p-6 border border-slate-100'>
            <label className='block text-sm font-semibold text-slate-700 mb-2'>
              Device IP Address
            </label>
            <div className='flex gap-3'>
              <Input
                value={tempIp}
                onChange={(e) => setTempIp(e.target.value)}
                placeholder='e.g. 192.168.1.100'
                className='font-mono'
              />
              <Button onClick={onSaveIp} className='px-6'>
                <Save className='w-4 h-4 mr-2' />
                Save
              </Button>
            </div>
            <p className='text-xs text-slate-500 mt-3 flex items-center gap-1.5'>
              <Info className='w-3.5 h-3.5' />
              This is the local IP address assigned to your ESP8266/ESP32
            </p>
          </div>
        </div>
      </Card>

      {/* Device Information (Static for now) */}
      <Card className='border-slate-100 shadow-sm'>
        <div className='flex items-center gap-3 mb-6'>
          <div className='p-2.5 bg-slate-100 text-slate-600 rounded-xl'>
            <Server className='w-6 h-6' />
          </div>
          <div>
            <h3 className='text-lg font-bold text-slate-900'>
              Device Information
            </h3>
            <p className='text-sm text-slate-500'>System details and status</p>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div className='p-4 border border-slate-100 rounded-xl'>
            <span className='text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1'>
              Status
            </span>
            <span className='text-sm font-bold text-emerald-600 flex items-center gap-2'>
              <ShieldCheck className='w-4 h-4' />
              Operational
            </span>
          </div>
          <div className='p-4 border border-slate-100 rounded-xl'>
            <span className='text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1'>
              Firmware
            </span>
            <span className='text-sm font-bold text-slate-800'>
              v1.0.0 (AirLink Base)
            </span>
          </div>
          <div className='p-4 border border-slate-100 rounded-xl'>
            <span className='text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1'>
              Protocol
            </span>
            <span className='text-sm font-bold text-slate-800'>
              HTTP / REST API
            </span>
          </div>
          <div className='p-4 border border-slate-100 rounded-xl'>
            <span className='text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1'>
              Connection
            </span>
            <span className='text-sm font-bold text-slate-800'>
              Local Network (WiFi)
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
