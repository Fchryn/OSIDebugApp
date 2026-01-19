<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\DebugData;

class DebugDataController extends Controller
{
    public function index(Request $request)
    {
        $query = DebugData::query();
        
        if ($request->has('week')) {
            $week = $request->week;
            $dates = $this->getWeekDates($week);
            $query->whereBetween('Date', [$dates['start'], $dates['end']]);
        }

        return response()->json(['data' => DebugData::orderBy('id')->get()]);
    }

    public function weeklyStats(Request $request)
    {
        $week = $request->get('week', date('Y-m-d'));
        
        $weekDates = $this->getWeekDates($week);
        
        $debugData = DebugData::whereBetween('Date', [$weekDates['start'], $weekDates['end']])->get();
        
        $findingsCount = [];
        foreach ($debugData as $data) {
            $finding = $data->Finding;
            if (!isset($findingsCount[$finding])) {
                $findingsCount[$finding] = 0;
            }
            $findingsCount[$finding]++;
        }
        
        arsort($findingsCount);
        
        $top10 = array_slice($findingsCount, 0, 10, true);
        
        $chartData = [];
        foreach ($top10 as $finding => $count) {
            $chartData[] = [
                'name' => $finding,
                'qty' => $count
            ];
        }
        
        return response()->json([
            'week' => $weekDates['start'] . ' to ' . $weekDates['end'],
            'data' => $chartData
        ]);
    }

    private function getWeekDates($dateString)
    {
        $date = new DateTime($dateString);
        $dayOfWeek = (int)$date->format('w');
        
        if ($dayOfWeek === 0) {
            $start = clone $date;
            $start->modify('-6 days');
            $end = clone $date;
        } else {
            $start = clone $date;
            $start->modify('-' . ($dayOfWeek - 1) . ' days');
            
            $end = clone $date;
            $end->modify('+' . (7 - $dayOfWeek) . ' days');
        }
        
        return [
            'start' => $start->format('Y-m-d'),
            'end' => $end->format('Y-m-d')
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'IDs'           => 'required|string|max:50',
            'Customer'      => 'required|string|max:100',
            'ProjectNumber' => 'required|string|max:100',
            'ProjectName'   => 'required|string|max:100',
            'Serial'        => 'required|string|max:100',
            'Detection'     => 'required|string|max:50',
            'FailureMode'   => 'required|string|max:100',
            'Finding'       => 'required|string|max:100',
            'Location'      => 'nullable|string|max:255',
            'Remarks'       => 'nullable|string|max:255',
            'FileName'      => 'nullable|image|max:2048',   
        ]);

        $data['Date'] = now()->format('Y-m-d');
        $data['Time'] = now()->format('H:i:s');

        if ($request->hasFile('Photo')) {
            $photo      = $request->file('Photo');
            $fileName   = uniqid('debug_') . '.' . $photo->getClientOriginalExtension(); 
            $photo->move(public_path('assets/images'), $fileName); 
            $data['Photo'] = '/assets/images/' . $fileName; 
        }

        $debug = DebugData::create($data);

        return response()->json(['message' => 'Saved', 'data' => $debug], 201);
    }

    public function destroy($id)
    {
        $debugData = DebugData::findOrFail($id);
        $debugData->delete();
        
        return response()->json(['message' => 'Debug data deleted.']);
    }

    public function destroyAll()
    {
        DebugData::truncate();
        return response()->json(['message' => 'All debug data deleted.']);
    }

}
