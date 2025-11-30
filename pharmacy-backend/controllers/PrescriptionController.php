// In the store method, replace local file upload with Supabase
public function store($request)
{
    try {
        // ... validation code ...

        $patient = $request->user->patient;

        // Upload to Supabase instead of local storage
        $fileService = new FileService();
        $uploadResult = $fileService->uploadPrescription(
            $request->files['prescription_image'], 
            $patient->id
        );

        if (!$uploadResult['success']) {
            return $this->errorResponse('File upload failed: ' . $uploadResult['error']);
        }

        // Create prescription with Supabase file path
        $prescriptionData = $request->only([
            'rx_number', 'medication_name', 'dosage', 'quantity',
            'refills_remaining', 'prescribed_date', 'expiry_date',
            'doctor_name', 'doctor_phone', 'instructions'
        ]);

        $prescriptionData['patient_id'] = $patient->id;
        $prescriptionData['status'] = 'pending';
        $prescriptionData['image_path'] = $uploadResult['path']; // Supabase path
        $prescriptionData['image_url'] = $uploadResult['url'];   // Supabase URL

        $prescription = Prescription::create($prescriptionData);

        // Send realtime notification
        $supabaseService = new SupabaseService();
        $supabaseService->sendRealtimeEvent('prescription_updates', 'new_prescription', [
            'patient_id' => $patient->id,
            'prescription_id' => $prescription->id,
            'rx_number' => $prescription->rx_number
        ]);

        return $this->successResponse('Prescription uploaded successfully', [
            'prescription' => $prescription
        ], 201);

    } catch (\Exception $e) {
        return $this->serverErrorResponse('Failed to upload prescription: ' . $e->getMessage());
    }
}