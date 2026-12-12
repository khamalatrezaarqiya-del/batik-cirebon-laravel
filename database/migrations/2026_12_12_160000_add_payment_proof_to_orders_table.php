<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'payment_proof')) {
                $table->string('payment_proof', 255)->nullable()->after('payment_status');
            }
            if (! Schema::hasColumn('orders', 'payment_submitted_at')) {
                $table->timestamp('payment_submitted_at')->nullable()->after('payment_proof');
            }
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $cols = array_values(array_filter(
                ['payment_proof', 'payment_submitted_at'],
                fn (string $col) => Schema::hasColumn('orders', $col)
            ));

            if (! empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
