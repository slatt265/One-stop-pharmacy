<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'category',
        'subcategory',
        'brand',
        'sku',
        'upc',
        'price',
        'original_price',
        'cost_price',
        'sale_price',
        'sale_start_date',
        'sale_end_date',
        'stock_quantity',
        'low_stock_threshold',
        'reorder_quantity',
        'image_url',
        'image_alt',
        'gallery_images',
        'requires_prescription',
        'prescription_type',
        'is_active',
        'is_featured',
        'is_new',
        'is_best_seller',
        'weight',
        'dimensions',
        'storage_requirements',
        'expiry_date',
        'manufacturer',
        'supplier',
        'warnings',
        'usage_instructions',
        'ingredients',
        'benefits',
        'side_effects',
        'contraindications',
        'drug_interactions',
        'dosage_recommendations',
        'age_restrictions',
        'pregnancy_category',
        'storage_temperature',
        'requires_refrigeration',
        'barcode',
        'tags',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'view_count',
        'purchase_count',
        'rating',
        'review_count',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'original_price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'sale_price' => 'decimal:2',
        'stock_quantity' => 'integer',
        'low_stock_threshold' => 'integer',
        'reorder_quantity' => 'integer',
        'requires_prescription' => 'boolean',
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
        'is_new' => 'boolean',
        'is_best_seller' => 'boolean',
        'weight' => 'decimal:2',
        'expiry_date' => 'date',
        'sale_start_date' => 'datetime',
        'sale_end_date' => 'datetime',
        'requires_refrigeration' => 'boolean',
        'view_count' => 'integer',
        'purchase_count' => 'integer',
        'rating' => 'decimal:2',
        'review_count' => 'integer',
        'gallery_images' => 'array',
        'dimensions' => 'array',
        'tags' => 'array'
    ];

    /**
     * Relationships
     */
    public function orders()
    {
        return $this->hasManyThrough(Order::class, OrderItem::class, 'product_id', 'id', 'id', 'order_id');
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function categories()
    {
        return $this->belongsToMany(Category::class, 'product_categories');
    }

    public function reviews()
    {
        return $this->hasMany(ProductReview::class);
    }

    public function inventoryLogs()
    {
        return $this->hasMany(InventoryLog::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function relatedProducts()
    {
        return $this->belongsToMany(Product::class, 'product_related', 'product_id', 'related_product_id');
    }

    public function crossSellProducts()
    {
        return $this->belongsToMany(Product::class, 'product_cross_sells', 'product_id', 'cross_sell_product_id');
    }

    public function upSellProducts()
    {
        return $this->belongsToMany(Product::class, 'product_up_sells', 'product_id', 'up_sell_product_id');
    }

    /**
     * Scopes
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeNew($query)
    {
        return $query->where('is_new', true);
    }

    public function scopeBestSellers($query)
    {
        return $query->where('is_best_seller', true);
    }

    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    public function scopeBySubcategory($query, $subcategory)
    {
        return $query->where('subcategory', $subcategory);
    }

    public function scopeByBrand($query, $brand)
    {
        return $query->where('brand', $brand);
    }

    public function scopeInStock($query)
    {
        return $query->where('stock_quantity', '>', 0);
    }

    public function scopeLowStock($query)
    {
        return $query->where('stock_quantity', '<=', \DB::raw('low_stock_threshold'))
                    ->where('stock_quantity', '>', 0);
    }

    public function scopeOutOfStock($query)
    {
        return $query->where('stock_quantity', '<=', 0);
    }

    public function scopeOnSale($query)
    {
        $now = now();
        return $query->whereNotNull('sale_price')
                    ->where('sale_start_date', '<=', $now)
                    ->where('sale_end_date', '>=', $now);
    }

    public function scopePrescriptionRequired($query)
    {
        return $query->where('requires_prescription', true);
    }

    public function scopeOverTheCounter($query)
    {
        return $query->where('requires_prescription', false);
    }

    public function scopeSearch($query, $searchTerm)
    {
        return $query->where(function($q) use ($searchTerm) {
            $q->where('name', 'like', "%{$searchTerm}%")
              ->orWhere('description', 'like', "%{$searchTerm}%")
              ->orWhere('brand', 'like', "%{$searchTerm}%")
              ->orWhere('sku', 'like', "%{$searchTerm}%")
              ->orWhere('upc', 'like', "%{$searchTerm}%")
              ->orWhere('ingredients', 'like', "%{$searchTerm}%");
        });
    }

    public function scopePriceRange($query, $minPrice, $maxPrice)
    {
        return $query->whereBetween('price', [$minPrice, $maxPrice]);
    }

    public function scopePopular($query)
    {
        return $query->orderBy('purchase_count', 'desc');
    }

    public function scopeRecentlyViewed($query)
    {
        return $query->orderBy('view_count', 'desc');
    }

    public function scopeTopRated($query)
    {
        return $query->where('review_count', '>=', 5)
                    ->orderBy('rating', 'desc');
    }

    public function scopeExpiringSoon($query, $days = 30)
    {
        return $query->whereNotNull('expiry_date')
                    ->where('expiry_date', '<=', now()->addDays($days))
                    ->where('expiry_date', '>=', now())
                    ->orderBy('expiry_date', 'asc');
    }

    public function scopeNeedReorder($query)
    {
        return $query->where('stock_quantity', '<=', \DB::raw('low_stock_threshold'));
    }

    /**
     * Accessors
     */
    public function getCurrentPriceAttribute()
    {
        if ($this->is_on_sale) {
            return $this->sale_price;
        }
        return $this->price;
    }

    public function getIsOnSaleAttribute()
    {
        if (!$this->sale_price) {
            return false;
        }

        $now = now();
        return $this->sale_start_date <= $now && $this->sale_end_date >= $now;
    }

    public function getDiscountPercentageAttribute()
    {
        if (!$this->is_on_sale || !$this->original_price) {
            return 0;
        }

        $discount = (($this->original_price - $this->sale_price) / $this->original_price) * 100;
        return round($discount, 0);
    }

    public function getSavingsAmountAttribute()
    {
        if (!$this->is_on_sale || !$this->original_price) {
            return 0;
        }

        return $this->original_price - $this->sale_price;
    }

    public function getStockStatusAttribute()
    {
        if ($this->stock_quantity <= 0) {
            return 'out_of_stock';
        } elseif ($this->stock_quantity <= $this->low_stock_threshold) {
            return 'low_stock';
        } else {
            return 'in_stock';
        }
    }

    public function getStockStatusLabelAttribute()
    {
        $statuses = [
            'out_of_stock' => 'Out of Stock',
            'low_stock' => 'Low Stock',
            'in_stock' => 'In Stock'
        ];

        return $statuses[$this->stock_status] ?? 'Unknown';
    }

    public function getStockStatusBadgeAttribute()
    {
        $badges = [
            'out_of_stock' => 'bg-red-100 text-red-800',
            'low_stock' => 'bg-yellow-100 text-yellow-800',
            'in_stock' => 'bg-green-100 text-green-800'
        ];

        return $badges[$this->stock_status] ?? 'bg-gray-100 text-gray-800';
    }

    public function getFormattedPriceAttribute()
    {
        return '$' . number_format($this->current_price, 2);
    }

    public function getFormattedOriginalPriceAttribute()
    {
        return $this->original_price ? '$' . number_format($this->original_price, 2) : null;
    }

    public function getFormattedSalePriceAttribute()
    {
        return $this->sale_price ? '$' . number_format($this->sale_price, 2) : null;
    }

    public function getIsPrescriptionRequiredAttribute()
    {
        return $this->requires_prescription;
    }

    public function getIsOverTheCounterAttribute()
    {
        return !$this->requires_prescription;
    }

    public function getGalleryImagesArrayAttribute()
    {
        if (empty($this->gallery_images)) {
            return [];
        }

        return is_array($this->gallery_images) ? $this->gallery_images : json_decode($this->gallery_images, true);
    }

    public function getPrimaryImageAttribute()
    {
        return $this->image_url ?: 'images/placeholder-product.jpg';
    }

    public function getExpiryStatusAttribute()
    {
        if (!$this->expiry_date) {
            return 'not_applicable';
        }

        $today = now();
        $expiryDate = \Carbon\Carbon::parse($this->expiry_date);

        if ($expiryDate->isPast()) {
            return 'expired';
        } elseif ($expiryDate->diffInDays($today) <= 30) {
            return 'expiring_soon';
        } else {
            return 'good';
        }
    }

    public function getProfitMarginAttribute()
    {
        if (!$this->cost_price || $this->cost_price <= 0) {
            return 0;
        }

        $profit = $this->current_price - $this->cost_price;
        return ($profit / $this->cost_price) * 100;
    }

    public function getAverageMonthlySalesAttribute()
    {
        // Calculate average monthly sales based on purchase history
        $totalSales = $this->purchase_count;
        $monthsSinceCreation = max(1, now()->diffInMonths($this->created_at));
        
        return round($totalSales / $monthsSinceCreation, 2);
    }

    /**
     * Methods
     */
    public function incrementViewCount()
    {
        $this->increment('view_count');
    }

    public function incrementPurchaseCount($quantity = 1)
    {
        $this->increment('purchase_count', $quantity);
    }

    public function updateRating($newRating)
    {
        $currentTotalRating = $this->rating * $this->review_count;
        $newTotalRating = $currentTotalRating + $newRating;
        $newReviewCount = $this->review_count + 1;
        $newAverageRating = $newTotalRating / $newReviewCount;

        $this->update([
            'rating' => round($newAverageRating, 2),
            'review_count' => $newReviewCount
        ]);
    }

    public function updateStock($quantity, $action = 'add', $reason = 'manual_adjustment')
    {
        $oldQuantity = $this->stock_quantity;

        switch ($action) {
            case 'add':
                $newQuantity = $oldQuantity + $quantity;
                break;
            case 'subtract':
                $newQuantity = $oldQuantity - $quantity;
                break;
            case 'set':
                $newQuantity = $quantity;
                break;
            default:
                $newQuantity = $oldQuantity;
        }

        $this->update(['stock_quantity' => max(0, $newQuantity)]);

        // Log inventory change
        InventoryLog::create([
            'product_id' => $this->id,
            'old_quantity' => $oldQuantity,
            'new_quantity' => $newQuantity,
            'change_amount' => $newQuantity - $oldQuantity,
            'action' => $action,
            'reason' => $reason,
            'performed_by' => auth()->id() ?? null
        ]);

        return $this->stock_quantity;
    }

    public function reserveStock($quantity)
    {
        if ($this->stock_quantity < $quantity) {
            throw new \Exception("Insufficient stock. Available: {$this->stock_quantity}, Requested: {$quantity}");
        }

        return $this->updateStock($quantity, 'subtract', 'order_reservation');
    }

    public function releaseStock($quantity)
    {
        return $this->updateStock($quantity, 'add', 'order_cancellation');
    }

    public function isInStock($quantity = 1)
    {
        return $this->stock_quantity >= $quantity;
    }

    public function getAvailableQuantity()
    {
        return $this->stock_quantity;
    }

    public function needsReorder()
    {
        return $this->stock_quantity <= $this->low_stock_threshold;
    }

    public function calculateReorderQuantity()
    {
        if (!$this->needsReorder()) {
            return 0;
        }

        // Basic reorder calculation - can be enhanced with more sophisticated algorithms
        $safetyStock = $this->low_stock_threshold * 2;
        $recommendedQuantity = max($this->reorder_quantity, $safetyStock - $this->stock_quantity);

        return $recommendedQuantity;
    }

    public function getSimilarProducts($limit = 4)
    {
        return self::active()
            ->where('category', $this->category)
            ->where('id', '!=', $this->id)
            ->inStock()
            ->limit($limit)
            ->get();
    }

    public function getFrequentlyBoughtTogether($limit = 3)
    {
        // This would typically query order data to find products frequently bought together
        // For now, return products from the same category
        return self::active()
            ->where('category', $this->category)
            ->where('id', '!=', $this->id)
            ->inStock()
            ->limit($limit)
            ->get();
    }

    public function toSearchableArray()
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'category' => $this->category,
            'subcategory' => $this->subcategory,
            'brand' => $this->brand,
            'sku' => $this->sku,
            'upc' => $this->upc,
            'ingredients' => $this->ingredients,
            'benefits' => $this->benefits,
            'is_active' => $this->is_active,
            'requires_prescription' => $this->requires_prescription,
            'stock_status' => $this->stock_status,
            'price' => $this->current_price,
            'rating' => $this->rating,
            'is_featured' => $this->is_featured,
            'is_best_seller' => $this->is_best_seller
        ];
    }

    /**
     * Static Methods
     */
    public static function getCategories()
    {
        return self::active()
            ->distinct('category')
            ->pluck('category')
            ->filter()
            ->values();
    }

    public static function getBrands()
    {
        return self::active()
            ->distinct('brand')
            ->pluck('brand')
            ->filter()
            ->values();
    }

    public static function getLowStockProducts()
    {
        return self::active()
            ->lowStock()
            ->with(['supplier'])
            ->get();
    }

    public static function getExpiringProducts($days = 30)
    {
        return self::active()
            ->expiringSoon($days)
            ->get();
    }

    public static function generateSKU($category, $brand)
    {
        $categoryCode = strtoupper(substr($category, 0, 3));
        $brandCode = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $brand), 0, 3));
        $random = strtoupper(substr(uniqid(), -4));
        
        return $categoryCode . $brandCode . $random;
    }

    public static function getInventoryValue()
    {
        return self::active()
            ->sum(\DB::raw('stock_quantity * cost_price'));
    }

    public static function getSalesStatistics($period = 'month')
    {
        $query = self::query();
        
        switch ($period) {
            case 'week':
                $query->where('created_at', '>=', now()->subWeek());
                break;
            case 'month':
                $query->where('created_at', '>=', now()->subMonth());
                break;
            case 'year':
                $query->where('created_at', '>=', now()->subYear());
                break;
        }
        
        return [
            'total_products' => $query->count(),
            'total_value' => $query->sum(\DB::raw('purchase_count * price')),
            'average_rating' => $query->avg('rating'),
            'low_stock_count' => $query->lowStock()->count(),
            'out_of_stock_count' => $query->outOfStock()->count()
        ];
    }

    /**
     * Event Handlers
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($product) {
            if (empty($product->sku)) {
                $product->sku = self::generateSKU($product->category, $product->brand);
            }
            
            if (empty($product->low_stock_threshold)) {
                $product->low_stock_threshold = 10; // Default threshold
            }
            
            if (empty($product->reorder_quantity)) {
                $product->reorder_quantity = 25; // Default reorder quantity
            }
        });

        static::updated(function ($product) {
            // Log significant changes
            if ($product->isDirty('stock_quantity')) {
                ActivityLog::create([
                    'action' => 'product_stock_updated',
                    'description' => "Product {$product->name} stock updated from {$product->getOriginal('stock_quantity')} to {$product->stock_quantity}",
                    'metadata' => [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'old_stock' => $product->getOriginal('stock_quantity'),
                        'new_stock' => $product->stock_quantity
                    ]
                ]);
            }
            
            if ($product->isDirty('price')) {
                ActivityLog::create([
                    'action' => 'product_price_updated',
                    'description' => "Product {$product->name} price updated from {$product->getOriginal('price')} to {$product->price}",
                    'metadata' => [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'old_price' => $product->getOriginal('price'),
                        'new_price' => $product->price
                    ]
                ]);
            }
        });
    }
}