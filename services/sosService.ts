export const sendSosAlert = (location: { lat: number; lng: number }): Promise<{ success: boolean; error?: string }> => {
    console.log("SOS ALERT: SIMULATING sending to backend with location:", location);

    // In a real application with a backend, you would use fetch like this.
    // However, in this sandboxed environment, a backend server cannot be run,
    // causing the fetch() call to fail.
    /*
    try {
        const response = await fetch('http://localhost:3001/api/sos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                location,
                user: 'tasmia' 
            }),
        });
        
        if (!response.ok) {
            throw new Error('Backend responded with an error');
        }

        const data = await response.json();
        console.log("Backend response:", data.message);
        return { success: true };

    } catch (error) {
        console.error("Failed to send SOS alert to backend:", error);
        alert("SOS SIMULATED: Could not connect to the SOS server. Alert logged to console.");
        return { success: false, error: "Could not connect to server." };
    }
    */
    
    // SIMULATION: Since there's no live backend, we simulate a successful API call.
    // This allows the UI flow to continue as designed without fetch errors.
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('============================================');
            console.log('    🚨 (SIMULATED) SOS INCIDENT REPORT 🚨');
            console.log('============================================');
            console.log('Timestamp:', new Date().toISOString());
            console.log('User:', 'tasmia'); // Using the app's user name
            console.log(`Location: Lat ${location.lat}, Lng ${location.lng}`);
            console.log('Google Maps Link:', `https://www.google.com/maps?q=${location.lat},${location.lng}`);
            console.log('--------------------------------------------');
            console.log('ACTIONS TAKEN:');
            console.log('✅ (SIMULATED) SMS/WhatsApp sent to guardian with name and live location.');
            console.log('✅ (SIMULATED) Voice call initiated to guardian.');
            console.log('✅ (SIMULATED) Incident logged in care center dashboard.');
            console.log('============================================');
            resolve({ success: true });
        }, 1500); // Simulate a 1.5 second network delay
    });
};