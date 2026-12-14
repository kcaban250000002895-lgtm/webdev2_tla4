<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * GET /api/products
     * Fetch all products with their categories.
     */
    public function index(): JsonResponse
    {
        return response()->json(
            Product::with('category')->latest()->get(),
            200
        );
    }

    /**
     * POST /api/products
     * Create a new product.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name'        => 'required|string|min:3|max:120',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
        ]);

        $item = Product::create($data);

        return response()->json($item->load('category'), 201);
    }

    /**
     * GET /api/products/{product}
     * Fetch one product.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load('category'), 200);
    }

    /**
     * PUT/PATCH /api/products/{product}
     * Update an existing product.
     */
    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name'        => 'required|string|min:3|max:120',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
        ]);

        $product->update($data);

        return response()->json($product->load('category'), 200);
    }

    /**
     * DELETE /api/products/{product}
     * Delete a product.
     */
public function destroy(Product $product): JsonResponse
{
    $deletedId = $product->id;

    $product->delete();

    return response()->json([
        'message' => 'Product deleted successfully.',
        'deleted_id' => $deletedId,
    ], 200);
}
}
