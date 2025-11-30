<?php

namespace App\Utils;

class FileUpload
{
    private $allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'];
    private $maxFileSize = 10240; // 10MB in KB
    private $uploadPath;

    public function __construct($uploadPath = null)
    {
        $this->uploadPath = $uploadPath ?: __DIR__ . '/../../public/uploads/';
        
        // Create upload directory if it doesn't exist
        if (!is_dir($this->uploadPath)) {
            mkdir($this->uploadPath, 0755, true);
        }
    }

    /**
     * Upload a file
     */
    public function upload($file, $subdirectory = '', $customName = null)
    {
        // Validate file
        if (!$this->validateFile($file)) {
            throw new \Exception('Invalid file upload');
        }

        // Create subdirectory if it doesn't exist
        $fullPath = $this->uploadPath . $subdirectory;
        if (!is_dir($fullPath)) {
            mkdir($fullPath, 0755, true);
        }

        // Generate filename
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $filename = $customName ?: $this->generateFilename($extension);
        $filepath = $fullPath . $filename;

        // Move uploaded file
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            throw new \Exception('Failed to move uploaded file');
        }

        return [
            'filename' => $filename,
            'original_name' => $file['name'],
            'path' => $filepath,
            'url' => $this->getFileUrl($subdirectory . $filename),
            'size' => $file['size'],
            'extension' => $extension,
            'mime_type' => $file['type']
        ];
    }

    /**
     * Upload prescription document
     */
    public function uploadPrescription($file, $patientId)
    {
        $subdirectory = 'prescriptions/' . $patientId . '/';
        $filename = 'rx_' . date('Ymd_His') . '_' . uniqid();
        
        return $this->upload($file, $subdirectory, $filename);
    }

    /**
     * Upload user avatar
     */
    public function uploadAvatar($file, $userId)
    {
        $subdirectory = 'avatars/' . $userId . '/';
        $filename = 'avatar_' . uniqid();
        
        return $this->upload($file, $subdirectory, $filename);
    }

    /**
     * Validate file before upload
     */
    private function validateFile($file)
    {
        // Check if file was uploaded
        if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
            return false;
        }

        // Check file size
        if ($file['size'] > ($this->maxFileSize * 1024)) {
            throw new \Exception('File size exceeds maximum allowed size of ' . $this->maxFileSize . 'KB');
        }

        // Check file extension
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, $this->allowedExtensions)) {
            throw new \Exception('File type not allowed. Allowed types: ' . implode(', ', $this->allowedExtensions));
        }

        // Check MIME type for security
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        $allowedMimeTypes = [
            'image/jpeg', 'image/png', 'image/jpg', 
            'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!in_array($mimeType, $allowedMimeTypes)) {
            throw new \Exception('Invalid file type detected');
        }

        // Additional security checks for images
        if (strpos($mimeType, 'image/') === 0) {
            $imageInfo = getimagesize($file['tmp_name']);
            if (!$imageInfo) {
                throw new \Exception('Invalid image file');
            }
        }

        return true;
    }

    /**
     * Generate unique filename
     */
    private function generateFilename($extension)
    {
        return uniqid() . '_' . time() . '.' . $extension;
    }

    /**
     * Get file URL for frontend access
     */
    private function getFileUrl($filepath)
    {
        $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost';
        return rtrim($baseUrl, '/') . '/uploads/' . ltrim($filepath, '/');
    }

    /**
     * Delete a file
     */
    public function deleteFile($filepath)
    {
        $fullPath = $this->uploadPath . ltrim($filepath, '/');
        
        if (file_exists($fullPath)) {
            return unlink($fullPath);
        }
        
        return false;
    }

    /**
     * Delete directory and all contents
     */
    public function deleteDirectory($directory)
    {
        $fullPath = $this->uploadPath . ltrim($directory, '/');
        
        if (!is_dir($fullPath)) {
            return false;
        }

        $files = array_diff(scandir($fullPath), ['.', '..']);
        
        foreach ($files as $file) {
            $filePath = $fullPath . '/' . $file;
            is_dir($filePath) ? $this->deleteDirectory($filePath) : unlink($filePath);
        }

        return rmdir($fullPath);
    }

    /**
     * Get file information
     */
    public function getFileInfo($filepath)
    {
        $fullPath = $this->uploadPath . ltrim($filepath, '/');
        
        if (!file_exists($fullPath)) {
            return null;
        }

        return [
            'filename' => basename($fullPath),
            'path' => $fullPath,
            'size' => filesize($fullPath),
            'modified' => filemtime($fullPath),
            'mime_type' => mime_content_type($fullPath),
            'url' => $this->getFileUrl($filepath)
        ];
    }

    /**
     * Scan directory for files
     */
    public function listFiles($directory, $recursive = false)
    {
        $fullPath = $this->uploadPath . ltrim($directory, '/');
        
        if (!is_dir($fullPath)) {
            return [];
        }

        $files = [];
        $items = scandir($fullPath);

        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }

            $itemPath = $fullPath . '/' . $item;
            $relativePath = $directory . '/' . $item;

            if (is_dir($itemPath) && $recursive) {
                $files = array_merge($files, $this->listFiles($relativePath, $recursive));
            } elseif (is_file($itemPath)) {
                $files[] = $this->getFileInfo($relativePath);
            }
        }

        return $files;
    }
}