<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class InitialCategorySeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            foreach (['Peripherals', 'Audio', 'Monitors'] as $name) {
                DB::table('categories')->updateOrInsert(
                    ['name' => $name],
                    [
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }

            $category = DB::table('categories')
                ->where('name', 'Peripherals')
                ->first();

            $product = DB::table('products')
                ->where('id', 1)
                ->first();

            if ($category && $product) {
                DB::table('products')
                    ->where('id', 1)
                    ->update(['category_id' => $category->id]);
            }
        });
    }
}