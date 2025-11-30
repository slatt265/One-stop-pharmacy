<?php

namespace App\Controllers;

use App\Models\Patient;
use App\Models\Prescription;
use App\Models\Order;
use App\Utils\Responses;
use App\Utils\Validators;

class PatientController
{
    use Responses, Validators;

    public function profile($request)
    {
        $patient = $request->user->patient;

        return $this->successResponse('Patient profile retrieved', [
            'patient' => $patient,
            'health_metrics' => $this->getHealthMetrics($patient)
        ]);
    }

    public function updateProfile($request)
    {
        $validator = $this->validateRequest($request, [
            'first_name' => 'sometimes|required|string|max:100',
            'last_name' => 'sometimes|required|string|max:100',
            'phone' => 'sometimes|required|string|max:20',
            'address' => 'sometimes|required|string',
            'emergency_contact' => 'sometimes|required|array',
            'allergies' => 'sometimes|array',
            'medical_conditions' => 'sometimes|array'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        $patient = $request->user->patient;
        $patient->update($request->only([
            'first_name', 'last_name', 'phone', 'address',
            'emergency_contact', 'allergies', 'medical_conditions'
        ]));

        return $this->successResponse('Profile updated successfully', [
            'patient' => $patient
        ]);
    }

    public function prescriptions($request)
    {
        $patient = $request->user->patient;
        
        $prescriptions = Prescription::where('patient_id', $patient->id)
            ->with(['orders'])
            ->orderBy('created_at', 'desc')
            ->get();

        $stats = [
            'active' => $prescriptions->where('status', 'active')->count(),
            'pending' => $prescriptions->where('status', 'pending')->count(),
            'needs_refill' => $prescriptions->where('refills_remaining', '<=', 1)->count()
        ];

        return $this->successResponse('Prescriptions retrieved', [
            'prescriptions' => $prescriptions,
            'stats' => $stats
        ]);
    }

    public function orders($request)
    {
        $patient = $request->user->patient;
        
        $orders = Order::where('patient_id', $patient->id)
            ->with(['items.product', 'items.prescription'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return $this->successResponse('Orders retrieved', [
            'orders' => $orders
        ]);
    }

    public function dashboard($request)
    {
        $patient = $request->user->patient;

        $data = [
            'recent_prescriptions' => Prescription::where('patient_id', $patient->id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get(),
            'recent_orders' => Order::where('patient_id', $patient->id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get(),
            'stats' => [
                'active_prescriptions' => Prescription::where('patient_id', $patient->id)
                    ->where('status', 'active')
                    ->count(),
                'pending_orders' => Order::where('patient_id', $patient->id)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->count(),
                'total_orders' => Order::where('patient_id', $patient->id)->count()
            ]
        ];

        return $this->successResponse('Dashboard data retrieved', $data);
    }

    private function getHealthMetrics($patient)
    {
        // This would typically come from a health metrics table
        return [
            'blood_pressure' => '120/80 mmHg',
            'cholesterol' => '180 mg/dL',
            'blood_sugar' => '95 mg/dL',
            'bmi' => '24.2'
        ];
    }
}