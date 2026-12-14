<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('products')) {
            Schema::create('products', function (Blueprint $table) {
                $table->id();
                $table->foreignId('category_id')
                    ->constrained()
                    ->cascadeOnDelete();
                $table->string('name', 120);
                $table->decimal('price', 10, 2);
                $table->unsignedInteger('stock')->default(0);
                $table->timestamps();
            });

            return;
        }

        if (!Schema::hasColumn('products', 'category_id')) {
            Schema::table('products', function (Blueprint $table) {
                $table->foreignId('category_id')
                    ->nullable()
                    ->constrained()
                    ->cascadeOnDelete();
            });
        }

        if (!Schema::hasColumn('products', 'stock')) {
            Schema::table('products', function (Blueprint $table) {
                $table->unsignedInteger('stock')->default(0);
            });
        }
    }

    public function down(): void
    {
        // Preserve existing product data.
    }
};
