<?php

namespace App\Services;

use App\Utils\Responses;

class FileService
{
    use Responses;

    private $supabaseService;
    private $config;

    public function __construct()
    {
        $this->supabaseService = new SupabaseService();
        $this->config = require __DIR__ . '/../config/supabase.php';
    }

    /**
     * Upload prescription to Supabase
     */
    public function uploadPrescription($file, $patientId)
    {
        $bucketConfig = $this->config['storage']['prescriptions'];
        $path = $bucketConfig['folder'] . $patientId;
        
        return $this->supabaseService->uploadFile(
            $file, 
            $bucketConfig['bucket'], 
            $path, 
            $bucketConfig['public']
        );
    }

    /**
     * Upload avatar to Supabase
     */
    public function uploadAvatar($file, $userId)
    {
        $bucketConfig = $this->config['storage']['avatars'];
        $path = $bucketConfig['folder'] . $userId;
        
        return $this->supabaseService->uploadFile(
            $file, 
            $bucketConfig['bucket'], 
            $path, 
            $bucketConfig['public']
        );
    }

    /**
     * Upload general document
     */
    public function uploadDocument($file, $category)
    {
        $bucketConfig = $this->config['storage']['documents'];
        $path = $bucketConfig['folder'] . $category;
        
        return $this->supabaseService->uploadFile(
            $file, 
            $bucketConfig['bucket'], 
            $path, 
            $bucketConfig['public']
        );
    }

    /**
     * Get file URL (handles both public and private files)
     */
    public function getFileUrl($bucket, $path, $isPublic = false)
    {
        return $this->supabaseService->getPublicUrl($bucket, $path, $isPublic);
    }

    /**
     * Delete file from Supabase
     */
    public function deleteFile($bucket, $path)
    {
        return $this->supabaseService->deleteFile($bucket, $path);
    }

    /**
     * Get signed URL for private file access
     */
    public function getSignedUrl($bucket, $path, $expiresIn = 3600)
    {
        return $this->supabaseService->createSignedUrl($bucket, $path, $expiresIn);
    }
}