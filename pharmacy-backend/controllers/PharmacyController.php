<?php

namespace App\Controllers;

use App\Models\Pharmacy;
use App\Models\Order;
use App\Models\Prescription;
use App\Utils\Responses;
use App\Utils\Validators;

class PharmacyController
{
    use Responses, Validators;

    public function getPharmacyInfo($request)
    {
        $pharmacy = Pharmacy::where('is_active', true)->first();

        if (!$pharmacy) {
            return $this->errorResponse('Pharmacy not found', 404);
        }

        return $this->successResponse('Pharmacy information retrieved', [
            'pharmacy' => $pharmacy,
            'is_open' => $pharmacy->isOpen(),
            'next_opening' => $pharmacy->getNextOpeningTime()
        ]);
    }

    public function getStats($request)
    {
        // Only accessible by pharmacy staff/admin
        if (!$request->user->isPharmacist() && !$request->user->isAdmin()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $stats = [
            'today' => [
                'orders' => Order::whereDate('created_at', today())->count(),
                'prescriptions' => Prescription::whereDate('created_at', today())->count(),
                'refills' => Order::whereDate('created_at', today())
                    ->whereHas('items', function($query) {
                        $query->whereNotNull('prescription_id');
                    })->count()
            ],
            'pending' => [
                'orders' => Order::whereIn('status', ['pending', 'confirmed'])->count(),
                'prescriptions' => Prescription::where('status', 'pending')->count()
            ]
        ];

        return $this->successResponse('Pharmacy stats retrieved', $stats);
    }

    public function updateHours($request)
    {
        if (!$request->user->isAdmin()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $validator = $this->validateRequest($request, [
            'hours' => 'required|array',
            'hours.monday' => 'required|array|size:2',
            'hours.tuesday' => 'required|array|size:2',
            'hours.wednesday' => 'required|array|size:2',
            'hours.thursday' => 'required|array|size:2',
            'hours.friday' => 'required|array|size:2',
            'hours.saturday' => 'required|array|size:2',
            'hours.sunday' => 'required|array|size:2',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        $pharmacy = Pharmacy::where('is_active', true)->first();
        $pharmacy->update(['hours' => $request->hours]);

        return $this->successResponse('Business hours updated successfully', [
            'pharmacy' => $pharmacy
        ]);
    }
}