<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DebugData extends Model
{
    use HasFactory;

    protected $table = 'debugdata';

    protected $fillable = [
        'Date', 'Time', 'IDs', 'Customer', 'ProjectNumber', 
        'ProjectName', 'Serial', 'Detection', 'FailureMode', 'Finding', 
        'Location', 'Remarks', 'Photo'
    ];
}
