-- AlterTable
ALTER TABLE `ventures` ADD COLUMN `brochure_mime` VARCHAR(80) NULL,
    ADD COLUMN `brochure_preview_url` VARCHAR(1000) NULL,
    ADD COLUMN `brochure_storage_keys` JSON NULL,
    ADD COLUMN `brochure_url` VARCHAR(1000) NULL,
    ADD COLUMN `location_text` TEXT NULL,
    ADD COLUMN `map_embed_url` VARCHAR(2000) NULL;

-- AlterTable
ALTER TABLE `plots` ADD COLUMN `phase_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `enquiries` ADD COLUMN `source` VARCHAR(20) NOT NULL DEFAULT 'enquiry',
    ADD COLUMN `visit_date` DATE NULL;

-- AlterTable
ALTER TABLE `site_settings` ADD COLUMN `color_available` VARCHAR(9) NOT NULL DEFAULT '#F97316',
    ADD COLUMN `color_booked` VARCHAR(9) NOT NULL DEFAULT '#2563EB',
    ADD COLUMN `color_hold` VARCHAR(9) NOT NULL DEFAULT '#6B7280',
    ADD COLUMN `color_sold` VARCHAR(9) NOT NULL DEFAULT '#DC2626';

-- CreateTable
CREATE TABLE `venture_stats` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `label` VARCHAR(80) NOT NULL,
    `value` VARCHAR(40) NOT NULL,
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `venture_stats_venture_id_display_order_idx`(`venture_id`, `display_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venture_why_cards` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `text` TEXT NULL,
    `icon` VARCHAR(40) NOT NULL DEFAULT 'route',
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `venture_why_cards_venture_id_display_order_idx`(`venture_id`, `display_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venture_nearby` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `label` VARCHAR(200) NOT NULL,
    `distance_text` VARCHAR(60) NULL,
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `venture_nearby_venture_id_display_order_idx`(`venture_id`, `display_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venture_phases` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `venture_id` INTEGER NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `layout_image_url` VARCHAR(1000) NULL,
    `layout_image_large` VARCHAR(1000) NULL,
    `layout_image_width` INTEGER NULL,
    `layout_image_height` INTEGER NULL,
    `storage_keys` JSON NULL,
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `venture_phases_venture_id_display_order_idx`(`venture_id`, `display_order`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plot_hotspots` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `plot_id` INTEGER NOT NULL,
    `phase_id` INTEGER NOT NULL,
    `shape_type` ENUM('RECT', 'POLYGON') NOT NULL DEFAULT 'RECT',
    `coords_json` JSON NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` VARCHAR(191) NULL,

    INDEX `plot_hotspots_phase_id_idx`(`phase_id`),
    INDEX `plot_hotspots_plot_id_idx`(`plot_id`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `plots_phase_id_idx` ON `plots`(`phase_id`);

-- CreateIndex
CREATE INDEX `enquiries_source_idx` ON `enquiries`(`source`);

-- AddForeignKey
ALTER TABLE `plots` ADD CONSTRAINT `plots_phase_id_fkey` FOREIGN KEY (`phase_id`) REFERENCES `venture_phases`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_stats` ADD CONSTRAINT `venture_stats_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_why_cards` ADD CONSTRAINT `venture_why_cards_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_nearby` ADD CONSTRAINT `venture_nearby_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `venture_phases` ADD CONSTRAINT `venture_phases_venture_id_fkey` FOREIGN KEY (`venture_id`) REFERENCES `ventures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `plot_hotspots` ADD CONSTRAINT `plot_hotspots_plot_id_fkey` FOREIGN KEY (`plot_id`) REFERENCES `plots`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `plot_hotspots` ADD CONSTRAINT `plot_hotspots_phase_id_fkey` FOREIGN KEY (`phase_id`) REFERENCES `venture_phases`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

