<?php

namespace App\Utils;

trait Responses
{
    /**
     * Send success response
     */
    public function successResponse($message, $data = [], $statusCode = 200, $headers = [])
    {
        $response = [
            'success' => true,
            'message' => $message,
            'data' => $data,
            'timestamp' => time()
        ];

        return $this->jsonResponse($response, $statusCode, $headers);
    }

    /**
     * Send error response
     */
    public function errorResponse($message, $statusCode = 400, $errors = [], $headers = [])
    {
        $response = [
            'success' => false,
            'message' => $message,
            'errors' => $errors,
            'timestamp' => time(),
            'code' => $statusCode
        ];

        return $this->jsonResponse($response, $statusCode, $headers);
    }

    /**
     * Send validation error response
     */
    public function validationErrorResponse($errors, $message = 'Validation failed')
    {
        return $this->errorResponse($message, 422, ['validation' => $errors]);
    }

    /**
     * Send not found response
     */
    public function notFoundResponse($resource = 'Resource')
    {
        return $this->errorResponse("{$resource} not found", 404);
    }

    /**
     * Send unauthorized response
     */
    public function unauthorizedResponse($message = 'Unauthorized access')
    {
        return $this->errorResponse($message, 401);
    }

    /**
     * Send forbidden response
     */
    public function forbiddenResponse($message = 'Insufficient permissions')
    {
        return $this->errorResponse($message, 403);
    }

    /**
     * Send internal server error response
     */
    public function serverErrorResponse($message = 'Internal server error')
    {
        return $this->errorResponse($message, 500);
    }

    /**
     * Send paginated response
     */
    public function paginatedResponse($data, $pagination, $message = 'Data retrieved successfully')
    {
        return $this->successResponse($message, [
            'items' => $data,
            'pagination' => $pagination
        ]);
    }

    /**
     * Create JSON response
     */
    private function jsonResponse($data, $statusCode = 200, $headers = [])
    {
        // Set default headers
        $defaultHeaders = [
            'Content-Type' => 'application/json; charset=utf-8',
            'X-Content-Type-Options' => 'nosniff'
        ];

        $headers = array_merge($defaultHeaders, $headers);

        // Create response
        $response = new \stdClass();
        $response->statusCode = $statusCode;
        $response->headers = $headers;
        $response->body = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        return $response;
    }

    /**
     * Format pagination data
     */
    public function formatPagination($items, $total, $perPage, $currentPage, $lastPage)
    {
        return [
            'total' => $total,
            'per_page' => $perPage,
            'current_page' => $currentPage,
            'last_page' => $lastPage,
            'from' => (($currentPage - 1) * $perPage) + 1,
            'to' => min($currentPage * $perPage, $total),
            'has_more' => $currentPage < $lastPage
        ];
    }

    /**
     * Send file download response
     */
    public function fileResponse($filePath, $fileName = null, $headers = [])
    {
        if (!file_exists($filePath)) {
            return $this->notFoundResponse('File');
        }

        $fileName = $fileName ?: basename($filePath);
        $fileSize = filesize($filePath);
        $mimeType = mime_content_type($filePath);

        $defaultHeaders = [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
            'Content-Length' => $fileSize,
            'Cache-Control' => 'must-revalidate',
            'Pragma' => 'public'
        ];

        $headers = array_merge($defaultHeaders, $headers);

        $response = new \stdClass();
        $response->statusCode = 200;
        $response->headers = $headers;
        $response->filePath = $filePath;

        return $response;
    }

    /**
     * Send no content response
     */
    public function noContentResponse()
    {
        $response = new \stdClass();
        $response->statusCode = 204;
        $response->headers = [];
        $response->body = '';

        return $response;
    }
}