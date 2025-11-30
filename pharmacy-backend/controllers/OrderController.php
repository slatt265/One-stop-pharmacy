<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $patient = auth()->user()->patient;
        
        $orders = Order::where('patient_id', $patient->id)
            ->with(['items.product', 'items.prescription'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $orders
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required_without:items.*.prescription_id|exists:products,id',
            'items.*.prescription_id' => 'required_without:items.*.product_id|exists:prescriptions,id',
            'items.*.quantity' => 'required|integer|min:1',
            'delivery_method' => 'required|in:pickup,delivery',
            'delivery_address' => 'required_if:delivery_method,delivery'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $patient = auth()->user()->patient;
            $totalAmount = 0;
            $orderItems = [];

            // Validate items and calculate total
            foreach ($request->items as $item) {
                if (isset($item['product_id'])) {
                    $product = Product::find($item['product_id']);
                    if (!$product || $product->stock_quantity < $item['quantity']) {
                        throw new \Exception("Product {$product->name} is out of stock or insufficient quantity");
                    }
                    $totalAmount += $product->price * $item['quantity'];
                } elseif (isset($item['prescription_id'])) {
                    $prescription = Prescription::where('patient_id', $patient->id)
                        ->find($item['prescription_id']);
                    if (!$prescription || !$prescription->canRefill()) {
                        throw new \Exception("Prescription cannot be filled");
                    }
                    // Prescription price logic would go here
                    $totalAmount += 0; // Placeholder for prescription pricing
                }
            }

            // Create order
            $order = Order::create([
                'patient_id' => $patient->id,
                'order_number' => 'ORD-' . time() . '-' . rand(1000, 9999),
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'delivery_method' => $request->delivery_method,
                'delivery_address' => $request->delivery_address
            ]);

            // Create order items
            foreach ($request->items as $item) {
                $orderItemData = [
                    'order_id' => $order->id,
                    'quantity' => $item['quantity']
                ];

                if (isset($item['product_id'])) {
                    $product = Product::find($item['product_id']);
                    $orderItemData['product_id'] = $product->id;
                    $orderItemData['unit_price'] = $product->price;
                    
                    // Update stock
                    $product->stock_quantity -= $item['quantity'];
                    $product->save();
                } elseif (isset($item['prescription_id'])) {
                    $prescription = Prescription::find($item['prescription_id']);
                    $orderItemData['prescription_id'] = $prescription->id;
                    $orderItemData['unit_price'] = 0; // Placeholder
                    
                    // Mark prescription as refilled
                    $prescription->markAsRefilled();
                }

                OrderItem::create($orderItemData);
            }

            DB::commit();

            // Load relationships for response
            $order->load(['items.product', 'items.prescription']);

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully',
                'data' => $order
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Order creation failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        $patient = auth()->user()->patient;
        
        $order = Order::where('patient_id', $patient->id)
            ->with(['items.product', 'items.prescription'])
            ->find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $order
        ]);
    }

    public function cancel($id)
    {
        $patient = auth()->user()->patient;
        
        $order = Order::where('patient_id', $patient->id)
            ->where('status', 'pending')
            ->find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found or cannot be cancelled'
            ], 404);
        }

        try {
            DB::beginTransaction();

            // Restore product stock
            foreach ($order->items as $item) {
                if ($item->product_id) {
                    $product = Product::find($item->product_id);
                    $product->stock_quantity += $item->quantity;
                    $product->save();
                }
                if ($item->prescription_id) {
                    $prescription = Prescription::find($item->prescription_id);
                    $prescription->refills_remaining += 1;
                    $prescription->status = 'active';
                    $prescription->save();
                }
            }

            $order->status = 'cancelled';
            $order->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Order cancelled successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to cancel order',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}