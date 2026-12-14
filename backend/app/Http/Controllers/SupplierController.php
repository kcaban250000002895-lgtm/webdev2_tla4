<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SupplierController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        return response()->json(Supplier::latest()->get(), 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_name' => 'required|string|max:120',
            'contact_email' => 'required|email|max:120|unique:suppliers,contact_email',
            'city' => 'required|string|max:80',
        ]);

        $supplier = Supplier::create($data);

        return response()->json($supplier, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Supplier $supplier): JsonResponse
    {
        return response()->json($supplier, 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Supplier $supplier): JsonResponse
    {
        $data = $request->validate([
            'company_name' => 'required|string|max:120',
            'contact_email' => [
                'required',
                'email',
                'max:120',
                Rule::unique('suppliers', 'contact_email')->ignore($supplier->id),
            ],
            'city' => 'required|string|max:80',
        ]);

        $supplier->update($data);

        return response()->json($supplier, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Supplier $supplier): JsonResponse
    {
        $deletedId = $supplier->id;
        $supplier->delete();

        return response()->json([
            'message' => 'Supplier deleted successfully.',
            'deleted_id' => $deletedId,
        ], 200);
    }
}
