ALTER TABLE `games` ADD `red_counted` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `games` ADD `black_counted` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `games` ADD `uncounted_reason` text;--> statement-breakpoint
ALTER TABLE `games` ADD `same_network` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `games` ADD `same_device` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `games` ADD `red_device` text;--> statement-breakpoint
ALTER TABLE `games` ADD `black_device` text;--> statement-breakpoint
-- 防刷胜率: fill in the games recorded before (docs/方案-离开与结束对局.md §8.3),
-- with the rules that can be checked afterwards — the same order as
-- countingFor (packages/game/src/fair-play.ts). Same network / same browser
-- were never kept: not filled in. Before both moved (ply < 2): void.
UPDATE `games` SET `uncounted_reason` = CASE
  WHEN `ply_count` < 2 THEN 'void'
  WHEN `red_user_id` IS NULL OR `black_user_id` IS NULL THEN 'guest'
  WHEN `result` = 'draw' THEN NULL
  WHEN `reason` = 'abandon' THEN 'left'
  WHEN `ply_count` <= 18 THEN 'short'
  WHEN (
    SELECT count(*) FROM `games` AS `g2`
    WHERE `g2`.`ended_at` < `games`.`ended_at`
      AND `g2`.`ended_at` >= `games`.`ended_at` - 86400000
      AND `g2`.`ply_count` >= 2
      AND ((`g2`.`red_user_id` = `games`.`red_user_id` AND `g2`.`black_user_id` = `games`.`black_user_id`)
        OR (`g2`.`red_user_id` = `games`.`black_user_id` AND `g2`.`black_user_id` = `games`.`red_user_id`))
  ) >= 3 THEN 'pair_limit'
  ELSE NULL
END;--> statement-breakpoint
UPDATE `games` SET
  `red_counted` = CASE
    WHEN `uncounted_reason` IN ('void', 'guest') THEN 0
    WHEN `uncounted_reason` IS NOT NULL AND `result` = 'r' THEN 0
    ELSE 1
  END,
  `black_counted` = CASE
    WHEN `uncounted_reason` IN ('void', 'guest') THEN 0
    WHEN `uncounted_reason` IS NOT NULL AND `result` = 'b' THEN 0
    ELSE 1
  END;
