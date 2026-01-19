<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DataDebug extends Model
{
    use HasFactory;

    protected $table = 'DataDebug';

    protected $fillable = [
        'SN', 'CUST', 'PNO', 
        'PNAME'
    ];
}
