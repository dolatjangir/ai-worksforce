-- CreateTable
CREATE TABLE `AdminUser` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `passwordHash` VARCHAR(255) NULL,
    `role` ENUM('ADMIN', 'COMPANY', 'JOBSEEKER') NOT NULL DEFAULT 'ADMIN',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastLoginAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AdminUser_email_key`(`email`),
    INDEX `AdminUser_role_isActive_idx`(`role`, `isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Company` (
    `id` VARCHAR(191) NOT NULL,
    `companyName` VARCHAR(160) NOT NULL,
    `contactPerson` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `passwordHash` VARCHAR(255) NOT NULL,
    `projectTitle` VARCHAR(200) NOT NULL,
    `projectDescription` TEXT NOT NULL,
    `expertSkillsRequired` TEXT NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `role` ENUM('ADMIN', 'COMPANY', 'JOBSEEKER') NOT NULL DEFAULT 'COMPANY',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Company_email_key`(`email`),
    INDEX `Company_isActive_idx`(`isActive`),
    INDEX `Company_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Jobseeker` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(160) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `passwordHash` VARCHAR(255) NOT NULL,
    `profileImage` VARCHAR(500) NULL,
    `qualification` VARCHAR(200) NOT NULL,
    `knowledgeLevel` VARCHAR(100) NOT NULL,
    `skills` JSON NULL,
    `projects` JSON NULL,
    `resume` VARCHAR(500) NULL,
    `resumeDriveId` VARCHAR(255) NULL,
    `resumeName` VARCHAR(255) NULL,
    `resumeMimeType` VARCHAR(100) NULL,
    `resumeSize` INTEGER NULL,
    `resumeViewLink` TEXT NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `role` ENUM('ADMIN', 'COMPANY', 'JOBSEEKER') NOT NULL DEFAULT 'JOBSEEKER',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Jobseeker_email_key`(`email`),
    INDEX `Jobseeker_isActive_idx`(`isActive`),
    INDEX `Jobseeker_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SocialAccount` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `platform` ENUM('FACEBOOK', 'INSTAGRAM') NOT NULL,
    `accessToken` TEXT NOT NULL,
    `igAccountId` VARCHAR(191) NULL,
    `pageId` VARCHAR(191) NULL,
    `username` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `SocialAccount_userId_platform_key`(`userId`, `platform`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Assessment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fullName` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `company` VARCHAR(160) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `industry` VARCHAR(100) NOT NULL,
    `companySize` VARCHAR(50) NOT NULL,
    `goals` TEXT NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Assessment_email_idx`(`email`),
    INDEX `Assessment_company_idx`(`company`),
    INDEX `Assessment_status_idx`(`status`),
    INDEX `Assessment_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ContactMessage` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fullName` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `company` VARCHAR(160) NOT NULL,
    `phone` VARCHAR(30) NULL,
    `service` VARCHAR(100) NOT NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ContactMessage_email_idx`(`email`),
    INDEX `ContactMessage_service_idx`(`service`),
    INDEX `ContactMessage_status_idx`(`status`),
    INDEX `ContactMessage_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Blog` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `excerpt` TEXT NULL,
    `content` LONGTEXT NOT NULL,
    `featuredImg` VARCHAR(191) NULL,
    `pageName` VARCHAR(191) NOT NULL,
    `tags` VARCHAR(191) NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Blog_slug_key`(`slug`),
    INDEX `Blog_slug_idx`(`slug`),
    INDEX `Blog_isPublished_idx`(`isPublished`),
    INDEX `Blog_pageName_idx`(`pageName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `seo_entries` (
    `id` VARCHAR(191) NOT NULL,
    `pageName` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `metaTitle` VARCHAR(191) NOT NULL,
    `metaDescription` VARCHAR(1000) NOT NULL,
    `keywords` VARCHAR(1000) NOT NULL,
    `canonicalUrl` VARCHAR(500) NULL,
    `canonicalEnabled` BOOLEAN NOT NULL DEFAULT false,
    `schemaEnabled` BOOLEAN NOT NULL DEFAULT false,
    `schemaType` VARCHAR(191) NULL,
    `schemaMarkup` JSON NULL,
    `ogTitle` VARCHAR(255) NULL,
    `ogDescription` VARCHAR(1000) NULL,
    `ogImage` VARCHAR(500) NULL,
    `twitterTitle` VARCHAR(255) NULL,
    `twitterDescription` VARCHAR(1000) NULL,
    `twitterImage` VARCHAR(500) NULL,
    `seoScore` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
    `indexable` BOOLEAN NOT NULL DEFAULT true,
    `lastModified` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `seo_entries_slug_key`(`slug`),
    UNIQUE INDEX `seo_entries_url_key`(`url`),
    INDEX `seo_entries_status_idx`(`status`),
    INDEX `seo_entries_seoScore_idx`(`seoScore`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `JobApplication` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `candidateLocation` VARCHAR(120) NOT NULL,
    `linkedin` VARCHAR(500) NULL,
    `portfolio` VARCHAR(500) NULL,
    `motivation` TEXT NOT NULL,
    `consent` BOOLEAN NOT NULL DEFAULT false,
    `jobSlug` VARCHAR(191) NOT NULL,
    `jobTitle` VARCHAR(191) NOT NULL,
    `department` VARCHAR(191) NOT NULL,
    `jobLocation` VARCHAR(191) NOT NULL,
    `jobType` VARCHAR(100) NOT NULL,
    `resumeName` VARCHAR(255) NOT NULL,
    `resumeDriveId` VARCHAR(255) NOT NULL,
    `resumeViewLink` TEXT NULL,
    `resumeMimeType` VARCHAR(100) NOT NULL,
    `resumeSize` INTEGER NOT NULL,
    `status` VARCHAR(40) NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `JobApplication_email_idx`(`email`),
    INDEX `JobApplication_jobSlug_idx`(`jobSlug`),
    INDEX `JobApplication_status_idx`(`status`),
    INDEX `JobApplication_createdAt_idx`(`createdAt`),
    INDEX `JobApplication_resumeDriveId_idx`(`resumeDriveId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Subscriber` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Subscriber_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `certificates` (
    `id` VARCHAR(191) NOT NULL,
    `certificateId` VARCHAR(191) NOT NULL,
    `participantName` VARCHAR(191) NOT NULL,
    `courseName` VARCHAR(191) NOT NULL,
    `duration` VARCHAR(191) NOT NULL,
    `startDate` DATE NOT NULL,
    `endDate` DATE NOT NULL,
    `imageUrl` VARCHAR(500) NULL,
    `instructorName` VARCHAR(191) NULL,
    `skills` JSON NULL,
    `status` ENUM('VALID', 'REVOKED', 'EXPIRED') NOT NULL DEFAULT 'VALID',
    `isHidden` BOOLEAN NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `certificates_certificateId_key`(`certificateId`),
    INDEX `certificates_certificateId_idx`(`certificateId`),
    INDEX `certificates_participantName_idx`(`participantName`),
    INDEX `certificates_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `employee_id_cards` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `employeeName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `jobTitle` VARCHAR(191) NULL,
    `qualifications` TEXT NOT NULL,
    `dateOfBirth` DATE NOT NULL,
    `skills` JSON NULL,
    `imageUrl` VARCHAR(500) NULL,
    `hasCertificate` BOOLEAN NOT NULL DEFAULT false,
    `hasVerified` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `employee_id_cards_employeeId_key`(`employeeId`),
    UNIQUE INDEX `employee_id_cards_email_key`(`email`),
    INDEX `employee_id_cards_email_idx`(`email`),
    INDEX `employee_id_cards_hasVerified_idx`(`hasVerified`),
    INDEX `employee_id_cards_employeeId_idx`(`employeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PilotRequest` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fullName` VARCHAR(150) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `company` VARCHAR(200) NOT NULL,
    `useCase` VARCHAR(100) NOT NULL,
    `goals` TEXT NULL,
    `status` ENUM('NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'CLOSED') NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PilotRequest_createdAt_idx`(`createdAt`),
    INDEX `PilotRequest_status_idx`(`status`),
    INDEX `PilotRequest_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SocialAccount` ADD CONSTRAINT `SocialAccount_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `AdminUser`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
