<?php

namespace App\Controllers;

use App\Models\HealthArticle;
use App\Models\Drug;
use App\Utils\Responses;
use App\Utils\Validators;

class HealthController
{
    use Responses, Validators;

    public function getArticles($request)
    {
        $query = HealthArticle::where('is_published', true);

        if ($request->category) {
            $query->where('category', $request->category);
        }

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%")
                  ->orWhere('content', 'like', "%{$request->search}%");
            });
        }

        $articles = $query->orderBy('published_at', 'desc')
            ->paginate(12);

        return $this->successResponse('Health articles retrieved', [
            'articles' => $articles
        ]);
    }

    public function getArticle($request, $id)
    {
        $article = HealthArticle::where('is_published', true)->find($id);

        if (!$article) {
            return $this->errorResponse('Article not found', 404);
        }

        $related = HealthArticle::where('category', $article->category)
            ->where('id', '!=', $article->id)
            ->where('is_published', true)
            ->limit(3)
            ->get();

        return $this->successResponse('Article retrieved', [
            'article' => $article,
            'related_articles' => $related
        ]);
    }

    public function searchDrugs($request)
    {
        $validator = $this->validateRequest($request, [
            'q' => 'required|string|min:2'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        $drugs = Drug::where('brand_name', 'like', "%{$request->q}%")
            ->orWhere('generic_name', 'like', "%{$request->q}%")
            ->limit(10)
            ->get();

        return $this->successResponse('Drug search results', [
            'drugs' => $drugs
        ]);
    }

    public function getDrugInfo($request, $id)
    {
        $drug = Drug::find($id);

        if (!$drug) {
            return $this->errorResponse('Drug not found', 404);
        }

        return $this->successResponse('Drug information retrieved', [
            'drug' => $drug
        ]);
    }

    public function calculateBMI($request)
    {
        $validator = $this->validateRequest($request, [
            'height' => 'required|numeric|min:0',
            'weight' => 'required|numeric|min:0',
            'unit' => 'required|in:metric,imperial'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        if ($request->unit === 'imperial') {
            // Convert imperial to metric
            $height = $request->height * 0.0254; // inches to meters
            $weight = $request->weight * 0.453592; // pounds to kg
        } else {
            $height = $request->height / 100; // cm to meters
            $weight = $request->weight;
        }

        $bmi = $weight / ($height * $height);
        $category = $this->getBMICategory($bmi);

        return $this->successResponse('BMI calculated', [
            'bmi' => round($bmi, 1),
            'category' => $category,
            'health_risk' => $this->getHealthRisk($bmi)
        ]);
    }

    public function checkInteractions($request)
    {
        $validator = $this->validateRequest($request, [
            'medications' => 'required|array|min:1',
            'medications.*' => 'required|string'
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, [
                'errors' => $validator->errors()
            ]);
        }

        // This would typically integrate with a drug interaction API
        $interactions = $this->checkDrugInteractions($request->medications);

        return $this->successResponse('Interaction check completed', [
            'interactions' => $interactions,
            'checked_medications' => $request->medications
        ]);
    }

    private function getBMICategory($bmi)
    {
        if ($bmi < 18.5) return 'Underweight';
        if ($bmi < 25) return 'Normal weight';
        if ($bmi < 30) return 'Overweight';
        return 'Obese';
    }

    private function getHealthRisk($bmi)
    {
        if ($bmi < 18.5) {
            return 'Increased risk of nutritional deficiencies and osteoporosis';
        } elseif ($bmi < 25) {
            return 'Lowest risk of health problems';
        } elseif ($bmi < 30) {
            return 'Increased risk of type 2 diabetes, hypertension, and cardiovascular disease';
        } else {
            return 'High risk of serious health conditions including heart disease and stroke';
        }
    }

    private function checkDrugInteractions($medications)
    {
        // Mock interaction check - in real implementation, this would use an API
        return [
            'interactions_found' => count($medications) > 1 ? 1 : 0,
            'warnings' => [
                'Always consult your healthcare provider before taking new medications.',
                'This check does not replace professional medical advice.'
            ],
            'severity' => 'low'
        ];
    }
}