-- CreateTable
CREATE TABLE `admins` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(100) NOT NULL,
    `name` VARCHAR(120) NULL,
    `last_login_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `admins_email_key`(`email`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ventures` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(160) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `location` VARCHAR(160) NULL,
    `address` VARCHAR(500) NULL,
    `short_description` TEXT NULL,
    `long_description` TEXT NULL,
    `price_text` VARCHAR(160) NULL,
    `price_value` DECIMAL(14, 2) NULL,
    `price_unit` ENUM('PER_ANKANAM', 'PER_SQ_YD', 'PER_SQ_FT', 'TOTAL') NULL,
    `plot_size_range` VARCHAR(160) NULL,
    `approval_type` VARCHAR(80) NULL,
    `approval_number` VARCHAR(160) NULL,
    `total_plots` INTEGER NULL,
    `developer_name` VARCHAR(160) NULL,
    `marketed_by` VARCHAR(160) NULL,
    `map_link` VARCHAR(1000) NULL,
    `latitude` DECIMAL(10, 7) NULL,
    `longitude` DECIMAL(10, 7) NULL,
    `highlights` JSON NULL,
    `seo_title` VARCHAR(160) NULL,
    `seo_description` VARCHAR(320) NULL,
    `status` ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    `sale_status` ENUM('AVAILABLE', 'ENQUIRE', 'UPCOMING', 'SOLD_OUT') NOT NULL DEFAULT 'ENQUIRE',
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    UNIQUE INDEX `ventures_slug_key`(`slug`),
    INDEX `ventures_status_idx`(`status`),
    INDEX `ventures_display_order_idx`(`display_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venture_images` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `type` ENUM('COVER', 'GALLERY', 'LAYOUT', 'BROCHURE', 'SITE_PHOTO') NOT NULL DEFAULT 'GALLERY',
    `url` VARCHAR(1000) NOT NULL,
    `url_large` VARCHAR(1000) NULL,
    `url_medium` VARCHAR(1000) NULL,
    `url_thumb` VARCHAR(1000) NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `alt` VARCHAR(300) NULL,
    `caption` VARCHAR(300) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `storage_keys` JSON NULL,
    `bytes` INTEGER NULL,
    `mime_type` VARCHAR(80) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `venture_images_venture_id_idx`(`venture_id`),
    INDEX `venture_images_venture_id_type_sort_order_idx`(`venture_id`, `type`, `sort_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plots` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `plot_number` VARCHAR(32) NOT NULL,
    `size_sq_yd` DECIMAL(10, 2) NULL,
    `size_sq_ft` DECIMAL(10, 2) NULL,
    `facing` VARCHAR(40) NULL,
    `dimensions` VARCHAR(120) NULL,
    `price_text` VARCHAR(120) NULL,
    `price_value` DECIMAL(14, 2) NULL,
    `status` ENUM('AVAILABLE', 'BOOKED', 'SOLD', 'HOLD') NOT NULL DEFAULT 'AVAILABLE',
    `is_corner` BOOLEAN NOT NULL DEFAULT false,
    `notes` VARCHAR(500) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `plots_venture_id_idx`(`venture_id`),
    INDEX `plots_status_idx`(`status`),
    UNIQUE INDEX `plots_venture_id_plot_number_key`(`venture_id`, `plot_number`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `amenities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(64) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `name_te` VARCHAR(160) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `amenities_key_key`(`key`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venture_amenities` (
    `venture_id` INTEGER NOT NULL,
    `amenity_id` INTEGER NOT NULL,

    INDEX `venture_amenities_amenity_id_idx`(`amenity_id`),
    PRIMARY KEY (`venture_id`, `amenity_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `documents` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NULL,
    `title` VARCHAR(200) NOT NULL,
    `type` ENUM('APPROVAL', 'BROCHURE', 'LAYOUT', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `url` VARCHAR(1000) NOT NULL,
    `storage_keys` JSON NULL,
    `bytes` INTEGER NULL,
    `mime_type` VARCHAR(80) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `documents_venture_id_idx`(`venture_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `gallery_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NULL,
    `type` ENUM('SITE_PHOTO', 'LAYOUT', 'DOCUMENT') NOT NULL DEFAULT 'SITE_PHOTO',
    `title` VARCHAR(200) NULL,
    `alt` VARCHAR(300) NULL,
    `url` VARCHAR(1000) NOT NULL,
    `url_large` VARCHAR(1000) NULL,
    `url_medium` VARCHAR(1000) NULL,
    `url_thumb` VARCHAR(1000) NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `storage_keys` JSON NULL,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `gallery_items_venture_id_idx`(`venture_id`),
    INDEX `gallery_items_published_sort_order_idx`(`published`, `sort_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `locations` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `distance` VARCHAR(160) NULL,
    `map_query` VARCHAR(500) NULL,
    `image_url` VARCHAR(1000) NULL,
    `image_width` INTEGER NULL,
    `image_height` INTEGER NULL,
    `storage_keys` JSON NULL,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    UNIQUE INDEX `locations_slug_key`(`slug`),
    INDEX `locations_published_sort_order_idx`(`published`, `sort_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enquiries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `venture_id` INTEGER NULL,
    `venture_name` VARCHAR(160) NULL,
    `plot_interested` VARCHAR(60) NULL,
    `message` TEXT NULL,
    `kind` VARCHAR(20) NOT NULL DEFAULT 'enquiry',
    `source_path` VARCHAR(300) NULL,
    `status` ENUM('NEW', 'CONTACTED', 'CLOSED') NOT NULL DEFAULT 'NEW',
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `enquiries_status_created_at_idx`(`status`, `created_at`),
    INDEX `enquiries_venture_id_idx`(`venture_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_settings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `company_name` VARCHAR(160) NOT NULL DEFAULT 'Tirumalesh Developers',
    `tagline` VARCHAR(200) NULL,
    `phone` VARCHAR(40) NULL,
    `whatsapp` VARCHAR(20) NULL,
    `whatsapp_message` VARCHAR(500) NULL,
    `email` VARCHAR(191) NULL,
    `address` VARCHAR(500) NULL,
    `office_hours` VARCHAR(160) NULL,
    `facebook_url` VARCHAR(500) NULL,
    `instagram_url` VARCHAR(500) NULL,
    `youtube_url` VARCHAR(500) NULL,
    `hero_title` VARCHAR(200) NULL,
    `hero_subtitle` VARCHAR(500) NULL,
    `hero_image_url` VARCHAR(1000) NULL,
    `hero_image_width` INTEGER NULL,
    `hero_image_height` INTEGER NULL,
    `logo_url` VARCHAR(1000) NULL,
    `logo_width` INTEGER NULL,
    `logo_height` INTEGER NULL,
    `stat_ventures` INTEGER NULL,
    `stat_locations` INTEGER NULL,
    `stat_tuda` INTEGER NULL,
    `stat_happy_buyers` INTEGER NULL,
    `about_text` TEXT NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rate_limits` (
    `key` VARCHAR(191) NOT NULL,
    `count` INTEGER NOT NULL DEFAULT 0,
    `reset_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `venture_images` ADD CONSTRAINT `venture_images_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `plots` ADD CONSTRAINT `plots_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_amenities` ADD CONSTRAINT `venture_amenities_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_amenities` ADD CONSTRAINT `venture_amenities_amenity_id_fkey` FOREIGN KEY (`amenity_id`) REFERENCES `amenities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `documents` ADD CONSTRAINT `documents_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `gallery_items` ADD CONSTRAINT `gallery_items_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

