<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\CvAnalyticsController;
use App\Http\Controllers\ProfileController;

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Admin\MessageController as AdminMessageController;
use App\Http\Controllers\Admin\AnalyticsController as AdminAnalyticsController;
use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\SystemControlController;
use App\Http\Controllers\Admin\PrivateProductController as AdminPrivateProductController;

/*
|--------------------------------------------------------------------------
| Public Portfolio Routes
|--------------------------------------------------------------------------
*/
// Sitemap Route
Route::get('/sitemap.xml', function () {
    $projects = \App\Models\Project::orderBy('updated_at', 'desc')->get();
    $blogs = \App\Models\Blog::where('status', 'published')->orderBy('published_at', 'desc')->get();
    $services = \App\Models\Service::where('is_active', true)->orderBy('position')->get();
    return response()->view('sitemap', [
        'projects' => $projects,
        'blogs' => $blogs,
        'services' => $services,
    ])->header('Content-Type', 'text/xml');
});

// Fiches pour les assistants IA (llmstxt.org), générées depuis la base
Route::get('/llms.txt', [\App\Http\Controllers\LlmsController::class, 'index'])->name('llms');
Route::get('/llms-full.txt', [\App\Http\Controllers\LlmsController::class, 'full'])->name('llms.full');
Route::redirect('/llm.txt', '/llms.txt', 301);

// CV Tracking Endpoint
Route::post('/api/cv/track', [CvAnalyticsController::class, 'track'])->name('cv.track');

Route::middleware('track.activity')->group(function () {
    Route::get('/', [HomeController::class, 'index'])->name('home');
    Route::get('/about', function () { return Inertia::render('About'); })->name('about');
    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::get('/projects/{slug}', [ProjectController::class, 'show'])->name('projects.show');
    Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
    Route::get('/services/{slug}', [ServiceController::class, 'show'])->name('services.show');
    // Ancienne page des packs : remplacée par les services
    Route::redirect('/packs', '/services', 301)->name('packs');
    Route::get('/contact', function () { return Inertia::render('Contact'); })->name('contact');
    Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');
    Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
    Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');
    Route::post('/blog/{slug}/comment', [BlogController::class, 'storeComment'])->middleware('throttle:5,1')->name('blog.comment.store');
});

/*
|--------------------------------------------------------------------------
| Admin Dashboard Routes (MR_DIMS)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->middleware(['auth', 'verified', 'mr_dims'])->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    // Admin Project Routes
    Route::resource('projects', \App\Http\Controllers\Admin\ProjectController::class)->names([
        'index' => 'admin.projects.index',
        'create' => 'admin.projects.create',
        'store' => 'admin.projects.store',
        'edit' => 'admin.projects.edit',
        'update' => 'admin.projects.update',
        'destroy' => 'admin.projects.destroy',
    ])->except(['show']);

    // Admin Blog Routes
    Route::resource('blogs', \App\Http\Controllers\Admin\BlogController::class)->names([
        'index' => 'admin.blogs.index',
        'store' => 'admin.blogs.store',
        'update' => 'admin.blogs.update',
        'destroy' => 'admin.blogs.destroy',
    ])->except(['create', 'show', 'edit']);
    Route::delete('/blogs/comments/{comment}', [\App\Http\Controllers\Admin\BlogController::class, 'destroyComment'])->name('admin.blogs.comments.destroy');

    // Admin Services & Packs Routes
    Route::resource('services', AdminServiceController::class)->names([
        'index' => 'admin.services.index',
        'store' => 'admin.services.store',
        'update' => 'admin.services.update',
        'destroy' => 'admin.services.destroy',
    ])->except(['create', 'show', 'edit']);

    // Admin Digital Products & Financial Tracking Module
    Route::resource('private-products', AdminPrivateProductController::class)->names([
        'index' => 'admin.private-products.index',
        'create' => 'admin.private-products.create',
        'store' => 'admin.private-products.store',
        'edit' => 'admin.private-products.edit',
        'update' => 'admin.private-products.update',
        'destroy' => 'admin.private-products.destroy',
    ])->except(['show']);

    // Admin Messages Routes
    Route::get('/messages', [AdminMessageController::class, 'index'])->name('admin.messages.index');
    Route::delete('/messages/{message}', [AdminMessageController::class, 'destroy'])->name('admin.messages.destroy');

    // Admin Analytics Route
    Route::get('/analytics', [AdminAnalyticsController::class, 'index'])->name('admin.analytics.index');

    // Admin Activity Logs Route
    Route::get('/activity-logs', [AdminActivityLogController::class, 'index'])->name('admin.activity.index');

    // System Control & Maintenance Routes
    Route::get('/system/health', [SystemControlController::class, 'getSystemHealth'])->name('admin.system.health');
    Route::post('/system/deploy', [SystemControlController::class, 'deploy'])->name('admin.system.deploy');
    Route::post('/system/backup', [SystemControlController::class, 'createBackup'])->name('admin.system.backup');
    Route::get('/system/backup/download/{filename}', [SystemControlController::class, 'downloadBackup'])->name('admin.system.backup.download');
});

require __DIR__.'/auth.php';
