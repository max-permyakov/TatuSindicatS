CREATE TABLE `photo_likes` (
	`photo` text NOT NULL,
	`visitor` text NOT NULL,
	PRIMARY KEY(`photo`, `visitor`)
);
