<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('debugdata', function (Blueprint $table) {
            $table->id();
            $table->date('Date');
            $table->time('Time');
            $table->string('IDs');
            $table->string('Customer');
            $table->string('ProjectNumber');
            $table->string('ProjectName');
            $table->string('Serial');
            $table->string('Detection');
            $table->string('FailureMode');
            $table->string('Finding');
            $table->string('Location');
            $table->string('Remarks');
            $table->string('FileName');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('debugdata');
    }
};
