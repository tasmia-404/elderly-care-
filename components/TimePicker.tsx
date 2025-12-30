
import React from 'react';

interface TimePickerProps {
  value: string; // e.g., "08:30 AM"
  onChange: (value: string) => void;
}

const TimePicker: React.FC<TimePickerProps> = ({ value, onChange }) => {
  const [time, period] = value.split(' ');
  const [hour, minute] = time.split(':');

  const handleHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${e.target.value}:${minute} ${period}`);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${hour}:${e.target.value} ${period}`);
  };

  const handlePeriodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${hour}:${minute} ${e.target.value}`);
  };

  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

  const selectClassName = "w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary";

  return (
    <div className="flex items-center space-x-2">
      <select value={hour} onChange={handleHourChange} className={selectClassName}>
        {hours.map(h => <option key={h} value={h}>{h}</option>)}
      </select>
      <span className="font-bold">:</span>
      <select value={minute} onChange={handleMinuteChange} className={selectClassName}>
        {minutes.map(m => <option key={m} value={m}>{m}</option>)}
      </select>
      <select value={period} onChange={handlePeriodChange} className={selectClassName}>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};

export default TimePicker;
