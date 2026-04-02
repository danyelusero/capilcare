ALTER TABLE `appointments` ADD `paymentStatus` enum('pending','paid','failed') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `appointments` ADD `stripeSessionId` varchar(255);