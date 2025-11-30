<?php

namespace App\Services;

use App\Utils\Responses;

class SupabaseService
{
    use Responses;

    private $supabaseUrl;
    private $supabaseKey;
    private $serviceKey;

    public function __construct()
    {
        $this->supabaseUrl = $_ENV['https://oeqbrpkoeomfslrvuohy.supabase.co'];
        $this->supabaseKey = $_ENV['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lcWJycGtvZW9tZnNscnZ1b2h5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMjQwOTcsImV4cCI6MjA3OTkwMDA5N30.NOBUqnLTRHqEHtcisZweOZVQiiEgvgaVI8t9eNaasRI'];
        $this->serviceKey = $_ENV['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lcWJycGtvZW9tZnNscnZ1b2h5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDMyNDA5NywiZXhwIjoyMDc5OTAwMDk3fQ.ggqToSRqhfmYSFJW8GzU0Z9jjxech-SdnWUQSVkxPSw'];
    }

    /**
     * Upload file to Supabase Storage
     */
    public function uploadFile($file, $bucket, $path, $isPublic = false)
    {
        try {
            $fileContent = file_get_contents($file['tmp_name']);
            $fileName = $path . '/' . $this->generateFileName($file['name']);

            $url = "{$this->supabaseUrl}/storage/v1/object/{$bucket}/{$fileName}";
            
            $headers = [
                'Authorization: Bearer ' . $this->serviceKey,
                'Content-Type: ' . $file['type'],
                'Content-Length: ' . strlen($fileContent)
            ];

            if ($isPublic) {
                $headers[] = 'x-upsert: true';
            }

            $ch = curl_init();
            curl_setopt_array($ch, [
                CURLOPT_URL => $url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $fileContent,
                CURLOPT_HTTPHEADER => $headers
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode !== 200) {
                throw new \Exception('Supabase upload failed: ' . $response);
            }

            $result = json_decode($response, true);

            return [
                'success' => true,
                'path' => $fileName,
                'url' => $this->getPublicUrl($bucket, $fileName, $isPublic),
                'key' => $result['Key'] ?? null
            ];

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Get public URL for file
     */
    public function getPublicUrl($bucket, $path, $isPublic = false)
    {
        if ($isPublic) {
            return "{$this->supabaseUrl}/storage/v1/object/public/{$bucket}/{$path}";
        }
        
        // For private files, you'll need to generate signed URLs
        return $this->createSignedUrl($bucket, $path);
    }

    /**
     * Create signed URL for private files
     */
    public function createSignedUrl($bucket, $path, $expiresIn = 3600)
    {
        try {
            $url = "{$this->supabaseUrl}/storage/v1/object/sign/{$bucket}/{$path}";
            
            $headers = [
                'Authorization: Bearer ' . $this->serviceKey,
                'Content-Type: application/json'
            ];

            $data = json_encode(['expiresIn' => $expiresIn]);

            $ch = curl_init();
            curl_setopt_array($ch, [
                CURLOPT_URL => $url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $data,
                CURLOPT_HTTPHEADER => $headers
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode !== 200) {
                throw new \Exception('Failed to create signed URL');
            }

            $result = json_decode($response, true);
            $signedUrl = "{$this->supabaseUrl}{$result['signedURL']}";

            return $signedUrl;

        } catch (\Exception $e) {
            error_log('Supabase signed URL error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Delete file from Supabase Storage
     */
    public function deleteFile($bucket, $path)
    {
        try {
            $url = "{$this->supabaseUrl}/storage/v1/object/{$bucket}/{$path}";
            
            $headers = [
                'Authorization: Bearer ' . $this->serviceKey
            ];

            $ch = curl_init();
            curl_setopt_array($ch, [
                CURLOPT_URL => $url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CUSTOMREQUEST => 'DELETE',
                CURLOPT_HTTPHEADER => $headers
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            return $httpCode === 200;

        } catch (\Exception $e) {
            error_log('Supabase delete error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * List files in a bucket folder
     */
    public function listFiles($bucket, $prefix = '')
    {
        try {
            $url = "{$this->supabaseUrl}/storage/v1/object/list/{$bucket}";
            
            if ($prefix) {
                $url .= "?prefix={$prefix}";
            }

            $headers = [
                'Authorization: Bearer ' . $this->serviceKey
            ];

            $ch = curl_init();
            curl_setopt_array($ch, [
                CURLOPT_URL => $url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_HTTPHEADER => $headers
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode !== 200) {
                throw new \Exception('Failed to list files');
            }

            return json_decode($response, true);

        } catch (\Exception $e) {
            error_log('Supabase list files error: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Send realtime event
     */
    public function sendRealtimeEvent($channel, $event, $data)
    {
        try {
            $url = "{$this->supabaseUrl}/rest/v1/";
            
            $headers = [
                'Authorization: Bearer ' . $this->serviceKey,
                'Content-Type: application/json',
                'Prefer: return=minimal'
            ];

            $payload = json_encode([
                'channel' => $channel,
                'event' => $event,
                'data' => $data,
                'timestamp' => time()
            ]);

            $ch = curl_init();
            curl_setopt_array($ch, [
                CURLOPT_URL => $url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $payload,
                CURLOPT_HTTPHEADER => $headers
            ]);

            $response = curl_exec($ch);
            curl_close($ch);

            return true;

        } catch (\Exception $e) {
            error_log('Supabase realtime error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Generate secure file name
     */
    private function generateFileName($originalName)
    {
        $extension = pathinfo($originalName, PATHINFO_EXTENSION);
        $timestamp = time();
        $random = bin2hex(random_bytes(8));
        
        return "{$timestamp}_{$random}.{$extension}";
    }
}