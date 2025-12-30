import React, { useState } from 'react';
import { MOCK_DOCTOR_APPOINTMENTS, MOCK_DOCTOR_PATIENTS } from '../constants';
import { DoctorAppointment } from '../types';
import AddAppointmentModal from '../components/AddAppointmentModal';
import { CalendarIcon, RecordsIcon, TrashIcon } from '../components/icons/Icons';

const AppointmentItem: React.FC<{ appointment: DoctorAppointment; onDelete: () => void; }> = ({ appointment, onDelete }) => (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-slate-50 hover:bg-slate-100/70 transition-colors group">
        <div className="w-16 h-16 flex-shrink-0 flex flex-col items-center justify-center bg-secondary/10 text-secondary rounded-lg font-bold">
            <span className="text-sm">{appointment.time.split(' ')[1]}</span>
            <span className="text-2xl -mt-1">{appointment.time.split(' ')[0]}</span>
        </div>
        <div className="flex-1">
            <p className="font-bold text-slate-800 text-lg">{appointment.patientName}</p>
            <p className="text-sm text-slate-500">{appointment.reason}</p>
        </div>
        <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-primary transition-colors" title={`View ${appointment.patientName}'s records`}>
                <RecordsIcon className="w-6 h-6" />
            </button>
            <button 
                onClick={onDelete}
                className="p-2 text-slate-400 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity" 
                title={`Delete appointment with ${appointment.patientName}`}
            >
                <TrashIcon className="w-6 h-6" />
            </button>
        </div>
    </div>
);

const DoctorSchedulePage: React.FC = () => {
    const [appointments, setAppointments] = useState<DoctorAppointment[]>(MOCK_DOCTOR_APPOINTMENTS);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());

    const handleAddAppointment = (newAppointmentData: Omit<DoctorAppointment, 'id'>) => {
        const newAppointment: DoctorAppointment = {
            id: `da-${Date.now()}`,
            ...newAppointmentData,
        };
        setAppointments(prev => [...prev, newAppointment].sort((a, b) => {
            const timeA = a.time.replace(' AM', '').replace(' PM', ':00');
            const timeB = b.time.replace(' AM', '').replace(' PM', ':00');
            return new Date(`1970/01/01 ${timeA}`).getTime() - new Date(`1970/01/01 ${timeB}`).getTime();
        }));
    };
    
    const handleDeleteAppointment = (appointmentId: string) => {
        if (window.confirm("Are you sure you want to delete this appointment?")) {
            setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        }
    };


    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return date;
    });

    // For this mock, we'll just show all appointments as if they are for the selected day
    const filteredAppointments = appointments;

    return (
        <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Your Schedule</h2>
                    <p className="text-slate-500 mt-2">View and manage your appointments.</p>
                </div>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-5 py-2.5 bg-secondary text-white rounded-lg font-semibold hover:bg-sky-600 transition-colors shadow-sm"
                >
                    + Add Appointment
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="mb-6">
                    <h3 className="font-bold text-slate-700 mb-3">This Week</h3>
                    <div className="grid grid-cols-7 gap-2">
                        {weekDays.map(day => (
                            <button 
                                key={day.toISOString()}
                                onClick={() => setSelectedDate(day)}
                                className={`p-3 rounded-lg text-center transition-colors ${
                                    day.toDateString() === selectedDate.toDateString()
                                    ? 'bg-secondary text-white shadow'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                <p className="text-xs font-semibold uppercase">{day.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                                <p className="font-bold text-2xl">{day.getDate()}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="border-t pt-6">
                     <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                        <CalendarIcon className="w-5 h-5"/>
                        Appointments for {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    </h3>
                    {filteredAppointments.length > 0 ? (
                        <div className="space-y-3">
                            {filteredAppointments.map(apt => <AppointmentItem key={apt.id} appointment={apt} onDelete={() => handleDeleteAppointment(apt.id)} />)}
                        </div>
                    ) : (
                         <div className="text-center py-10 text-slate-500">
                            <p className="font-semibold">No appointments scheduled for this day.</p>
                        </div>
                    )}
                </div>
            </div>

            <AddAppointmentModal 
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAddAppointment={handleAddAppointment}
                patients={MOCK_DOCTOR_PATIENTS}
            />
        </div>
    );
};

export default DoctorSchedulePage;