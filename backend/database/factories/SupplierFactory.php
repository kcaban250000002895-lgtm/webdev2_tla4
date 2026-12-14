<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class SupplierFactory extends Factory
{
    public function definition(): array
    {
        return [
            'company_name'  => fake()->company(),
            'contact_email' => fake()->unique()->companyEmail(),
            'city'          => fake()->city(),
        ];
    }
}
